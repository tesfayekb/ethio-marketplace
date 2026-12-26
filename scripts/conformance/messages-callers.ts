import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

import { areasOf } from "../e2e-select";
import { callableBy, catalogueOf, type CatalogueFunction } from "../doors/catalogue";
import { pattern } from "../lib/pattern";
import { visitTs, walkFiles } from "./kit";
import { serverSources } from "./messages-ladder";
import { cronState, registryCores } from "./scheduled-jobs";

/**
 * cursor-stage3-x1b (CF-MSG-11, ruling 2) — A SERVER-ONLY FUNCTION OF MESSAGING
 * HAS A CALLER. Judged: every function whose newest declaration sits in a
 * migration whose `e2e-areas` header names `messages`, which service_role may
 * execute and no browser role may.
 *
 * A caller is one of five: its quoted name in a server file under `src/server`
 * or `src/routes`; a call in another function's newest body; a trigger that runs
 * it; a registered job; a cron line whose own command runs it. Never a caller: the function's own body, a comment, a
 * `COMMENT ON` or grant line, a proof's `DO` block, a test file, a script or a
 * doc (the migrations' proofs call almost every one of these functions).
 */

export const CALLERS_ALLOWLIST = "scripts/conformance/messages-callers-allowlist.txt";
const AREA = "messages";
const SERVER_ROOTS = ["src/server", "src/routes"];

export type Source = { file: string; text: string };

export type CallerTree = {
  /** The migrations, in file order. */
  migrations: Array<{ file: string; sql: string }>;
  /** The server's files, no test among them. */
  sources: Source[];
};

export type Judged = {
  name: string;
  file: string;
  line: number;
  /** Who calls it: a file, `sql <function>`, `trigger <table>`, `job <name>` or `cron <name>`. */
  by: string[];
};

export function readCallerTree(root: string): CallerTree {
  const migrations = walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] }).map(
    (file) => ({
      file: file
        .slice(root.length + 1)
        .split("\\")
        .join("/"),
      sql: readFileSync(file, "utf8"),
    }),
  );
  return { migrations, sources: serverSources(root, SERVER_ROOTS) };
}

/** Every string a server file spells out, by the files that do; a comment is no string. */
function quotedIn(sources: readonly Source[]): Map<string, string[]> {
  const quoted = new Map<string, string[]>();
  for (const { file, text } of sources) {
    visitTs(
      file,
      (node) => {
        if (!ts.isStringLiteral(node) && !ts.isNoSubstitutionTemplateLiteral(node)) return;
        const files = quoted.get(node.text) ?? [];
        if (!files.includes(file)) quoted.set(node.text, [...files, file]);
      },
      text,
    );
  }
  return quoted;
}

/** A body with its literals blanked: a name inside a message calls nothing. */
const statementsOf = (body: string) => body.replace(/'(?:[^']|'')*'/g, "''");

/** The judged functions of the tree, each with its callers. */
export function judgedCallers(tree: CallerTree): Judged[] {
  const sql = new Map(tree.migrations.map((one) => [one.file, one.sql]));
  const functions = [...catalogueOf(tree.migrations).functions.values()];
  const bodies = functions.map((fn) => ({ name: fn.name, code: statementsOf(fn.body) }));
  const quoted = quotedIn(tree.sources);
  const scheduled = cronState(tree.migrations.map((one) => ({ name: one.file, sql: one.sql })));
  const cores = [
    ...registryCores(tree.migrations.map((one) => ({ name: one.file, sql: one.sql }))),
  ].filter(([job]) => scheduled.has(job));
  const serverOnly = (fn: CatalogueFunction) =>
    fn.roles.has("service_role") && !callableBy(fn, "anon") && !callableBy(fn, "authenticated");
  return functions
    .filter((fn) => serverOnly(fn) && (areasOf(sql.get(fn.file) ?? "") ?? []).includes(AREA))
    .map((fn) => {
      const call = pattern`\\b${fn.name}\\s*\\(`;
      return {
        name: fn.name,
        file: fn.file,
        line: fn.line,
        by: [
          ...(quoted.get(fn.name) ?? []),
          ...bodies
            .filter((other) => other.name !== fn.name && call.test(other.code))
            .map((other) => `sql ${other.name}`),
          ...(fn.on ?? []).map((table) => `trigger ${table}`),
          ...cores.filter(([, core]) => core === fn.name).map(([job]) => `job ${job}`),
          ...[...scheduled]
            .filter(([, cron]) => call.test(cron.command))
            .map(([name]) => `cron ${name}`),
        ],
      };
    });
}

/** The names nothing calls, for the allowlist's staleness. */
export function uncalledNames(judged: readonly Judged[]): string[] {
  return judged.filter((fn) => fn.by.length === 0).map((fn) => fn.name);
}

export function callerFindings(judged: readonly Judged[], allowed: ReadonlySet<string>) {
  return judged
    .filter((fn) => fn.by.length === 0 && !allowed.has(fn.name))
    .map((fn) => ({
      file: fn.file,
      line: fn.line,
      what: `${fn.name} is executable by service_role alone and nothing calls it: a server file under src/server or src/routes, another function, a trigger, a registered job or a cron line (allowlist: ${CALLERS_ALLOWLIST})`,
    }));
}
