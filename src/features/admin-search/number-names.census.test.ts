import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";
import { NUMBER_NAME_KEY, numberName } from "./number-names";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * L5B2 (Stage 5) — ASN, EVERY NUMBER THE SEARCH WORKS BY HAS ITS WORDS. Reads the keys the migrations
 * insert into `search_settings` and fails on one number-names.ts does not hold. A name held for a
 * number no migration inserts yet is allowed: its words may arrive before its row. It misses a key
 * inserted from a variable, which the page shows by the row's own note.
 */
const DIR = join(process.cwd(), "supabase", "migrations");

const INSERT = "INSERT INTO public.search_settings";

/**
 * The keys of each `INSERT INTO public.search_settings … VALUES ('key', …), …` in a file's text: the
 * first string of each row. It reads one string, bracket or word at a time (a doubled quote reads as
 * two strings), so its time grows with the text and no faster.
 */
export function insertedKeys(sql: string): string[] {
  const keys: string[] = [];
  for (const statement of sql.split(INSERT).slice(1)) {
    const [, rows = ""] = statement.split(/\bVALUES\b(.*)/s);
    let depth = 0;
    let first = false;
    for (const [mark] of rows.matchAll(/'[^']*'|[();]|[^\s'();]+/g)) {
      if (mark === ";") break;
      if (first && mark.startsWith("'")) keys.push(mark.slice(1, -1));
      if (mark === "(") depth += 1;
      if (mark === ")") depth -= 1;
      first = mark === "(" && depth === 1;
    }
  }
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
    // a row whose key is a variable, a second statement, and a string no quote closes
    expect(
      insertedKeys(
        `${INSERT} (key) VALUES (v_tag, 'no'); ${INSERT} (key) VALUES (lower('x'), 'no'), ('three', ''); SELECT ('no')`,
      ),
    ).toEqual(["three"]);
    expect(insertedKeys(`${INSERT}(key) VALUES('${"''".repeat(20000)}`)).toHaveLength(1);
    const t = (key: string) => `words of ${key}`;
    expect(numberName({ key: "planted", note: "its note" }, t)).toBe("its note");
    expect(numberName({ key: "fuzzy_min", note: "its note" }, t)).toBe(
      "words of admin.search.number.fuzzy_min",
    );
  });
});
