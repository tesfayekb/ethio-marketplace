import { readFileSync } from "node:fs";
import { join } from "node:path";

import { callableBy, type Catalogue, type CatalogueFunction } from "../doors/catalogue";
import { flaggedPattern, pattern } from "../lib/pattern";
import { walkFiles } from "./kit";
import { sqlCodeOf } from "./migration-reader";

/**
 * Stage 3 b1 (THE SYSTEM header's CONFORMANCE GUARD) — THE CONVERSATIONS STORE'S CENSUS. A message
 * between two people is stored once, by one function, after one gate; and read only by the two
 * people in it. The reading is of the migrations' last declarations through the door catalogue (the
 * reader every SQL census of a function's body and grants shares):
 *
 * - CF-MSG-1: only `message_store` inserts into `messages` and `conversations`;
 * - CF-MSG-2: no function that writes either table (insert, update or delete) is executable by a
 *   browser role (`anon`, `authenticated`, or PUBLIC, which an unrevoked function holds);
 * - CF-MSG-3: every function a browser role can execute that reads `messages` filters by the
 *   caller's own party row — `conversation_parties` compared on `user_id` with the caller's id from
 *   the door shell (`v_uid`, `v_ctx.uid`) or `auth.uid()`, never an id the caller passes in;
 *   A staff member is no party: a staff door (`door_context('staff'…)`) reads `messages` for a
 *   message's place, state and counts, and its words are CF-MSG-14's;
 * - CF-MSG-14 (cursor-stage3-x2, contract 6): no function a browser role can execute reads the `body`
 *   of `messages` but the two parties' own doors and `admin_conversation_open`, the one door that
 *   answers a staff member a conversation's words, after its reason and its log row;
 * - CF-MSG-4: the working limit of a message's body is one number — the `message_body_limit()` the
 *   store enforces and the `MESSAGE_BODY_LIMIT` the send route's rules check first;
 * - CF-MSG-5 (task b2): only `screening_apply` and `message_fallback` set a message's `state`;
 * - CF-MSG-6 (task b2): while the `message` kind is built, every kind-switched screening function's
 *   last declaration answers it;
 * - CF-MSG-15 (cursor-stage3-x2, contract 9): every conversation door, and the store and its gate,
 *   ask `conversation_side` or `acts_for`, and none compares the caller with the seller itself;
 * - CF-MSG-16 (cursor-stage3-x2, contract 12): the store moves a seen or archive mark only where
 *   the message's kind is not `auto`;
 * - CF-MSG-17 (cursor-stage3-x3, contract 7): one function erases, `conversations_erase_core`: no
 *   other deletes from `conversations` or `messages`.
 *
 * The tables are the three of contract 2; `conversation_parties` is written by the two owner doors
 * (the caller's own seen mark and archive time) and is not one of the two tables CF-MSG-1 and
 * CF-MSG-2 close.
 */

export const STORE_FUNCTION = "message_store";
export const LIMIT_FUNCTION = "message_body_limit";
/** The one function that erases a conversation with its messages and its people's marks (CF-MSG-17). */
export const ERASE_FUNCTION = "conversations_erase_core";

export type Finding = { file: string; line: number; what: string };

const STORE_TABLES = /(?:messages|conversations)/;
const TABLE_NAME = pattern`(?:public\\.)?"?(${STORE_TABLES})"?`;

const INSERT_INTO = flaggedPattern("gi")`\\bINSERT\\s+INTO\\s+${TABLE_NAME}\\b`;
const UPDATE_OF = flaggedPattern(
  "gi",
)`\\bUPDATE\\s+(?:ONLY\\s+)?${TABLE_NAME}(?:\\s+(?:AS\\s+)?\\w+)?\\s+SET\\b`;
const DELETE_FROM = flaggedPattern("gi")`\\bDELETE\\s+FROM\\s+(?:ONLY\\s+)?${TABLE_NAME}\\b`;
const READS_MESSAGES = flaggedPattern("i")`\\b(?:FROM|JOIN)\\s+(?:public\\.)?"?messages"?\\b`;

/** The party row filtered on the caller: the table, then `user_id =` the caller's own id. */
const PARTY_FILTER =
  /\bconversation_parties\b[\s\S]*?\buser_id\s*=\s*(?:v_uid\b|v_ctx\.uid\b|auth\.uid\s*\(\s*\))/i;

