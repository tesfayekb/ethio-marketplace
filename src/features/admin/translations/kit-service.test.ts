import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({ rpc: state.rpc }));

import {
  addKitEntry,
  changeKitEntry,
  importKitEntries,
  KIT_LIMITS,
  kitImportOf,
  kitOf,
  kitRowReason,
  readKit,
  setKitEntryActive,
  setKitGuide,
  type KitEntry,
} from "./kit-service";

const ROW = {
  id: "11111111-1111-4111-8111-111111111111",
  lang_code: "am",
  kind: "term",
  source: "Scratch source",
  target: "Scratch target",
  note: null,
  active: true,
  updated_at: "2026-12-09T00:00:00Z",
};
const ENTRY: KitEntry = {
  id: ROW.id,
  langCode: "am",
  kind: "term",
  source: "Scratch source",
  target: "Scratch target",
  note: null,
  active: true,
  updatedAt: ROW.updated_at,
};

beforeEach(() => {
  state.rpc.mockReset();
  state.rpc.mockResolvedValue({ data: { ok: true, id: ROW.id, result: "added" }, error: null });
});

describe("the kit's door calls (LTR-1)", () => {
  it("KTSV-1 the reader is called with the language and its answer is read whole", async () => {
    state.rpc.mockResolvedValueOnce({
      data: {
        guide: null,
        terms: [ROW, { ...ROW, id: "k2", kind: "keep", lang_code: null, target: null }],
      },
      error: null,
    });
    const kit = await readKit("am");
    expect(state.rpc).toHaveBeenCalledWith("admin_translation_kit", { p_lang: "am" });
    expect(kit.guide).toBeNull();
    expect(kit.entries).toEqual([
      ENTRY,
      { ...ENTRY, id: "k2", kind: "keep", langCode: null, target: null },
    ]);
  });

  it("KTSV-2 an answer of another shape is a typed failure, never an empty kit", () => {
    expect(() => kitOf(null)).toThrow(ReaderError);
    expect(() => kitOf({ guide: null })).toThrow(ReaderError);
    expect(() => kitOf({ guide: null, terms: [{ ...ROW, kind: "other" }] })).toThrow(ReaderError);
  });

  it("KTSV-3 a refused read is thrown typed", async () => {
    state.rpc.mockResolvedValueOnce({
      data: null,
      error: { code: "P0D01", message: "badLanguage", details: "", hint: "" },
    });
    await expect(readKit("am")).rejects.toBeInstanceOf(ReaderError);
  });

  it("KTSV-4 add sends the language and the entry with no id; a keep word for every language sends no language", async () => {
    expect(
      await addKitEntry({ lang: "am", kind: "term", source: "a", target: "b", note: null }),
    ).toBe("added");
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_translation_term", {
      p_lang: "am",
      p_item: { kind: "term", source: "a", target: "b", note: null },
    });
    await addKitEntry({ lang: null, kind: "keep", source: "ethio", target: "ignored", note: "n" });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_translation_term", {
      p_lang: null,
      p_item: { kind: "keep", source: "ethio", target: null, note: "n" },
    });
  });

  it("KTSV-5 change sends the entry's id with its source, target and note", async () => {
    state.rpc.mockResolvedValueOnce({
      data: { ok: true, id: ROW.id, result: "unchanged" },
      error: null,
    });
    expect(
      await changeKitEntry(ROW.id, {
        lang: "am",
        kind: "term",
        source: "a",
        target: "c",
        note: "d",
      }),
    ).toBe("unchanged");
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_translation_term", {
      p_lang: "am",
      p_item: { id: ROW.id, kind: "term", source: "a", target: "c", note: "d" },
    });
  });

  it("KTSV-6 retire and restore send the entry as it stands with its new state, in its own language", async () => {
    await setKitEntryActive(ENTRY, false);
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_translation_term", {
      p_lang: "am",
      p_item: {
        id: ROW.id,
        kind: "term",
        source: "Scratch source",
        target: "Scratch target",
        note: null,
        active: false,
      },
    });
    await setKitEntryActive(
      { ...ENTRY, kind: "keep", langCode: null, target: null, active: false },
      true,
    );
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_translation_term", {
      p_lang: null,
      p_item: {
        id: ROW.id,
        kind: "keep",
        source: "Scratch source",
        target: null,
        note: null,
        active: true,
      },
    });
  });

  it("KTSV-7 a write answer with no known result is a typed failure", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await expect(setKitEntryActive(ENTRY, false)).rejects.toBeInstanceOf(ReaderError);
  });

  it("KTSV-8 the guide is sent as typed, the empty guide too", async () => {
    state.rpc.mockResolvedValue({ data: { ok: true }, error: null });
    await setKitGuide("am", "Write plainly.");
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_translation_style", {
      p_lang: "am",
      p_guide: "Write plainly.",
    });
    await setKitGuide("am", "");
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_translation_style", {
      p_lang: "am",
      p_guide: "",
    });
  });
  it("KTSV-9 an answer without ok true is not a successful write", async () => {
    state.rpc.mockResolvedValueOnce({
      data: { ok: false, id: ROW.id, result: "added" },
      error: null,
    });
    await expect(
      addKitEntry({ lang: "am", kind: "term", source: "s", target: "t", note: null }),
    ).rejects.toBeInstanceOf(ReaderError);
    state.rpc.mockResolvedValueOnce({ data: null, error: null });
    await expect(setKitGuide("am", "guide")).rejects.toBeInstanceOf(ReaderError);
  });
});

