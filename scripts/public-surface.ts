/** DEC-310: the single grammar for migration grants and the live surface lint. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export type BrowserRole = "anon" | "authenticated" | "public";
export interface SurfaceEntry {
  name: string;
  roles: BrowserRole[];
  reason: string;
}

export function parseSurface(text: string): SurfaceEntry[] {
  // INC-443 (housekeeping turn 4): one surface, one line, one reason.
  const names = new Set<string>();
  return text.split(/\r?\n/).flatMap((line, index) => {
    if (/^\s*(?:#|$)/.test(line)) return [];
    const fields = line.split("|").map((field) => field.trim());
    const [name, roleText, reason] = fields;
    if (
      fields.length !== 3 ||
      !name ||
      !/^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)?$/.test(name) ||
      !roleText ||
      !reason
    )
      throw new Error(`public surface: malformed line ${index + 1}`);
    if (names.has(name))
      throw new Error(`public surface: repeated name ${name} on line ${index + 1}`);
    names.add(name);
    const roles: BrowserRole[] = [];
    for (const role of roleText.split(",").map((value) => value.trim())) {
      if (role !== "anon" && role !== "authenticated" && role !== "public")
        throw new Error(`public surface: invalid role on line ${index + 1}`);
      if (roles.includes(role))
        throw new Error(`public surface: repeated role on line ${index + 1}`);
      roles.push(role);
    }
    return [{ name, roles, reason }];
  });
}

/** PUBLIC privileges are inherited by both browser roles. */
export function coversRole(entry: SurfaceEntry, role: BrowserRole): boolean {
  return entry.roles.includes(role) || entry.roles.includes("public");
}

/**
 * Cursor stage 5, lane C-2 (INC-846, INC-1439; SLB-11, SLB-12) — THE CLASS OF WHAT A SIGNED-OUT
 * CALLER MAY RUN. A function a browser role may execute is `pure` (reads no table), `metered`
 * (its newest body calls `door_context` or `rate_gate`) or `bounded <n>` (one call answers at
 * most n rows, or one value for n = 1); anything larger is read only by the server. Each allowlist
 * line that grants a FUNCTION to `anon` names its class in its reason. A line whose reason begins
 * `RETIRED (` holds no grant any more (an older file's grant is revoked) and names none; a line
 * for a table names none either.
 */
