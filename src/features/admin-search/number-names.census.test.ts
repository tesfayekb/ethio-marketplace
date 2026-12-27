import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";

import { walkFiles } from "../../../scripts/conformance/kit";
import { NUMBER_NAME_KEY, numberName } from "./number-names";

/**
 * L5B2 (Stage 5) — ASN, EVERY NUMBER THE SEARCH WORKS BY HAS ITS WORDS. Reads the keys the migrations
 * insert into `search_settings` and fails on one number-names.ts does not hold. A name held for a
 * number no migration inserts yet is allowed: its words may arrive before its row. It misses a key
 * inserted from a variable, which the page shows by the row's own note.
 */
const DIR = join(process.cwd(), "supabase", "migrations");

/** The keys of each `INSERT INTO public.search_settings … VALUES ('key', …), …` in a file's text. */
export function insertedKeys(sql: string): string[] {
  const keys: string[] = [];
  for (const [, rows] of sql.matchAll(
    /INSERT INTO public\.search_settings\s*\([^)]*\)\s*VALUES\s*((?:\s*\((?:[^()']|'(?:[^']|'')*')*\)\s*,?)+)/g,
  ))
    for (const [, key] of (rows ?? "").matchAll(/\(\s*'([a-z_]+)'/g)) keys.push(key ?? "");
  return keys;
}

describe("ASN — every number of the search has its words", () => {
  it("ASN-1 no key the migrations insert is missing, and every name's key has English words", () => {
    const keys = walkFiles([DIR], { ext: ["sql"] }).flatMap((path) =>
      insertedKeys(readFileSync(path, "utf8")),
    );
    // The reader found the rows: an empty reading would pass everything.
    expect(keys).toContain("fuzzy_min");
    expect(keys.filter((key) => ownValue(NUMBER_NAME_KEY, key) === undefined)).toEqual([]);
    expect(
      Object.values(NUMBER_NAME_KEY).filter(
        (key) => key !== undefined && ownValue(en, key) === undefined,
      ),
    ).toEqual([]);
  });

  it("ASN-2 a planted key is read from every row of an insert, and a number with no words shows its row's note", () => {
    expect(
      insertedKeys(
        "INSERT INTO public.search_settings (key, value, note) VALUES\n  ('one_a', 1, 'it''s (one)'),\n  ('two_b', 2, 'b');",
      ),
    ).toEqual(["one_a", "two_b"]);
    const t = (key: string) => `words of ${key}`;
    expect(numberName({ key: "planted", note: "its note" }, t)).toBe("its note");
    expect(numberName({ key: "fuzzy_min", note: "its note" }, t)).toBe(
      "words of admin.search.number.fuzzy_min",
    );
  });
});
