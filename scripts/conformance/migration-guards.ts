import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { FLOOR_STAMP, stampOf } from "../ci/migration-time";
import { flaggedPattern } from "../lib/pattern";
import {
  adChildTablesOf,
  doBlocksOf,
  lastDeclarationsOf,
  listingUpdateTriggersOf,
  sqlCodeOf,
  type AdChildren,
  type LastDeclaration,
  type MigrationText,
} from "./migration-reader";

/**
 * THE MIGRATION GUARD'S PROOF RULES ON THE READER (the tests and CI turn 2, INC-1207) — the three
 * rules scripts/check-migrations.sh judged with perl of its own, now over the one reading of a
 * migration (scripts/conformance/migration-reader.ts, register row 125: comments blanked, a proof
 * is a `DO $tag$ … $tag$;` block). The shell calls them through the reader's CLI and checks its
 * exit, so a reader that fails fails the guard.
 *
 * - DEC-151, the scratch table: a CREATE TABLE inside a proof that creates and drops its tables
 *   equally often (at least once) in the scratch namespace `e2e_mig_` is the proof's own; any
 *   other CREATE TABLE is the file's, and the file owes RLS, a policy and a grant
 *   (`tableCreatesOutsideProofs`).
 * - INC-445, the real row: a proof statement that SELECTs FROM, or UPDATEs/DELETEs … WHERE on, an
 *   identity or reference table, without the scratch key `e2e-mig-` (`realRowHeads`).
 * - INC-1040, the real pick: a proof statement that picks a country, language or currency by
 *   ORDER BY … LIMIT 1 without a scratch key `e2e-mig-` / `e2e_mig_` (`realPickHeads`).
 *
 * - DEC-350, INC-1478, the park (files stamped `NEW_RULE_FLOOR` or later): a proof statement that
 *   UPDATEs or DELETEs `public.screening_dials` WHERE `country_code IS NULL` writes a SITE row; it
 *   is refused unless it is marked `-- park (DEC-350)` (`parkHeads`).
 * - The dial a proof writes (same floor): a proof statement that calls a door which writes a dial
 *   (`admin_set_screening_dial`, `admin_seal_screening_dial`) with a literal dial that does not
 *   start `e2e_mig_` writes a real dial (`dialLiteralHeads`).
 * - INC-1480, INC-1521, INC-1599, `lock-order`: whoever takes an ad's, its appeal's and its job's row
 *   (in its own statements, its calls, or the triggers an ad's update fires) takes them in that order,
 *   and a holder of a later one never waits on an earlier one; and whoever writes a row of one of the
 *   ad's child tables takes the ad's row before it (`lockOrderOffenders`, DEC-566).
 * - INC-1551, `hold-mark`: a function whose newest body moves a listing to `held` writes the
 *   screening mark's `severe` key (true or false) in the same body, so no hold leaves the mark of an
 *   earlier one standing (`holdMarkOffenders`, HWM-1, HWM-2).
 * - INC-1524, `explain-plan` (files stamped `FLOOR_STAMP` — scripts/ci/migration-time.ts, the version
 *   a file's own mark inserts, else its name's — or later): a proof block that reads an EXPLAIN and
 *   compares its text (LIKE, position, a regexp) must `SET LOCAL` a planner setting in the same block;
 *   without one it asserts the planner's cost choice among paths that all serve the query, which
 *   statistics and dead entries decide differently from run to run (`explainPlanBlocks`, MGR-21).
 *
 * - cursor-stage3-x3 (contract 9, INC-1731), `whole-table` (files stamped `WHOLE_TABLE_FLOOR` or
 *   later): a proof block never performs a function that deletes or updates by a time or a limit
 *   with no list of ids: on a live database it would reach rows the proof did not make
 *   (`wholeTableCalls`, MGR-38).
 *
 * The rules read a file's bytes, one character per byte (`readMigrationBytes`), and fold only
 * ASCII whitespace: a refused statement is named by its head — whitespace runs made one space,
 * leading space dropped, cut at 120 bytes, trailing spaces trimmed (INC-760) — and the allowlist
 * (scripts/migration-real-row-allowlist.txt) names a head as written, or as `sha256:` and the
 * first 16 hex of the sha256 of the head's bytes (D1 stop-12). Its keys were written by that
 * reading, so they still match byte for byte.
 */

const WS = /[ \t\n\r\f\v]/;
const SCRATCH_CREATE = /create[ \t\n\r\f\v]+table/gi;
const SCRATCH_DROP = /drop[ \t\n\r\f\v]+table/gi;
const REAL_ROW_TABLE =
  /(?:auth\.users|public\.(?:user_roles|profiles|user_directory|locations|categories|attributes))\b/;
const byCase = flaggedPattern("i");
const realRowPatterns = (table: RegExp) => [
  byCase`\\bSELECT\\b[\\s\\S]*?\\bFROM${WS}+${table}`,
  byCase`\\bUPDATE${WS}+${table}[\\s\\S]*?\\bWHERE\\b`,
  byCase`\\bDELETE${WS}+FROM${WS}+${table}[\\s\\S]*?\\bWHERE\\b`,
];
const REAL_ROW = realRowPatterns(REAL_ROW_TABLE);

/**
 * INC-1522: `public.ai_features` holds the operator's real switches and budgets, so a proof never
 * reads one; the table joins the real-row lint for the files stamped AFTER this stamp (the newest
 * file landed when the list grew, `20261207111000`). A landed file is judged by its result.
 */
