import { readFileSync } from "node:fs";

import { dynamicKeys, migrationSources, schemaState, type SchemaState } from "./schema-state";

/**
 * Cursor bundle C2b, Part B — A PER-MARKET ROW NAMES A MARKET. Every column of a `public` table whose
 * name ends `country_code`, or is `scope_country`, says which country a row is about; this census
 * makes each one say what KIND of country it is, in `market-columns.txt` (`table.column | class |
 * reason`), so a new country column cannot arrive unclassed:
 *
 *   market    — a setting of one market (NULL, where the column allows it, is the global row): it
 *               references `markets(country_code)` and carries the `market_row_check` trigger
 *   residency — the country that decides where a person's or an ad's data lives (the residency move
 *               finds every row of a person by these)
 *   reference — a catalogue row's country (a place, a protected name, the registry's own key)
 */

export const CLASSES = ["market", "residency", "reference"] as const;
export type MarketClass = (typeof CLASSES)[number];

export const ROW_CHECK = "market_row_check";

export type Line = { key: string; cls: string; reason: string; line: number };

/** The column's name says a country: `…country_code`, or `scope_country`. */
export function isCountryColumn(name: string): boolean {
  return name.endsWith("country_code") || name === "scope_country";
}

export function readLines(text: string): Line[] {
  const lines: Line[] = [];
  text.split(/\r?\n/).forEach((raw, index) => {
    if (!raw.trim() || raw.trim().startsWith("#")) return;
    const cells = raw.split("|").map((cell) => cell.trim());
    if (cells.length !== 3 || cells.some((cell) => cell === ""))
      throw new Error(
        `market-columns.txt:${String(index + 1)} expected three non-empty cells: ${raw}`,
      );
    lines.push({
      key: cells[0] ?? "",
      cls: cells[1] ?? "",
      reason: cells[2] ?? "",
      line: index + 1,
    });
  });
  return lines;
}

/** Every `table.column` of the last state that names a country. */
export function countryColumns(state: SchemaState): string[] {
  const found: string[] = [];
  for (const table of state.tables.values())
    for (const column of table.columns.keys())
      if (isCountryColumn(column)) found.push(`${table.name}.${column}`);
  return found.sort();
}

/**
 * Every `table.column` that references `markets`: a plain key to it, or one a `DO` block builds
 * (which also replaces the key the column had to `countries`).
 */
export function marketReferences(state: SchemaState, sources: Array<{ sql: string }>): Set<string> {
  const refs = new Set<string>();
  for (const key of state.keys)
    if (key.target === "markets")
      for (const column of key.columns) refs.add(`${key.table}.${column}`);
  for (const { sql } of sources)
    for (const key of dynamicKeys(sql))
      if (key.target === "markets") refs.add(`${key.table}.${key.column}`);
  return refs;
}

export function columnProblems(
  state: SchemaState,
  lines: Line[],
  references: Set<string>,
): string[] {
  const problems: string[] = [];
  const found = countryColumns(state);
  const byKey = new Map<string, Line>();
  for (const line of lines) {
    if (byKey.has(line.key))
      problems.push(`market-columns.txt:${String(line.line)} names ${line.key} twice`);
    byKey.set(line.key, line);
    if (!(CLASSES as readonly string[]).includes(line.cls))
      problems.push(`${line.key} has the class ${line.cls}, not one of ${CLASSES.join(", ")}`);
    if (!found.includes(line.key)) problems.push(`${line.key} is classed but is no country column`);
  }
  for (const key of found) {
    const line = byKey.get(key);
    if (line === undefined) {
      problems.push(`${key} is a country column with no line in market-columns.txt`);
      continue;
    }
    if (line.cls !== "market") continue;
    const [table = "", column = ""] = key.split(".");
    if (!references.has(key))
      problems.push(`${key} is a market column and does not reference markets`);
    const checked = state.triggers.some(
      (trigger) =>
        trigger.table === table &&
        trigger.fn === ROW_CHECK &&
        trigger.text.replace(/\s+/g, " ").includes(`UPDATE OF ${column}`) &&
        trigger.text.includes(`'${column}'`),
    );
    if (!checked) problems.push(`${key} is a market column and carries no ${ROW_CHECK} trigger`);
  }
  return problems;
}

export function marketColumnFindings(root: string, linesPath: string): string[] {
  const sources = migrationSources(root);
  const state = schemaState(root);
  return columnProblems(
    state,
    readLines(readFileSync(linesPath, "utf8")),
    marketReferences(state, sources),
  );
}
