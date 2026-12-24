import { pattern } from "../lib/pattern";
import { walkChain, DYNAMIC_SQL, type RowIndex } from "./chain";
import type { Manifest, ManifestLine } from "./manifest";
import {
  MECHANISM,
  VERBS,
  gatePermissions,
  literalAsks,
  subjectOf,
  writtenTables,
} from "./register-readers";
import {
  REGISTER_FILE,
  parseRegister,
  type AlsoKind,
  type RegisterEvidence,
} from "./register-file";
import type { DoorRow } from "./rows";

export {
  REGISTER_FILE,
  parseRegister,
  type Register,
  type RegisterEvidence,
} from "./register-file";
export {
  VERBS,
  WORDS,
  gatePermissions,
  literalAsks,
  subjectOf,
  writtenTables,
  type PermissionAsk,
} from "./register-readers";

/**
 * THE PERMISSION REGISTER AND ITS JUDGE (cursor bundle C9, Part B; DEC-538, INC-1424). A staff
 * door's write asks a permission of the resource that owns the table; a staff reader asks `view`
 * of the resource whose rows it answers; a door's name and its permission say the same act; every
 * exception is a line with its reason, and a line nothing needs fails. The register is
 * scripts/doors/permission-register.txt (the supervisor's text, DEC-538): one line per table of
 * schema public (`table | owner | note`; the owner a resource, `shared` or `none`), then its
 * exception lines:
 *
 *   effect    | <door> | <table> | <reason>                  a write to another resource's table
 *   reader    | <door> | <reason>                            a reader that asks an action but view
 *   reference | <door> | <asks> | <reason>                   a reader that names another resource's rows
 *   also      | <door> | <permission> | <kind> | <when>      a further permission on the chain
 *   verb      | <door> | <reason>                            a name that says an act its permission does not
 *
 * The judge reads the chain of each staff door through the one walk (chain.ts: the functions a
 * body names, the triggers on the tables it writes, to any depth). LIMITS: it reads names and
 * patterns, not meaning — a reader's subject is its name's first subject word (`WORDS`), and a write
 * hidden behind dynamic SQL is named (`chain-writes-unread`), not read.
 *
 * Kinds (each planted in check-doors' self-test, DEC-334):
 * - register-table-missing    a table of schema public on no register line;
 * - register-table-gone       a table line for no table;
 * - register-owner-unknown    an owner that is no resource (nor `shared`, nor `none`);
 * - register-malformed        a line the grammar cannot read, or a table on two lines;
 * - door-writes-unowned       a staff door whose chain writes a table its permission's resource does
 *                             not own, with no `effect` line for that door and table;
 * - reader-asks-not-view      a staff reader that asks an action other than `view`, with no `reader` line;
 * - reader-names-other        a staff reader whose name says another resource's rows, with no `reference` line;
 * - reference-not-held        a `reference` line whose door no longer asks the permission it names;
 * - chain-asks-further        a function on a staff door's chain that asks a further permission (a literal
 *                             `has_permission…` or `require_step_up_if_needed` call, or a second
 *                             `door_context` of the door's own body) on no `also` line;
 * - door-verb-off-act         a door named delete, create, upsert or import whose action is another,
 *                             with no `verb` line;
 * - register-line-stale       a register line nothing needs;
 * - chain-writes-unread       a body on a staff door's chain whose writes cannot be read (dynamic SQL).
 */

export const REGISTER_KINDS = [
  "register-table-missing",
  "register-table-gone",
  "register-owner-unknown",
  "register-malformed",
  "door-writes-unowned",
  "reader-asks-not-view",
  "reader-names-other",
  "reference-not-held",
  "chain-asks-further",
  "door-verb-off-act",
  "register-line-stale",
  "chain-writes-unread",
] as const;
export type RegisterKind = (typeof REGISTER_KINDS)[number];
export type RegisterFinding = { kind: RegisterKind; key: string; what: string; where: string };

const isStaffLine = (line: ManifestLine) => line.class === "staff" || line.class === "staff-reader";

