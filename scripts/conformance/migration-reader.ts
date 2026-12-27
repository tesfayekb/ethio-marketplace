import { readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ownMarkOf, stampOf as nameStampOf } from "../lib/migration-mark";
import { flaggedPattern } from "../lib/pattern";
import { walkFiles } from "./kit";

/**
 * THE MIGRATION READER (P-2 (c) c2b, ruling 1 Q9) — the one reading of
 * supabase/migrations/ the SQL censuses share (door answers, proof readers,
 * SQL writes, the status map, the listing designation, the door catalogue).
 *
 * It reads every migration in file order (SQL comments blanked, `DO` blocks —
 * the proofs — removed: they are append-only history, never a function's
 * body) and keeps each function's LAST declaration, forgetting a function a
 * later `DROP FUNCTION` removes without redeclaring. It also answers every
 * function or table whose last event is a drop (`droppedObjects`, for the
 * public-surface judge, DEC-357) and every string literal that spans a line
 * break (`spanningLiterals`, for the migration guard, INC-1089), and every
 * proof line that sends a random draw through a door as text (`randomTexts`,
 * for the migration guard, INC-1202).
 *
 * What it reads of computed text (INC-1083): a `DO` block's `format('CREATE …
 * FUNCTION public.<fn>(…', …)` — or `public.%I(` with the name as its first
 * literal argument — is that function's last event, `computed: true` with an
 * empty body (the body is built at run time; a census reads nothing it cannot
 * see). An `EXECUTE` of a string built any other way names no function: the
 * one record of those is `COMPUTED_BY_HAND` below, each name with the file
 * from which its body is built and why. A census over the answer judges the
 * files as written, minus the computed bodies.
 */

/**
 * The functions whose live body is built by an `EXECUTE` no template names,
 * each with the stamp of the file that builds it and why. A name the files no
 * longer declare, or whose last event the reader reads (a declaration or a
 * template after `since`), is a stale line (`staleComputedByHand`, MGR-6).
 */
export const COMPUTED_BY_HAND: Readonly<Record<string, { since: string; reason: string }>> = {};

/**
 * A string literal on one line: a doubled quote is a quote, and a backslash
 * pair is one character pair (an `E'\n'` escape, or a standard literal's `\`).
 */
const ONE_LINE_LITERAL = /'(?:[^'\\\n]|''|\\[^\n])*'/;
const EVERY_ONE_LINE_LITERAL = flaggedPattern("g")`${ONE_LINE_LITERAL}`;
const COMMENT_OR_LITERAL = flaggedPattern(
  "g",
)`\\/\\*[\\s\\S]*?\\*\\/|--[^\\n]*|${ONE_LINE_LITERAL}`;

/** SQL text with every `--` and `/* … *\/` comment blanked (positions kept). */
export function sqlCodeOf(text: string): string {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  return text.replace(COMMENT_OR_LITERAL, (match) =>
    match.startsWith("'") ? match : blank(match),
  );
}

/**
 * Every line holding a quote that opens or closes a string literal spanning a
 * line break (INC-1089): with comments and one-line literals blanked, any `'`
 * left is one. Dollar-quoted text is read as code, so a `DO` block's literals
 * are judged too.
 */