export const AI_FEATURES_AFTER = "20261207111000";
const REAL_ROW_WITH_FEATURES = realRowPatterns(
  /(?:auth\.users|public\.(?:user_roles|profiles|user_directory|locations|categories|attributes|ai_features))\b/,
);

/**
 * Cursor stage 2, pull request B, the forcing word list: `public.screening_words` holds the super
 * admin's real words, so a proof never reads one; the table joins the lint for the files stamped AFTER
 * this stamp (the newest file landed when the list grew, `20261208140300`: the four files that made
 * the table were applied on ethio-staging before the lint named it, and a landed file is judged by its
 * result, as INC-1522 ruled). The words are never in the repository, so a later proof that names the
 * table carries a scratch key (`e2e-mig-`) or is refused.
 */
export const SCREENING_WORDS_AFTER = "20261208140300";
const REAL_ROW_WITH_WORDS = realRowPatterns(
  /(?:auth\.users|public\.(?:user_roles|profiles|user_directory|locations|categories|attributes|ai_features|screening_words))\b/,
);

/**
 * Cursor lane C-1 (INC-1538): `public.screening_secret` holds the server's salt for the word list's digest,
 * so a proof never reads it; the table joins the lint for the files stamped AFTER this stamp (the newest
 * file of the lane that made the table, `20261209050700`: its seven files were applied before the lint
 * named the table, and a landed file is judged by its result, as INC-1522 ruled). A later proof that names
 * the table carries a scratch key (`e2e-mig-`) or is refused.
 */
export const SCREENING_SECRET_AFTER = "20261209050700";
const REAL_ROW_WITH_SECRET = realRowPatterns(
  /(?:auth\.users|public\.(?:user_roles|profiles|user_directory|locations|categories|attributes|ai_features|screening_words|screening_secret))\b/,
);

/**
 * Cursor stage 5, lane C-2 (INC-1442): seven more tables hold the operator's real settings, so a proof
 * never reads or writes one: the pause switches, the permission grants of a role, a market's settings,
 * the listing packages, the level overrides, the package prices and the level ranks. They join the lint
 * for the files stamped AFTER this stamp (the newest file landed when the list grew, `20261221020000`).
 * A landed file is judged by its result, as INC-1522 ruled, so no allowlist line is made for one; a later
 * proof that names one of the tables carries a scratch key (`e2e-mig-`) or is refused.
 */
export const PROOF_HYGIENE_AFTER = "20261221020000";
export const PROOF_HYGIENE_TABLES = [
  "pause_switches",
  "role_permissions",
  "market_settings",
  "listing_packages",
  "level_overrides",
  "package_prices",
  "level_ranks",
] as const;
const REAL_ROW_WITH_HYGIENE = realRowPatterns(
  /(?:auth\.users|public\.(?:user_roles|profiles|user_directory|locations|categories|attributes|ai_features|screening_words|screening_secret|pause_switches|role_permissions|market_settings|listing_packages|level_overrides|package_prices|level_ranks))\b/,
);

/**
 * cursor-s2f1: `public.account_ban_secret` holds the ban list's own secret, so a proof never reads it; the
 * table joins the lint for the files stamped AFTER this stamp (the file before the one that makes it, so the
 * making file is judged too).
 */
export const ACCOUNT_BAN_SECRET_AFTER = "20270101222403";
const REAL_ROW_WITH_BAN_SECRET = realRowPatterns(
  /(?:auth\.users|public\.(?:user_roles|profiles|user_directory|locations|categories|attributes|ai_features|screening_words|screening_secret|pause_switches|role_permissions|market_settings|listing_packages|level_overrides|package_prices|level_ranks|account_ban_secret))\b/,
);

/** The tables the real-row lint judges for a file stamped `stamp` (the names the park census reads). */
export function realRowTables(stamp: string): string[] {
  const names = [
    "user_roles",
    "profiles",
    "user_directory",
    "locations",
    "categories",
    "attributes",
  ];
  if (stamp > AI_FEATURES_AFTER) names.push("ai_features");
  if (stamp > SCREENING_WORDS_AFTER) names.push("screening_words");
  if (stamp > SCREENING_SECRET_AFTER) names.push("screening_secret");
  if (stamp > PROOF_HYGIENE_AFTER) names.push(...PROOF_HYGIENE_TABLES);
  if (stamp > ACCOUNT_BAN_SECRET_AFTER) names.push("account_ban_secret");
  return names;
}

/** The lint's patterns for a file stamped `stamp`: the original list, or the list grown for newer files. */
function realRowPatternsFor(stamp: string): RegExp[] {
  if (stamp > ACCOUNT_BAN_SECRET_AFTER) return REAL_ROW_WITH_BAN_SECRET;
  if (stamp > PROOF_HYGIENE_AFTER) return REAL_ROW_WITH_HYGIENE;
  if (stamp > SCREENING_SECRET_AFTER) return REAL_ROW_WITH_SECRET;
  if (stamp > SCREENING_WORDS_AFTER) return REAL_ROW_WITH_WORDS;
  return stamp > AI_FEATURES_AFTER ? REAL_ROW_WITH_FEATURES : REAL_ROW;
}
const REAL_PICK = byCase`\\bSELECT\\b[\\s\\S]*?\\bFROM${WS}+public\\.(?:countries|languages|currencies)\\b[\\s\\S]*?\\bORDER${WS}+BY\\b[\\s\\S]*?\\bLIMIT${WS}+1\\b`;

