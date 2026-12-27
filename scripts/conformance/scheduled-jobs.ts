import { readFileSync } from "node:fs";
import { flaggedPattern, pattern } from "../lib/pattern";
import { basename, join } from "node:path";

import { walkFiles } from "./kit";
import { functionCodeOf, lastDeclarations, sqlCodeOf } from "./migration-reader";

/**
 * Cursor bundle C2a, Part B — THE SCHEDULED JOBS' CENSUS (the ops invariant, governance §11). Every
 * scheduled job is one row of `public.scheduled_jobs` and one cron line, and the cron line is the
 * registry's own: a `sql` job runs `SELECT public.job_run('<job>')` (which writes the run row), a
 * `route` job runs `SELECT public.job_call('<job>')`; the cron schedule is the registry's interval.
 * No function body and no CHECK names a job by a literal list: a job is added by a registry row and
 * a cron line, never by editing a list in six places. Read from the migrations in file order.
 */

export type Cron = { schedule: string; command: string };
export type Job = { kind: string; every: number };

/** The tables whose `job` column once held a literal list in a CHECK (job_runs_job_check and its two siblings). */
export const LISTED_TABLES: readonly string[] = ["job_runs", "job_leases", "job_pauses"];

/** The schedule's interval in seconds, for the three shapes the jobs use (every N minutes, hourly, daily). */
export function everySeconds(schedule: string): number | null {
  const parts = schedule.trim().split(/\s+/);
  if (parts.length !== 5 || parts.slice(2).some((part) => part !== "*")) return null;
  const [minute = "", hour = ""] = parts;
  const step = /^\*\/(\d+)$/.exec(minute);
  if (step !== null && hour === "*") return Number(step[1]) * 60;
  if (/^\d+$/.test(minute) && hour === "*") return 3600;
  if (/^\d+$/.test(minute) && /^\d+$/.test(hour)) return 86400;
  return null;
}

/** Each cron job's last state across the migrations: `cron.schedule` sets it, `cron.unschedule` removes it. */
export function cronState(files: ReadonlyArray<{ name: string; sql: string }>): Map<string, Cron> {
  const state = new Map<string, Cron>();
  const events = flaggedPattern(
    "g",
  )`cron\\.schedule\\(\\s*'([a-z0-9-]+)'\\s*,\\s*'([^']*)'\\s*,\\s*(?:'((?:[^']|'')*)'|\\$([A-Za-z_]*)\\$([\\s\\S]*?)\\$\\4\\$)\\s*\\)|cron\\.unschedule\\(\\s*'([a-z0-9-]+)'\\s*\\)`;
  for (const file of files) {
    for (const match of sqlCodeOf(file.sql).matchAll(events)) {
      const unscheduled = match[6];
      if (unscheduled !== undefined) {
        state.delete(unscheduled);
        continue;
      }
      const command = match[3] !== undefined ? match[3].replace(/''/g, "'") : (match[5] ?? "");
      state.set(match[1] ?? "", { schedule: match[2] ?? "", command });
    }
  }
  return state;
}

/** Every row of every `INSERT INTO public.scheduled_jobs` outside a proof (a `DO` block). */
function registryTuples(files: ReadonlyArray<{ name: string; sql: string }>) {
  return files.flatMap((file) =>
    [
      ...functionCodeOf(file.sql).matchAll(
        /INSERT INTO public\.scheduled_jobs\s*\([^)]*\)\s*VALUES([\s\S]*?);/g,
      ),
    ].flatMap((insert) =>
      [
        ...(insert[1] ?? "").matchAll(
          /\(\s*'([a-z0-9-]+)'\s*,\s*'(sql|route)'\s*,\s*(?:NULL|'([a-z0-9_]+)')\s*,\s*(\d+)\s*\)/g,
        ),
      ].map(([, job = "", kind = "", core, every]) => ({ job, kind, core, every: Number(every) })),
    ),
  );
}

/** The registry's rows: each job's kind and interval. */
export function registryRows(
  files: ReadonlyArray<{ name: string; sql: string }>,
): Map<string, Job> {
  return new Map(registryTuples(files).map(({ job, kind, every }) => [job, { kind, every }]));
}

