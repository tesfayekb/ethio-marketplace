import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PipelineItem } from "@/server/translation-pipeline";

/** Lane CTA — the reading of what stands: which rows are asked, and what each answer means. */
type Row = Record<string, unknown>;
const state = vi.hoisted(() => ({
  tables: {} as Record<string, Row[]>,
  asked: [] as string[],
  fail: null as string | null,
  english: new Map<string, string>(),
}));

vi.mock("@/integrations/supabase/client.server", () => {
  const query = (table: string) => {
    let rows = state.tables[table] ?? [];
    let cap = 1000; // the Data API answers at most this many rows, silently
    const filters: string[] = [];
    const answer = () => {
      state.asked.push(`${table} ${filters.join(" ")}`);
      return state.fail === table
        ? { data: null, error: { message: `${table} down` } }
        : { data: rows.slice(0, cap), error: null };
    };
    const chain = {
      select: () => chain,
      eq: (column: string, value: unknown) => {
        filters.push(`${column}=${String(value)}`);
        rows = rows.filter((row) => row[column] === value);
        return chain;
      },
      in: (column: string, values: unknown[]) => {
        filters.push(`${column}#${values.length}`);
        rows = rows.filter((row) => values.includes(row[column]));
        return chain;
      },
      order: (column: string) => {
        rows = [...rows].sort((a, b) => String(a[column]).localeCompare(String(b[column])));
        return chain;
      },
      gt: (column: string, value: string) => {
        rows = rows.filter((row) => String(row[column]) > value);
        return chain;
      },
      limit: (count: number) => {
        cap = Math.min(cap, count);
        return chain;
      },
      maybeSingle: async () => {
        const all = answer();
        return { ...all, data: all.data?.[0] ?? null };
      },
      then: (done: (value: unknown) => unknown) => Promise.resolve(answer()).then(done),
    };
    return chain;
  };
  return {
    supabaseAdmin: {
      from: query,
      rpc: async (name: string, args: Record<string, string>) =>
        name === "language_code"
          ? { data: "xx", error: null }
          : { data: state.english.get(`${args.p_id} ${args.p_field}`) ?? null, error: null },
    },
  };
});

const { readStanding } = await import("./translation-standing");

const STAMPS = [{ task: "site_translation", version: 1, model: "m" }];
const ID = "0f0e0d0c-0b0a-4090-8000-000000000001";
const text = (key: string): PipelineItem => ({ key, source: key, entity: null });
const uiRow = (key: string, lang_code: string, over: Row = {}): Row => ({
  key,
  lang_code,
  value: `${key} ${lang_code}`,
  status: "approved",
  machine: false,
  updated_at: "t1",
  origin: "sync",
  ...over,
});
const revision = (id: number, key: string, over: Row = {}): Row => ({
  id: String(id).padStart(6, "0"),
  key,
  lang_code: "sw",
  action: "save",
  ...over,
});

beforeEach(() => {
  state.asked = [];
  state.fail = null;
  state.english = new Map();
  state.tables = {
    languages: [{ code: "sw", ai_approval: true, ai_approval_tasks: STAMPS }],
    ui_translations: [
      uiRow("a", "en"),
      uiRow("a", "sw"),
      uiRow("b", "en"),
      uiRow("b", "sw", { machine: true }),
      uiRow("c", "en"),
    ],
    ui_translation_revisions: [revision(1, "a"), revision(2, "b")],
    entity_translations: [],
  };
});

