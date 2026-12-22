import { readFileSync } from "node:fs";
import { join } from "node:path";

import { POOL_EXEMPT_TABLES, POOL_RESET_TABLES } from "../../e2e/helpers/pool-reset-map";
import { readAllowlist } from "./kit";
import { isCountryColumn, readLines } from "./market-columns";
import { migrationSources, schemaState, statementsOf, type SchemaState } from "./schema-state";

/**
 * Cursor bundle C2b, Part C — EVERY NEW TABLE MEETS ONE SCHEMA TEMPLATE. A table created in `public`
 * by a migration stamped at or after the floor (this lane's first migration, G79: a guard over a
 * history names how the history is judged) is born with row-level security, its grant lines,
 * `created_at` and `updated_at` with the `update_updated_at_column` trigger, each country column
 * classed (`market-columns.txt`, Part B) and, if it holds a person's data, its line in the browser
 * harness's pool-reset map (`e2e/helpers/pool-reset-map.ts`) so the residency move can find every row
 * of a person. Tables before the floor are listed by `templateGaps`, never fixed here (the
 * before-launch list).
 */

/** This lane's first migration: tables created from it on are judged. */
export const FLOOR = "20261129145000";

export const TIMESTAMP_TRIGGER = "update_updated_at_column";

/** The pool-reset census's own definition of a column that names a person (src/test/pool-reset-map.test.ts). */
const USER_COLUMN =
  /^(user_id|profile_id|seller_id|viewer_id|actor_id|target_id|actor|reviewer|\w+_by)$/;

export type Pooled = ReadonlySet<string>;

export function pooledTables(): Pooled {
  return new Set([...Object.keys(POOL_RESET_TABLES), ...Object.keys(POOL_EXEMPT_TABLES)]);
}

/** Every `GRANT` or `REVOKE` statement of one file, by the table it names. */
export function grantedTables(sql: string): Set<string> {
  const tables = new Set<string>();
  for (const statement of statementsOf(sql)) {
    const match =
      /^(?:GRANT|REVOKE)\s+.*?\s+ON\s+(?:TABLE\s+)?(?:public\.)?"?([A-Za-z_]\w*)"?\s+(?:TO|FROM)\b/i.exec(
        statement,
      );
    if (match !== null) tables.add(match[1] ?? "");
  }
  return tables;
}

/** The kinds of gap a table can have against the template, as `<table>: <gap>` lines. */
export function tableGaps(
  state: SchemaState,
  table: string,
  granted: Set<string>,
  classed: ReadonlySet<string>,
  pooled: Pooled,
): string[] {
  const entry = state.tables.get(table);
  if (entry === undefined) return [];
  const gaps: string[] = [];
  if (!entry.rls) gaps.push(`${table}: no row-level security`);
  if (!granted.has(table)) gaps.push(`${table}: no GRANT or REVOKE line`);
  for (const column of ["created_at", "updated_at"])
    if (!entry.columns.has(column)) gaps.push(`${table}: no ${column} column`);
  if (
    entry.columns.has("updated_at") &&
    !state.triggers.some((trigger) => trigger.table === table && trigger.fn === TIMESTAMP_TRIGGER)
  )
    gaps.push(`${table}: updated_at has no ${TIMESTAMP_TRIGGER} trigger`);
  for (const column of entry.columns.keys())
    if (isCountryColumn(column) && !classed.has(`${table}.${column}`))
      gaps.push(`${table}: the country column ${column} is not classed in market-columns.txt`);
  const person =
    [...entry.columns.keys()].some((column) => USER_COLUMN.test(column)) ||
    state.keys.some(
      (key) => key.table === table && (key.target === "profiles" || key.target === "auth.users"),
    );
  if (person && !pooled.has(table))
    gaps.push(`${table}: holds a person's data and has no line in the pool-reset map`);
  return gaps;
}

/** The creation stamp of a migration file. */
export const stampOf = (file: string): string => file.slice(0, 14);

/** A ruled exception: `<finding> | reason | until`; a stale line fails. */
export const ALLOWLIST = (root: string): string =>
  join(root, "scripts", "conformance", "schema-template-allowlist.txt");

export function templateFindings(root: string, floor = FLOOR): string[] {
  const sources = migrationSources(root);
  const state = schemaState(root);
  const classed = new Set(
    readLines(readFileSync(join(root, "scripts/conformance/market-columns.txt"), "utf8")).map(
      (line) => line.key,
    ),
  );
  const grantsByFile = new Map(sources.map(({ file, sql }) => [file, grantedTables(sql)]));
  const pooled = pooledTables();
  const findings: string[] = [];
  for (const table of state.tables.values())
    if (stampOf(table.file) >= floor)
      findings.push(
        ...tableGaps(state, table.name, grantsByFile.get(table.file) ?? new Set(), classed, pooled),
      );
  const allowed = readAllowlist(ALLOWLIST(root), findings);
  return findings.filter((finding) => !allowed.has(finding)).sort();
}

/** The tables created before the floor that lack created_at, updated_at or its trigger (the §13 list). */
export function templateGaps(root: string, floor = FLOOR): string[] {
  const state = schemaState(root);
  const gaps: string[] = [];
  for (const table of state.tables.values()) {
    if (stampOf(table.file) >= floor) continue;
    const missing = ["created_at", "updated_at"].filter((column) => !table.columns.has(column));
    if (
      table.columns.has("updated_at") &&
      !state.triggers.some(
        (trigger) => trigger.table === table.name && trigger.fn === TIMESTAMP_TRIGGER,
      )
    )
      missing.push("updated_at trigger");
    if (missing.length > 0) gaps.push(`${table.name}: ${missing.join(", ")}`);
  }
  return gaps.sort();
}
