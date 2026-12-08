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
  for (const key of built) rows.push(key);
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
