import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { TREE_SCAN_MS, walkFiles } from "./kit";
import {
  declarationsOf,
  doBlocksOf,
  functionCodeOf,
  templateDeclarationsOf,
  type MigrationText,
} from "./migration-reader";

/**
 * INC-1912 (cursor-s5-a, ruling 2 point 4) — an import's undo puts back every column of a category's
 * link: each column of `category_attribute_links`, the row's identity and stamps aside, is named by
 * both undo doors. A body redeclared by computed insertion is read as its newest literal body with
 * the text of each later computed block for it (the blocks' own strings, comments removed): a column
 * a later block takes out again is not seen.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const TABLE = "category_attribute_links";
const NOT_RESTORED = new Set(["id", "category_id", "attribute_id", "created_at", "updated_at"]);
export const UNDO_DOORS = ["admin_undo_attribute_import", "admin_undo_category_import"] as const;

const CREATE =
  /\bCREATE\s+TABLE\s+(?:public\.)?category_attribute_links\s*\(([\s\S]*?)\n\s*\)\s*;/gi;
const ALTER = /\bALTER\s+TABLE\s+(?:ONLY\s+)?(?:public\.)?category_attribute_links\b([^;]*);/gi;
const ADD = /\bADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?"?(\w+)"?/gi;
const DROP = /\bDROP\s+COLUMN\s+(?:IF\s+EXISTS\s+)?"?(\w+)"?/gi;
const NOT_A_COLUMN = /^(?:CONSTRAINT|PRIMARY|UNIQUE|CHECK|FOREIGN|EXCLUDE)$/i;

/** The link table's columns as the files leave them (file order). */
export function linkColumns(files: ReadonlyArray<MigrationText>): string[] {
  const columns = new Set<string>();
  for (const { sql } of files) {
    const code = functionCodeOf(sql);
    for (const create of code.matchAll(CREATE))
      for (const line of (create[1] ?? "").split("\n")) {
        const word = /^\s*"?(\w+)"?\s/.exec(line)?.[1];
        if (word !== undefined && !NOT_A_COLUMN.test(word)) columns.add(word);
      }
    for (const alter of code.matchAll(ALTER)) {
      for (const add of (alter[1] ?? "").matchAll(ADD)) columns.add(add[1] ?? "");
      for (const drop of (alter[1] ?? "").matchAll(DROP)) columns.delete(drop[1] ?? "");
    }
  }
  return [...columns].sort();
}

/** What the files say of a function now: its newest literal body and each later computed block. */
function textOf(files: ReadonlyArray<MigrationText>, fn: string): string {
  let text = "";
  for (const { sql } of files) {
    for (const declaration of declarationsOf(sql))
      if (declaration.fn === fn) text = declaration.body;
    const blocks = doBlocksOf(sql);
    for (const { fn: built, offset } of templateDeclarationsOf(sql)) {
      if (built !== fn) continue;
      const block = blocks.find((b) => offset >= b.offset && offset < b.offset + b.text.length);
      text += `\n${block?.text ?? ""}`;
    }
  }
  return text.replace(/\\n/g, "\n").replace(/--[^\n]*/g, "");
}

/** One line per undo door and link column it does not name. */
export function unrestored(files: ReadonlyArray<MigrationText>): string[] {
  const columns = linkColumns(files).filter((column) => !NOT_RESTORED.has(column));
  return UNDO_DOORS.flatMap((door) => {
    const words = new Set(textOf(files, door).match(/\w+/g) ?? []);
    return columns.filter((column) => !words.has(column)).map((column) => `${door}: ${column}`);
  });
}

const tree = (): MigrationText[] =>
  walkFiles([join(ROOT, "supabase", "migrations")], { ext: ["sql"] })
    .sort()
    .map((file) => ({ file, sql: readFileSync(file, "utf8") }));

const planted = (second: string): MigrationText[] => [
  {
    file: "001_a.sql",
    sql:
      "CREATE TABLE public.category_attribute_links (\n  id uuid,\n  card_rank integer\n);\n" +
      "ALTER TABLE public.category_attribute_links\n  ADD COLUMN filter_rank smallint;\n" +
      "CREATE FUNCTION public.admin_undo_attribute_import(p uuid) RETURNS void AS $f$\n" +
      "  INSERT INTO t (card_rank, filter_rank) VALUES (1, 2);\n$f$;\n" +
      `CREATE FUNCTION public.admin_undo_category_import(p uuid) RETURNS void AS $f$\n${second}\n$f$;\n`,
  },
];

describe("link undo (INC-1912)", () => {
  it(
    "LUN-1 both undo doors name every column of a category's link",
    () => {
      const files = tree();
      expect(linkColumns(files)).toEqual(
        expect.arrayContaining(["card_rank", "fact_rank", "filter_rank", "visible_when"]),
      );
      expect(unrestored(files)).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("LUN-2 a planted body without filter_rank fails, a comment naming it included", () => {
    expect(unrestored(planted("  INSERT INTO t (card_rank) VALUES (1); -- filter_rank"))).toEqual([
      "admin_undo_category_import: filter_rank",
    ]);
    expect(unrestored(planted("  INSERT INTO t (card_rank, filter_rank) VALUES (1, 2);"))).toEqual(
      [],
    );
  });
});
