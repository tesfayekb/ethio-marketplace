import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { AUDIT_EXCEPTIONS_FILE, parseExceptions, type AuditException } from "./audit-exceptions";
import { CLIENT_RECORD } from "./client-record.mjs";

/**
 * DEC-531 — THE ABSENCE STEP of a build-only audit hold. A line of scripts/audit-exceptions.txt that
 * carries `build-only <package>` may run up to BUILD_ONLY_CEILING_DAYS (scripts/audit-exceptions.ts)
 * only while the build proves the package is in nothing a visitor downloads and nothing the server
 * runs. This step runs in the job that builds (ci.yml's `build-and-check`, after `Build`): it reads
 * the build's two module records, written by scripts/chunk-modules-plugin.mjs beside — never under
 * — a served folder:
 *
 *   dist/.chunk-modules.json          the client's chunks (what visitors download)
 *   dist/.chunk-modules-server.json   the server's chunks, `ssr/<file>` and `nitro/<file>`
 *
 * and fails, naming the package and the chunk, when any module key sits under
 * `node_modules/<package>/`. A record that is missing or unreadable fails: absence is never assumed
 * from silence. The dependency gate (scripts/audit-gate.sh) does not build, so it cannot run this.
 */

// The client record's path is client-record.mjs's one spelling (cursor bundle C4, E5).
export { CLIENT_RECORD };
export const SERVER_RECORD = "dist/.chunk-modules-server.json";

/** An exception held build-only: its package is named, so a reader never defaults it. */
export type BuildOnlyHold = AuditException & { buildOnly: string };

/** The holds among `exceptions` that carry a build-only package. */
export function buildOnlyHolds(exceptions: AuditException[]): BuildOnlyHold[] {
  return exceptions.flatMap((exception) =>
    exception.buildOnly === undefined ? [] : [{ ...exception, buildOnly: exception.buildOnly }],
  );
}

export type ModuleRecord = { name: string; path: string; text: string | undefined };

/** The chunks of one record whose modules include a key under `node_modules/<pkg>/`. */
export function chunksHolding(record: Record<string, string[]>, pkg: string): string[] {
  const prefix = `node_modules/${pkg}/`;
  return Object.entries(record)
    .filter(([, keys]) => keys.some((key) => key.startsWith(prefix)))
    .map(([chunk]) => chunk)
    .sort();
}

function parseRecord(text: string): Record<string, string[]> | undefined {
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
    const record: Record<string, string[]> = {};
    for (const [chunk, keys] of Object.entries(value)) {
      if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) return undefined;
      record[chunk] = keys.map(String);
    }
    return record;
  } catch {
    return undefined;
  }
}

/**
 * One problem per build-only hold that the build does not prove absent, and one per record that
 * cannot be read. `lines` is the exception list's text, `today` an ISO day (UTC).
 */
export function absenceProblems(lines: string, today: string, records: ModuleRecord[]): string[] {
  const { exceptions, problems } = parseExceptions(lines, today);
  const holds = buildOnlyHolds(exceptions);
  const out = [...problems];
  if (holds.length === 0) return out;
  for (const { name, path, text } of records) {
    const record = text === undefined ? undefined : parseRecord(text);
    if (record === undefined) {
      out.push(
        `the ${name} module record ${path} is ${text === undefined ? "missing" : "unreadable"}: the build-only holds (${holds.map((hold) => hold.id).join(", ")}) cannot be proven absent (DEC-531)`,
      );
      continue;
    }
    for (const hold of holds) {
      const pkg = hold.buildOnly;
      for (const chunk of chunksHolding(record, pkg))
        out.push(
          `${hold.id} is held build-only for ${pkg}, but the ${name} build holds node_modules/${pkg}/ in chunk ${chunk}: the hold's reason is gone, so the advisory must be patched or the line removed (DEC-531)`,
        );
    }
  }
  return out;
}

/** The step's call: reads the list and the records from `root`; exit 1 with an `::error::` per problem. */
export function main(root = ".", today = new Date().toISOString().slice(0, 10)): number {
  const read = (path: string): string | undefined =>
    existsSync(`${root}/${path}`) ? readFileSync(`${root}/${path}`, "utf8") : undefined;
  const list = read(AUDIT_EXCEPTIONS_FILE);
  if (list === undefined) {
    console.error(`::error::${AUDIT_EXCEPTIONS_FILE} is missing; the absence step reads it there.`);
    return 1;
  }
  const problems = absenceProblems(list, today, [
    { name: "client", path: CLIENT_RECORD, text: read(CLIENT_RECORD) },
    { name: "server", path: SERVER_RECORD, text: read(SERVER_RECORD) },
  ]);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`::error::${problem}`);
    return 1;
  }
  const holds = buildOnlyHolds(parseExceptions(list, today).exceptions);
  console.log(
    holds.length === 0
      ? "No build-only audit holds."
      : `Build-only audit holds proven absent from the client and server records: ${holds
          .map((hold) => `${hold.id} (${hold.buildOnly})`)
          .join(", ")}.`,
  );
  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main();
}