export function spanningLiterals(sql: string): Array<{ line: number }> {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  const code = sqlCodeOf(sql).replace(EVERY_ONE_LINE_LITERAL, blank);
  const lines = new Set<number>();
  for (const match of code.matchAll(/'/g))
    lines.add(code.slice(0, match.index ?? 0).split("\n").length);
  return [...lines].map((line) => ({ line }));
}

const MD5_CALL = /\bmd5\s*\(/gi;
const STRIPPED_BODY = /^\s*replace\s*\([\s\S]*,\s*chr\s*\(\s*13\s*\)\s*,\s*''\s*\)\s*$/i;
const COMPARED_AFTER = /^(?:\s*|[^;]*?\)\s*)(?:<>|!=|=)\s*'[0-9a-f]{32}'/i;
const COMPARED_BEFORE = /'[0-9a-f]{32}'\s*(?:<>|!=|=)\s*(?:\(\s*SELECT\s+)?$/i;

/**
 * Every line holding an `md5(…)` that is compared with a 32-hex-digit literal
 * and whose argument does not remove the carriage return (INC-1089, rule 30's
 * carrier law): the paste path carries a file with CRLF line ends, so a body
 * read as `md5(p.prosrc)` is not the body the file wrote and a correct apply
 * is refused. The comparison is read in the condition the call stands in: its
 * own `)` or a closing `)` of the sub-select it opens, then `<>`, `!=` or `=`
 * and the literal; or the literal and the operator just before it.
 */
export function rawBodyMd5s(sql: string): Array<{ line: number }> {
  const code = sqlCodeOf(sql);
  const lines = new Set<number>();
  for (const call of code.matchAll(MD5_CALL)) {
    const at = call.index ?? 0;
    const open = at + call[0].length - 1;
    const { args, end } = argumentsAt(code, open);
    const [from, to] = args[0] ?? [open + 1, open + 1];
    if (STRIPPED_BODY.test(code.slice(from, to))) continue;
    const after = code.slice(end).split(/;|\bTHEN\b|\bLOOP\b/i)[0] ?? "";
    const before = code.slice(Math.max(0, at - 80), at);
    if (COMPARED_AFTER.test(after) || COMPARED_BEFORE.test(before))
      lines.add(code.slice(0, at).split("\n").length);
  }
  return [...lines].sort((a, b) => a - b).map((line) => ({ line }));
}

/**
 * CF-SQLC-1 (cursor-s5-c2, INC-447's casts): the readers of a typed value from a caller's JSON
 * (`json_numeric`, `json_integer`, `json_boolean`, `json_currency`, and from file 7 on `json_uuid` and
 * `json_uuid_array`) and the one escaped pattern of a typed search (`like_contains`) are the only readers
 * of those values; a function body that casts an `->>` of one of its `p_` arguments to a helper's type
 * itself (a number, a whole number, a boolean, a three-letter code, a uuid), or casts to a uuid the
 * elements of one of its `p_` arguments' arrays (`SELECT … x::uuid … FROM jsonb_array_elements_text(p_…) x`),
 * answers a raw database sentence for a malformed value. The uuid forms are judged in a file at or above
 * UUID_CAST_FLOOR (the stamp of the file that made the two uuid readers; the older files' casts stand in
 * functions it redeclares or inside a handler of their own), the others from the guard's own floor.
 */
export const UUID_CAST_FLOOR = "20261221062100";
const HELPER_TYPE =
  /(?:numeric|integer|int|int4|boolean|bool|char\s*\(\s*3\s*\)|character\s*\(\s*3\s*\))(?![\w])/;
const JSON_PATH = /p_\w+(?:\s*->\s*'[^']*')*\s*->>\s*'[^']*'/;
const JSON_ARRAY_PATH = /p_\w+(?:\s*->\s*'[^']*')*/;
const RAW_JSON_CAST = flaggedPattern(
  "gi",
)`\\(\\s*${JSON_PATH}\\s*\\)\\s*::\\s*${HELPER_TYPE}|\\bcast\\s*\\(\\s*${JSON_PATH}\\s+as\\s+${HELPER_TYPE}`;
const RAW_UUID_CAST = flaggedPattern(
  "gi",
)`\\(\\s*${JSON_PATH}\\s*\\)\\s*::\\s*uuid(?![\\w])|\\bcast\\s*\\(\\s*${JSON_PATH}\\s+as\\s+uuid(?![\\w])`;
/** The element form: `x::uuid` in a SELECT that reads `x` from `jsonb_array_elements_text(<a p_ argument's array>) x`. */
const RAW_ELEMENT_CAST = flaggedPattern(
  "gi",
)`\\b(\\w+)\\s*::\\s*uuid\\b[^;]*?\\bFROM\\s+jsonb_array_elements_text\\s*\\(\\s*${JSON_ARRAY_PATH}\\s*\\)\\s*\\1(?![\\w])`;
/** CF-SQLC-2: a search that puts a `p_` argument between two percent signs without escaping it. */
const RAW_SEARCH = /\bI?LIKE\s+'%'\s*\|\|\s*(?:\w+\s*\(\s*)*p_\w+/gi;
const SQL_HELPERS = new Set([
  "json_numeric",
  "json_integer",
  "json_boolean",
  "json_currency",
  "json_uuid",
  "json_uuid_array",
  "like_contains",
]);

function declaredHits(sql: string, pattern: RegExp): Array<{ line: number; fn: string }> {
  const found: Array<{ line: number; fn: string }> = [];
  for (const declaration of declarationsOf(sql)) {
    if (SQL_HELPERS.has(declaration.fn)) continue;
    for (const hit of declaration.body.matchAll(pattern))
      found.push({
        line:
          declaration.bodyLine + declaration.body.slice(0, hit.index ?? 0).split("\n").length - 1,
        fn: declaration.fn,
      });
  }
  return found;
}

/** Whether a file's uuid casts are judged: a file with no 14-digit stamp (a fixture) always, else from UUID_CAST_FLOOR. */
export function judgesUuid(file: string): boolean {
  const stamp = nameStampOf(basename(file));
  return !/^\d{14}$/.test(stamp) || stamp >= UUID_CAST_FLOOR;
}

/**
 * Every raw cast of a caller's JSON in a function body of the file (CF-SQLC-1), with the function's name;
 * `uuid: false` leaves the uuid forms out (a file below UUID_CAST_FLOOR).
 */
export function rawJsonCasts(
  sql: string,
  { uuid = true }: { uuid?: boolean } = {},
): Array<{ line: number; fn: string }> {
  return [
    ...declaredHits(sql, RAW_JSON_CAST),
    ...(uuid ? [...declaredHits(sql, RAW_UUID_CAST), ...declaredHits(sql, RAW_ELEMENT_CAST)] : []),
  ].sort((a, b) => a.line - b.line);
}

/** Every unescaped search of a typed argument in a function body of the file (CF-SQLC-2), with the function's name. */
export function rawSearches(sql: string): Array<{ line: number; fn: string }> {
  return declaredHits(sql, RAW_SEARCH);
}

/** A function body's DECLARE section: from the word to the block's BEGIN. */
const DECLARE_SECTION = /\bDECLARE\b[\s\S]*?\bBEGIN\b/gi;
const DOOR_CONTEXT_CALL = /\bdoor_context\s*\(/gi;

/**
 * Every `door_context(` call inside a DECLARE section of a function body of the file (CF-SQLC-3),
 * with the function's name: a gate is the body's first statement, and a refusal it raises while a
 * variable is set up is not the body's own.
 */
export function declaredDoorContext(sql: string): Array<{ line: number; fn: string }> {
  const found: Array<{ line: number; fn: string }> = [];
  for (const declaration of declarationsOf(sql))
    for (const section of declaration.body.matchAll(DECLARE_SECTION))
      for (const hit of section[0].matchAll(DOOR_CONTEXT_CALL)) {
        const at = (section.index ?? 0) + (hit.index ?? 0);
        found.push({
          line: declaration.bodyLine + declaration.body.slice(0, at).split("\n").length - 1,
          fn: declaration.fn,
        });
      }
  return found;
}

const DO_BLOCK = /\bDO\s+(\$[A-Za-z_][A-Za-z0-9_]*\$|\$\$)[\s\S]*?\1\s*;/gi;
const DO_BLOCK_PARTS = /\bDO\s+(\$[A-Za-z_][A-Za-z0-9_]*\$|\$\$)([\s\S]*?)\1\s*;/gi;

/**
 * Every `DO $tag$ … $tag$;` block of a file (a proof), comments blanked: the whole block, its
 * body between the tags, and their offsets — for the migration guard's proof rules
 * (scripts/conformance/migration-guards.ts, INC-1207).
 */
export function doBlocksOf(
  sql: string,
): Array<{ text: string; offset: number; body: string; bodyOffset: number }> {
  return Array.from(sqlCodeOf(sql).matchAll(DO_BLOCK_PARTS), (match) => {
    const offset = match.index ?? 0;
    const body = match[2] ?? "";
    return {
      text: match[0],
      offset,
      body,
      bodyOffset: offset + match[0].indexOf(match[1] ?? "") + (match[1] ?? "").length,
    };
  });
}
/**
 * One mark per file, in the file's own order (cursor-stage3-b2, ruling 1 point 5): the lines of
 * every file that declares a mark another file declares too, and of every file stamped at or
 * after `floor` whose mark sorts before the mark of a file whose name sorts before its own. A
 * file's mark is what the staging preflight and the apply workflow read (`ownMarkOf`,
 * scripts/lib/migration-mark.ts, INC-094): the ledger of the SQL editor is the marks, so two
 * files with one mark leave one of them looking applied by the other's row, and a mark that runs
 * against the names leaves a later-named file inside the ledger before an earlier-named one.
 * `files` carry the file's base name, `<14-digit stamp>_<id>.sql`.
 */
export function markFindings(
  files: ReadonlyArray<{ name: string; sql: string }>,
  floor: string,
): string[] {
  const marked = files
    .map(({ name, sql }) => ({ name, stamp: nameStampOf(name), mark: ownMarkOf(sql, name) }))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const lines: string[] = [];
  const first = new Map<string, string>();
  for (const { name, mark } of marked) {
    const earlier = first.get(mark);
    if (earlier === undefined) first.set(mark, name);
    else lines.push(`${name}: declares the mark ${mark}, which ${earlier} declares too`);
  }
  for (const [at, file] of marked.entries()) {
    if (!/^[0-9]{14}$/.test(file.stamp) || file.stamp < floor) continue;
    const ahead = marked
      .slice(0, at)
      .filter((other) => other.stamp < file.stamp && other.mark > file.mark)
      .sort((a, b) => (a.mark < b.mark ? 1 : a.mark > b.mark ? -1 : 0))[0];
    if (ahead !== undefined)
      lines.push(
        `${file.name}: sorts after ${ahead.name} by name, but its mark ${file.mark} sorts before that file's ${ahead.mark}`,
      );
  }
  return lines;
}

const MARKS_TABLE = /\bmigration_marks\b/i;
const MARK_ORDER =
  /\bversion"?\s*(?:<(?!>)|>)=?|(?:<|(?<!<)>)=?\s*(?:\w+\.)?"?version\b|\b(?:max|min)\s*\(\s*(?:\w+\.)?"?version\b|\bORDER\s+BY\s+(?:\w+\.)?"?version\b|\bversion"?\s+(?:NOT\s+)?BETWEEN\b/i;

/**
 * Every statement of a `DO` block (a pre-check or a proof) that reads `migration_marks` by ORDER
 * (`version >= '…'`, `<`, `max(version)`, `ORDER BY version`): its line (INC-1739, migration law 17).
 * Two lanes write migrations side by side and reach a database in either order, so a file that
 * refuses "a mark at or past mine" refuses because of another lane's newer file, on every database
 * that lane reached first. A pre-check names marks: the one this file needs (`=`, must be there) and
 * its own (`=`, must not); the body it redeclares is held by its md5.
 */
export function orderedMarkChecks(sql: string): Array<{ line: number }> {
  const code = sqlCodeOf(sql);
  const lines: Array<{ line: number }> = [];
  for (const block of doBlocksOf(sql)) {
    let at = block.offset;
    for (const statement of block.text.split(";")) {
      const table = MARKS_TABLE.exec(statement);
      if (table !== null && MARK_ORDER.test(statement))
        lines.push({ line: code.slice(0, at + table.index).split("\n").length });
      at += statement.length + 1;
    }
  }
  return lines;
}

const EXPLAIN_WORD = /\bEXPLAIN\b/i;
const PATTERN_COMPARISON =
  /\b(?:LIKE|ILIKE|SIMILAR\s+TO)\b|!?~\*?|\b(?:POSITION|STRPOS)\s*\(|\bREGEXP_[A-Z_]+\s*\(/i;

/**
 * Every proof (`DO` block) that reads an `EXPLAIN` and compares text with a pattern in the same
 * block (cursor-stage3-b2, ruling 2 point 3): the line of its first `EXPLAIN`. A plan's text is
 * the planner's choice on scratch rows and the server's version, not the file's own promise: a
 * proof that matches it goes red on a plan that is right, and green on one that is not read. The
 * index is judged by its existence (a catalogue read of `pg_index`).
 */
export function explainTextProofs(sql: string): Array<{ line: number }> {
  const code = sqlCodeOf(sql);
  const lines: Array<{ line: number }> = [];
  for (const block of doBlocksOf(sql)) {
    const word = EXPLAIN_WORD.exec(block.text);
    if (word === null || !PATTERN_COMPARISON.test(block.text)) continue;
    const at = block.offset + word.index;
    lines.push({ line: code.slice(0, at).split("\n").length });
  }
  return lines;
}

const CREATE_FUNCTION =
  /\bCREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s*\(/gi;
const DROP_FUNCTION =
  /\bDROP\s+FUNCTION\s+(?:IF\s+EXISTS\s+)?(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\b/gi;
const BODY_OPENER = /\bAS\s+(\$[A-Za-z_][A-Za-z0-9_]*\$|\$\$)/iy;
const CREATE_TABLE =
  /\bCREATE\s+(?:UNLOGGED\s+)?TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?(?![.\w])/gi;
const DROP_TABLE = /\bDROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?([^;]*?)(?:\s+(?:CASCADE|RESTRICT))?\s*;/gi;
const TABLE_NAME = /^(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?$/i;

/** SQL text with comments blanked and every `DO $tag$ … $tag$;` block blanked (positions kept). */
export function functionCodeOf(sql: string): string {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  return sqlCodeOf(sql).replace(DO_BLOCK, blank);
}

/** The arguments of the call whose `(` is at `open`: each argument's range, and the offset after `)`. */
function argumentsAt(code: string, open: number): { args: Array<[number, number]>; end: number } {
  const args: Array<[number, number]> = [];
  let depth = 0;
  let from = open + 1;
  for (let at = open; at < code.length; at += 1) {
    const ch = code[at];
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth === 0) {
        args.push([from, at]);
        return { args, end: at + 1 };
      }
    } else if (ch === "," && depth === 1) {
      args.push([from, at]);
      from = at + 1;
    }
  }
  args.push([from, code.length]);
  return { args, end: code.length };
}

const KEPT_LITERAL = /^'(?:0123456789|title|description|name)'$/i;
const RANDOM_DRAW =
  /\bgen_random_uuid\s*\(\s*\)|\buuid_generate_v4\s*\(\s*\)|\bmd5\s*\(|\brandom\s*\(\s*\)|\bgen_random_bytes\s*\(|\bto_hex\s*\(/i;
const ASSIGNED = /([A-Za-z_][A-Za-z0-9_]*)(?:\s*\[\s*\])?\s*:=([\s\S]*)$/;
const DECLARED_NAME = /^\s*(?:DO\s+\$[A-Za-z0-9_]*\$\s*)?(?:DECLARE\s+)?([A-Za-z_][A-Za-z0-9_]*)/i;
const TYPE_WORD =
  /^(?:text|varchar|varying|character|char|jsonb|json|uuid|integer|int|int4|int8|bigint|smallint|numeric|boolean|bool|date|timestamptz|timestamp|time|zone|interval|regprocedure|regclass|record|bytea|constant|type|rowtype)$/i;
const DOOR_TEXT_KEY = /^'(?:title|description|name)'$/i;
const DOOR_TEXT_ARGUMENT = /\bp_(?:title|description|name)\s*=>/gi;
const LETTERS_ONLY = /^'[^0-9']*'$/;
const INSERT_COLUMNS = /\bINSERT\s+INTO\s+(?:public\.)?"?listings"?\s*\(/gi;
const VALUES_AFTER = /^\s*(?:OVERRIDING\s+(?:SYSTEM|USER)\s+VALUE\s+)?VALUES\s*/i;
const DOOR_TEXT_COLUMN = /^(?:title|description)$/;

/**
 * Every line where a `DO` block (a proof) sends a random draw's digits through
 * a call as a title, a description or a name (INC-1202): a door's content
 * rules read the text, so a proof's verdict would depend on its draw.
 *
 * Judged: a `jsonb_build_object` pair keyed `'title'`, `'description'` or
 * `'name'`, and a named argument `p_title`, `p_description` or `p_name =>`,
 * whose value holds a draw — `gen_random_uuid()`, `uuid_generate_v4()`,
 * `md5(…)`, `random()`, `gen_random_bytes(…)`, `to_hex(…)` — or a variable
 * assigned by `:=` (declared or in the body) from one, followed to a fixed
 * point. A `translate(…, '0123456789', '<no digit>')` maps the digits to
 * letters, and its value is no draw. INC-1414: also the `title` and `description`
 * values of an `INSERT INTO listings (…) VALUES (…)`, found by their place in
 * the column list (a staff edit re-reads the stored text through
 * `attr_contact_like`). Not judged: positional arguments of a call (the file
 * cannot name their parameter), `SELECT … INTO`, and a bare `=`.
 */
export function randomTexts(sql: string): Array<{ line: number }> {
  const code = sqlCodeOf(sql);
  const lines = new Set<number>();
  for (const block of code.matchAll(DO_BLOCK)) {
    const original = block[0];
    const masked = original
      .replace(EVERY_ONE_LINE_LITERAL, (literal) =>
        KEPT_LITERAL.test(literal) ? literal : `'${" ".repeat(literal.length - 2)}'`,
      )
      .split("");
    for (const call of masked.join("").matchAll(/\btranslate\s*\(/gi)) {
      const open = (call.index ?? 0) + call[0].length - 1;
      if (masked[open] !== "(") continue;
      const { args, end } = argumentsAt(masked.join(""), open);
      const [, digits, letters] = args.map(([from, to]) => original.slice(from, to).trim());
      if (digits !== "'0123456789'" || letters === undefined || !LETTERS_ONLY.test(letters))
        continue;
      masked.fill(" ", call.index ?? 0, end);
    }
    const text = masked.join("");
    const statements: Array<{ from: number; text: string }> = [];
    let from = 0;
    for (const part of text.split(";")) {
      statements.push({ from, text: part });
      from += part.length + 1;
    }
    const drawn = new Set<string>();
    const holdsDraw = (value: string) =>
      RANDOM_DRAW.test(value) ||
      [...drawn].some((name) => flaggedPattern("i")`\\b${name}\\b`.test(value));
    for (let grew = true; grew; ) {
      grew = false;
      for (const statement of statements) {
        const assigned = ASSIGNED.exec(statement.text);
        if (assigned === null) continue;
        let name = assigned[1] ?? "";
        if (TYPE_WORD.test(name)) name = DECLARED_NAME.exec(statement.text)?.[1] ?? "";
        name = name.toLowerCase();
        if (name === "" || drawn.has(name) || !holdsDraw(assigned[2] ?? "")) continue;
        drawn.add(name);
        grew = true;
      }
    }
    const lineAt = (at: number) => code.slice(0, (block.index ?? 0) + at).split("\n").length;
    for (const statement of statements) {
      const at = (offset: number) => statement.from + offset;
      for (const call of statement.text.matchAll(/\bjsonb_build_object\s*\(/gi)) {
        const { args } = argumentsAt(statement.text, (call.index ?? 0) + call[0].length - 1);
        for (let i = 0; i + 1 < args.length; i += 2) {
          const [keyFrom, keyTo] = args[i] ?? [0, 0];
          const [valueFrom, valueTo] = args[i + 1] ?? [0, 0];
          if (
            DOOR_TEXT_KEY.test(statement.text.slice(keyFrom, keyTo).trim()) &&
            holdsDraw(statement.text.slice(valueFrom, valueTo))
          )
            lines.add(lineAt(at(keyFrom)));
        }
      }
      for (const named of statement.text.matchAll(DOOR_TEXT_ARGUMENT)) {
        const tail = `(${statement.text.slice((named.index ?? 0) + named[0].length)}`;
        const [valueFrom, valueTo] = argumentsAt(tail, 0).args[0] ?? [0, 0];
        if (holdsDraw(tail.slice(valueFrom, valueTo))) lines.add(lineAt(at(named.index ?? 0)));
      }
      // INC-1414: a listing a proof inserts is read by the door that later answers for it (a
      // staff edit re-reads the stored title and description through attr_contact_like), so an
      // INSERT INTO listings' `title` and `description` values are judged by their column's place.
      for (const insert of statement.text.matchAll(INSERT_COLUMNS)) {
        const open = (insert.index ?? 0) + insert[0].length - 1;
        const columns = argumentsAt(statement.text, open);
        const names = columns.args.map(([from, to]) =>
          statement.text.slice(from, to).trim().replace(/^"|"$/g, "").toLowerCase(),
        );
        const rows = VALUES_AFTER.exec(statement.text.slice(columns.end));
        if (rows === null) continue;
        let cursor = columns.end + rows[0].length;
        while (statement.text[cursor] === "(") {
          const row = argumentsAt(statement.text, cursor);
          row.args.forEach(([from, to], place) => {
            const column = names[place];
            if (
              column !== undefined &&
              DOOR_TEXT_COLUMN.test(column) &&
              holdsDraw(statement.text.slice(from, to))
            )
              lines.add(lineAt(at(from)));
          });
          cursor = row.end;
          while (/[\s,]/.test(statement.text[cursor] ?? "")) cursor += 1;
        }
      }
    }
  }
  return [...lines].sort((a, b) => a - b).map((line) => ({ line }));
}

export type Declaration = {
  fn: string;
  /** From `CREATE` to the body's opener: the arguments, RETURNS, LANGUAGE, volatility, SECURITY, SET. */
  header: string;
  body: string;
  line: number;
  offset: number;
  /** The 1-based line the body's text starts on (the CREATE's line when there is no body). */
  bodyLine: number;
};

/** Every function declaration of a file (comments and DO blocks removed), in order, with its body. */
export function declarationsOf(sql: string): Declaration[] {
  const code = functionCodeOf(sql);
  const found: Declaration[] = [];
  for (const match of code.matchAll(CREATE_FUNCTION)) {
    const start = match.index ?? 0;
    const fn = (match[1] ?? "").toLowerCase();
    // The argument list: from its `(` to the matching `)`.
    let depth = 0;
    let at = start + match[0].length - 1;
    for (; at < code.length; at += 1) {
      const ch = code[at];
      if (ch === "(") depth += 1;
      else if (ch === ")") {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    // The body: the first `AS $tag$` after the arguments, to its closing tag.
    let body = "";
    let bodyFrom = start;
    let header = code.slice(start, at + 1);
    for (let probe = at + 1; probe < code.length; probe += 1) {
      BODY_OPENER.lastIndex = probe;
      const opener = BODY_OPENER.exec(code);
      if (opener !== null) {
        const tag = opener[1] ?? "$$";
        const from = probe + opener[0].length;
        const to = code.indexOf(tag, from);
        header = code.slice(start, probe);
        body = code.slice(from, to === -1 ? code.length : to);
        bodyFrom = from;
        break;
      }
      if (code[probe] === ";") break;
    }
    const line = code.slice(0, start).split("\n").length;
    const bodyLine = code.slice(0, bodyFrom).split("\n").length;
    found.push({ fn, header, body, line, offset: start, bodyLine });
  }
  return found;
}

export type ObjectKind = "function" | "table";
export type Drop = { name: string; kind: ObjectKind; offset: number };

/** Every function and table a file drops (outside DO blocks), with the offset of the DROP. */
export function dropsOf(sql: string): Drop[] {
  const code = functionCodeOf(sql);
  const drops: Drop[] = Array.from(code.matchAll(DROP_FUNCTION), (match) => ({
    name: (match[1] ?? "").toLowerCase(),
    kind: "function",
    offset: match.index ?? 0,
  }));
  for (const match of code.matchAll(DROP_TABLE))
    for (const name of (match[1] ?? "").split(",")) {
      const table = TABLE_NAME.exec(name.trim());
      if (table?.[1])
        drops.push({ name: table[1].toLowerCase(), kind: "table", offset: match.index ?? 0 });
    }
  return drops.sort((a, b) => a.offset - b.offset);
}

/**
 * How many arguments a parenthesised list holds (`open` is the offset of its `(`); commas inside nested
 * parentheses and brackets (`numeric(10, 2)`, `ARRAY[a, b]`) are not separators, and `()` holds none.
 */
function argumentCountAt(code: string, open: number): number {
  let depth = 0;
  let count = 1;
  let any = false;
  for (let at = open; at < code.length; at += 1) {
    const ch = code[at] ?? "";
    if (ch === "(" || ch === "[") depth += 1;
    else if (ch === ")" || ch === "]") {
      depth -= 1;
      if (depth === 0) return any ? count : 0;
    } else if (ch === "," && depth === 1) count += 1;
    else if (depth >= 1 && !/\s/.test(ch)) any = true;
  }
  return any ? count : 0;
}

/** The number of arguments a declaration's header names (`CREATE … FUNCTION name(<arguments>) …`). */
export function headerArity(header: string): number {
  const open = header.indexOf("(");
  return open === -1 ? 0 : argumentCountAt(header, open);
}

/**
 * A function drop with the number of arguments its list names (C2b, file 6: a function is dropped by its
 * signature, and the file that declares a three-argument form drops the two-argument one in the same file).
 * `arity` is undefined when the DROP names no list; such a drop removes the name whatever its forms.
 */
export type FunctionDrop = { name: string; offset: number; arity: number | undefined };

/** Every function a file drops (outside DO blocks), with the arity of the dropped form when its list is written. */
export function functionDropsOf(sql: string): FunctionDrop[] {
  const code = functionCodeOf(sql);
  return Array.from(code.matchAll(DROP_FUNCTION), (match) => {
    const end = (match.index ?? 0) + match[0].length;
    const open = /^\s*\(/.exec(code.slice(end));
    return {
      name: (match[1] ?? "").toLowerCase(),
      offset: match.index ?? 0,
      arity: open === null ? undefined : argumentCountAt(code, end + open[0].length - 1),
    };
  });
}

/** Whether a drop removes the declaration it meets: no list written, or the same number of arguments. */
function dropMatches(drop: FunctionDrop, header: string): boolean {
  return drop.arity === undefined || drop.arity === headerArity(header);
}

/** Every table a file creates (outside DO blocks), with the offset of the CREATE. */
export function tableCreatesOf(sql: string): Array<{ name: string; offset: number }> {
  return Array.from(functionCodeOf(sql).matchAll(CREATE_TABLE), (match) => ({
    name: (match[1] ?? "").toLowerCase(),
    offset: match.index ?? 0,
  }));
}

const ALTER_TABLE =
  /\bALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?(?![.\w])/gi;
const REFERENCES_OF = /\bREFERENCES\s+(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?/gi;

/**
 * An ad's child tables (INC-1599): each table with a foreign key to `listings` is a DIRECT child (the
 * INSERT of its row takes a key share on the ad's row); each table with a foreign key to a child is
 * a KEYED one (its rows hang from the ad through that child). Read by text, file order, over the
 * CREATE TABLE and ALTER TABLE statements outside `DO` blocks (a `REFERENCES` anywhere in the
 * statement is a foreign key), a DROP TABLE forgetting its table. A foreign key an ALTER TABLE drops
 * is not forgotten: the reader over-counts the children, never under-counts them.
 */
export type AdChildren = ReadonlyMap<string, "direct" | "keyed">;

export function adChildTablesOf(files: ReadonlyArray<MigrationText>): AdChildren {
  const references = new Map<string, Set<string>>();
  for (const { sql } of files) {
    const code = functionCodeOf(sql);
    const namedIn = (from: number): string[] => {
      const end = code.indexOf(";", from);
      return Array.from(
        code.slice(from, end === -1 ? code.length : end).matchAll(REFERENCES_OF),
        (match) => (match[1] ?? "").toLowerCase(),
      );
    };
    const events: Array<{ offset: number; apply: () => void }> = [
      ...tableCreatesOf(sql).map(({ name, offset }) => ({
        offset,
        apply: () => references.set(name, new Set(namedIn(offset))),
      })),
      ...Array.from(code.matchAll(ALTER_TABLE), (match) => ({
        offset: match.index ?? 0,
        apply: () => {
          const name = (match[1] ?? "").toLowerCase();
          const parents = references.get(name) ?? new Set<string>();
          for (const parent of namedIn(match.index ?? 0)) parents.add(parent);
          references.set(name, parents);
        },
      })),
      ...dropsOf(sql)
        .filter((drop) => drop.kind === "table")
        .map(({ name, offset }) => ({ offset, apply: () => references.delete(name) })),
    ];
    events.sort((a, b) => a.offset - b.offset).forEach((event) => event.apply());
  }
  const children = new Map<string, "direct" | "keyed">();
  for (const [table, parents] of references)
    if (table !== "listings" && parents.has("listings")) children.set(table, "direct");
  for (let grew = true; grew; ) {
    grew = false;
    for (const [table, parents] of references)
      if (
        table !== "listings" &&
        !children.has(table) &&
        [...parents].some((p) => children.has(p))
      ) {
        children.set(table, "keyed");
        grew = true;
      }
  }
  return children;
}

/** The migrations' file paths, in file order. */
function migrationFiles(root: string): string[] {
  return walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] }).sort();
}

/**
 * Every public function or table name whose last event across the migrations
 * (file order) is a drop: no CREATE of the same kind after it, and no live
 * object of the other kind by that name (DEC-357).
 */
export function droppedObjects(root: string): Set<string> {
  const state = new Map<string, "live" | "dropped">();
  // The arity of each function's last declaration: a drop that names another form leaves the name live.
  const arities = new Map<string, number>();
  for (const file of migrationFiles(root)) {
    const sql = readFileSync(file, "utf8");
    const events: Array<{ offset: number; apply: () => void }> = [
      ...declarationsOf(sql).map((d) => ({
        offset: d.offset,
        apply: () => {
          state.set(`function:${d.fn}`, "live");
          arities.set(d.fn, headerArity(d.header));
        },
      })),
      ...tableCreatesOf(sql).map((t) => ({
        offset: t.offset,
        apply: () => state.set(`table:${t.name}`, "live"),
      })),
      ...functionDropsOf(sql).map((d) => ({
        offset: d.offset,
        apply: () => {
          const arity = arities.get(d.name);
          if (d.arity === undefined || arity === undefined || d.arity === arity)
            state.set(`function:${d.name}`, "dropped");
        },
      })),
      ...dropsOf(sql)
        .filter((d) => d.kind === "table")
        .map((d) => ({ offset: d.offset, apply: () => state.set(`table:${d.name}`, "dropped") })),
    ];
    events.sort((a, b) => a.offset - b.offset).forEach((event) => event.apply());
  }
  const name = (key: string) => key.slice(key.indexOf(":") + 1);
  const live = new Set([...state].filter(([, to]) => to === "live").map(([key]) => name(key)));
  return new Set(
    [...state]
      .filter(([key, to]) => to === "dropped" && !live.has(name(key)))
      .map(([key]) => name(key)),
  );
}

/** `computed`: the body is built at run time (a template or COMPUTED_BY_HAND); `body` is then "". */
export type LastDeclaration = Declaration & { file: string; computed?: boolean };

const FORMAT_OPENER = /\bformat\s*\(\s*'/gi;
const TEMPLATE_CREATE =
  /^\s*CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+(?:public\.)?(?:"?([A-Za-z_][A-Za-z0-9_]*)"?|(%I))\s*\(/i;
const FIRST_LITERAL_ARGUMENT = /^\s*,\s*'([A-Za-z_][A-Za-z0-9_]*)'/;

/** The text of the literal opening at `from` (its `''` read as `'`), and the offset after it. */
function literalAt(code: string, from: number): { text: string; end: number } {
  let text = "";
  let at = from;
  while (at < code.length) {
    if (code[at] === "'") {
      if (code[at + 1] !== "'") return { text, end: at + 1 };
      text += "'";
      at += 2;
    } else {
      text += code[at];
      at += 1;
    }
  }
  return { text, end: at };
}

/** Every function a file's `DO` blocks declare through a `format()` template, with its offset. */
export function templateDeclarationsOf(sql: string): Array<{ fn: string; offset: number }> {
  const code = sqlCodeOf(sql);
  const found: Array<{ fn: string; offset: number }> = [];
  for (const block of code.matchAll(DO_BLOCK)) {
    const text = block[0];
    for (const opener of text.matchAll(FORMAT_OPENER)) {
      const start = (opener.index ?? 0) + opener[0].length;
      const { text: template, end } = literalAt(text, start);
      const create = TEMPLATE_CREATE.exec(template);
      if (create === null) continue;
      const fn = create[1] ?? FIRST_LITERAL_ARGUMENT.exec(text.slice(end))?.[1];
      if (fn !== undefined)
        found.push({ fn: fn.toLowerCase(), offset: (block.index ?? 0) + start });
    }
  }
  return found;
}

/** A migration file's path and text, as the pure readers below take them. */
export type MigrationText = { file: string; sql: string };

/**
 * What the files say of each function now, for a census of the names a body holds: its newest
 * literal body and the text of each later `DO` block that rebuilds it (the block's own strings read
 * as text, `--` comments removed). A name a later block takes out again is still counted; a function
 * a later DROP removes is left out (`lastEventsOf`).
 */
export function functionTextsOf(files: ReadonlyArray<MigrationText>): Map<string, string> {
  const texts = new Map<string, string>();
  for (const { sql } of files) {
    for (const declaration of declarationsOf(sql)) texts.set(declaration.fn, declaration.body);
    const built = templateDeclarationsOf(sql);
    if (built.length === 0) continue;
    const blocks = doBlocksOf(sql);
    for (const { fn, offset } of built) {
      const block = blocks.find((b) => offset >= b.offset && offset < b.offset + b.text.length);
      texts.set(fn, `${texts.get(fn) ?? ""}\n${block?.text ?? ""}`);
    }
  }
  return new Map(
    [...lastEventsOf(files).keys()].map((fn) => [
      fn,
      (texts.get(fn) ?? "").replace(/\\n/g, "\n").replace(/--[^\n]*/g, ""),
    ]),
  );
}

/** The tree's migrations, in file order, each as its path under the root and its text. */
function readTree(root: string): MigrationText[] {
  return migrationFiles(root).map((file) => ({
    file: file
      .slice(root.length + 1)
      .split("\\")
      .join("/"),
    sql: readFileSync(file, "utf8"),
  }));
}

/** Each function's last event across the migrations (file order): a declaration or a template. */
function readLastEvents(root: string): Map<string, LastDeclaration> {
  return lastEventsOf(readTree(root));
}

/**
 * Each function's last event across the files given, which the caller hands in file order: a
 * declaration or a template, minus the dropped (INC-1521: the lock-order rule reads a whole tree it
 * is handed as text, so a planted tree and the real one are read by the same code).
 */
export function lastEventsOf(files: ReadonlyArray<MigrationText>): Map<string, LastDeclaration> {
  const last = new Map<string, LastDeclaration>();
  for (const { file: rel, sql } of files) {
    const events: Array<{ offset: number; apply: () => void }> = [];
    for (const declaration of declarationsOf(sql)) {
      events.push({
        offset: declaration.offset,
        apply: () => last.set(declaration.fn, { ...declaration, file: rel }),
      });
    }
    for (const { fn, offset } of templateDeclarationsOf(sql)) {
      const line = sql.slice(0, offset).split("\n").length;
      events.push({
        offset,
        apply: () =>
          last.set(fn, {
            fn,
            header: "",
            body: "",
            line,
            offset,
            bodyLine: line,
            file: rel,
            computed: true,
          }),
      });
    }
    for (const drop of functionDropsOf(sql)) {
      events.push({
        offset: drop.offset,
        apply: () => {
          const current = last.get(drop.name);
          if (current !== undefined && dropMatches(drop, current.header)) last.delete(drop.name);
        },
      });
    }
    events.sort((a, b) => a.offset - b.offset).forEach((event) => event.apply());
  }
  return last;
}

const stampOf = (file: string) => (file.split("/").pop() ?? "").slice(0, 14);

/** Whether the reader's last event for a hand-listed name is the one the list stands for. */
function standsFor(event: LastDeclaration, since: string): boolean {
  return event.computed !== true && stampOf(event.file) < since;
}

/**
 * Each function's last declaration across the migrations (file order), minus the
 * dropped; a function whose body is built at run time is `computed` with an
 * empty body.
 */
export function lastDeclarations(
  root: string,
  byHand: Readonly<Record<string, { since: string }>> = COMPUTED_BY_HAND,
): Map<string, LastDeclaration> {
  return lastDeclarationsOf(readTree(root), byHand);
}

/** `lastDeclarations` over files handed in as text (file order), the hand-listed names marked computed. */
export function lastDeclarationsOf(
  files: ReadonlyArray<MigrationText>,
  byHand: Readonly<Record<string, { since: string }>> = COMPUTED_BY_HAND,
): Map<string, LastDeclaration> {
  const last = lastEventsOf(files);
  for (const [fn, { since }] of Object.entries(byHand)) {
    const event = last.get(fn);
    if (event !== undefined && standsFor(event, since))
      last.set(fn, { ...event, header: "", body: "", computed: true });
  }
  return last;
}

const SPACE = /[ \t\n\r\f\v]/;
const byFlags = flaggedPattern("gi");
const TRIGGER_CREATE = byFlags`\\bCREATE${SPACE}+(?:OR${SPACE}+REPLACE${SPACE}+)?TRIGGER${SPACE}+"?(\\w+)"?${SPACE}+AFTER${SPACE}+([^;]*?)\\bON${SPACE}+(?:public\\.)?listings\\b[^;]*?\\bEXECUTE${SPACE}+(?:FUNCTION|PROCEDURE)${SPACE}+(?:public\\.)?"?(\\w+)"?${SPACE}*\\(`;
const TRIGGER_DROP = byFlags`\\bDROP${SPACE}+TRIGGER${SPACE}+(?:IF${SPACE}+EXISTS${SPACE}+)?"?(\\w+)"?${SPACE}+ON${SPACE}+(?:public\\.)?listings\\b`;

/**
 * The AFTER UPDATE triggers on `public.listings` the files leave (file order, each trigger's newest
 * declaration, a drop forgetting it): trigger name → the function it runs (INC-1521). A trigger on
 * another event, another time or another table is not an ad's update.
 */
export function listingUpdateTriggersOf(files: ReadonlyArray<MigrationText>): Map<string, string> {
  const triggers = new Map<string, string>();
  for (const { sql } of files) {
    const code = functionCodeOf(sql);
    const events: Array<{ offset: number; apply: () => void }> = [];
    for (const match of code.matchAll(TRIGGER_CREATE)) {
      const name = (match[1] ?? "").toLowerCase();
      const fn = (match[3] ?? "").toLowerCase();
      events.push({
        offset: match.index ?? 0,
        apply: () => {
          if (/\bUPDATE\b/i.test(match[2] ?? "")) triggers.set(name, fn);
          else triggers.delete(name);
        },
      });
    }
    for (const match of code.matchAll(TRIGGER_DROP))
      events.push({
        offset: match.index ?? 0,
        apply: () => triggers.delete((match[1] ?? "").toLowerCase()),
      });
    events.sort((a, b) => a.offset - b.offset).forEach((event) => event.apply());
  }
  return triggers;
}

/** The tree's own AFTER UPDATE triggers on `public.listings` (see `listingUpdateTriggersOf`). */
export function listingUpdateTriggers(root: string): Map<string, string> {
  return listingUpdateTriggersOf(readTree(root));
}

/** The tree's own child tables of an ad (see `adChildTablesOf`). */
export function adChildTables(root: string): AdChildren {
  return adChildTablesOf(readTree(root));
}

/** COMPUTED_BY_HAND's stale lines: a name no file declares, or whose last event the reader reads. */
export function staleComputedByHand(
  root: string,
  byHand: Readonly<Record<string, { since: string }>> = COMPUTED_BY_HAND,
): string[] {
  const last = readLastEvents(root);
  const stale: string[] = [];
  for (const [fn, { since }] of Object.entries(byHand)) {
    const event = last.get(fn);
    if (event === undefined) stale.push(`${fn}: no migration declares it`);
    else if (!standsFor(event, since))
      stale.push(`${fn}: its last event (${event.file}) is one the reader reads`);
  }
  return stale;
}

const GUARD_MODES = ["--table-creates", "--real-rows", "--real-picks", "--real-row-split"];

/**
 * The proof rules' modes (scripts/conformance/migration-guards.ts, INC-1207):
 * `--table-creates <file>…` one line per CREATE TABLE outside a proof's scratch
 * tables; `--real-rows <file>…` and `--real-picks <file>…` one `<file>: <head>`
 * line per refused statement (`--real-rows` also the park, dial-literal and lock-order
 * rules of the files stamped 20261204060000 or later, DEC-350, INC-1478, INC-1480); `--real-row-split <allowlist> [--whole-tree]` reads
 * offender lines on stdin, prints the refused ones and writes the allowlisted ones to
 * stderr as `  - <file> | <head> | <reason>`. With `--whole-tree` (the tree's own run)
 * the allowlist's lines are judged too and each problem is printed as a refused line
 * (cursor bundle C2a, Part G).
 */
async function guardMode(mode: string, args: string[]): Promise<void> {
  const guards = await import("./migration-guards");
  const out = (line: string) => process.stdout.write(Buffer.from(`${line}\n`, "latin1"));
  if (mode === "--real-row-split") {
    const [list, flag] = args;
    if (list === undefined || (flag !== undefined && flag !== "--whole-tree"))
      throw new Error("migration reader: --real-row-split <allowlist> [--whole-tree]");
    const { refused, allowed, problems } = guards.splitByAllowlist(
      readFileSync(0, "latin1").split("\n"),
      guards.readMigrationBytes(list),
      flag === undefined ? undefined : { ceiling: guards.ALLOWANCE_CEILING },
    );
    for (const line of allowed) process.stderr.write(Buffer.from(`  - ${line}\n`, "latin1"));
    for (const line of refused) out(line);
    for (const line of problems) out(line);
    return;
  }
  for (const file of args) {
    const sql = guards.readMigrationBytes(file);
    if (mode === "--table-creates")
      for (const { line } of guards.tableCreatesOutsideProofs(sql))
        out(`${file}:${line}: a CREATE TABLE outside a proof's scratch tables (DEC-151)`);
    else
      for (const head of mode === "--real-rows"
        ? guards.realRowHeads(sql, file)
        : guards.realPickHeads(sql))
        out(`${file}: ${head}`);
  }
  // The rules of the Stage 2 base (park, dial literal, lock-order): offenders of the same line form.
  if (mode === "--real-rows") {
    // The lock order follows calls and triggers into files the shell did not hand over (below the
    // rules' floors): the whole directory of the first file is the tree it reads (INC-1521).
    const dir = dirname(args[0] ?? ".");
    const tree = walkFiles([dir], { ext: ["sql"] })
      .sort()
      .map((file) => ({ file, sql: guards.readMigrationBytes(file) }));
    for (const line of guards.newRuleLines(
      args.map((file) => ({ file, sql: guards.readMigrationBytes(file) })),
      tree,
    ))
      out(line);
  }
}

/**
 * `--spanning <file>…`: one line per spanning literal; `--random-text <file>…`:
 * one line per random draw sent as a door's text; `--explain-text <file>…`: one line per proof
 * that matches an `EXPLAIN`'s text; `--marks <floor> <file>…`: one line per file whose mark
 * another file declares or runs against the file names (the files are the whole tree, the floor
 * the first stamp judged for order); and the proof rules' modes above — for
 * scripts/check-migrations.sh.
 */
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [mode, ...files] = process.argv.slice(2);
  if (mode !== undefined && GUARD_MODES.includes(mode) && files.length > 0)
    await guardMode(mode, files);
  else if (mode === "--marks" && files.length > 1) {
    const [floor, ...tree] = files;
    for (const line of markFindings(
      tree.map((file) => ({ name: basename(file), sql: readFileSync(file, "utf8") })),
      floor ?? "",
    ))
      console.log(line);
  } else if (
    (mode !== "--spanning" &&
      mode !== "--random-text" &&
      mode !== "--raw-md5" &&
      mode !== "--json-casts" &&
      mode !== "--raw-searches" &&
      mode !== "--declared-doors" &&
      mode !== "--explain-text") ||
    files.length === 0
  )
    throw new Error(
      `migration reader: use --spanning, --random-text, --raw-md5, --json-casts, --raw-searches, --declared-doors, --explain-text, --marks <floor> or ${GUARD_MODES.join(", ")} with their arguments`,
    );
  else
    for (const file of files) {
      const sql = readFileSync(file, "utf8");
      if (mode === "--json-casts")
        for (const { line, fn } of rawJsonCasts(sql, { uuid: judgesUuid(file) }))
          console.log(
            `${file}:${line}: ${fn} casts a value of its caller's JSON itself — read it through json_numeric, json_integer, json_boolean, json_currency, json_uuid or json_uuid_array, which refuse a malformed value as badShape:<field> and never answer a raw database sentence (CF-SQLC-1)`,
          );
      else if (mode === "--raw-searches")
        for (const { line, fn } of rawSearches(sql))
          console.log(
            `${file}:${line}: ${fn} puts a typed argument between two percent signs unescaped — read it as ILIKE public.like_contains(<argument>), so a typed % or _ is text and not a pattern (CF-SQLC-2)`,
          );
      else if (mode === "--declared-doors")
        for (const { line, fn } of declaredDoorContext(sql))
          console.log(
            `${file}:${line}: ${fn} calls door_context inside a DECLARE section — call it as the body's first statement (CF-SQLC-3)`,
          );
      else if (mode === "--explain-text")
        for (const { line } of explainTextProofs(sql))
          console.log(
            `${file}:${line}: a proof reads an EXPLAIN and compares text with a pattern — a plan's text is the planner's choice on scratch rows, not the file's promise: judge the index by its existence (a read of pg_index), never by the plan text (cursor-stage3-b2)`,
          );
      else if (mode === "--spanning")
        for (const { line } of spanningLiterals(sql))
          console.log(
            `${file}:${line}: a string literal spans a line break — write chr(10) or E'\\n' (INC-1089)`,
          );
      else if (mode === "--raw-md5")
        for (const { line } of rawBodyMd5s(sql))
          console.log(
            `${file}:${line}: an md5 of a body is compared with a literal without removing the carriage return — read md5(replace(<the body>, chr(13), '')): a proof's verdict never depends on how its file is carried (INC-1089, rule 30's carrier law)`,
          );
      else
        for (const { line } of randomTexts(sql))
          console.log(
            `${file}:${line}: a proof sends a random draw's digits through a door as a title, a description or a name (a call's argument, or a listing's inserted text) — map them: translate(…, '0123456789', 'ghijkmnopr') (INC-1202)`,
          );
    }
}