const countOf = (text: string, pattern: RegExp) => Array.from(text.matchAll(pattern)).length;
const lineAt = (text: string, offset: number) => text.slice(0, offset).split("\n").length;
const trimAscii = (text: string) =>
  text.replace(/^[ \t\n\r\f\v]+/, "").replace(/[ \t\n\r\f\v]+$/, "");
const blankLine = /^[ \t\n\r\f\v]*$/;
const commentLine = /^[ \t\n\r\f\v]*#/;

/** A migration's bytes as text, one character per byte (the proof rules read this). */
export function readMigrationBytes(path: string): string {
  return readFileSync(path, "latin1");
}

/** Every CREATE TABLE of a file outside a proof's scratch tables, by line (DEC-151). */
export function tableCreatesOutsideProofs(sql: string): Array<{ line: number }> {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  let code = sqlCodeOf(sql);
  for (const block of doBlocksOf(sql)) {
    const creates = countOf(block.body, SCRATCH_CREATE);
    const scratch =
      creates >= 1 &&
      creates === countOf(block.body, SCRATCH_DROP) &&
      block.body.includes("e2e_mig_");
    if (scratch)
      code =
        code.slice(0, block.offset) +
        blank(block.text) +
        code.slice(block.offset + block.text.length);
  }
  return Array.from(code.matchAll(SCRATCH_CREATE), (match) => ({
    line: lineAt(code, match.index ?? 0),
  }));
}

/** A statement's head as the allowlist names it (INC-760). */
export function statementHead(statement: string): string {
  return statement
    .replace(/[ \t\n\r\f\v]+/g, " ")
    .replace(/^ /, "")
    .slice(0, 120)
    .replace(/ +$/, "");
}

/**
 * A file's proof statements: each block's body cut at every `;`, as its text
 * (comments kept: the head, the allowlist's key) and its code (comments
 * blanked: what the rules judge).
 */
function proofStatements(
  sql: string,
): Array<{ text: string; code: string; tail: string; first: boolean }> {
  return doBlocksOf(sql).flatMap((block) => {
    const text = sql.slice(block.bodyOffset, block.bodyOffset + block.body.length);
    const statements: Array<{ text: string; code: string; tail: string; first: boolean }> = [];
    let start = 0;
    for (const cut of [...text.matchAll(/;/g), { index: text.length }]) {
      const end = cut.index ?? text.length;
      const after = text.slice(end + 1);
      statements.push({
        text: text.slice(start, end),
        code: block.body.slice(start, end),
        // what follows the `;` on its line: where a trailing marker is written
        tail: after.slice(0, after.indexOf("\n") < 0 ? after.length : after.indexOf("\n")),
        first: start === 0,
      });
      start = end + 1;
    }
    return statements;
  });
}

/** The first stamp the park, dial-literal and lock-order rules judge: the Stage 2 base's first file. */
export const NEW_RULE_FLOOR = "20261204060000";

/** The mark of a statement that writes the site's rows on purpose (DEC-350). */
export const PARK_MARK = "-- park (DEC-350)";

const SITE_DIAL_WRITE =
  /\b(?:UPDATE|DELETE[ \t\n\r\f\v]+FROM)[ \t\n\r\f\v]+public\.screening_dials\b[\s\S]*?\bWHERE\b[\s\S]*?\bcountry_code[ \t\n\r\f\v]+IS[ \t\n\r\f\v]+NULL\b/i;
/** The tables a proof statement writes: `UPDATE t`, `DELETE FROM t`, `INSERT INTO t` (`public.` or bare). */
const WRITE_OF = flaggedPattern(
  "gi",
)`(?<!\\bFOR${WS}+)\\b(?:UPDATE|DELETE${WS}+FROM|INSERT${WS}+INTO)${WS}+(?:ONLY${WS}+)?(?:public\\.)?([a-z_][a-z0-9_]*)\\b`;
/** The one table a parked write may name that is not a real-row table: its own rule (`parkHeads`). */
export const PARK_RULE_TABLE = "screening_dials";
const DIAL_DOOR_CALL =
  /\b(?:public\.)?(?:admin_set_screening_dial|admin_seal_screening_dial)[ \t\n\r\f\v]*\([ \t\n\r\f\v]*('{1,2})([^']*)\1/gi;

/**
 * The heads of a file's proof statements that write a SITE row of `public.screening_dials` (its
 * `country_code` is NULL) without the mark `-- park (DEC-350)`: on its own line after the `;`, or
 * in the statement's own lines (INC-1478). A mark on the line of the PREVIOUS statement is not this one's.
 */
export function parkHeads(sql: string): string[] {
  return proofStatements(sql)
    .filter(({ code }) => SITE_DIAL_WRITE.test(code))
    .filter(({ text, tail, first }) => {
      const own = first ? text : text.split("\n").slice(1).join("\n");
      return !tail.includes(PARK_MARK) && !own.includes(PARK_MARK);
    })
    .map(({ text }) => statementHead(text));
}

/**
 * The park census (INC-1522): the heads of a file's PARKED proof statements (those carrying the mark
 * `-- park (DEC-350)`, as `parkHeads` reads it) that write a table which is neither one of the real-row
 * lint's (`realRowTables` for the file's stamp) nor `screening_dials`, whose own rule `parkHeads`
 * is: a parked write on a table the lint does not judge is a real row nobody asked about.
 */