/** The tables a body inserts into, among the two the store owns. */
export function insertsOf(body: string): string[] {
  return [...new Set([...body.matchAll(INSERT_INTO)].map((hit) => (hit[1] ?? "").toLowerCase()))];
}

/** The tables a body writes (insert, update or delete), among the two the store owns. */
export function writesOf(body: string): string[] {
  const hits = [INSERT_INTO, UPDATE_OF, DELETE_FROM].flatMap((form) => [...body.matchAll(form)]);
  return [...new Set(hits.map((hit) => (hit[1] ?? "").toLowerCase()))].sort();
}

/** CF-MSG-17 over a catalogue: every function but the eraser that deletes from one of the two tables. */
export function eraserFindings(catalogue: Catalogue): Finding[] {
  const findings: Finding[] = [];
  for (const fn of catalogue.functions.values()) {
    if (fn.name === ERASE_FUNCTION) continue;
    const tables = new Set(
      [...sqlCodeOf(fn.body).matchAll(DELETE_FROM)].map((hit) => (hit[1] ?? "").toLowerCase()),
    );
    for (const table of [...tables].sort())
      findings.push({
        file: fn.file,
        line: fn.line,
        what: `${fn.name} deletes from ${table}; only ${ERASE_FUNCTION} may`,
      });
  }
  return findings;
}

/** Whether a body reads `messages` and, if it does, whether it filters by the caller's party row. */
export function readsMessages(body: string): boolean {
  return READS_MESSAGES.test(body);
}

export function filtersByCallersParty(body: string): boolean {
  return PARTY_FILTER.test(body);
}

