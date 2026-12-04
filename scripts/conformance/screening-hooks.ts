import { readFileSync } from "node:fs";
import { join } from "node:path";

import { rowIndex, walkChain } from "../doors/chain";
import { exactWord } from "../lib/pattern";
import { parseManifest, type ManifestLine } from "../doors/manifest";
import { browserCallable, staticRows, type DoorRow } from "../doors/rows";
import { codeOf, walkFiles } from "./kit";
import { readLines, type Line } from "./market-columns";
import { lastDeclarations } from "./migration-reader";
import { screeningWriters } from "./pause-switches";

/**
 * Stage 2, the base (DEC-458) — THE SCREENING-HOOK CENSUS. Anything a person enters that another
 * person can see is judged before it is seen; so no door stores a person's text or file without a
 * screening hook, a recorded exception or a named later part. The subjects are every manifest line
 * of class `owner` or `public-door` and every server route outside `admin/` whose source names a
 * write method; `screening-hooks.txt` classifies EVERY subject, one line each, in the form of
 * `market-columns.txt` (`<subject> | <class> | <reason>`, read by the same `readLines`) —
 * deliberately not through the kit's `readAllowlist`, which is for a census's findings (CF-KIT-7).
 *
 *   hook       — the chain reaches `screening_enqueue` (a door: `walkChain`, triggers on; a route:
 *                its source calls a door whose line is `hook`)
 *   at-publish — it stores a draft's content, or refuses the typed lines of a published ad; a
 *                draft is judged when it is published
 *   own-path   — a recorded exception with a check of its own (the photo check, the name check)
 *   no-content — it stores no text or file of a person that another person reads
 *   later      — a surface whose part has not landed
 *
 * The reason of an `own-path` or a `later` line names its decision (`DEC-n` or `INC-n`). The
 * inverse law: every function `screeningWriters` names that a browser role may execute has a
 * `hook` line.
 *
 * Stage 2, the doors for the screens (cursor stage 2 A4, Part D): the posting hold. A door whose line is
 * `hook` or `at-publish` stores or publishes an ad's content, so its chain also reaches
 * `screening_posting_gate` (`postingHeld` for a seller whose ad is held as severe in a market that
 * decides automatically): a door of the set whose chain does not is `gate-unreached`.
 */

export const HOOKS_FILE = "scripts/conformance/screening-hooks.txt";
export const HOOK_CLASSES = ["hook", "at-publish", "own-path", "no-content", "later"] as const;
export type HookClass = (typeof HOOK_CLASSES)[number];

/** The function every hook reaches. */
export const ENQUEUE = "screening_enqueue";

/** The function every door that stores or publishes an ad's content reaches (Part D). */
export const POSTING_GATE = "screening_posting_gate";

/** A decision the reason names. */
const DECISION = /\b(?:DEC|INC)-\d+\b/;
/** A route's handler key for a write method. */
const WRITE_METHOD = /\b(?:POST|PUT|PATCH|DELETE)\s*:/;

export type HookFinding = { kind: string; key: string; what: string };

export type Route = { path: string; source: string };

export type HookInput = {
  lines: Line[];
  doors: readonly ManifestLine[];
  rows: readonly DoorRow[];
  routes: readonly Route[];
  /** The functions whose last declaration writes 'screening' into a listing's status. */
  writers: readonly string[];
};

export const doorSubject = (key: string): string => `door#${key}`;
export const routeSubject = (path: string): string => `route#${path}`;

/** Whether a source names a door as a call (not only in a comment). */
function callsDoor(source: string, name: string): boolean {
  return exactWord(name).test(codeOf(source));
}