export function parkCensusHeads(sql: string, file = ""): string[] {
  const known = new Set([...realRowTables(stampOfPath(file)), PARK_RULE_TABLE]);
  return proofStatements(sql)
    .filter(({ text, tail, first }) => {
      const own = first ? text : text.split("\n").slice(1).join("\n");
      return tail.includes(PARK_MARK) || own.includes(PARK_MARK);
    })
    .filter(({ code }) =>
      Array.from(code.matchAll(WRITE_OF)).some(
        (write) => !known.has((write[1] ?? "").toLowerCase()),
      ),
    )
    .map(({ text }) => statementHead(text));
}

/**
 * The heads of a file's proof statements that call a dial-writing door with a dial that is not a
 * scratch one (a literal in quotes, or in the doubled quotes of a call a proof builds as text).
 */
export function dialLiteralHeads(sql: string): string[] {
  return proofStatements(sql)
    .filter(({ code }) =>
      Array.from(code.matchAll(DIAL_DOOR_CALL)).some(
        (call) => !(call[2] ?? "").startsWith("e2e_mig_"),
      ),
    )
    .map(({ text }) => statementHead(text));
}

const EXPLAIN_WORD = /\bEXPLAIN\b/i;
const TEXT_COMPARE =
  /\b(?:LIKE|ILIKE|SIMILAR[ \t\n\r\f\v]+TO)\b|\b(?:position|strpos|regexp_[a-z_]+|substring)[ \t\n\r\f\v]*\(|~/i;
const PLANNER_SET_LOCAL =
  /\bSET[ \t\n\r\f\v]+LOCAL[ \t\n\r\f\v]+(?:enable_[a-z_]+|(?:seq_|random_)page_cost|cpu_(?:tuple|index_tuple|operator)_cost)[ \t\n\r\f\v]*(?:=|TO\b)/i;

/**
 * The heads of a file's proof blocks that read an EXPLAIN and compare its text without a `SET LOCAL`
 * of a planner setting (`enable_*`, a page or cpu cost) in the same block (INC-1524, MGR-21).
 */
export function explainPlanBlocks(sql: string): string[] {
  return doBlocksOf(sql)
    .filter(
      ({ body }) =>
        EXPLAIN_WORD.test(body) && TEXT_COMPARE.test(body) && !PLANNER_SET_LOCAL.test(body),
    )
    .map(({ text }) => statementHead(text));
}

/**
 * THE LOCK ORDER (INC-1480, DEC-566; INC-1521; INC-1599): whoever takes an ad's row, its appeal's
 * row and its job's row takes them in this order, so two transactions that meet on one ad never
 * wait on each other in a circle; and whoever writes a row of one of an ad's child tables takes the
 * ad's row first (the second half of the same order: every child row comes after its ad).
 */
export const LOCK_ORDER = ["listings", "screening_appeals", "screening_jobs"] as const;

/** `LOCK_ORDER`'s names as one alternation (MGR-22 holds the two equal). */
export const LOCK_TABLE = /listings|screening_appeals|screening_jobs/;
const IN_ORDER = byCase`^${LOCK_TABLE}$`;
const AD = "listings";
const NO_WAIT = /\b(?:SKIP[ \t\n\r\f\v]+LOCKED|NOWAIT)\b/i;
const CALL = /\b(?:public\.)?([a-z_][a-z0-9_]*)[ \t\n\r\f\v]*\(/gi;
const TRIGGER_RETURN = /\bRETURNS[ \t\n\r\f\v]+trigger\b/i;
/** A row-lock clause and its strength (`NO KEY UPDATE`, `UPDATE`, `KEY SHARE`, `SHARE`). */
const ROW_LOCK = byCase`\\bFOR${WS}+(NO${WS}+KEY${WS}+UPDATE|UPDATE|KEY${WS}+SHARE|SHARE)\\b`;
const FROM_TABLE = flaggedPattern(
  "gi",
)`\\bFROM${WS}+(?:ONLY${WS}+)?(?:public\\.)?([a-z_][a-z0-9_]*)\\b`;
const UPDATE_TABLE = flaggedPattern(
  "gi",
)`\\bUPDATE${WS}+(?:ONLY${WS}+)?(?:public\\.)?([a-z_][a-z0-9_]*)\\b(?!${WS}*\\()`;
const DELETE_TABLE = flaggedPattern(
  "gi",
)`\\bDELETE${WS}+FROM${WS}+(?:ONLY${WS}+)?(?:public\\.)?([a-z_][a-z0-9_]*)\\b`;
const INSERT_TABLE = flaggedPattern(
  "gi",
)`\\bINSERT${WS}+INTO${WS}+(?:public\\.)?([a-z_][a-z0-9_]*)\\b`;

/**
 * One lock a function takes (itself, through a call, or through an ad's trigger), in the order it
 * is reached. `ranked`: a `FOR UPDATE` / `FOR NO KEY UPDATE` or an `UPDATE` of a table of
 * `LOCK_ORDER`, the events the order's own rule reads. `key`: held as a key share (a `FOR KEY SHARE`,
 * or the share an INSERT into a direct child of an ad takes on the ad), which a writer of the ad's
 * non-key columns lets through but a delete or a key change waits on.
 */
type Lock = { table: string; wait: boolean; ranked: boolean; key: boolean };

/** A function that waits on a table of the order after it holds a later one: the pair names both. */
export type LockOrderOffender = { fn: string; file: string; pair: string };

/** The first table of `tables` a pattern's capture names in a statement, and where the match starts. */
function firstTableOf(
  statement: string,
  pattern: RegExp,
  tables: ReadonlySet<string>,
): { table: string; at: number } | null {
  for (const found of statement.matchAll(pattern)) {
    const table = (found[1] ?? "").toLowerCase();
    if (tables.has(table)) return { table, at: found.index ?? 0 };
  }
  return null;
}

/**
 * The functions whose LAST declaration, followed into the last declarations of the functions it
 * calls and into the AFTER UPDATE triggers of `public.listings` an update of an ad fires (name
 * order), breaks THE LOCK ORDER, by text (INC-1480, INC-1521, INC-1599):
 *
 * - waits on one table of `LOCK_ORDER` after it holds a later one: a `FOR UPDATE` / `FOR NO KEY
 *   UPDATE` of a table, or an `UPDATE` of it, is a lock; a lock taken with `SKIP LOCKED` or `NOWAIT`
 *   waits on nothing; a table already held is held;
 * - (with `children`, the tables `adChildTablesOf` reads) waits on the ad's row after it holds a row
 *   of one of the ad's child tables: an `UPDATE`, a `DELETE` or a `FOR UPDATE` / `FOR SHARE` of a
 *   child row is a held child row; any lock of the ad, and an `INSERT` into a DIRECT child (which
 *   takes a key share on the ad through its foreign key), is the ad's row; the ad's row taken before
 *   the first child row is the order. This half judges only a ROOT: a function no other function
 *   calls and no trigger function, so a core a door calls after it holds the ad is judged through
 *   its caller (the order is the caller's to keep).
 *
 * `triggers` maps a trigger's name to the function it runs (`listingUpdateTriggersOf`); `children`
 * left empty judges the first half alone, as before INC-1599.
 *
 * What it does not read (the register's limits): a trigger on a CHILD table is not followed (an
 * ad's AFTER UPDATE triggers are); two ads are not ordered against each other (a set-based
 * statement locks its ads in scan order); a function another function calls, or one a schedule runs
 * (`feed_reindex_sweep`, INC-1602), is judged as the SQL reaches it, never as its own entry; a foreign
 * key dropped by an ALTER TABLE leaves its table a child (the reader over-counts, never under-counts).
 */
export function lockOrderOffenders(
  last: ReadonlyMap<string, LastDeclaration>,
  triggers: ReadonlyMap<string, string> = new Map(),
  children: AdChildren = new Map(),
): LockOrderOffender[] {
  const order: readonly string[] = LOCK_ORDER;
  const rank = (table: string) => order.indexOf(table);
  const tables: ReadonlySet<string> = new Set([...order, ...children.keys()]);
  const direct: ReadonlySet<string> = new Set(
    [...children].filter(([, kind]) => kind === "direct").map(([table]) => table),
  );
  const triggerFns = [...triggers].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, fn]) => fn);
  const memo = new Map<string, Lock[]>();
  const locksOf = (fn: string, path: readonly string[]): Lock[] => {
    const known = memo.get(fn);
    if (known !== undefined) return known;
    const declaration = last.get(fn);
    if (declaration === undefined || declaration.computed === true || path.includes(fn)) return [];
    const reached = [...path, fn];
    const locks: Lock[] = [];
    for (const statement of declaration.body.split(";")) {
      const here: Array<{ at: number; locks: Lock[] }> = [];
      const clause = ROW_LOCK.exec(statement);
      const lock = clause === null ? null : firstTableOf(statement, FROM_TABLE, tables);
      if (clause !== null && lock !== null) {
        const strength = (clause[1] ?? "").toLowerCase().replace(/[ \t\n\r\f\v]+/g, " ");
        here.push({
          at: lock.at,
          locks: [
            {
              table: lock.table,
              wait: !NO_WAIT.test(statement),
              ranked: IN_ORDER.test(lock.table) && strength.endsWith("update"),
              key: strength === "key share",
            },
          ],
        });
      }
      const update = lock === null ? firstTableOf(statement, UPDATE_TABLE, tables) : null;
      if (update !== null) {
        const taken: Lock[] = [
          { table: update.table, wait: true, ranked: IN_ORDER.test(update.table), key: false },
        ];
        if (update.table === AD)
          for (const trigger of triggerFns) taken.push(...locksOf(trigger, reached));
        here.push({ at: update.at, locks: taken });
      }
      const deleted = firstTableOf(statement, DELETE_TABLE, tables);
      if (deleted !== null)
        here.push({
          at: deleted.at,
          locks: [{ table: deleted.table, wait: true, ranked: false, key: false }],
        });
      const inserted = firstTableOf(statement, INSERT_TABLE, direct);
      if (inserted !== null)
        here.push({
          at: inserted.at,
          locks: [{ table: AD, wait: true, ranked: false, key: true }],
        });
      for (const call of statement.matchAll(CALL)) {
        const callee = (call[1] ?? "").toLowerCase();
        if (callee !== fn && last.has(callee))
          here.push({ at: call.index ?? 0, locks: locksOf(callee, reached) });
      }
      for (const found of here.sort((a, b) => a.at - b.at)) locks.push(...found.locks);
    }
    memo.set(fn, locks);
    return locks;
  };
  const called = new Set<string>();
  for (const [fn, declaration] of last) {
    if (declaration.computed === true) continue;
    for (const call of declaration.body.matchAll(CALL)) {
      const callee = (call[1] ?? "").toLowerCase();
      if (callee !== fn && last.has(callee)) called.add(callee);
    }
  }
  const offenders: LockOrderOffender[] = [];
  for (const [fn, declaration] of last) {
    const held: string[] = [];
    const heldChildren = new Set<string>();
    const pairs = new Set<string>();
    const judgesChildren =
      children.size > 0 && !called.has(fn) && !TRIGGER_RETURN.test(declaration.header);
    let adHeld = false;
    for (const { table, wait, ranked, key } of locksOf(fn, [])) {
      if (ranked && !held.includes(table)) {
        if (wait)
          for (const before of held)
            if (rank(before) > rank(table)) pairs.add(`${before} -> ${table}`);
        held.push(table);
      }
      if (!judgesChildren) continue;
      if (table === AD) {
        if (!adHeld && wait) for (const child of heldChildren) pairs.add(`${child} -> ${AD}`);
        adHeld = true;
      } else if (!key && children.has(table)) heldChildren.add(table);
    }
    if (pairs.size > 0) offenders.push({ fn, file: declaration.file, pair: [...pairs].join(", ") });
  }
  return offenders;
}