describe("the term list's file import (LTI)", () => {
  const ENTRIES = [
    { kind: "term", source: "Scratch one", target: "Scratch two", note: "" },
    { kind: "keep", source: "Scratch keep", target: "", note: "Scratch note" },
  ];

  it("KSV-I1 one call with the page's language and every entry's four fields; the answer read", async () => {
    state.rpc.mockResolvedValue({
      data: {
        ok: true,
        added: 1,
        changed: 0,
        unchanged: 0,
        refused: [{ place: 2, code: "badValue", detail: "target" }],
        refusedCount: 1,
      },
      error: null,
    });
    await expect(importKitEntries("am", ENTRIES)).resolves.toEqual({
      added: 1,
      changed: 0,
      unchanged: 0,
      refused: [{ place: 2, code: "badValue", detail: "target" }],
      refusedCount: 1,
    });
    expect(state.rpc).toHaveBeenCalledTimes(1);
    expect(state.rpc).toHaveBeenCalledWith("admin_import_translation_terms", {
      p_lang: "am",
      p_items: ENTRIES,
    });
  });

  it("KSV-I2 refused entries keep their order, a missing detail is null, and the total is kept beyond the list", () => {
    const answer = kitImportOf({
      ok: true,
      added: 0,
      changed: 0,
      unchanged: 0,
      refused: [
        { place: 3, code: "termExists" },
        { place: 1, code: "required", detail: "source" },
      ],
      refusedCount: 70,
    });
    expect(answer.refused).toEqual([
      { place: 3, code: "termExists", detail: null },
      { place: 1, code: "required", detail: "source" },
    ]);
    expect(answer.refusedCount).toBe(70);
  });

  it("KSV-I3 an answer of another shape is a typed failure; a door error is thrown typed", async () => {
    const good = { ok: true, added: 0, changed: 0, unchanged: 0, refused: [], refusedCount: 0 };
    for (const bad of [
      null,
      { ...good, ok: false },
      { ...good, added: "1" },
      { ...good, refused: null },
      { ...good, refused: [{ place: 0, code: "x" }] },
      { ...good, refused: [{ place: 1, code: "x" }], refusedCount: 0 },
    ])
      expect(() => kitImportOf(bad)).toThrow(ReaderError);
    state.rpc.mockResolvedValue({ data: null, error: { message: "tooManyRows" } });
    await expect(importKitEntries("am", ENTRIES)).rejects.toBeInstanceOf(ReaderError);
  });

  it("KSV-I4 each code and detail an entry can meet has its own reason; anything else the general one", () => {
    const cases: [string, string | null, string, number | undefined][] = [
      ["required", "source", "reason.required.source", undefined],
      ["required", "target", "reason.required.target", undefined],
      ["tooLong", "source", "reason.tooLong.source", KIT_LIMITS.source],
      ["tooLong", "target", "reason.tooLong.target", KIT_LIMITS.target],
      ["tooLong", "note", "reason.tooLong.note", KIT_LIMITS.note],
      ["badValue", "kind", "reason.badKind", undefined],
      ["badValue", "source", "reason.sourceBreak", undefined],
      ["badValue", "target", "reason.keepTarget", undefined],
      ["termExists", null, "reason.termExists", undefined],
      ["tooManyRows", null, "reason.listFull", undefined],
      ["badValue", "note", "reason.badRow", undefined],
      ["badLanguage", null, "reason.badRow", undefined],
      ["required", null, "reason.badRow", undefined],
    ];
    for (const [code, detail, key, limit] of cases)
      expect(kitRowReason(code, detail), `${code}:${detail ?? ""}`).toEqual(
        limit === undefined
          ? { key: `admin.translations.kit.import.${key}` }
          : { key: `admin.translations.kit.import.${key}`, limit },
      );
  });
});
