import { readFileSync } from "node:fs";
import { flaggedPattern, pattern } from "../lib/pattern";
import { join } from "node:path";

import { lastDeclarations } from "./migration-reader";
import { walkFiles } from "./kit";

/**
 * Cursor bundle C2a, Part C — THE INCIDENT PAUSES' CENSUS. A staff pause (`pause_switches`, set by
 * `admin_set_pause`, read by `pause_state()`) stops a thing only if the door that does the thing
 * checks it. The reading is of the migrations' last declarations (the reader every SQL census
 * shares): each governed door asks `pause_state()` for its switch and refuses
 * `door_refuse('paused', '<switch>')` after its gate (`door_context`) and before any read or write;
 * the sign-up switch is read by the one function Auth's "Before User Created" slot holds, first;
 * the hook is closed to every browser role and open to Auth's own; and the local backend turns the
 * hook on. A switch the table allows that no door, hook or census line governs is a finding.
 */

/** The doors each switch governs (STEP 1's census of the owner doors that make an ad newly visible). */
export const GOVERNED: Readonly<Record<string, readonly string[]>> = {
  posting: ["publish_listing", "renew_listing"],
  reveals: ["reveal_listing_contact"],
};

/** The switch Auth's hook reads, and the one function that hook slot holds. */
export const SIGNUPS_SWITCH = "signups";
export const SIGNUPS_HOOK = "hook_before_user_created";

/** The three names the table's CHECK holds, read from the file that creates the table. */
export function switchNames(sql: string): string[] {
  const match =
    /CREATE TABLE public\.pause_switches\s*\([\s\S]*?CHECK\s*\(\s*switch\s+IN\s*\(([^)]*)\)\s*\)/.exec(
      sql,
    );
  if (match === null) return [];
  return [...(match[1] ?? "").matchAll(/'([a-z]+)'/g)].map((entry) => entry[1] ?? "");
}

/** A governed door's body: the switch's check, after `door_context`, with `paused` and the switch refused. */
export function doorProblems(fn: string, body: string, switchName: string): string[] {
  const gate = body.indexOf("door_context(");
  const ask =
    pattern`IF\\s*\\(public\\.pause_state\\(\\)\\s*->>\\s*'${switchName}'\\)::boolean\\s+THEN\\s+PERFORM\\s+public\\.door_refuse\\('paused',\\s*'${switchName}'\\)`.exec(
      body,
    );
  if (gate < 0) return [`${fn}: no door_context gate`];
  if (ask === null) return [`${fn}: does not refuse paused:${switchName}`];
  if (ask.index < gate) return [`${fn}: asks the ${switchName} switch before its gate`];
  return [];
}

/** The hook's body: the sign-up switch is the first thing it reads, and it answers `signupsPaused` at 403. */
export function hookProblems(body: string): string[] {
  const first =
    /BEGIN\s+IF\s*\(public\.pause_state\(\)\s*->>\s*'signups'\)::boolean\s+THEN\s+RETURN\s+([\s\S]*?);/.exec(
      body,
    );
  if (first === null) return [`${SIGNUPS_HOOK}: does not ask the signups switch first`];
  const answer = first[1] ?? "";
  return /'http_code',\s*403/.test(answer) && /'message',\s*'signupsPaused'/.test(answer)
    ? []
    : [`${SIGNUPS_HOOK}: its paused answer is not 403 signupsPaused`];
}

/** The hook's last REVOKE and last GRANT across the migrations: closed to the browser, open to Auth's role. */
export function hookGrantProblems(sql: string): string[] {
  const revokes = [
    ...sql.matchAll(
      flaggedPattern(
        "g",
      )`REVOKE[^;]*ON FUNCTION public\\.${SIGNUPS_HOOK}\\(jsonb\\)\\s+FROM\\s+([^;]*);`,
    ),
  ];
  const grants = [
    ...sql.matchAll(
      flaggedPattern(
        "g",
      )`GRANT[^;]*ON FUNCTION public\\.${SIGNUPS_HOOK}\\(jsonb\\)\\s+TO\\s+([^;]*);`,
    ),
  ];
  const problems: string[] = [];
  const revoked = revokes.at(-1)?.[1] ?? "";
  for (const role of ["PUBLIC", "anon", "authenticated"])
    if (!pattern`\\b${role}\\b`.test(revoked))
      problems.push(`the hook is not revoked from ${role}`);
  const granted = (grants.at(-1)?.[1] ?? "").split(",").map((role) => role.trim());
  if (granted.length !== 1 || granted[0] !== "supabase_auth_admin")
    problems.push(
      `the hook's last grant is to ${granted.join(", ")}, not supabase_auth_admin alone`,
    );
  return problems;
}

/** The local backend's Auth config: the hook is on and names the one function. */
export function configProblems(toml: string): string[] {
  const block = /\[auth\.hook\.before_user_created\]\n([\s\S]*?)(?=\n\[|$)/.exec(toml)?.[1] ?? "";
  const problems: string[] = [];
  if (!/^enabled\s*=\s*true\s*$/m.test(block))
    problems.push("[auth.hook.before_user_created] is not enabled");
  if (
    !flaggedPattern("m")`^uri\\s*=\\s*"pg-functions://postgres/public/${SIGNUPS_HOOK}"\\s*$`.test(
      block,
    )
  )
    problems.push(`[auth.hook.before_user_created] does not name ${SIGNUPS_HOOK}`);
  return problems;
}

/** Every finding of the tree at `root`. */
export function pauseFindings(root: string): string[] {
  const migrations = walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] });
  const text = migrations.map((file) => readFileSync(file, "utf8")).join("\n");
  const created = migrations
    .map((file) => readFileSync(file, "utf8"))
    .find((sql) => /CREATE TABLE public\.pause_switches/.test(sql));
  const names = created === undefined ? [] : switchNames(created);
  const last = lastDeclarations(root);
  const problems: string[] = [];
  const known = new Set([SIGNUPS_SWITCH, ...Object.keys(GOVERNED)]);
  if (names.length === 0) problems.push("the pause_switches CHECK names no switch");
  for (const name of names)
    if (!known.has(name)) problems.push(`the switch ${name} is governed by no door`);
  for (const name of known)
    if (!names.includes(name)) problems.push(`the switch ${name} is not in the table`);
  for (const [switchName, doors] of Object.entries(GOVERNED))
    for (const fn of doors) {
      const body = last.get(fn)?.body;
      if (body === undefined) problems.push(`${fn}: no declaration`);
      else problems.push(...doorProblems(fn, body, switchName));
    }
  const hook = last.get(SIGNUPS_HOOK)?.body;
  if (hook === undefined) problems.push(`${SIGNUPS_HOOK}: no declaration`);
  else problems.push(...hookProblems(hook));
  problems.push(...hookGrantProblems(text));
  problems.push(
    ...configProblems(
      readFileSync(join(root, "scripts", "ci", "local-backend-config.toml"), "utf8"),
    ),
  );
  return problems;
}