/** Every finding of the register against the rows, the manifest and the migrations' tables and resources. */
export function registerFindings(
  evidence: RegisterEvidence,
  rows: readonly DoorRow[],
  manifest: Manifest,
  index: RowIndex,
): RegisterFinding[] {
  const register = parseRegister(evidence.text);
  const found: RegisterFinding[] = [];
  const at = (line: number) => `${REGISTER_FILE}:${line}`;
  const add = (kind: RegisterKind, key: string, what: string, where: string) =>
    found.push({ kind, key, what, where });
  for (const error of register.errors)
    add("register-malformed", `line ${error.line}`, error.what, at(error.line));
  const owners = new Set([...evidence.resources, "shared", "none"]);
  for (const table of evidence.tables)
    if (!register.tables.has(table))
      add(
        "register-table-missing",
        table,
        "a table of schema public on no register line",
        REGISTER_FILE,
      );
  for (const [table, entry] of register.tables) {
    if (!evidence.tables.has(table))
      add("register-table-gone", table, "a register line for no table", at(entry.line));
    if (!owners.has(entry.owner))
      add(
        "register-owner-unknown",
        `${table} ${entry.owner}`,
        `${entry.owner} is no resource, nor shared, nor none`,
        at(entry.line),
      );
  }

  const usedEffects = new Set<string>();
  const usedReaders = new Set<string>();
  const usedAlso = new Set<string>();
  const usedVerbs = new Set<string>();
  const usedReferences = new Set<string>();
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const staff = [...manifest.lines.values()].filter(isStaffLine);
  const seenKeys = new Set<string>();
  const addOnce = (kind: RegisterKind, key: string, what: string, where: string) => {
    if (seenKeys.has(`${kind} ${key}`)) return;
    seenKeys.add(`${kind} ${key}`);
    add(kind, key, what, where);
  };
  for (const line of staff) {
    const row = byKey.get(line.key);
    const permission = line.permission;
    if (row === undefined || permission === null) continue;
    const door = line.name;
    const resources = line.rowResources.length > 0 ? line.rowResources : [permission.resource];
    const own = `${resources.join("+")}:${permission.action}`;
    const steps = walkChain(row, index, false);
    const written = new Set<string>();
    for (const step of steps) {
      // A body assembled or patched when the migrations apply (`computed`) or built as text at run
      // time is read only in part: it is named, and its static text is not counted as its writes.
      if (step.row.computed === true || DYNAMIC_SQL.test(step.text))
        addOnce(
          "chain-writes-unread",
          `${door} ${step.row.name}`,
          `${step.row.key} is built or patched at run time: its writes cannot be read`,
          step.row.where,
        );
      else for (const table of writtenTables(step.text, evidence.tables)) written.add(table);
    }
    for (const table of [...written].sort()) {
      const owner = register.tables.get(table)?.owner;
      if (owner === "shared" || (owner !== undefined && resources.includes(owner))) continue;
      if (register.effects.has(`${door} ${table}`)) usedEffects.add(`${door} ${table}`);
      else
        addOnce(
          "door-writes-unowned",
          `${door} ${table}`,
          `[${own}] writes ${table} (owner ${owner ?? "none"})`,
          row.where,
        );
    }
    if (line.class === "staff-reader" && permission.action !== "view") {
      if (register.readers.has(door)) usedReaders.add(door);
      else
        addOnce("reader-asks-not-view", door, `[${own}] asks an action other than view`, row.where);
    }
    if (line.class === "staff-reader") {
      const subject = subjectOf(door);
      if (subject !== null && !resources.includes(subject)) {
        const reference = register.references.get(door);
        if (reference === undefined)
          addOnce(
            "reader-names-other",
            door,
            `[${own}] names ${subject}, another resource's rows`,
            row.where,
          );
        else usedReferences.add(door);
      }
    }
    const asked = (pair: string, kinds: readonly AlsoKind[], first: AlsoKind, where: string) => {
      if (resources.some((resource) => pair === `${resource}:${permission.action}`)) return;
      const hit = kinds.find((kind) => register.also.has(`${door} ${pair} ${kind}`));
      if (hit !== undefined) usedAlso.add(`${door} ${pair} ${hit}`);
      else
        addOnce(
          "chain-asks-further",
          `${door} ${pair} ${first}`,
          `${own} door also asks ${pair}`,
          where,
        );
    };
    for (const pair of gatePermissions(row.body)) asked(pair, ["gate"], "gate", row.where);
    for (const step of steps) {
      if (MECHANISM.has(step.row.name)) continue;
      for (const ask of literalAsks(step.text))
        if (ask.fn === "require_step_up_if_needed")
          asked(ask.permission, ["step", "gate"], "step", step.row.where);
        else asked(ask.permission, ["gate", "enrich"], "gate", step.row.where);
    }
    for (const [word, actions] of VERBS) {
      if (!pattern`(^|_)${word}(_|$)`.test(door)) continue;
      if (actions.has(permission.action)) continue;
      if (line.class !== "staff" && word !== "delete") continue;
      if (register.verbs.has(door)) usedVerbs.add(door);
      else addOnce("door-verb-off-act", `${door} ${word}`, `[${own}] says ${word}`, row.where);
    }
  }
  const held = new Map(staff.map((line) => [line.name, line.permission]));
  for (const [door, entry] of register.references) {
    const permission = held.get(door);
    const asks =
      permission === undefined || permission === null
        ? null
        : `${permission.resource}:${permission.action}`;
    if (asks !== entry.asks)
      add(
        "reference-not-held",
        door,
        `the line says ${entry.asks}; the door asks ${asks ?? "no staff permission"}`,
        at(entry.line),
      );
    else if (!usedReferences.has(door))
      add(
        "register-line-stale",
        `reference ${door} ${entry.asks}`,
        "the door names no other resource's rows",
        at(entry.line),
      );
  }
  const stale = (label: string, key: string, line: number) =>
    add("register-line-stale", `${label} ${key}`, "nothing needs this line", at(line));
  for (const [key, entry] of register.effects)
    if (!usedEffects.has(key)) stale("effect", key, entry.line);
  for (const [key, entry] of register.readers)
    if (!usedReaders.has(key)) stale("reader", key, entry.line);
  for (const [key, entry] of register.also) if (!usedAlso.has(key)) stale("also", key, entry.line);
  for (const [key, entry] of register.verbs)
    if (!usedVerbs.has(key)) stale("verb", key, entry.line);
  return found;
}
