import { WRITTEN_TABLE } from "./chain";
import { doorContextCall, literalOf } from "./door-context";
import { argumentSpan, splitTopLevel } from "./identity";

/** The readers of the permission register's judge: a body's literal permission asks, its own gate, its writes, a name's subject (cursor bundle C9). */

/** The subject words a reader's name can say, with the resource whose rows each names (the prototype's list). */
export const WORDS: ReadonlyArray<readonly [string, string]> = [
  ["name_check", "name_checks"],
  ["attribute", "attributes"],
  ["language", "languages"],
  ["market", "markets"],
  ["job", "operations"],
  ["pause", "operations"],
  ["role", "roles"],
  ["audit", "audit_logs"],
  ["error", "errors"],
  ["legal", "legal"],
  ["location", "locations"],
  ["countr", "countries"],
  ["categor", "categories"],
  ["translation", "translations"],
  ["translator", "translations"],
  ["listing", "listings"],
  ["photo", "listings"],
  ["screening", "listings"],
  ["report", "listings"],
  ["ai_", "services"],
  ["monetisation", "packages"],
  ["user", "profiles"],
  ["impersonat", "impersonation"],
];

/** A name that says an act, and the actions its permission may then carry (the prototype's list). */
export const VERBS: ReadonlyArray<readonly [string, ReadonlySet<string>]> = [
  ["delete", new Set(["delete"])],
  ["create", new Set(["create"])],
  ["upsert", new Set(["create"])],
  ["import", new Set(["import"])],
];

/** A literal permission a body asks: the function that asks and `resource:action`. */
export type PermissionAsk = { fn: string; permission: string };

const ASKING_CALL =
  /\b(has_permission(?:_core|_scoped|_scoped_core)?|require_step_up_if_needed)\s*\(/gi;
const QUOTED = /^'([a-z_][a-z0-9_]*)'(?:::\w+)?$/;

/** The functions that ARE the mechanism: their own bodies ask by variable, never a door's permission. */
export const MECHANISM = new Set([
  "has_permission",
  "has_permission_core",
  "has_permission_scoped",
  "has_permission_scoped_core",
  "door_context",
  "staff_session_holds",
  "my_permission_answer",
  "require_step_up_if_needed",
]);

/** Every literal `has_permission…(uid, 'resource', 'action'…)` and `require_step_up_if_needed('resource', 'action')` of a body. */
export function literalAsks(body: string): PermissionAsk[] {
  const asks: PermissionAsk[] = [];
  for (const match of body.matchAll(ASKING_CALL)) {
    const fn = (match[1] ?? "").toLowerCase();
    const open = (match.index ?? 0) + match[0].length - 1;
    const { close } = argumentSpan(body.slice(open));
    const args = splitTopLevel(body.slice(open + 1, open + close));
    const [resource, action] = fn === "require_step_up_if_needed" ? args : args.slice(1);
    const res = QUOTED.exec(resource ?? "")?.[1];
    const act = QUOTED.exec(action ?? "")?.[1];
    if (res !== undefined && act !== undefined) asks.push({ fn, permission: `${res}:${act}` });
  }
  return asks;
}

/** The `resource:action` of every `door_context` call of a body that names one (the gate of its own body). */
export function gatePermissions(body: string): string[] {
  const found: string[] = [];
  for (let rest = body; ; ) {
    const call = doorContextCall(rest);
    if (call === null) break;
    const resource = literalOf(call[1]);
    const action = literalOf(call[2]);
    if (resource !== null && action !== null) found.push(`${resource}:${action}`);
    rest = rest.slice(rest.search(/\bdoor_context\s*\(/) + 1);
  }
  return found;
}

/** The tables a body writes among `tables`, by the walk's own pattern. */
export function writtenTables(text: string, tables: ReadonlySet<string>): string[] {
  const written = new Set<string>();
  for (const match of text.matchAll(WRITTEN_TABLE)) {
    const table = (match[1] ?? "").toLowerCase();
    if (tables.has(table)) written.add(table);
  }
  return [...written];
}

/** The resource a reader's name says (the first subject word decides), or null when it names none. */
export function subjectOf(door: string): string | null {
  const found = WORDS.filter(([word]) => door.includes(word))
    .map(([word, resource]) => ({ at: door.indexOf(word), resource }))
    .sort((a, b) => a.at - b.at || a.resource.localeCompare(b.resource));
  return found[0]?.resource ?? null;
}
