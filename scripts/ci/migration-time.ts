/**
 * INC-1523 (cursor-stage2-b3, ruling 2) — THE TIME OF A MIGRATION FILE ON db:proof's STACK.
 *
 * A proof sized for the throwaway stack ran past ethio-staging's two-minute statement timeout:
 * a file never timed against the shared databases' limit. `bun run db:proof` now applies every
 * not-yet-applied file of this lane or later ONE AT A TIME, times each, and fails a file that takes
 * more than LIMIT_SECONDS, naming the file and its time (scripts/db-proof.sh calls the two commands
 * below; the test DBP-30 in scripts/conformance/db-proof.test.ts proves the judgement).
 *
 * A file's stamp is the version its own mark inserts into `migration_marks` (the last such line of
 * the file), or its file name's version when it marks nothing. A file whose stamp is under the floor
 * is a landed file, judged as it stands: never timed.
 *
 *   bun scripts/ci/migration-time.ts held <migrations dir> <applied versions file>
 *       the names to apply one at a time: from the first not-yet-applied file at or above the floor,
 *       every not-yet-applied file, in apply order, one per line.
 *   bun scripts/ci/migration-time.ts judge <timings file> <migrations dir>
 *       each line `<file name> <seconds>`; exits 1, naming each file over the limit and its time.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The stamp of the lane's last file; a file whose stamp is under it is judged as it stands. */
export const FLOOR_STAMP = "20261207130000";

/** The most seconds one file may take to apply on db:proof's stack. */
export const LIMIT_SECONDS = 30;

const MARK = /migration_marks\s*\(\s*version\s*\)\s*VALUES\s*\(\s*'(\d{14})'/gi;

/** A file's stamp: its own mark's version, else the version its name starts with. */
export function stampOf(name: string, text: string): string {
  const marks = [...text.matchAll(MARK)];
  const last = marks.at(-1)?.[1];
  return last ?? name.split("_", 1)[0] ?? name;
}

export type Timing = { name: string; seconds: number };

/** The files over the limit that the floor does not exempt, each as the sentence db:proof prints. */
export function slowFindings(
  timings: readonly Timing[],
  read: (name: string) => string,
  floor: string = FLOOR_STAMP,
  limit: number = LIMIT_SECONDS,
): string[] {
  return timings.flatMap(({ name, seconds }) =>
    stampOf(name, read(name)) >= floor && seconds > limit
      ? [`${name} took ${seconds} s to apply, over the ${limit} s limit (INC-1523, DBP-30)`]
      : [],
  );
}

/** The not-yet-applied files from the first one at or above the floor, in apply order. */
export function heldNames(
  names: readonly string[],
  applied: ReadonlySet<string>,
  read: (name: string) => string,
  floor: string = FLOOR_STAMP,
): string[] {
  const pending = [...names].sort().filter((name) => !applied.has(name.split("_", 1)[0] ?? name));
  const first = pending.findIndex((name) => stampOf(name, read(name)) >= floor);
  return first < 0 ? [] : pending.slice(first);
}

/** The timings file's lines (`<name> <seconds>`); a malformed line is an error, never skipped. */
export function parseTimings(text: string): Timing[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const [name, seconds, extra] = line.trim().split(/\s+/);
      const value = Number(seconds);
      if (!name || extra !== undefined || seconds === undefined || !Number.isFinite(value)) {
        throw new Error(`migration-time: not a timing line: ${line}`);
      }
      return { name, seconds: value };
    });
}

function run(argv: readonly string[]): number {
  const [command, first, second] = argv;
  if (command === "held" && first !== undefined && second !== undefined) {
    const names = readdirSync(first).filter((name) => name.endsWith(".sql"));
    const applied = new Set(readFileSync(second, "utf8").split(/\s+/).filter(Boolean));
    const held = heldNames(names, applied, (name) => readFileSync(join(first, name), "utf8"));
    if (held.length > 0) console.log(held.join("\n"));
    return 0;
  }
  if (command === "judge" && first !== undefined && second !== undefined) {
    const timings = parseTimings(readFileSync(first, "utf8"));
    const findings = slowFindings(timings, (name) => readFileSync(join(second, name), "utf8"));
    for (const finding of findings) console.log(finding);
    return findings.length === 0 ? 0 : 1;
  }
  console.error("usage: migration-time.ts held <dir> <applied file> | judge <timings file> <dir>");
  return 2;
}

if (import.meta.main) process.exit(run(process.argv.slice(2)));