/** The line `--real-rows` prints for an offender: a pair among the order's own tables and a pair with an ad's child table are worded apart. */
export function lockOrderLine(file: string, fn: string, pair: string): string {
  const ordered = pair
    .split(", ")
    .every((one) => one.split(" -> ").every((table) => IN_ORDER.test(table)));
  return ordered
    ? `${file}: lock-order ${fn} waits on a row of the order ad, appeal, job after it holds a later one: ${pair} (INC-1480, INC-1521)`
    : `${file}: lock-order ${fn} waits on its ad's row after it holds a row of one of the ad's child tables: ${pair} (INC-1599)`;
}

/** The UPDATE of an ad, up to its WHERE: what it sets (the statement's own clause, `SET` to `WHERE`). */
const LISTING_SET = byCase`\\bUPDATE${WS}+(?:ONLY${WS}+)?(?:public\\.)?listings\\b(?:${WS}+(?:AS${WS}+)?[a-z_][a-z0-9_]*)?${WS}+SET\\b([\\s\\S]*?)(?:\\bWHERE\\b|$)`;
const STATUS_ASSIGNED = byCase`\\bstatus${WS}*=`;
const HELD_LITERAL = /'held'/i;
/** A statement that writes the mark: `screening = … jsonb_build_object('severe', …)`, a `jsonb_set` of `{severe}` or a literal `{"severe": …}`. */
const MARK_WRITE = byCase`\\bscreening${WS}*=[\\s\\S]*?(?:jsonb_build_object${WS}*\\(${WS}*'severe'|'\\{severe\\}'|\\{${WS}*\\\\?"severe\\\\?"${WS}*:)`;