/** The one door that answers a staff member a message's words (CF-MSG-14). */
export const READING_DOOR = "admin_conversation_open";
/** The service-only functions that answer a message's words: a door a browser runs calls none of them. */
export const WORD_FUNCTIONS: readonly string[] = [
  "age_item",
  "age_words_next",
  "minor_check_claim",
  "minor_check_claim_core",
  "minor_appeal_claim",
  "minor_appeal_claim_core",
  "screening_material",
];
const STAFF_GATE = /\bdoor_context\s*\(\s*'staff(?:-reader)?'/i;
const MESSAGES_ALIAS = flaggedPattern(
  "gi",
)`\\b(?:FROM|JOIN)\\s+(?:public\\.)?"?messages"?(?:\\s+(?:AS\\s+)?(\\w+))?`;
const MESSAGES_ROW = flaggedPattern("gi")`\\b(\\w+)\\s+(?:public\\.)?"?messages"?%ROWTYPE`;
const NOT_AN_ALIAS = /^(?:where|on|using|join|left|inner|order|group|limit|for|union|set)$/i;

/** Whether a body reads a message's words: `alias.body`, a bare `body` beside an unaliased table, a row variable's `body`, a whole row, or a call of a function that answers them. */
export function readsMessageWords(body: string): boolean {
  if (WORD_FUNCTIONS.some((name) => flaggedPattern("i")`\\b${name}\\s*\\(`.test(body))) return true;
  const holders = [...body.matchAll(MESSAGES_ROW)].map((hit) => hit[1] ?? "");
  for (const hit of body.matchAll(MESSAGES_ALIAS)) {
    const alias = hit[1] ?? "";
    if (alias === "" || NOT_AN_ALIAS.test(alias)) {
      if (/(?<![\w.])body\b/i.test(body)) return true;
      holders.push("messages");
    } else holders.push(alias);
  }
  // a derived table that hands the whole row on (`SELECT x.* FROM messages x`), its `body` read outside it
  if (
    /\w\.body\b/i.test(body) &&
    holders.some((name) => flaggedPattern("i")`\\b${name}\\.\\*`.test(body))
  )
    return true;
  return holders.some((name) =>
    flaggedPattern("i")`\\b${name}\\.body\\b|\\bto_jsonb?\\s*\\(\\s*${name}\\s*\\)`.test(body),
  );
}

function browserCallable(fn: CatalogueFunction): boolean {
  return callableBy(fn, "anon") || callableBy(fn, "authenticated");
}

/** CF-MSG-1, CF-MSG-2 and CF-MSG-3 over a catalogue (the real tree's, or a planted one). */
export function storeFindings(catalogue: Catalogue): Finding[] {
  const findings: Finding[] = [];
  for (const fn of catalogue.functions.values()) {
    const at = { file: fn.file, line: fn.line };
    for (const table of insertsOf(fn.body)) {
      if (fn.name !== STORE_FUNCTION)
        findings.push({
          ...at,
          what: `${fn.name} inserts into ${table}; only ${STORE_FUNCTION} may`,
        });
    }
    if (browserCallable(fn)) {
      const written = writesOf(fn.body);
      if (written.length > 0)
        findings.push({
          ...at,
          what: `${fn.name} writes ${written.join(" and ")} and a browser role can execute it`,
        });
      const staff = STAFF_GATE.test(fn.body);
      if (staff && fn.name !== READING_DOOR && readsMessageWords(fn.body))
        findings.push({
          ...at,
          what: `${fn.name} reads a message's words for a staff member; only ${READING_DOOR} may`,
        });
      if (!staff && readsMessages(fn.body) && !filtersByCallersParty(fn.body))
        findings.push({
          ...at,
          what: `${fn.name} reads messages for a browser role without filtering by the caller's party row`,
        });
    }
  }
  return findings.sort(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.what.localeCompare(b.what),
  );
}

/** The conversation doors the brief names beside those that take `p_conversation` (contract 9). */
export const PARTY_DOORS: readonly string[] = [
  "listing_question_answer",
  "my_listing_questions",
  "my_unseen",
];
/** The server's two store functions, which take the caller as `p_sender`. */
const SERVER_PARTY_FUNCTIONS: readonly string[] = ["message_gate", STORE_FUNCTION];
const ASKS_PARTY = /\b(?:conversation_side|acts_for)\s*\(/i;
const CALLER = /v_uid\b|v_ctx\.uid\b|auth\.uid\s*\(\s*\)|p_sender\b/;
const SELLER = /\b(?:c|v_conv)\.seller_id\b/;
const COMPARED = /\s*(?:=|<>|IS\s+(?:NOT\s+)?DISTINCT\s+FROM)\s*/;
const BARE_SELLER = flaggedPattern(
  "i",
)`${SELLER}${COMPARED}${CALLER}|${CALLER}${COMPARED}${SELLER}`;

/** CF-MSG-15: every conversation door asks the party function, never compares the caller with the seller itself. */
export function partyFindings(catalogue: Catalogue): Finding[] {
  const findings: Finding[] = [];
  for (const fn of catalogue.functions.values()) {
    const taken = fn.argNames.includes("p_conversation") || PARTY_DOORS.includes(fn.name);
    const server = SERVER_PARTY_FUNCTIONS.includes(fn.name);
    const code = sqlCodeOf(fn.body);
    if (!server && (!taken || !browserCallable(fn) || STAFF_GATE.test(fn.body))) continue;
    const at = { file: fn.file, line: fn.line };
    if (!ASKS_PARTY.test(code))
      findings.push({ ...at, what: `${fn.name} takes a conversation and asks no party function` });
    if (BARE_SELLER.test(code))
      findings.push({ ...at, what: `${fn.name} compares the caller with the seller itself` });
  }
  return findings;
}

const BLOCKS =
  /\bEND\s+IF\b|\b(?:ELSE)?IF\b[^;]*?\bTHEN\b|\bELSIF\b[^;]*?\bTHEN\b|\bUPDATE\s+(?:public\.)?conversation_parties\b[^;]*;/gi;
const NOT_AUTO = /\bp_kind\s*<>\s*'auto'/i;
const MOVES_MARKS = /\bSET\b[^;]*\b(?:last_seen_seq|archived_at)\b\s*=/i;

/** CF-MSG-16: in the store, a seen or archive mark moves only where the message is not automatic. */
export function autoMarkFindings(catalogue: Catalogue): Finding[] {
  const findings: Finding[] = [];
  for (const fn of catalogue.functions.values()) {
    if (fn.name !== STORE_FUNCTION) continue;
    const open: string[] = [];
    for (const hit of sqlCodeOf(fn.body).matchAll(BLOCKS)) {
      const token = hit[0];
      if (/^END\s+IF/i.test(token)) open.pop();
      else if (/^ELSIF/i.test(token)) open.splice(-1, 1, token);
      else if (/^(?:ELSE)?IF/i.test(token)) open.push(token);
      else if (MOVES_MARKS.test(token) && !open.some((condition) => NOT_AUTO.test(condition)))
        findings.push({
          file: fn.file,
          line: fn.line,
          what: `${fn.name} moves a seen or archive mark for an automatic message`,
        });
    }
  }
  return findings;
}

/** The number `message_body_limit()` returns: the `SELECT <n>` of its last declaration's body. */
export function sqlLimitOf(catalogue: Catalogue): number | undefined {
  const fn = [...catalogue.functions.values()].find((entry) => entry.name === LIMIT_FUNCTION);
  const match = fn === undefined ? null : /^\s*SELECT\s+(\d+)\s*;?\s*$/i.exec(fn.body);
  return match === null ? undefined : Number(match[1]);
}

/** The number the rules module's `MESSAGE_BODY_LIMIT` is declared as, read from its text. */
export function ruleLimitOf(rulesText: string): number | undefined {
  const match = /export\s+const\s+MESSAGE_BODY_LIMIT\s*=\s*(\d+)\s*;/.exec(rulesText);
  return match === null ? undefined : Number(match[1]);
}

/** CF-MSG-4: the two numbers exist and are equal. */
export function limitProblems(
  sqlLimit: number | undefined,
  ruleLimit: number | undefined,
): string[] {
  if (sqlLimit === undefined) return [`${LIMIT_FUNCTION}() is not a bare SELECT of one number`];
  if (ruleLimit === undefined) return ["MESSAGE_BODY_LIMIT is not a literal number in rules.ts"];
  return sqlLimit === ruleLimit
    ? []
    : [`${LIMIT_FUNCTION}() answers ${sqlLimit} and MESSAGE_BODY_LIMIT is ${ruleLimit}`];
}

/**
 * Cursor stage 3 b2 — CF-MSG-5: a message is delivered or hidden by the judge's apply door and by the
 * fallback, and by nothing else. On the last declarations, only these set a message's `state` (an
 * update of `messages` whose SET list assigns `state`, or an insert whose column list names it).
 * `message_store` is the third by THE STORE'S NAMED RULE (cursor-stage3-x1, contract 6; ruling 1):
 * only `message_starter_answer`'s answers (kind auto) are stored delivered and skip the judge; every
 * other, the Away reply too, is `pending`.
 */
export const STATE_WRITERS: readonly string[] = [
  "message_fallback",
  "message_store",
  "screening_apply",
];

const UPDATE_MESSAGES = flaggedPattern(
  "gi",
)`\\bUPDATE\\s+(?:ONLY\\s+)?(?:public\\.)?"?messages"?(?:\\s+(?:AS\\s+)?\\w+)?\\s+SET\\b([\\s\\S]*?)(?:\\bWHERE\\b|\\bFROM\\b|\\bRETURNING\\b|;|$)`;
const INSERT_MESSAGES_COLUMNS = flaggedPattern(
  "gi",
)`\\bINSERT\\s+INTO\\s+(?:public\\.)?"?messages"?\\s*\\(([^)]*)\\)`;
/** An assignment to the column `state` in a SET list: the list's first item or one after a comma. */
const ASSIGNS_STATE = /(?:^|,)\s*state\s*=(?!=)/i;
const NAMES_STATE = /\bstate\b/i;

/** Whether a body sets a message's `state` (CF-MSG-5): an update's SET list, or an insert's columns. */
export function setsMessageState(body: string): boolean {
  for (const hit of body.matchAll(UPDATE_MESSAGES))
    if (ASSIGNS_STATE.test(hit[1] ?? "")) return true;
  for (const hit of body.matchAll(INSERT_MESSAGES_COLUMNS))
    if (NAMES_STATE.test(hit[1] ?? "")) return true;
  return false;
}

/** CF-MSG-5 over a catalogue: every function that sets a message's state but the two writers. */
export function stateFindings(catalogue: Catalogue): Finding[] {
  const findings: Finding[] = [];
  for (const fn of catalogue.functions.values()) {
    if (setsMessageState(fn.body) && !STATE_WRITERS.includes(fn.name))
      findings.push({
        file: fn.file,
        line: fn.line,
        what: `${fn.name} sets a message's state; only ${STATE_WRITERS.slice(0, -1).join(", ")} and ${STATE_WRITERS.at(-1)} may`,
      });
  }
  return findings.sort(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.what.localeCompare(b.what),
  );
}

/**
 * CF-MSG-6: the pipeline's kind-switched functions answer the `message` kind. The closed list is
 * the MECHANISM line's functions that branch on the item's kind (`screening_fingerprint` and
 * `screening_record` are kind-free: they hash and record whatever material the claim gave); every
 * other `screening_*` function whose last declaration names the `listing` kind must name `message`
 * too, unless it is ad-only by design — the ad's appeal and ask checks, the ad's entry and the
 * queueing of ads with no job, which a message has no path to (a message's or a question's appeal is checked by its own door,
 * `appeal_strike`, cursor-stage3-x1 ruling 1, and closed by `screening_appeal_close_core`).
 */
export const KIND_FUNCTIONS: readonly string[] = [
  "screening_appeal_close_core",
  "screening_apply",
  "screening_claim",
  "screening_enqueue",
  "screening_gate",
  "screening_item_country",
  "screening_material",
  "screening_person_verdict",
];
export const AD_ONLY_FUNCTIONS: readonly string[] = [
  "screening_appeal_check",
  "screening_ask_check",
  "screening_listing_entry",
  // cursor-s2f1: queues the ads that have no job; a message's job is made with the message
  "screening_unread_core",
];

/**
 * The kind named in a branch: compared (`= 'message'`, `<> 'message'`, `IS DISTINCT FROM 'message'` —
 * the door that allows two kinds refuses any other by naming both), a CASE arm, in a list or in an array.
 */
const NAMES_MESSAGE_KIND =
  /(?:=|<>|!=|\bWHEN\b|\bIS\s+(?:NOT\s+)?DISTINCT\s+FROM|\bIN\s*\((?:[^)]*,)?|\bARRAY\s*\[(?:[^\]]*,)?)\s*'message'|'message'\s*(?:=|<>|!=)/i;
const NAMES_LISTING_KIND = /'listing'/;

/** The kinds a set of migration files leave built: the last `UPDATE screening_kinds SET built` of each. */
export function builtKindsOf(files: ReadonlyArray<{ name: string; sql: string }>): string[] {
  const built = new Map<string, boolean>();
  const SET_BUILT = flaggedPattern(
    "gi",
  )`\\bUPDATE\\s+(?:public\\.)?screening_kinds\\s+SET\\s+built\\s*=\\s*(true|false)\\s+WHERE\\s+kind\\s*=\\s*'([a-z_]+)'`;
  for (const file of [...files].sort((a, b) => a.name.localeCompare(b.name)))
    for (const hit of file.sql.matchAll(SET_BUILT))
      built.set(hit[2] ?? "", (hit[1] ?? "").toLowerCase() === "true");
  return [...built]
    .filter(([, value]) => value)
    .map(([kind]) => kind)
    .sort();
}

/** CF-MSG-6 over a catalogue, when the `message` kind is built (a kind not built need not be answered). */
export function kindFindings(catalogue: Catalogue, messageBuilt: boolean): Finding[] {
  if (!messageBuilt) return [];
  const findings: Finding[] = [];
  const byName = new Map<string, CatalogueFunction[]>();
  for (const fn of catalogue.functions.values())
    byName.set(fn.name, [...(byName.get(fn.name) ?? []), fn]);
  for (const name of KIND_FUNCTIONS) {
    const declared = byName.get(name) ?? [];
    if (declared.length === 0)
      findings.push({ file: "(catalogue)", line: 0, what: `${name} is not declared` });
    for (const fn of declared)
      if (!NAMES_MESSAGE_KIND.test(fn.body))
        findings.push({
          file: fn.file,
          line: fn.line,
          what: `${name} switches on the item's kind and its last declaration does not answer 'message'`,
        });
  }
  for (const [name, declared] of byName) {
    if (!name.startsWith("screening_") || KIND_FUNCTIONS.includes(name)) continue;
    if (AD_ONLY_FUNCTIONS.includes(name)) continue;
    for (const fn of declared)
      if (NAMES_LISTING_KIND.test(fn.body) && !NAMES_MESSAGE_KIND.test(fn.body))
        findings.push({
          file: fn.file,
          line: fn.line,
          what: `${name} names the 'listing' kind and not 'message' (a kind-switched function answers both; an ad-only one is named in AD_ONLY_FUNCTIONS)`,
        });
  }
  return findings.sort(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.what.localeCompare(b.what),
  );
}

/** The repository's migration files under `root`: the file's name and its SQL. */
export function migrationFiles(root: string): Array<{ name: string; sql: string }> {
  return walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] }).map((file) => ({
    name: file.slice(root.length + 1),
    sql: readFileSync(file, "utf8"),
  }));
}

export const RULES_FILE = "src/server/messages/rules.ts";

export function rulesText(root: string): string {
  return readFileSync(join(root, RULES_FILE), "utf8");
}
