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

/**
 * The doors each switch governs (STEP 1's census of the owner doors that make an ad newly visible).
 * The posting switch governs every function whose last declaration writes `'screening'` into a
 * listing's status (`screeningWriters`, found by the census itself) beside `renew_listing`, which puts
 * an ad live without review (cursor bundle C2b, Part G: INC-1395, INC-1396, INC-1397). The messages
 * switch stops every person-to-person text: the store and the two question doors (cursor-stage3-x1,
 * contract 7). The channel posts switch stops every call to a channel of ours (cursor-stage3-x3, contract 5):
 * the one claim the posting job asks before each call answers nothing while it is on.
 */
export const GOVERNED: Readonly<Record<string, readonly string[]>> = {
  posting: ["publish_listing", "edit_my_listing", "renew_listing"],
  reveals: ["reveal_listing_contact"],
  messages: ["message_store", "listing_question_ask", "listing_question_answer"],
  channel_posts: ["channel_posts_claim"],
};

/**
 * The switch the message store governs (cursor-stage3-b1). The store is not a door of the shell:
 * it answers a returned refusal `{"ok": false, "code": <the gate's code>}`, and the one gate it
 * asks first, `message_gate`, answers `paused` for this switch.
 */
export const MESSAGES_SWITCH = "messages";
export const MESSAGE_GATE = "message_gate";

/**
 * The switch the channel posts' claim governs (cursor-stage3-x3). The claim is no door of the shell:
 * the job alone runs it, and a paused claim answers no row, so nothing is called.
 */
export const CHANNEL_SWITCH = "channel_posts";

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
  return [...(match[1] ?? "").matchAll(/'([a-z_]+)'/g)].map((entry) => entry[1] ?? "");
}

/**
 * The names the table's CHECK holds after its last change: the last `ADD CONSTRAINT
 * pause_switches_switch_check CHECK (switch IN (...))` of `sql` (the migrations, in order), or the
 * names the creating file gave when no later file changed the CHECK.
 */
export function lastSwitchNames(sql: string, created: readonly string[]): string[] {
  const later = [
    ...sql.matchAll(
      /ADD\s+CONSTRAINT\s+pause_switches_switch_check\s+CHECK\s*\(\s*switch\s+IN\s*\(([^)]*)\)\s*\)/g,
    ),
  ].at(-1);
  if (later === undefined) return [...created];
  return [...(later[1] ?? "").matchAll(/'([a-z_]+)'/g)].map((entry) => entry[1] ?? "");
}

/** The first statement of a body that writes: an INSERT, UPDATE or DELETE of a table, or the legal certification. */
const FIRST_WRITE =
  /\b(?:INSERT\s+INTO|UPDATE\s+(?:public\.)?\w+\s+(?:\w+\s+)?SET|DELETE\s+FROM)\b|PERFORM\s+public\.legal_certify\(/;

/**
 * One gate call and the refusal it makes at once: `v_gate := public.message_gate(...); IF v_gate IS
 * NOT NULL THEN …`, where the store RETURNs `{ok false, code v_gate}` (since cursor-stage3-x1's
 * ruling 1, through `message_gate_answer(v_gate)`, a limit's end cut into `resets_at`) and a door on
 * the shell raises it through `message_gate_refuse(v_gate)`, whose shell takes the door's work and
 * its dial's count back.
 */
const STORE_GATE_STEP =
  /\bv_gate\s*:=\s*public\.message_gate\([^)]*\)\s*;\s*IF\s+v_gate\s+IS\s+NOT\s+NULL\s+THEN\s+(?:RETURN\s+jsonb_build_object\(\s*'ok',\s*false,\s*'code',\s*v_gate\s*\)|RETURN\s+public\.message_gate_answer\(\s*v_gate\s*\)|PERFORM\s+public\.message_gate_refuse\(\s*v_gate\s*\))\s*;\s*END\s+IF\s*;/g;

/**
 * The one gate call of the store that is no way in (cursor-stage3-sec1, contract 11): whether the
 * SELLER may write, asked before the automatic Away reply. Its refusal sends no reply and refuses
 * nobody, so it is not counted among the calls that must return at once.
 */