/** A hold the census found: the function and its file. */
export type HoldMarkOffender = { fn: string; file: string };

/**
 * The functions whose newest body moves an ad to `held`: an UPDATE of `listings` whose SET clause assigns
 * `status` and names the `'held'` value (the state machine's generic move names it as the target the
 * mark is written for; a hold by a literal names it as the status). Read by text, comments blanked.
 */
export function holdWriters(last: ReadonlyMap<string, LastDeclaration>): string[] {
  const names: string[] = [];
  for (const [fn, declaration] of last) {
    if (declaration.computed === true) continue;
    const holds = declaration.body.split(";").some((statement) => {
      const set = LISTING_SET.exec(statement)?.[1] ?? "";
      return STATUS_ASSIGNED.test(set) && HELD_LITERAL.test(set);
    });
    if (holds) names.push(fn);
  }
  return names;
}

/**
 * INC-1551, `hold-mark` (DEC-600): every function that moves an ad to `held` writes the screening mark's
 * `severe` key itself (true or false), in the same body. A hold that leaves the key alone leaves the mark of
 * an earlier hold standing, and the ad is judged a severe case or a plain one by what an old hold wrote. The
 * key is written, not read: a comment that names it, or a `screening->>'severe'` that only reads it, is no mark.
 */
export function holdMarkOffenders(last: ReadonlyMap<string, LastDeclaration>): HoldMarkOffender[] {
  const writers = new Set(holdWriters(last));
  const offenders: HoldMarkOffender[] = [];
  for (const [fn, declaration] of last) {
    if (!writers.has(fn)) continue;
    if (!declaration.body.split(";").some((statement) => MARK_WRITE.test(statement)))
      offenders.push({ fn, file: declaration.file });
  }
  return offenders;
}

/**
 * The heads of a file's proof statements that read a real identity or
 * reference row (INC-445). A scratch key named anywhere in the statement, a
 * comment included, sets it aside, as the rule was written. `file` names the migration (its stamp
 * decides which tables the lint judges: `ai_features` joins after `AI_FEATURES_AFTER`, INC-1522, and
 * `screening_words` after `SCREENING_WORDS_AFTER`);
 * with no file the list is the original one.
 */
export function realRowHeads(sql: string, file = ""): string[] {
  const patterns = realRowPatternsFor(stampOfPath(file));
  return proofStatements(sql)
    .filter(({ text }) => !text.includes("e2e-mig-"))
    .filter(({ code }) => patterns.some((pattern) => pattern.test(code)))
    .map(({ text }) => statementHead(text));
}

/** The heads of a file's proof statements that pick a real reference row (INC-1040). */
export function realPickHeads(sql: string): string[] {
  return proofStatements(sql)
    .filter(({ text }) => !/e2e[-_]mig[-_]/i.test(text))
    .filter(({ code }) => REAL_PICK.test(code))
    .map(({ text }) => statementHead(text));
}

/** The allowlist key of a head that holds `|` (which a line cannot): its sha256's first 16 hex. */
export function headSha(head: string): string {
  return createHash("sha256").update(head, "latin1").digest("hex").slice(0, 16);
}

