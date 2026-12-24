import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

import { type Catalogue } from "../doors/catalogue";
import { flaggedPattern } from "../lib/pattern";
import { visitTs, walkFiles } from "./kit";
import { type Finding } from "./messages-store";

/**
 * Cursor stage 3 x1 — THE LADDER'S, THE REMOVER'S AND THE TRACK'S CENSUS, three of the four guards of
 * the brief's CONFORMANCE GUARD (CF-MSG-8 is messages-codes.ts). The first two read the migrations'
 * LAST declarations through the door catalogue, as messages-store.ts does; the third reads them and
 * the server's own files.
 *
 * CF-MSG-7 — ONLY `standing_apply` WRITES THE STRIKES AND THE LIMITS. A person's standing is the
 * ladder's one fact; a second writer is a second ladder. On every function's last declaration, no
 * body inserts into, updates, deletes from, merges into or truncates `standing_strikes` or
 * `standing_limits` but `standing_apply`'s (the overturn of a strike, its limit's end and the case for
 * staff are its own steps: `standing_appeal_overturned` calls it), and the two service-only functions a
 * PERSON'S OWN DECISION goes through (cursor-stage3-x2, contract 11), which are no second ladder: they
 * count nothing. `standing_track_close` hangs a closing for good on a strike that stands;
 * `standing_restore` puts back an ended strike when a person refuses its words again.
 *
 * CF-MSG-9 (contract 10, INC-1674) — A BUILT KIND'S VERDICT HAS ITS REMOVER. A verdict is final
 * (`screening_verdicts_final` refuses its deletion) unless its item is gone. An ad's verdict goes with
 * its ad (the cascade, the listing's own row); a verdict on any other built kind names no ad, so for
 * every built kind but `listing`:
 *   (a) the last declaration of `screening_verdicts_final` has the branch that lets the verdict go
 *       once its item is gone — `OLD.item_kind = '<kind>' AND NOT EXISTS (…)`, a branch that lets a
 *       verdict go while its item exists is no remover — and
 *   (b) an AFTER DELETE statement trigger on the kind's table calls `screening_verdicts_gone('<kind>')`,
 *       so the delete of an item removes its verdicts in the same statement.
 * A kind is built when the migrations' last `UPDATE screening_kinds SET built` of it says so
 * (`builtKindsOf`, messages-store.ts).
 *
 * CF-MSG-10 (ruling 3 of cursor-stage3-x1, DEC-710, DEC-711) — A READER OF THE STANDING NAMES ITS TRACK.
 * `standing_state` answers a track each for the messaging and the posting strikes and, beside them,
 * `strikes`, their total; no effect of the ladder reads the total, because a refused ad (a posting
 * strike) closes none of the messaging effects. So on every function's last declaration, and in every
 * non-test file under `src/server/` that names `standing_state` or `my_standing`, nothing takes the
 * total: no `->> 'strikes'` (or `-> 'strikes'`, `#>> '{strikes}'`) on the answer, directly or through
 * a variable it was put in; no `strikes` key at the top level of a shape, no `.strikes` read that is
 * not a track's (`messaging.strikes`); and no function hands the whole answer on (`RETURN
 * standing_state(…)`, the total included). `my_standing`, which shows a person their own standing
 * whole, is the one allowlisted line (`TOTAL_ALLOWLIST`, `key | reason | until`; stale or expired
 * lines fail).
 */

export const LADDER_TABLES: readonly string[] = ["standing_strikes", "standing_limits"];
export const LADDER_WRITER = "standing_apply";
/** The writers of a person's own decision on a person (admin_standing_decide, admin_ai_decision_review). */
export const DECISION_WRITERS: readonly string[] = ["standing_restore", "standing_track_close"];
export const REMOVER_FUNCTION = "screening_verdicts_final";
export const VERDICT_REMOVER = "screening_verdicts_gone";
/** The kind the ad's own cascade removes; every other built kind needs its own remover. */
export const CASCADE_KIND = "listing";