const SELLER_GATE_ASK =
  /\bAND\s+public\.message_gate\(\s*v_conv\.seller_id\s*,\s*v_conv\.listing_id\s*,\s*v_conv\.id\s*\)\s+IS\s+NULL\b/g;

/**
 * The store's body: every way in asks `message_gate` and returns its refusal at once, and the
 * first write (a row, or a dial's count through `rate_gate_for`) comes after the last such step;
 * the gate's body answers `paused` for the messages switch and writes nothing.
 */
export function storeProblems(fn: string, body: string, gateBody: string | undefined): string[] {
  const problems: string[] = [];
  const steps = [...body.matchAll(STORE_GATE_STEP)];
  const calls =
    (body.match(/\bpublic\.message_gate\(/g)?.length ?? 0) -
    (body.match(SELLER_GATE_ASK)?.length ?? 0);
  if (steps.length === 0 || steps.length !== calls)
    problems.push(`${fn}: not every call of ${MESSAGE_GATE} returns its refusal at once`);
  else {
    const last = steps[steps.length - 1];
    const after = (last?.index ?? 0) + (last?.[0].length ?? 0);
    const write = FIRST_WRITE.exec(body);
    const dial = /\bpublic\.rate_gate_for\(/.exec(body);
    if (write !== null && write.index < after)
      problems.push(`${fn}: writes before its last ${MESSAGE_GATE} answer`);
    if (dial !== null && dial.index < after)
      problems.push(`${fn}: spends a dial before its last ${MESSAGE_GATE} answer`);
  }
  if (gateBody === undefined) problems.push(`${MESSAGE_GATE}: no declaration`);
  else {
    if (
      !pattern`IF\\s*\\(public\\.pause_state\\(\\)\\s*->>\\s*'${MESSAGES_SWITCH}'\\)::boolean\\s+THEN\\s+RETURN\\s+'paused'\\s*;`.test(
        gateBody,
      )
    )
      problems.push(`${MESSAGE_GATE}: does not answer paused:${MESSAGES_SWITCH}`);
    if (FIRST_WRITE.test(gateBody)) problems.push(`${MESSAGE_GATE}: writes`);
  }
  return problems;
}

/**
 * A governed door's body: the switch's check, after `door_context` and before the body's first write,
 * with `paused` and the switch refused — in the plain form, or conditioned on the body's own review
 * flag (`IF v_review AND (public.pause_state() ->> 'posting')::boolean THEN …`). The refusal is
 * `PERFORM public.door_refuse('paused', '<switch>')`, or (cursor-s5-c2, INC-1451) the door's own
 * returned refusal `RETURN public.door_refused('<door>', '<dial>', 'paused:<switch>')`, which keeps
 * the dial the gate spent.
 */
export function doorProblems(fn: string, body: string, switchName: string): string[] {
  const gate = body.indexOf("door_context(");
  const ask =
    pattern`IF\\s*(?:v_[a-z_]+\\s+AND\\s+)?\\(public\\.pause_state\\(\\)\\s*->>\\s*'${switchName}'\\)::boolean\\s+THEN\\s+(?:PERFORM\\s+public\\.door_refuse\\('paused',\\s*'${switchName}'\\)|RETURN\\s+public\\.door_refused\\('${fn}',\\s*'[a-z_]+',\\s*'paused:${switchName}'\\))`.exec(
      body,
    );
  if (gate < 0) return [`${fn}: no door_context gate`];
  if (ask === null) return [`${fn}: does not refuse paused:${switchName}`];
  if (ask.index < gate) return [`${fn}: asks the ${switchName} switch before its gate`];
  const write = FIRST_WRITE.exec(body);
  if (write !== null && write.index < ask.index)
    return [`${fn}: asks the ${switchName} switch after its first write`];
  return [];
}

/** A job's claim: its first statement returns with no row while its switch is on. */
export function claimProblems(fn: string, body: string, switchName: string): string[] {
  const code = body.replace(/--[^\n]*/g, "");
  return pattern`^\\s*(?:#variable_conflict\\s+\\w+\\s+)?(?:DECLARE\\b[\\s\\S]*?)?BEGIN\\s+IF\\s*\\(public\\.pause_state\\(\\)\\s*->>\\s*'${switchName}'\\)::boolean\\s+THEN\\s+RETURN\\s*;\\s*END\\s+IF\\s*;`.test(
    code,
  )
    ? []
    : [`${fn}: does not answer nothing first while ${switchName} is paused`];
}

/** The expression a `SET` list assigns to `column`, up to the next comma at the top level. */
function assignmentOf(setList: string, column: string): string | null {
  const at = pattern`(?:^|[\\s,])${column}\\s*=\\s*`.exec(setList);
  if (at === null) return null;
  let depth = 0;
  const from = at.index + at[0].length;
  for (let i = from; i < setList.length; i += 1) {
    const ch = setList[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    else if (ch === "," && depth === 0) return setList.slice(from, i);
  }
  return setList.slice(from);
}

/**
 * The functions whose last declaration writes `'screening'` into a listing's status: an UPDATE of
 * `listings` whose SET assigns the status an expression naming it, or an INSERT into `listings` that
 * does. A body that only compares or reads the status is not a writer.
 */
export function screeningWriters(bodies: Map<string, string>): string[] {
  const writers: string[] = [];
  for (const [fn, body] of bodies)
    for (const statement of body.split(";")) {
      const update = /\bUPDATE\s+(?:public\.)?listings\b(?:\s+\w+)?\s+SET\b([\s\S]*)$/i.exec(
        statement,
      );
      const set = update?.[1]?.split(/\bWHERE\b/i)[0] ?? "";
      const status = update === null ? null : assignmentOf(set, "status");
      const insert = /\bINSERT\s+INTO\s+(?:public\.)?listings\b[\s\S]*'screening'/i.test(statement);
      if ((status?.includes("'screening'") ?? false) || insert) {
        writers.push(fn);
        break;
      }
    }
  return writers.sort();
}

/** `door_refused`'s gate codes — the codes whose refusal counts no dial — hold `paused` (INC-1396). */
export function gateCodeProblems(body: string): string[] {
  const list = /v_code\s+NOT\s+IN\s*\(([^)]*)\)/.exec(body)?.[1];
  if (list === undefined) return ["door_refused: its gate codes are not read"];
  return /'paused'/.test(list) ? [] : ["door_refused: its gate codes lack paused"];
}

/**
 * `transition_listing_core`'s move into screening is staff's: once the move is legal, a caller who is
 * not the service role and holds neither review nor enforcement is refused `reviewerOnly`, and a
 * staff caller on their own ad `ownListing` (INC-1397).
 */
export function screeningRefusalProblems(body: string): string[] {
  const staff =
    /ELSIF\s+p_new_status\s*=\s*'screening'\s+THEN[\s\S]*?IF\s+v_ok\s+AND\s+NOT\s+v_service\s+THEN\s+IF\s+NOT\s*\(\s*v_reviewer\s+OR\s+v_enforcer\s*\)\s+THEN\s+PERFORM\s+public\.door_refuse\('reviewerOnly',\s*v_row\.status\s*\|\|\s*'-screening'\)\s*;\s*END\s+IF\s*;\s*IF\s+v_owner\s+THEN\s+PERFORM\s+public\.door_refuse\('ownListing'\)/;
  return staff.test(body)
    ? []
    : ["transition_listing_core: its move into screening holds no staff refusal"];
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
  const names = created === undefined ? [] : lastSwitchNames(text, switchNames(created));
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
      else if (switchName === MESSAGES_SWITCH)
        problems.push(...storeProblems(fn, body, last.get(MESSAGE_GATE)?.body));
      else if (switchName === CHANNEL_SWITCH) problems.push(...claimProblems(fn, body, switchName));
      else problems.push(...doorProblems(fn, body, switchName));
    }
  const bodies = new Map<string, string>();
  for (const [fn, declaration] of last) bodies.set(fn, declaration.body);
  for (const fn of screeningWriters(bodies))
    if (!(GOVERNED["posting"] ?? []).includes(fn))
      problems.push(`${fn}: writes 'screening' into a listing's status and asks no posting switch`);
  const refused = last.get("door_refused")?.body;
  if (refused === undefined) problems.push("door_refused: no declaration");
  else problems.push(...gateCodeProblems(refused));
  const core = last.get("transition_listing_core")?.body;
  if (core === undefined) problems.push("transition_listing_core: no declaration");
  else problems.push(...screeningRefusalProblems(core));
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
