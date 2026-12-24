import { describe, expect, it, vi } from "vitest";

import {
  TRANSLATE_CONTEXT_MAX,
  TRANSLATE_USED_ON_ITEM_MAX,
  TRANSLATE_USED_ON_MAX,
} from "@/lib/schemas/translate";

import {
  NOTE_CHARS_MAX,
  USED_ON_NAMES_MAX,
  USED_ON_NAME_CHARS_MAX,
  collectEntities,
  collectUi,
  usedOnOf,
} from "./bulk-collect";
import { entityItemOf, nameCatalogueOf } from "./name-context";
import {
  listEntityTranslations,
  listTranslations,
  type ListedTranslationRow,
} from "./translations-service";

vi.mock("./translations-service", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./translations-service")>()),
  listTranslations: vi.fn(),
  listEntityTranslations: vi.fn(),
}));

function row(key: string): ListedTranslationRow {
  return {
    key,
    langCode: "am",
    value: null,
    sourceValue: `source ${key}`,
    status: "untranslated",
    machine: false,
    flagged: false,
    flagNote: null,
    updatedBy: null,
    updatedAt: "2026-11-23T00:00:00Z",
    approvedBy: null,
    approvedAt: null,
    orphaned: false,
    context: "",
    mark: "none",
    reasons: null,
  };
}

const long = "x".repeat(USED_ON_NAME_CHARS_MAX + 1);
const edge = "y".repeat(USED_ON_NAME_CHARS_MAX);
const many = Array.from({ length: USED_ON_NAMES_MAX + 3 }, (_, i) => `/screen-${i}`);

describe("the screens an interface text carries to a press (lane LTR-4)", () => {
  it("BCU-1 the console's limits equal the route's", () => {
    expect(USED_ON_NAMES_MAX).toBe(TRANSLATE_USED_ON_MAX);
    expect(USED_ON_NAME_CHARS_MAX).toBe(TRANSLATE_USED_ON_ITEM_MAX);
    expect(NOTE_CHARS_MAX).toBe(TRANSLATE_CONTEXT_MAX);
  });

  it("BCU-2 the map's names, a long name left out never cut, more names than the limit kept to its first", () => {
    const usage = { a: ["/admin", long, edge], b: many, c: [long], d: [] };
    expect(usedOnOf(usage, "a")).toEqual(["/admin", edge]);
    expect(usedOnOf(usage, "b")).toEqual(many.slice(0, USED_ON_NAMES_MAX));
    expect(usedOnOf(usage, "c")).toBeUndefined();
    expect(usedOnOf(usage, "d")).toBeUndefined();
    expect(usedOnOf(usage, "missing")).toBeUndefined();
    expect(usedOnOf(usage, "constructor")).toBeUndefined();
    expect(usedOnOf(undefined, "a")).toBeUndefined();
  });

  it("BCU-3 collectUi sends usedOn only for a key the map names, and none with no map", async () => {
    vi.mocked(listTranslations).mockResolvedValue({ rows: [row("a"), row("z")], totalCount: 2 });
    const withMap = await collectUi("am", "", { a: ["/admin", long] });
    expect(withMap).toEqual([
      { key: "a", source: "source a", usedOn: ["/admin"] },
      { key: "z", source: "source z" },
    ]);
    const noMap = await collectUi("am", "");
    expect(noMap.every((item) => !("usedOn" in item))).toBe(true);
  });

  it("BCU-4 a catalogue press sends no usedOn", async () => {
    vi.mocked(listEntityTranslations).mockResolvedValue({
      rows: [
        {
          key: "category:x:name",
          translationId: null,
          entityType: "category",
          entityId: "x",
          field: "name",
          label: "X",
          identifier: null,
          sourceValue: "X",
          value: null,
          status: "untranslated",
          machine: false,
          flagged: false,
          flagNote: null,
          updatedBy: null,
          updatedAt: null,
          approvedBy: null,
          approvedAt: null,
          mark: "none",
          reasons: null,
        },
      ],
      totalCount: 1,
    });
    const kindsAsked: string[][] = [];
    const items = await collectEntities("am", "", async (kinds) => {
      kindsAsked.push(kinds);
      return (made) => entityItemOf(made, nameCatalogueOf({}), NOTE_CHARS_MAX);
    });
    expect(items).toHaveLength(1);
    expect(items[0]).not.toHaveProperty("usedOn");
    // Lane LRT — the key carries the field, and the maker is asked once, for the kinds in hand.
    expect(items[0]?.key).toBe("category:x:name");
    expect(kindsAsked).toEqual([["category"]]);
  });
});