/** The tables a body writes among `tables`: insert, update, delete, merge or truncate. */
export function ladderWritesOf(body: string, tables: readonly string[]): string[] {
  const written = new Set<string>();
  for (const table of tables) {
    const forms = [
      flaggedPattern("i")`\\bINSERT\\s+INTO\\s+(?:public\\.)?"?${table}"?\\b`,
      flaggedPattern(
        "i",
      )`\\bUPDATE\\s+(?:ONLY\\s+)?(?:public\\.)?"?${table}"?(?:\\s+(?:AS\\s+)?\\w+)?\\s+SET\\b`,
      flaggedPattern("i")`\\bDELETE\\s+FROM\\s+(?:ONLY\\s+)?(?:public\\.)?"?${table}"?\\b`,
      flaggedPattern("i")`\\bMERGE\\s+INTO\\s+(?:ONLY\\s+)?(?:public\\.)?"?${table}"?\\b`,
      flaggedPattern("i")`\\bTRUNCATE\\s+(?:TABLE\\s+)?(?:ONLY\\s+)?(?:public\\.)?"?${table}"?\\b`,
    ];
    if (forms.some((form) => form.test(body))) written.add(table);
  }
  return [...written].sort();
}

const BY_PLACE = (a: Finding, b: Finding) =>
  a.file.localeCompare(b.file) || a.line - b.line || a.what.localeCompare(b.what);

/** CF-MSG-7 over a catalogue: every function but the writer that writes a ladder table. */
export function ladderFindings(catalogue: Catalogue): Finding[] {
  const findings: Finding[] = [];
  for (const fn of catalogue.functions.values()) {
    if (fn.name === LADDER_WRITER) continue;
    if (
      DECISION_WRITERS.includes(fn.name) &&
      ![...fn.roles].some((role) => role !== "service_role")
    )
      continue;
    const written = ladderWritesOf(fn.body, LADDER_TABLES);
    if (written.length > 0)
      findings.push({
        file: fn.file,
        line: fn.line,
        what: `${fn.name} writes ${written.join(" and ")}; only ${LADDER_WRITER} may`,
      });
  }
  return findings.sort(BY_PLACE);
}

/** Whether a body of `screening_verdicts_final` lets a `kind`'s verdict go once its item is gone. */
export function hasRemoverBranch(body: string, kind: string): boolean {
  return flaggedPattern(
    "i",
  )`\\bOLD\\.item_kind\\s*=\\s*'${kind}'\\s+AND\\s+NOT\\s+EXISTS\\s*\\(`.test(body);
}

/**
 * The kinds whose items' deletes call `screening_verdicts_gone('<kind>')` after the statement, as the
 * migrations in order leave them (a later DROP TRIGGER forgets its trigger).
 */
export function removerTriggerKinds(files: ReadonlyArray<{ name: string; sql: string }>): string[] {
  const create = flaggedPattern(
    "gi",
  )`\\bCREATE\\s+TRIGGER\\s+"?(\\w+)"?\\s+AFTER\\s+DELETE\\s+ON\\s+(?:public\\.)?"?(\\w+)"?[^;]*?\\bFOR\\s+EACH\\s+STATEMENT\\s+EXECUTE\\s+(?:FUNCTION|PROCEDURE)\\s+(?:public\\.)?${VERDICT_REMOVER}\\s*\\(\\s*'([a-z_]+)'\\s*\\)`;
  const drop = flaggedPattern(
    "gi",
  )`\\bDROP\\s+TRIGGER\\s+(?:IF\\s+EXISTS\\s+)?"?(\\w+)"?\\s+ON\\s+(?:public\\.)?"?(\\w+)"?`;
  const live = new Map<string, string>();
  for (const file of [...files].sort((a, b) => a.name.localeCompare(b.name))) {
    const events = [
      ...[...file.sql.matchAll(create)].map((hit) => ({
        at: hit.index ?? 0,
        key: `${hit[2] ?? ""}.${hit[1] ?? ""}`.toLowerCase(),
        kind: hit[3] ?? "",
      })),
      ...[...file.sql.matchAll(drop)].map((hit) => ({
        at: hit.index ?? 0,
        key: `${hit[2] ?? ""}.${hit[1] ?? ""}`.toLowerCase(),
        kind: null,
      })),
    ].sort((a, b) => a.at - b.at);
    for (const event of events) {
      if (event.kind === null) live.delete(event.key);
      else live.set(event.key, event.kind);
    }
  }
  return [...new Set(live.values())].sort();
}