/** Each sql job's core, the function the job runs, by the job's name (CF-MSG-11). */
export function registryCores(
  files: ReadonlyArray<{ name: string; sql: string }>,
): Map<string, string> {
  return new Map(
    registryTuples(files).flatMap(({ job, core }) => (core === undefined ? [] : [[job, core]])),
  );
}

/** The tables whose last event on a literal-list CHECK over `job` is its creation, not its drop. */
export function listedTables(files: ReadonlyArray<{ name: string; sql: string }>): string[] {
  const listed = new Set<string>();
  for (const file of files) {
    const code = functionCodeOf(file.sql);
    for (const table of LISTED_TABLES) {
      const create =
        pattern`CREATE TABLE (?:IF NOT EXISTS )?public\\.${table}\\s*\\(([\\s\\S]*?)\\n\\);`.exec(
          code,
        );
      if (create !== null && /CHECK\s*\(\s*job\s+IN\s*\(\s*'/.test(create[1] ?? ""))
        listed.add(table);
      if (
        pattern`ALTER TABLE public\\.${table}\\s+ADD CONSTRAINT\\s+\\w+\\s+CHECK\\s*\\(\\s*job\\s+IN\\s*\\(\\s*'`.test(
          code,
        )
      )
        listed.add(table);
      if (pattern`DROP CONSTRAINT\\s+${table}_job_check\\b`.test(code)) listed.delete(table);
    }
  }
  return [...listed].sort();
}

/** A body that names a registered job in a literal list or a comparison. */
export function literalJobUses(body: string, names: ReadonlySet<string>): string[] {
  const found: string[] = [];
  for (const match of body.matchAll(
    /\bjob\s*(?:NOT\s+)?IN\s*\(([^)]*)\)|\b(?:NOT\s+)?IN\s*\(\s*('[a-z0-9-]+'(?:\s*,\s*'[a-z0-9-]+')*)\s*\)|\bjob\s*(?:=|<>|!=)\s*'([a-z0-9-]+)'/g,
  )) {
    const text = match[1] ?? match[2] ?? match[3] ?? "";
    for (const literal of text.matchAll(/'([a-z0-9-]+)'/g))
      if (names.has(literal[1] ?? "")) found.push(literal[1] ?? "");
    if (match[3] !== undefined && names.has(match[3])) found.push(match[3]);
  }
  return [...new Set(found)].sort();
}

export type Tree = {
  cron: Map<string, Cron>;
  registry: Map<string, Job>;
  bodies: Map<string, string>;
  listed: string[];
};

/** Every finding of one tree's last state. */
export function jobFindings(tree: Tree): string[] {
  const problems: string[] = [];
  for (const [name, cron] of tree.cron) {
    const row = tree.registry.get(name);
    if (row === undefined) {
      problems.push(`cron line ${name} has no registry row`);
      continue;
    }
    const seconds = everySeconds(cron.schedule);
    if (seconds === null)
      problems.push(
        `cron line ${name}: the schedule "${cron.schedule}" is not a shape the census reads`,
      );
    else if (seconds !== row.every)
      problems.push(`cron line ${name}: every ${seconds} s, the registry says ${row.every}`);
    const want =
      row.kind === "sql" ? `SELECT public.job_run('${name}')` : `SELECT public.job_call('${name}')`;
    if (cron.command !== want)
      problems.push(`cron line ${name}: runs "${cron.command}", not "${want}"`);
  }
  for (const [name] of tree.registry)
    if (!tree.cron.has(name)) problems.push(`registry row ${name} has no cron line`);
  const names = new Set(tree.registry.keys());
  for (const [fn, body] of tree.bodies)
    for (const job of literalJobUses(body, names))
      problems.push(`${fn}: names the job ${job} by a literal`);
  for (const table of tree.listed)
    problems.push(`${table}: a CHECK still holds a literal list of jobs`);
  return problems;
}

/** The tree at `root`: the migrations in file order, read once. */
export function readTree(root: string): Tree {
  const files = walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] })
    .sort((a, b) => basename(a).localeCompare(basename(b)))
    .map((file) => ({ name: basename(file), sql: readFileSync(file, "utf8") }));
  const bodies = new Map<string, string>();
  for (const [fn, last] of lastDeclarations(root)) bodies.set(fn, last.body);
  return {
    cron: cronState(files),
    registry: registryRows(files),
    bodies,
    listed: listedTables(files),
  };
}