export function hookFindings(input: HookInput): HookFinding[] {
  const found: HookFinding[] = [];
  const add = (kind: string, key: string, what: string) => found.push({ kind, key, what });
  const byKey = new Map<string, Line>();
  for (const line of input.lines) {
    if (byKey.has(line.key))
      add("duplicate-line", line.key, `a second line (${String(line.line)})`);
    else byKey.set(line.key, line);
    if (!(HOOK_CLASSES as readonly string[]).includes(line.cls))
      add("bad-class", line.key, `the class ${line.cls} is not one of ${HOOK_CLASSES.join(", ")}`);
    if ((line.cls === "own-path" || line.cls === "later") && !DECISION.test(line.reason))
      add("no-decision", line.key, `a ${line.cls} line names no DEC or INC`);
  }
  const subjects = new Map<string, "door" | "route">();
  for (const door of input.doors)
    if (door.class === "owner" || door.class === "public-door")
      subjects.set(doorSubject(door.key), "door");
  for (const route of input.routes) subjects.set(routeSubject(route.path), "route");
  for (const [subject] of subjects)
    if (!byKey.has(subject)) add("unlisted", subject, "no line in the screening-hook list");
  for (const key of byKey.keys())
    if (!subjects.has(key)) add("stale-line", key, "a line for no door or route");

  const index = rowIndex(input.rows);
  const rowOf = new Map(input.rows.map((row) => [row.key, row]));
  const hookNames = new Set<string>();
  for (const [subject, kind] of subjects)
    if (kind === "door" && byKey.get(subject)?.cls === "hook")
      hookNames.add(subject.slice("door#".length).replace(/\(.*$/, ""));
  for (const [subject, kind] of subjects) {
    const line = byKey.get(subject);
    if (line?.cls !== "hook") continue;
    if (kind === "door") {
      const row = rowOf.get(subject.slice("door#".length));
      if (row === undefined) add("hook-unreached", subject, "the door has no declaration to walk");
      else if (!walkChain(row, index).some((step) => step.row.name === ENQUEUE))
        add("hook-unreached", subject, `its chain, triggers on, does not reach ${ENQUEUE}`);
    } else {
      const route = input.routes.find((candidate) => routeSubject(candidate.path) === subject);
      const calls = [...hookNames].filter((name) => callsDoor(route?.source ?? "", name));
      if (calls.length === 0)
        add("hook-unreached", subject, "its source calls no door whose line is hook");
    }
  }
  for (const [subject, kind] of subjects) {
    const cls = byKey.get(subject)?.cls;
    if (kind !== "door" || (cls !== "hook" && cls !== "at-publish")) continue;
    const row = rowOf.get(subject.slice("door#".length));
    if (row !== undefined && !walkChain(row, index).some((step) => step.row.name === POSTING_GATE))
      add("gate-unreached", subject, `its chain does not reach ${POSTING_GATE}`);
  }
  for (const writer of input.writers) {
    for (const row of input.rows.filter((r) => r.name === writer && browserCallable(r))) {
      const line = byKey.get(doorSubject(row.key));
      if (line?.cls !== "hook")
        add(
          "writer-unhooked",
          doorSubject(row.key),
          "writes 'screening' into a status; its line must be hook",
        );
    }
  }
  return found.sort((a, b) => `${a.kind} ${a.key}`.localeCompare(`${b.kind} ${b.key}`));
}

/** Every route file outside `admin/` whose code names a write method. */
export function routesOf(root: string): Route[] {
  const base = join(root, "src", "routes", "api");
  return walkFiles([base], { ext: ["ts"], skipTests: true, skip: /[\\/]api[\\/]admin[\\/]/ })
    .map((file) => ({
      path: file.slice(root.length + 1).replaceAll("\\", "/"),
      source: readFileSync(file, "utf8"),
    }))
    .filter((route) => WRITE_METHOD.test(codeOf(route.source)));
}

/** The tree's input: the list, the manifest, the rows, the routes and the writers. */
export function treeInput(root: string): HookInput {
  const manifest = parseManifest(
    readFileSync(join(root, "scripts", "doors", "manifest.txt"), "utf8"),
  );
  const bodies = new Map<string, string>();
  for (const [fn, declaration] of lastDeclarations(root)) bodies.set(fn, declaration.body);
  return {
    lines: readLines(readFileSync(join(root, HOOKS_FILE), "utf8")),
    doors: [...manifest.lines.values()],
    rows: staticRows(root).rows,
    routes: routesOf(root),
    writers: screeningWriters(bodies),
  };
}
