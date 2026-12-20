import { type Catalogue } from "../doors/catalogue";
import { flaggedPattern } from "../lib/pattern";
import { type Finding } from "./messages-store";

/**
 * Cursor stage 3 x1 — THE LADDER'S AND THE REMOVER'S CENSUS, two of the three guards of the brief's
 * CONFORMANCE GUARD (the third, CF-MSG-8, is messages-codes.ts). Both read the migrations' LAST
 * declarations through the door catalogue, as messages-store.ts does.
 *
 * CF-MSG-7 — ONLY `standing_apply` WRITES THE STRIKES AND THE LIMITS. A person's standing is the
 * ladder's one fact; a second writer is a second ladder. On every function's last declaration, no
 * body inserts into, updates, deletes from, merges into or truncates `standing_strikes` or
 * `standing_limits` but `standing_apply`'s (the overturn of a strike, its limit's end and the case for
 * staff are its own steps: `standing_appeal_overturned` calls it).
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
 */

export const LADDER_TABLES: readonly string[] = ["standing_strikes", "standing_limits"];
export const LADDER_WRITER = "standing_apply";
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