/**
 * Cursor stage 3 x3 (INC-1760, CF-JOB-ROWS-1) — A JOB'S ROWS FAIL ALONE. Over each function's newest
 * body, the core of a `sql` job (the registry's function and every `…_core` it hands its work to) that
 * writes inside its outermost loop holds each such write in a block of that loop with its own exception
 * part, and answers its count of failed rows: one bad row keeps nothing and the next is still done. An
 * inner loop belongs to its row. A write is an INSERT, UPDATE, DELETE or a `PERFORM public.…()`.
 */
export function unguardedRowCores(
  bodies: ReadonlyMap<string, string>,
  cores: Iterable<string>,
): string[] {
  const seen = new Set<string>();
  const next = [...cores];
  for (let name = next.pop(); name !== undefined; name = next.pop()) {
    if (seen.has(name) || !bodies.has(name)) continue;
    seen.add(name);
    // the work handed over is called outside every loop; a call inside one is a row's own helper
    let outside = bodies.get(name) ?? "";
    for (let before = ""; before !== outside; ) {
      before = outside;
      outside = outside.replace(/\bLOOP\b(?:(?!\bLOOP\b)[\s\S])*?\bEND\s+LOOP\b/gi, " ");
    }
    for (const call of outside.matchAll(/\bpublic\.([a-z0-9_]+_core)\s*\(/gi))
      next.push(call[1] ?? "");
  }

  type Frame = { kind: "loop" | "begin" | "case"; handled: boolean };
  const tokens =
    /\bEND\s+(LOOP|IF|CASE)\b|\bRAISE\s+EXCEPTION\b|\b(BEGIN|EXCEPTION|END|LOOP|CASE)\b|(\bINSERT\s+INTO\b|\bDELETE\s+FROM\b|\bUPDATE\s+(?:ONLY\s+)?(?:public\.)?[a-z0-9_]+(?:\s+(?:AS\s+)?(?!SET\b)[a-z0-9_]+)?\s+SET\b|\bPERFORM\s+public\.[a-z0-9_]+\s*\()/gi;
  const found: string[] = [];
  for (const name of [...seen].sort()) {
    const body = bodies.get(name) ?? "";
    const stack: Frame[] = [];
    // each write inside a loop, with the blocks of the outermost loop that stand around it
    const writes: Frame[][] = [];
    for (const match of body.replace(/'(?:[^']|'')*'/g, "''").matchAll(tokens)) {
      const [, ending, word, write] = match;
      if (ending !== undefined) {
        if (ending.toUpperCase() !== "IF") stack.pop();
      } else if (write !== undefined) {
        const outer = stack.findIndex((frame) => frame.kind === "loop");
        if (outer < 0) continue;
        const inner = stack.findIndex((frame, at) => at > outer && frame.kind === "loop");
        const own = stack.slice(outer + 1, inner < 0 ? stack.length : inner);
        writes.push(own.filter((frame) => frame.kind === "begin" && !frame.handled));
      } else if (word !== undefined) {
        const upper = word.toUpperCase();
        if (upper === "BEGIN") stack.push({ kind: "begin", handled: false });
        else if (upper === "LOOP") stack.push({ kind: "loop", handled: false });
        else if (upper === "CASE") stack.push({ kind: "case", handled: false });
        else if (upper === "END") stack.pop();
        else {
          const block = stack.at(-1);
          if (block !== undefined) block.handled = true;
        }
      }
    }
    if (writes.length === 0) continue;
    const held = writes.every((blocks) => blocks.some((block) => block.handled));
    if (!held || !/'failed'/.test(body)) found.push(name);
  }
  return found;
}