/**
 * The newest file a real-row allowance may name (cursor bundle C2a, Part G): this lane's last migration. A
 * file stamped after it is new, and a new file never takes a line — it keys its scratch rows `e2e-mig-`.
 */
export const ALLOWANCE_CEILING = "20261129081400";

/** The end cell of every line: a line names a landed file, which can never change. */
export const ALLOWANCE_END = "permanent (landed file)";

/**
 * Offender lines (`<path>: <head>`) split by the allowlist's text (`<file> | <head or sha256:…>
 * | <reason> | <end>`, `#` comments and blank lines skipped), both read as bytes: the refused lines as
 * given, and each allowlisted one as `<file> | <head or sha256:…> | <reason>`.
 *
 * With `judge` (the tree's whole run, Part G) the allowlist's own lines are judged too, and a
 * refused line is one of `problems`: a line with no reason, an end other than `permanent (landed
 * file)`, a file stamped after `judge.ceiling`, and a line that matches no offender (stale).
 */
export function splitByAllowlist(
  offenders: string[],
  allowlist: string,
  judge?: { ceiling: string },
): { refused: string[]; allowed: string[]; problems: string[] } {
  const byHead = new Map<string, string>();
  const bySha = new Map<string, string>();
  const lines = new Map<string, { number: number; text: string }>();
  const problems: string[] = [];
  allowlist.split("\n").forEach((text, index) => {
    if (commentLine.test(text) || blankLine.test(text)) return;
    const cells = text.split("|");
    while (cells.length > 0 && cells[cells.length - 1] === "") cells.pop();
    const [file = "", head = "", reason = "", end = ""] = cells.slice(0, 4).map(trimAscii);
    const at = `allowlist line ${String(index + 1)}`;
    if (judge !== undefined) {
      const stamp = file.replace(/_.*$/, "");
      if (cells.length < 3 || reason === "") problems.push(`${at}: no reason: ${trimAscii(text)}`);
      else if (end !== ALLOWANCE_END)
        problems.push(`${at}: its end is not "${ALLOWANCE_END}": ${trimAscii(text)}`);
      if (/^\d{14}$/.test(stamp) && stamp > judge.ceiling)
        problems.push(`${at}: ${file} is stamped after ${judge.ceiling}; a new file takes no line`);
    }
    if (cells.length < 3) return;
    const sha = /^sha256:([0-9a-f]{16})$/.exec(head);
    const key = sha ? `${file}\u001c${sha[1] ?? ""}` : `${file}\u001c${head}`;
    lines.set(key, { number: index + 1, text: trimAscii(text) });
    if (sha) bySha.set(key, reason);
    else byHead.set(key, reason);
  });
  const refused: string[] = [];
  const allowed: string[] = [];
  const matched = new Set<string>();
  for (const line of offenders) {
    if (blankLine.test(line)) continue;
    const at = line.indexOf(": ");
    const path = line.slice(0, at);
    const head = line.slice(at + 2);
    const base = path.replace(/^.*\//, "");
    const sha = headSha(head);
    const plain = byHead.get(`${base}\u001c${head}`);
    const hashed = bySha.get(`${base}\u001c${sha}`);
    if (plain !== undefined) {
      matched.add(`${base}\u001c${head}`);
      allowed.push(`${base} | ${head} | ${plain}`);
    } else if (hashed !== undefined) {
      matched.add(`${base}\u001c${sha}`);
      allowed.push(`${base} | sha256:${sha} | ${hashed}`);
    } else refused.push(line);
  }
  if (judge !== undefined)
    for (const [key, line] of lines)
      if (!matched.has(key))
        problems.push(
          `allowlist line ${String(line.number)}: matches no statement of the tree (stale): ${line.text}`,
        );
  return { refused, allowed, problems };
}

/** The first stamp of the lane that wrote the whole-table rule (contract 9). */
export const WHOLE_TABLE_FLOOR = "20261227100000";

const TIMED = /\bnow\s*\(|\binterval\b|\bcurrent_timestamp\b|\bclock_timestamp\b/i;
const WRITE =
  /\bDELETE\s+FROM\b|\bUPDATE\s+(?:ONLY\s+)?(?:public\.)?[a-z0-9_]+(?:\s+(?:AS\s+)?(?!SET\b)[a-z0-9_]+)?\s+SET\b/i;
const PUBLIC_CALL = /\bpublic\.([a-z0-9_]+)\s*\(/gi;

/** The top-level comma-separated parts of the list opening at `open`. */
function partsAt(code: string, open: number): string[] {
  const parts: string[] = [];
  let depth = 0;
  let from = open + 1;
  for (let at = open; at < code.length; at += 1) {
    const ch = code[at];
    if (ch === "(" || ch === "[") depth += 1;
    else if (ch === ")" || ch === "]") {
      depth -= 1;
      if (depth === 0) {
        parts.push(code.slice(from, at).trim());
        break;
      }
    } else if (ch === "," && depth === 1) {
      parts.push(code.slice(from, at).trim());
      from = at + 1;
    }
  }
  return parts.filter((part) => part !== "");
}

/** Whether the body writes rows it chose by a time or a limit: in the write, or in the loop's read. */
function writesByChoice(body: string): boolean {
  const chooses = (text: string): boolean => {
    const where = text.search(/\bWHERE\b/i);
    return /\bLIMIT\b/i.test(text) || (where >= 0 && TIMED.test(text.slice(where)));
  };
  if (body.split(";").some((statement) => WRITE.test(statement) && chooses(statement))) return true;
  return [...body.matchAll(/\bIN\s+(SELECT\b[\s\S]*?)\bLOOP\b([\s\S]*?)\bEND\s+LOOP\b/gi)].some(
    (loop) => chooses(loop[1] ?? "") && WRITE.test(loop[2] ?? ""),
  );
}

/** Whether calling `fn` with `args` can reach rows no list of ids names. */
function reachesAll(
  fn: string,
  args: readonly string[],
  last: ReadonlyMap<string, LastDeclaration>,
  seen: Set<string> = new Set(),
): boolean {
  const declared = last.get(fn);
  if (declared === undefined || seen.has(fn)) return false;
  seen.add(fn);
  const open = declared.header.indexOf("(");
  const params = open < 0 ? [] : partsAt(declared.header, open);
  const list = params.findIndex((param) => /\b(?:uuid|text)\s*\[\]/i.test(param));
  if (list >= 0) {
    const given = args[list];
    if (given !== undefined && !/^NULL\b/i.test(given)) return false;
  } else if (params.some((param) => /\buuid\b/i.test(param))) {
    return false;
  }
  const body = declared.body;
  if (writesByChoice(body)) return true;
  return [...body.matchAll(PUBLIC_CALL)].some((call) =>
    reachesAll(
      (call[1] ?? "").toLowerCase(),
      partsAt(body, (call.index ?? 0) + call[0].length - 1),
      last,
      seen,
    ),
  );
}

/** Each function a proof block performs that reaches rows no list of ids names. */
export function wholeTableCalls(sql: string, last: ReadonlyMap<string, LastDeclaration>): string[] {
  const found = new Set<string>();
  for (const { body } of doBlocksOf(sql)) {
    const code = body.replace(/'(?:[^']|'')*'/g, "''");
    for (const call of code.matchAll(PUBLIC_CALL)) {
      const fn = (call[1] ?? "").toLowerCase();
      if (reachesAll(fn, partsAt(code, (call.index ?? 0) + call[0].length - 1), last))
        found.add(fn);
    }
  }
  return [...found].sort();
}

/** The stamp of a migration path (its file name's first fourteen digits), or "" for a name with none. */
export function stampOfPath(path: string): string {
  return /^(\d{14})_/.exec(path.replace(/^.*[\\/]/, ""))?.[1] ?? "";
}

/**
 * The new rules over the files the shell hands the reader (`--real-rows`): one `<file>: <head>` line
 * per refusal, for the files stamped `NEW_RULE_FLOOR` or later. The lock order follows calls and an
 * ad's triggers into the last declarations of `tree` (the whole migrations' text, which the shell's
 * file list does not hold: the reader hands it in; it is `files` when none is given) and judges a
 * function only when its own last declaration lies in a judged file (INC-1521); the tree's whole
 * reading is its own test (MGR-17).
 */
export function newRuleLines(
  files: ReadonlyArray<MigrationText>,
  tree: ReadonlyArray<MigrationText> = files,
): string[] {
  const judged = files
    .filter(({ file }) => stampOfPath(file) >= NEW_RULE_FLOOR)
    .sort((a, b) => (a.file < b.file ? -1 : 1));
  const lines: string[] = [];
  for (const { file, sql } of judged) {
    for (const head of [...parkHeads(sql), ...dialLiteralHeads(sql)])
      lines.push(`${file}: ${head}`);
    for (const head of parkCensusHeads(sql, file))
      lines.push(
        `${file}: park-census a parked statement writes a table the real-row lint does not judge (INC-1522): ${head}`,
      );
  }
  const whole = [...tree].sort((a, b) => (a.file < b.file ? -1 : 1));
  const baseName = (path: string) => path.replace(/^.*[\\/]/, "");
  const judgedNames = new Set(judged.map(({ file }) => baseName(file)));
  for (const { file, sql } of files
    .filter(
      ({ file: path, sql: text }) => stampOf(path.replace(/^.*[\\/]/, ""), text) >= FLOOR_STAMP,
    )
    .sort((a, b) => (a.file < b.file ? -1 : 1)))
    for (const head of explainPlanBlocks(sql))
      lines.push(
        `${file}: explain-plan a proof compares an EXPLAIN's text and sets no planner setting (SET LOCAL enable_*) in its block (INC-1524): ${head}`,
      );
  const declared = lastDeclarationsOf(whole);
  for (const { file, sql } of files
    .filter(({ file: path }) => stampOfPath(path) >= WHOLE_TABLE_FLOOR)
    .sort((a, b) => (a.file < b.file ? -1 : 1)))
    for (const fn of wholeTableCalls(sql, declared))
      lines.push(
        `${file}: whole-table a proof performs ${fn}, which deletes or updates by a time or a limit with no list of ids (INC-1731)`,
      );
  const offenders = lockOrderOffenders(
    lastDeclarationsOf(whole),
    listingUpdateTriggersOf(whole),
    adChildTablesOf(whole),
  );
  for (const { fn, file, pair } of offenders)
    if (judgedNames.has(baseName(file))) lines.push(lockOrderLine(file, fn, pair));
  for (const { fn, file } of holdMarkOffenders(lastDeclarationsOf(whole)))
    if (judgedNames.has(baseName(file)))
      lines.push(
        `${file}: hold-mark ${fn} moves an ad to held and writes no severe mark in the same body (INC-1551)`,
      );
  return lines;
}