const CLASS = /\bclass: (pure|metered|bounded [1-9][0-9]*)(?![\w])/;
const METER_CALL = /\b(?:door_context|rate_gate)\s*\(/;

/** What the newest declaration of a name is, as the census of the migrations reads it. */
export type DeclaredBody = { kind: "none" } | { kind: "computed" } | { kind: "body"; code: string };

/** The class a line's reason names, or null. */
export function surfaceClass(entry: SurfaceEntry): string | null {
  return CLASS.exec(entry.reason)?.[1] ?? null;
}

export function classProblems(
  entries: readonly SurfaceEntry[],
  declared: (name: string) => DeclaredBody,
): string[] {
  const problems: string[] = [];
  for (const entry of entries) {
    if (!coversRole(entry, "anon") || entry.reason.startsWith("RETIRED (")) continue;
    const body = declared(entry.name);
    if (body.kind === "none") continue;
    const named = surfaceClass(entry);
    if (named === null) {
      problems.push(`${entry.name}: an anon function line names no class`);
      continue;
    }
    if (named !== "metered") continue;
    if (body.kind === "computed")
      problems.push(`${entry.name}: class: metered, but its newest declaration is computed`);
    else if (!METER_CALL.test(body.code))
      problems.push(
        `${entry.name}: class: metered, but its newest declaration calls neither door_context nor rate_gate`,
      );
  }
  return problems;
}

/** The browser roles a grant or revoke clause names (anything else is no browser role). */
function rolesIn(text: string): BrowserRole[] {
  const roles: BrowserRole[] = [];
  for (const role of text.toLowerCase().match(/\b(?:anon|authenticated|public)\b/g) ?? [])
    if (role === "anon" || role === "authenticated" || role === "public") roles.push(role);
  return roles;
}

/**
 * Whole statements plus the existing FOREACH format-grant form (INC-443),
 * read in the file's own order (INC-1262): a GRANT opens a name for a role and
 * a later REVOKE of the same role closes it again; a REVOKE before the GRANT
 * closes nothing. A grant on a name in `dropped` (an object a later migration
 * drops) is no offender: the live lint's stale-line rule is the authority for
 * it (DEC-357).
 */
export function migrationSurfaceOffenders(
  sql: string,
  entries: SurfaceEntry[],
  dropped: ReadonlySet<string> = new Set(),
): string[] {
  // Comments become blanks of the same length, so a position means the same in both texts.
  const masked = sql.replace(/--[^\n]*/g, (comment) => " ".repeat(comment.length));
  const events: Array<{ at: number; open: boolean; name: string; roles: BrowserRole[] }> = [];
  let at = 0;
  for (const statement of masked.split(";")) {
    const grant =
      /\bgrant\s+(?:select|execute|all)\b[\s\S]*?\bon\s+(?:function\s+|table\s+|sequence\s+)?public\.([a-z0-9_]+)[\s\S]*?\bto\s+([^;]+)/i.exec(
        statement,
      );
    if (grant?.[1] && grant[2])
      events.push({ at, open: true, name: grant[1].toLowerCase(), roles: rolesIn(grant[2]) });
    const revoke =
      /\brevoke\s+(?:grant\s+option\s+for\s+)?(?:select|execute|all)\b[\s\S]*?\bon\s+(?:function\s+|table\s+|sequence\s+)?public\.([a-z0-9_]+)[\s\S]*?\bfrom\s+([^;]+)/i.exec(
        statement,
      );
    if (revoke?.[1] && revoke[2])
      events.push({ at, open: false, name: revoke[1].toLowerCase(), roles: rolesIn(revoke[2]) });
    at += statement.length + 1;
  }
  for (const loop of sql.matchAll(
    /FOREACH\s+\w+\s+IN\s+ARRAY\s+ARRAY\[([\s\S]*?)\]\s*LOOP([\s\S]*?)END\s+LOOP/gi,
  )) {
    const grant =
      /EXECUTE\s+format\s*\(\s*'\s*GRANT\s+(?:SELECT|EXECUTE|ALL)\b[^']*\bTO\s+([^']+)/i.exec(
        loop[2] ?? "",
      );
    if (!grant?.[1]) continue;
    for (const object of (loop[1] ?? "").matchAll(/'public\.([a-z0-9_]+)\s*\(/gi))
      if (object[1])
        events.push({
          at: loop.index ?? 0,
          open: true,
          name: object[1].toLowerCase(),
          roles: rolesIn(grant[1]),
        });
  }
  const opened = new Set<string>();
  for (const event of events.sort((a, b) => a.at - b.at)) {
    if (dropped.has(event.name)) continue;
    for (const role of event.roles) {
      const key = `${event.name} (${role})`;
      if (!event.open) opened.delete(key);
      else if (!entries.some((entry) => entry.name === event.name && coversRole(entry, role)))
        opened.add(key);
    }
  }
  return [...opened];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [mode, path, sqlPath, root = process.cwd()] = process.argv.slice(2);
  if (!path) throw new Error("public surface: allowlist path required");
  const entries = parseSurface(readFileSync(path, "utf8"));
  if (mode === "--parse") console.log(JSON.stringify(entries));
  else if (mode === "--migration" && sqlPath) {
    // `--migration <allowlist> <file> [<root>]`: the drops are read from <root>'s
    // migrations only when the file has an offender (the reader loads on demand,
    // so the live lint that imports this file never carries it).
    const sql = readFileSync(sqlPath, "utf8");
    const offenders = migrationSurfaceOffenders(sql, entries);
    const judged =
      offenders.length === 0
        ? offenders
        : migrationSurfaceOffenders(
            sql,
            entries,
            (await import("./conformance/migration-reader")).droppedObjects(root),
          );
    for (const offender of judged) console.log(`${sqlPath}: ${offender}`);
  } else throw new Error("public surface: use --parse or --migration");
}