describe("what stands before a translate-again press", () => {
  it("TSTD-1 an interface text answers its English, its text, its status and its change mark; a person's text is one saved by a person and not written by a machine since", async () => {
    const read = await readStanding({
      scope: "ui",
      lang: "sw",
      items: [text("a"), text("b"), text("c"), text("d")],
    });
    expect(read).toEqual({
      ok: true,
      value: {
        approval: STAMPS,
        catalogueLanguage: false,
        items: [
          { source: "a en", value: "a sw", status: "approved", person: true, updatedAt: "t1" },
          { source: "b en", value: "b sw", status: "approved", person: false, updatedAt: "t1" },
          {
            source: "c en",
            value: null,
            status: "untranslated",
            person: false,
            updatedAt: null,
          },
          { source: null, value: null, status: "untranslated", person: false, updatedAt: null },
        ],
      },
    });
    // A shipped text nobody saved is not a person's.
    state.tables["ui_translation_revisions"] = [];
    const shipped = await readStanding({ scope: "ui", lang: "sw", items: [text("a")] });
    expect(shipped.ok && shipped.value.items[0]?.person).toBe(false);
  });

  it("TSTD-2 a name is found by its type, id and field together, two answers of one question apart", async () => {
    state.english = new Map([
      [`${ID} option:red`, "Red"],
      [`${ID} option:blue`, "Blue"],
    ]);
    state.tables["entity_translations"] = ["red", "blue"].map((word) => ({
      entity_type: "attribute",
      entity_id: ID,
      field: `option:${word}`,
      lang_code: "sw",
      value: `sw ${word}`,
      status: "machine",
      machine: true,
      updated_at: "t2",
    }));
    const name = (word: string): PipelineItem => ({
      key: `attribute:${ID}`,
      source: word,
      entity: { type: "attribute", id: ID, field: `option:${word}` },
    });
    const read = await readStanding({
      scope: "entity",
      lang: "sw",
      items: [name("blue"), name("red")],
    });
    expect(read.ok && read.value.items.map((item) => [item.source, item.value])).toEqual([
      ["Blue", "sw blue"],
      ["Red", "sw red"],
    ]);
  });

  it("TSTD-3 a hundred texts are read twenty-five at a time, in the items' order", async () => {
    const keys = Array.from({ length: 100 }, (_, place) => `k${place}`);
    state.tables["ui_translations"] = keys.flatMap((key) => [uiRow(key, "en"), uiRow(key, "sw")]);
    const read = await readStanding({ scope: "ui", lang: "sw", items: keys.map(text) });
    expect(read.ok && read.value.items.map((item) => item.value)).toEqual(
      keys.map((key) => `${key} sw`),
    );
    expect(state.asked.filter((line) => line.startsWith("ui_translations "))).toEqual(
      Array.from({ length: 4 }, () => "ui_translations lang_code#2 key#25"),
    );
  });

  it("TSTD-4 approval is null when the switch is off or its stamps cannot be read; the catalogue's own language is named; a failed read is a typed failure with its table's words", async () => {
    for (const row of [
      { code: "sw", ai_approval: false, ai_approval_tasks: null },
      { code: "sw", ai_approval: true, ai_approval_tasks: [] },
      { code: "sw", ai_approval: true, ai_approval_tasks: [{ task: "site_translation" }] },
    ]) {
      state.tables["languages"] = [row];
      const read = await readStanding({ scope: "ui", lang: "sw", items: [text("a")] });
      expect(read.ok && read.value.approval).toBe(null);
    }
    const own = await readStanding({ scope: "ui", lang: "xx", items: [text("a")] });
    expect(own.ok && own.value.catalogueLanguage).toBe(true);
    for (const table of ["languages", "ui_translations", "ui_translation_revisions"]) {
      state.fail = table;
      expect(await readStanding({ scope: "ui", lang: "sw", items: [text("a")] })).toEqual({
        ok: false,
        message: `${table} down`,
      });
    }
  });

  it("TSTD-5 a person's first save of a key that had no row writes no revision: the row's own status or origin still says a person wrote it, and a shipped text is still not a person's", async () => {
    state.tables["ui_translation_revisions"] = [];
    state.tables["ui_translations"] = [
      // saved by a person, never synced since: the row the save itself inserted
      uiRow("new", "sw", { status: "edited", origin: "manual" }),
      // the same, approved afterwards (an approval writes no revision either)
      uiRow("approved", "sw", { origin: "manual" }),
      // saved by a person, and a later sync re-marked the origin
      uiRow("synced", "sw", { status: "edited" }),
      // shipped by the catalogue's files
      uiRow("shipped", "sw"),
      // a machine wrote over a row of its own making
      uiRow("machine", "sw", { status: "machine", machine: true, origin: "manual" }),
    ];
    const read = await readStanding({
      scope: "ui",
      lang: "sw",
      items: ["new", "approved", "synced", "shipped", "machine"].map(text),
    });
    expect(read.ok && read.value.items.map((item) => item.person)).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  it("TSTD-6 a history longer than one answer of the Data API is read to its end: a save beyond the first thousand rows still counts", async () => {
    state.tables["ui_translation_revisions"] = [
      ...Array.from({ length: 1500 }, (_, place) => revision(place, "a")),
      revision(1500, "b"),
    ];
    state.tables["ui_translations"] = [uiRow("a", "sw"), uiRow("b", "sw")];
    const read = await readStanding({ scope: "ui", lang: "sw", items: [text("a"), text("b")] });
    expect(read.ok && read.value.items.map((item) => item.person)).toEqual([true, true]);
  });
});