/** CF-MSG-9 over a catalogue and the migrations: every built kind but the ad's has its two removers. */
export function removerFindings(
  catalogue: Catalogue,
  files: ReadonlyArray<{ name: string; sql: string }>,
  built: readonly string[],
): Finding[] {
  const findings: Finding[] = [];
  const kinds = built.filter((kind) => kind !== CASCADE_KIND);
  const final = [...catalogue.functions.values()].find((fn) => fn.name === REMOVER_FUNCTION);
  const triggers = removerTriggerKinds(files);
  for (const kind of kinds) {
    if (final === undefined)
      findings.push({ file: "(catalogue)", line: 0, what: `${REMOVER_FUNCTION} is not declared` });
    else if (!hasRemoverBranch(final.body, kind))
      findings.push({
        file: final.file,
        line: final.line,
        what: `${REMOVER_FUNCTION} has no branch that lets a '${kind}' verdict go once its item is gone`,
      });
    if (!triggers.includes(kind))
      findings.push({
        file: "(migrations)",
        line: 0,
        what: `no AFTER DELETE statement trigger calls ${VERDICT_REMOVER}('${kind}'): deleting a '${kind}' item leaves its verdicts`,
      });
  }
  return findings.sort(BY_PLACE);
}

/** The ladder's one reader, and the door that shows a person their own standing whole. */
export const STANDING_READERS: readonly string[] = ["standing_state", "my_standing"];
/** The allowlist of CF-MSG-10: `key | reason | until`, the key a function's name or a file's path. */
export const TOTAL_ALLOWLIST = "scripts/conformance/messages-total-allowlist.txt";

/** The tracks of the standing: the two names a reader of a strike count must go through. */
const TRACKS: ReadonlySet<string> = new Set(["messaging", "posting"]);

