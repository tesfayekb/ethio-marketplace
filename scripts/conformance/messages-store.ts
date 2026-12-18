import { readFileSync } from "node:fs";
import { join } from "node:path";

import { callableBy, type Catalogue, type CatalogueFunction } from "../doors/catalogue";
import { flaggedPattern, pattern } from "../lib/pattern";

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
 * - CF-MSG-4: the working limit of a message's body is one number — the `message_body_limit()` the
 *   store enforces and the `MESSAGE_BODY_LIMIT` the send route's rules check first.
 *
 * The tables are the three of contract 2; `conversation_parties` is written by the two owner doors
 * (the caller's own seen mark and archive time) and is not one of the two tables CF-MSG-1 and
 * CF-MSG-2 close.
 */

export const STORE_FUNCTION = "message_store";
export const LIMIT_FUNCTION = "message_body_limit";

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

/** Whether a body reads `messages` and, if it does, whether it filters by the caller's party row. */
export function readsMessages(body: string): boolean {
  return READS_MESSAGES.test(body);
}

export function filtersByCallersParty(body: string): boolean {
  return PARTY_FILTER.test(body);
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
      if (readsMessages(fn.body) && !filtersByCallersParty(fn.body))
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

export const RULES_FILE = "src/server/messages/rules.ts";

export function rulesText(root: string): string {
  return readFileSync(join(root, RULES_FILE), "utf8");
}
