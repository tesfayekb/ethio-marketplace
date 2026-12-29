import { join } from "node:path";
import { readMigrationBytes } from "./migration-guards";
import { walkFiles } from "./kit";
import { doBlocksOf, sqlCodeOf } from "./migration-reader";

/**
 * CF-AIOFF (INC-1596): the five Stage 2 AI features and Stage 3's two and Stage 5's one ship off. No migration inserts one of them with
 * `enabled` true, or updates one by name to `enabled = true`. A rolled-back proof statement (inside
 * a DO block, its preceding line carrying the `e2e-mig-` park mark, DEC-350) is no ship.
 * The lane seed (DEC-627) opens them on CI's backends and is not read.
 */
export const SHIPPED_OFF = [
  "screening_first",
  "screening_second",
  "screening_test_first",
  "screening_test_second",
  "ad_translation",
  "desk_assistant",
  "age_check",
  "search_words",
] as const;
export const MIGRATIONS_DIR = "supabase/migrations";

export type AiOffFinding = { file: string; line: number; what: string };

const STATEMENT = /\b(?:INSERT\s+INTO|UPDATE)\s+(?:public\.)?ai_features\b[^;]*;/gi;
const ON = /\benabled\s*=\s*true\b/i;

function featuresIn(statement: string): string[] {
  return SHIPPED_OFF.filter((feature) => statement.includes(`'${feature}'`));
}

/** Whether an INSERT's VALUES give one of the features `enabled` true. */
function insertTurnsOn(statement: string, feature: string): boolean {
  const columns = /ai_features\s*\(([^)]*)\)/i.exec(statement)?.[1];
  if (columns === undefined) return false;
  const at = columns
    .split(",")
    .map((c) => c.trim().toLowerCase())
    .indexOf("enabled");
  if (/\bDO\s+UPDATE\s+SET\b[^;]*\benabled\s*=\s*true\b/i.test(statement)) return true;
  if (at < 0) return false;
  const rows = statement.matchAll(/\(\s*'([a-z_]+)'([^()]*(?:\([^()]*\)[^()]*)*)\)/g);
  for (const row of rows) {
    if (row[1] !== feature) continue;
    const cells = (`'${row[1]}'` + (row[2] ?? ""))
      .split(/,(?![^()]*\))/)
      .map((c) => c.trim().toLowerCase());
    if (cells[at] === "true") return true;
  }
  return false;
}

/** The findings of one migration's text. */
export function shippedOnFindings(file: string, sql: string): AiOffFinding[] {
  const code = sqlCodeOf(sql);
  const blocks = doBlocksOf(sql).map((b) => [b.offset, b.offset + b.text.length] as const);
  const lines = sql.split("\n");
  const found: AiOffFinding[] = [];
  for (const hit of code.matchAll(STATEMENT)) {
    const statement = hit[0];
    const offset = hit.index;
    const line = code.slice(0, offset).split("\n").length;
    const insert = /^INSERT/i.test(statement);
    for (const feature of featuresIn(statement)) {
      const on = insert ? insertTurnsOn(statement, feature) : ON.test(statement);
      if (!on) continue;
      const inBlock = blocks.some(([from, to]) => offset >= from && offset < to);
      const marked = /--\s*e2e-mig-/.test(lines[line - 2] ?? "");
      if (inBlock && marked) continue;
      found.push({
        file,
        line,
        what: `turns ${feature} on: the five AI features ship off (INC-1596)`,
      });
    }
  }
  return found;
}

/** The tree's migrations, in name order, read by their bytes. */
export function shippedOnTree(root = "."): AiOffFinding[] {
  return walkFiles([join(root, MIGRATIONS_DIR)], { ext: ["sql"] })
    .sort()
    .flatMap((path) =>
      shippedOnFindings(
        `${MIGRATIONS_DIR}/${path.split("/").pop() ?? path}`,
        readMigrationBytes(path),
      ),
    );
}
