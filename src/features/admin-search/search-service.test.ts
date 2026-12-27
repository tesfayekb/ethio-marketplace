import { beforeEach, describe, expect, it, vi } from "vitest";

import { LANGUAGES_ANSWER, RULES_ANSWER } from "./search-answers.fixture";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import {
  clearLetter,
  clearName,
  prepareLanguage,
  readSearchLanguages,
  readSearchRules,
  searchLanguagesOf,
  searchRulesOf,
  setLetter,
  setName,
  setNumber,
} from "./search-service";

beforeEach(() => state.rpc.mockReset());

/** The answer with one field of its first row taken away or changed. */
function spoiled(answer: object, list: string, field: string, value?: unknown) {
  const copy = structuredClone(answer) as Record<string, Record<string, unknown>[]>;
  const row = copy[list]?.[0];
  if (row === undefined) throw new Error(`no ${list}`);
  row[field] = value;
  return copy;
}

describe("ASV the search console's seam", () => {
  it("ASV-1 both answers are read field by field; a missing note and a missing own name stay missing", () => {
    const rules = searchRulesOf(RULES_ANSWER);
    expect(rules.waiting).toBe(12);
    expect(rules.letters.map((row) => row.note)).toEqual(["they sound alike", null]);
    expect(rules.names).toEqual(RULES_ANSWER.names);
    expect(rules.numbers).toEqual(RULES_ANSWER.numbers);
    const languages = searchLanguagesOf(LANGUAGES_ANSWER);
    expect(languages.ads).toBe(40);
    expect(languages.languages.map((row) => row.nameNative)).toEqual(["Primus", null]);
  });

  it("ASV-2 an answer of another shape is a malformed read, never a default", () => {
    for (const bad of [null, [], {}, { ...RULES_ANSWER, waiting: "12" }])
      expect(() => searchRulesOf(bad)).toThrow(/admin_search_rules/);
    for (const [list, field, value] of [
      ["folds", "to", null],
      ["folds", "note", 4],
      ["names", "id", undefined],
      ["numbers", "value", "0.45"],
      ["numbers", "whole", "yes"],
    ] as const)
      expect(() => searchRulesOf(spoiled(RULES_ANSWER, list, field, value)), field).toThrow(field);
    for (const [field, value] of [
      ["public", 1],
      ["held", null],
      ["nameEn", undefined],
    ] as const)
      expect(
        () => searchLanguagesOf(spoiled(LANGUAGES_ANSWER, "languages", field, value)),
        field,
      ).toThrow(field);
  });

  it("ASV-3 a failed read throws, and each write sends its door's own arguments once", async () => {
    state.rpc.mockResolvedValue({ data: null, error: { message: "permissionDenied" } });
    await expect(readSearchRules()).rejects.toThrow();
    await expect(readSearchLanguages()).rejects.toThrow();
    state.rpc.mockReset();
    state.rpc.mockResolvedValue({ data: { ok: true }, error: null });
    await setLetter({ from: "ა", to: "ბ", script: "georgian", note: null });
    await clearLetter({ from: "ა" });
    await setName({ term: "lift", other: "elevator" });
    await clearName({ id: "a1" });
    await setNumber({ key: "fuzzy_min", value: 0.5 });
    expect(state.rpc.mock.calls).toEqual([
      ["admin_search_fold_set", { p_from: "ა", p_to: "ბ", p_script: "georgian", p_note: "" }],
      ["admin_search_fold_clear", { p_from: "ა" }],
      ["admin_search_name_set", { p_term: "lift", p_other: "elevator" }],
      ["admin_search_name_clear", { p_id: "a1" }],
      ["admin_search_number_set", { p_key: "fuzzy_min", p_value: 0.5 }],
    ]);
  });

  it("ASV-4 a write is a success only when the door says so, and Prepare says how many and whether more wait", async () => {
    const refusal = { message: "pairExists", code: "P0D01" };
    state.rpc.mockResolvedValueOnce({ data: null, error: refusal });
    await expect(setName({ term: "a", other: "b" })).rejects.toBe(refusal);
    for (const data of [null, {}, { ok: "true" }]) {
      state.rpc.mockResolvedValueOnce({ data, error: null });
      await expect(setNumber({ key: "fuzzy_min", value: 0.5 })).rejects.toThrow(/out of shape/);
    }
    state.rpc.mockResolvedValueOnce({ data: { ok: true, queued: 9, more: true }, error: null });
    await expect(prepareLanguage({ code: "xa" })).resolves.toEqual({ queued: 9, more: true });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, queued: 9 }, error: null });
    await expect(prepareLanguage({ code: "xa" })).rejects.toThrow(/more/);
  });
});
