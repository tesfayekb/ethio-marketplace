import { readFileSync } from "node:fs";
import { join } from "node:path";

import { pattern } from "../lib/pattern";
import { codeOf, readAllowlist } from "./kit";
import {
  dynamicKeys,
  migrationSources,
  replayDdl,
  type DeleteAction,
  type SchemaState,
} from "./schema-state";

/**
 * Cursor stage 2 B4, Part D (INC-1475) — A SCRATCH MARKET IS REMOVED WHOLE. Every foreign key to
 * `public.countries` or `public.markets` whose delete action holds the registry row in place (`NO
 * ACTION` or `RESTRICT`; a key that sets null or a default, or cascades, holds nothing) names a
 * table the one remover (`removeScratchMarketRows`, e2e/helpers/scratch-market-rows.ts) must know:
 * it has a step there (a delete from that table), or a line in the allowlist (`table | reason |
 * until`, the reason naming the step that takes the rows first). A line for a table with a step, a
 * stale line and a key whose table has neither all fail.
 *
 * The keys are `schemaState`'s replay of the migrations, with the keys a migration's `DO` block
 * builds (`dynamicKeys`) replacing the replayed key on its table and column, as that block drops
 * the old key by its name.
 */

export const REMOVER = "e2e/helpers/scratch-market-rows.ts";
export const ALLOWLIST = "scripts/conformance/scratch-market-removal-allowlist.txt";

const REGISTRY: ReadonlySet<string> = new Set(["countries", "markets"]);
const HOLDS: ReadonlySet<DeleteAction> = new Set(["NO ACTION", "RESTRICT"]);

export type Holder = { table: string; column: string; target: string; onDelete: DeleteAction };

/** Every key of the replay as one (table, column) row, a DO block's key standing where it replaces. */
export function keysOf(state: SchemaState, sources: Array<{ sql: string }>): Holder[] {
  const built = sources.flatMap(({ sql }) => dynamicKeys(sql));
  const replaced = new Set(built.map((key) => `${key.table}.${key.column}`));
  const rows: Holder[] = [];
  for (const key of state.keys)
    for (const column of key.columns)
      if (!replaced.has(`${key.table}.${column}`))
        rows.push({ table: key.table, column, target: key.target, onDelete: key.onDelete });
  // a key a DO block built on a table a later file drops holds nothing
  for (const key of built) if (state.tables.has(key.table)) rows.push(key);
  return rows;
}

/** The keys that hold a market's registry row in place: to `countries` or `markets`, not cascading. */
export function holders(state: SchemaState, sources: Array<{ sql: string }>): Holder[] {
  return keysOf(state, sources).filter(
    (key) => REGISTRY.has(key.target) && HOLDS.has(key.onDelete),
  );
}

const DELETE_STEP = /\.from\(\s*"([a-z_]+)"\s*\)\s*\.delete\(\)/g;

/**
 * A table whose every write one mechanism holds is stepped by a call of that mechanism in the remover's
 * code (ruling 2, DEC-596): `legal_documents`' chain is written only by e2e/helpers/legal-chain.ts
 * (CF-HELPERS-14), so the remover's step is its `removeMarketLegalChain(...)` call.
 */
export const DELEGATED_STEPS: Readonly<Record<string, string>> = {
  legal_documents: "removeMarketLegalChain",
};

/** The tables the remover steps: a `.from("<table>").delete()` of its code, or a delegated call (comments are not code). */
export function stepsOf(removerText: string): Set<string> {
  const steps = new Set<string>();
  const code = codeOf(removerText);
  for (const step of code.matchAll(DELETE_STEP)) steps.add(step[1] ?? "");
  for (const [table, name] of Object.entries(DELEGATED_STEPS))
    if (pattern`\\b${name}\\s*\\(`.test(code)) steps.add(table);
  return steps;
}

/**
 * The census's findings: a holder table with neither a step nor a line, a line for a table that has
 * a step. A stale or duplicate line throws (`readAllowlist`).
 */
export function removalProblems(
  state: SchemaState,
  sources: Array<{ sql: string }>,
  removerText: string,
  allowlist: string,
): string[] {
  const found = [...new Set(holders(state, sources).map((key) => key.table))].sort();
  const steps = stepsOf(removerText);
  const lines = readAllowlist(allowlist, found, { permanent: true });
  const problems: string[] = [];
  for (const table of found) {
    const line = lines.get(table);
    if (steps.has(table) && line !== undefined)
      problems.push(`${table} has a step in ${REMOVER} and a line in ${ALLOWLIST}:${line.line}`);
    if (!steps.has(table) && line === undefined)
      problems.push(
        `${table} holds a market (a key to countries or markets that does not cascade) and has neither a step in ${REMOVER} nor a line in ${ALLOWLIST}`,
      );
  }
  return problems;
}

/** The census over the tree at `root`. */
export function removalFindings(root: string, allowlist = join(root, ALLOWLIST)): string[] {
  const sources = migrationSources(root);
  return removalProblems(
    replayDdl(sources),
    sources,
    readFileSync(join(root, REMOVER), "utf8"),
    allowlist,
  );
}

/**
 * Cursor stage 2 b12, Part D (INC-1535) — A MARKET'S ROWS HAVE ONE REMOVER, AND NO SECOND PLACE.
 * The remover steps a table by the market's own key: a `.from("<table>").delete().eq("<column>",
 * code)` of its code (`market_settings` by `country_code`, `listings` by `home_country_code`, `user_roles` by
 * `scope_country`). A test or a helper that deletes the same table by the same column of a market it
 * made is a second place to keep in step with the remover, and the day a key moves it is the one
 * that is forgotten: the market's removal belongs to `destroyCountry` alone. A delete of those rows
 * by id (one scratch ad, one scratch role) is a row's own removal, not the market's, and is not read.
 */
const MARKET_STEP =
  /\.from\(\s*"([a-z_]+)"\s*\)\s*\.delete\(\)\s*\.eq\(\s*"([a-z_]+)"\s*,\s*code\b/g;
const DELETE_CHAIN =
  /\.from\(\s*["'`]([a-z_]+)["'`]\s*\)\s*\.delete\(\)((?:\s*\.(?:eq|in|neq|is|match|gte|lte|or)\([^)]*\))*)/g;

/** The `table.column` pairs the remover steps by the market's code. */
export function marketKeysOf(removerText: string): Set<string> {
  const keys = new Set<string>();
  for (const step of codeOf(removerText).matchAll(MARKET_STEP)) keys.add(`${step[1]}.${step[2]}`);
  return keys;
}

/** A delete of a table by the column the remover steps it by, in a file other than the remover. */
export function outsideDeleteFindings(
  files: Array<{ name: string; text: string }>,
  keys: ReadonlySet<string>,
): Array<{ file: string; line: number; what: string }> {
  const found: Array<{ file: string; line: number; what: string }> = [];
  for (const { name, text } of files) {
    if (name === REMOVER) continue;
    const code = codeOf(text);
    for (const chain of code.matchAll(DELETE_CHAIN)) {
      const table = chain[1] ?? "";
      const columns = [...(chain[2] ?? "").matchAll(/\(\s*["'`]([a-z_]+)["'`]/g)].map(
        (column) => column[1] ?? "",
      );
      const hit = columns.find((column) => keys.has(`${table}.${column}`));
      if (hit !== undefined)
        found.push({
          file: name,
          line: code.slice(0, chain.index).split("\n").length,
          what: `deletes ${table} by ${hit}, a step of the one remover (${REMOVER}): leave the market's rows to destroyCountry`,
        });
    }
  }
  return found;
}