/** A call of `standing_state(…)`, its arguments (one level of parentheses inside) included. */
const CALL_ARGS = /\((?:[^()]|\([^()]*\))*\)/;
/** The step that takes the total out of the answer: `->> 'strikes'`, `-> 'strikes'`, `#>> '{strikes}'`. */
const TOTAL_STEP = /(?:->>?\s*'strikes'|#>>?\s*'\{strikes\}')/;

/** How one SQL body takes the standing's total: each form it uses, named once. */
export function standingTotalFormsOf(body: string): string[] {
  const forms = new Set<string>();
  const direct = flaggedPattern("i")`\\bstanding_state\\s*${CALL_ARGS}\\s*\\)?\\s*${TOTAL_STEP}`;
  if (direct.test(body)) forms.add("reads the total from the answer");
  const whole = flaggedPattern("i")`\\bRETURN\\s+(?:public\\.)?standing_state\\s*${CALL_ARGS}\\s*;`;
  if (whole.test(body)) forms.add("hands the whole answer on, the total included");
  // a variable the answer was put in (`v := standing_state(…)` or `SELECT standing_state(…) INTO v`)
  const held = new Set<string>();
  const assigned = flaggedPattern(
    "gi",
  )`\\b(\\w+)\\s*:?=\\s*(?:public\\.)?standing_state\\s*${CALL_ARGS}`;
  const selected = flaggedPattern(
    "gi",
  )`\\bSELECT\\s+(?:public\\.)?standing_state\\s*${CALL_ARGS}\\s+INTO\\s+(\\w+)`;
  for (const hit of [...body.matchAll(assigned), ...body.matchAll(selected)])
    if (hit[1] !== undefined) held.add(hit[1]);
  for (const name of held) {
    if (flaggedPattern("i")`\\b${name}\\s*${TOTAL_STEP}`.test(body))
      forms.add("reads the total from the answer");
    if (flaggedPattern("i")`\\bRETURN\\s+${name}\\s*;`.test(body))
      forms.add("hands the whole answer on, the total included");
  }
  return [...forms].sort();
}

/** The name a property, a key or a binding carries, when it is a plain word or a string. */
function wordOf(name: ts.Node | undefined): string | null {
  if (name === undefined) return null;
  return ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNoSubstitutionTemplateLiteral(name)
    ? name.text
    : null;
}

/** Whether `expression` is a track: `….messaging`, `….posting["messaging"]`, or a binding named so. */
function isTrack(expression: ts.Node): boolean {
  if (ts.isIdentifier(expression)) return TRACKS.has(expression.text);
  if (ts.isPropertyAccessExpression(expression)) return TRACKS.has(expression.name.text);
  if (ts.isElementAccessExpression(expression))
    return TRACKS.has(wordOf(expression.argumentExpression) ?? "");
  if (ts.isNonNullExpression(expression) || ts.isParenthesizedExpression(expression))
    return isTrack(expression.expression);
  return false;
}

/** Whether a key or a binding sits inside a property or a binding named for a track. */
function insideTrack(node: ts.Node): boolean {
  for (let up: ts.Node | undefined = node.parent; up !== undefined; up = up.parent) {
    if (ts.isPropertyAssignment(up) || ts.isPropertySignature(up))
      if (TRACKS.has(wordOf(up.name) ?? "")) return true;
    if (ts.isBindingElement(up))
      if (TRACKS.has(wordOf(up.propertyName ?? up.name) ?? "")) return true;
  }
  return false;
}

/** The lines of a TypeScript text that take the standing's total: a top-level `strikes` read, key or binding. */
export function standingTotalLinesOf(file: string, text: string): number[] {
  const lines = new Set<number>();
  visitTs(
    file,
    (node, source) => {
      const at = () => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (ts.isPropertyAccessExpression(node) && node.name.text === "strikes") {
        if (!isTrack(node.expression)) lines.add(at());
      } else if (
        ts.isElementAccessExpression(node) &&
        wordOf(node.argumentExpression) === "strikes"
      ) {
        if (!isTrack(node.expression)) lines.add(at());
      } else if (
        (ts.isPropertyAssignment(node) ||
          ts.isPropertySignature(node) ||
          ts.isShorthandPropertyAssignment(node)) &&
        wordOf(node.name) === "strikes"
      ) {
        if (!insideTrack(node)) lines.add(at());
      } else if (
        ts.isBindingElement(node) &&
        wordOf(node.propertyName ?? node.name) === "strikes"
      ) {
        if (!insideTrack(node)) lines.add(at());
      }
    },
    text,
  );
  return [...lines].sort((a, b) => a - b);
}

/** A place that takes the standing's total, with the key an allowlist line names it by. */
export type TotalReader = Finding & { key: string };

/**
 * CF-MSG-10 over a catalogue and the server's files: every function whose last declaration takes the
 * total of `standing_state`'s answer (its key the function's name), and every file that names a reader
 * of the standing and takes the total (its key the file's path).
 */
export function standingTotalReaders(
  catalogue: Catalogue,
  sources: ReadonlyArray<{ file: string; text: string }>,
): TotalReader[] {
  const readers: TotalReader[] = [];
  for (const fn of catalogue.functions.values()) {
    const forms = standingTotalFormsOf(fn.body);
    if (forms.length > 0)
      readers.push({
        key: fn.name,
        file: fn.file,
        line: fn.line,
        what: `${fn.name} takes the standing's total (${forms.join("; ")}): name the track, #>> '{messaging,strikes}' or #>> '{posting,strikes}'`,
      });
  }
  for (const source of sources) {
    if (!STANDING_READERS.some((name) => source.text.includes(name))) continue;
    for (const line of standingTotalLinesOf(source.file, source.text))
      readers.push({
        key: source.file,
        file: source.file,
        line,
        what: `${source.file} reads the standing's total (a top-level \`strikes\`): name the track, \`messaging.strikes\` or \`posting.strikes\``,
      });
  }
  return readers.sort(BY_PLACE);
}

/** The readers an allowlist line does not name: each a finding. */
export function totalFindings(
  readers: readonly TotalReader[],
  allowed: ReadonlySet<string>,
): Finding[] {
  return readers
    .filter((reader) => !allowed.has(reader.key))
    .map(({ file, line, what }) => ({ file, line, what }));
}

/**
 * The server's own non-test files, as paths from `root` and their text: `src/server` (what
 * CF-MSG-10 reads), or the folders CF-MSG-11 names (messages-callers.ts).
 */
export function serverSources(
  root: string,
  folders: readonly string[] = ["src/server"],
): Array<{ file: string; text: string }> {
  return walkFiles(
    folders.map((folder) => join(root, folder)),
    { ext: ["ts", "tsx"], skipTests: true },
  ).map((path) => ({ file: relative(root, path), text: readFileSync(path, "utf8") }));
}
