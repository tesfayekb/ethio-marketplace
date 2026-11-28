// INC-536 — a test id is assigned once.
//
// A test id is the record of a test: the flake ledger, the incident ledger and
// the docs name tests by it, so an id on two tests makes a record ambiguous
// (G41). This check reads every `it(` / `test(` title in src/, e2e/ and
// scripts/ that opens with an id ("PW-58 …", "C-1: …", "A-1+A-2: …", a census id of
// several parts such as "CF-BC-1 …" — Foundations turn C3, TI-6) and
// refuses:
// - an id that appears in two files;
// - an id on two tests of one file, unless the file declares it a case group
//   below (several cases of one rule, each titled with the same id).
// Titles that open with a record number (DEC-, INC-, REQ-, ACT-, MIG-) are not
// test ids. Run by the unit tests (scripts/test-ids.test.ts).

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, posix, sep } from "node:path";
import { flaggedPattern, pattern } from "./lib/pattern";

/** Declared case groups: one rule proven by several cases under one id, in one file. */
export const CASE_GROUPS: Record<string, string> = {
  "PW-61": "e2e/post-wizard-resets.spec.ts",
  "PW-110": "src/features/posting/step-where.test.tsx",
  "PW-162": "e2e/post-wizard-pricing.spec.ts",
  "VC-1": "src/features/ad-page/count-view.test.ts",
};

const RECORD_PREFIXES = new Set(["DEC", "INC", "REQ", "ACT", "MIG"]);
const ROOTS = ["src", "e2e", "scripts"];
const SKIP_DIRS = new Set(["node_modules", "fixtures", "dist", ".output"]);
/** This check's own unit tests hold planted titles as text. */
const SKIP_FILES = new Set(["scripts/test-ids.test.ts"]);
/** One id's grammar ("PW-58", "C-1", "CF-BC-1", "FCR-79"); the title form and the anywhere form share it. */
export const ONE_ID = /(?:[A-Z][A-Za-z0-9]*-(?:[A-Z][A-Za-z0-9]*-)*[A-Z]{0,3}\d+[a-z]?)/;
/** One id, or several joined by `+` ("A-1+A-2"). */
const IDS = pattern`${ONE_ID}(?:\\+${ONE_ID})*`;
/** The ids a title opens with, ending at a character that is neither a word character nor `-`. */
const LEADING_IDS = pattern`^(${IDS})(?![\\w-])`;
/** The one id a title opens with, by the same rule. */
const LEADING_ID = pattern`^${ONE_ID}(?![\\w-])`;
/** An id anywhere in a line (INC-1311): a row of a table a spec reads, a comment, a title. */
const ANYWHERE = flaggedPattern("g")`(?<![\\w-])(${IDS})(?![\\w-])`;
/**
 * A test call and its first argument: `test(` / `it(` with `.skip`, `.fixme`, `.fail` or `.only`,
 * never after a word character, `$` or `.` (a regex's `.test(`, `test.describe(`), the whole quoted
 * title with its escapes (`describe` is not a test).
 */
const TITLE_CALL =
  /(?<![\w$.])(?:test|it)(?:\.(?:skip|fixme|fail|only))?\(\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/g;

export interface IdUse {
  id: string;
  file: string;
  line: number;
}

/** A test's title as written, with the line of its call and the line its title opens on. */
export interface TestTitle {
  file: string;
  /** The line of the `test(` / `it(` call. */
  line: number;
  /** The line the title's quote opens on (the line after the call when the formatter wrapped it). */
  titleLine: number;
  title: string;
}

/**
 * INC-1337 (cursor-bundle-8c-3c ruling 1, decision 4) — THE ONE READER OF TEST TITLES. Every
 * test call's title in one file's text, read at once, so a title the formatter wrapped onto the
 * line after `test(` is read too (turn C5: seventeen such titles were not). The collision check
 * here, the repeat lane (scripts/e2e-select.ts) and the user-facing list
 * (scripts/conformance/user-facing.ts) all read titles through it.
 */
export function titlesIn(file: string, text: string): TestTitle[] {
  const titles: TestTitle[] = [];
  const lineAt = (at: number) => text.slice(0, at).split("\n").length;
  for (const match of text.matchAll(TITLE_CALL)) {
    const title = match[2] ?? "";
    const quote = match.index + match[0].length - title.length - 2;
    titles.push({ file, line: lineAt(match.index), titleLine: lineAt(quote), title });
  }
  return titles;
}

/** The ids a title opens with (`A-1+A-2: …` → A-1, A-2), records (DEC-, INC-, …) left out. */
function leadingIds(title: string): string[] {
  const ids = LEADING_IDS.exec(title)?.[1];
  if (ids === undefined) return [];
  return ids.split("+").filter((id) => !RECORD_PREFIXES.has(id.split("-")[0] ?? ""));
}

/** The one id a title opens with, by ONE_ID, when it ends there; a record number included. */
export function leadingIdOf(title: string): string | null {
  return LEADING_ID.exec(title)?.[0] ?? null;
}

/**
 * Every test id used in one file's text: the ids each title opens with (titlesIn), at the line the
 * title opens on.
 *
 * `anywhere` (cursor-bundle-8c-2a, INC-1311) reads the id wherever it stands, not only as the
 * title of an `it(` / `test(` call: the rows a spec builds its titles from
 * (e2e/helpers/crawl-pages.ts) carry theirs as data. The repeat lane reads the lines a push
 * changed in this form; the collision check reads the title form only.
 */
export function idsIn(file: string, text: string, opts: { anywhere?: boolean } = {}): IdUse[] {
  if (opts.anywhere !== true)
    return titlesIn(file, text).flatMap(({ titleLine, title }) =>
      leadingIds(title).map((id) => ({ id, file, line: titleLine })),
    );
  const uses: IdUse[] = [];
  for (const match of text.matchAll(ANYWHERE)) {
    const ids = match[1] ?? "";
    const line = text.slice(0, match.index + match[0].length - ids.length).split("\n").length;
    for (const id of ids.split("+")) {
      if (RECORD_PREFIXES.has(id.split("-")[0] ?? "")) continue;
      uses.push({ id, file, line });
    }
  }
  return uses;
}

/**
 * The ids a listed test's title opens with ("FCR-79 /admin/errors as staff: …" → FCR-79), read by
 * the one reader above. A title with no id answers an empty list.
 */
export function idsOfTitle(title: string): string[] {
  return leadingIds(title);
}

/** The ids used more than once, each with every place it is used. */
export function collisions(uses: IdUse[]): Map<string, IdUse[]> {
  const byId = new Map<string, IdUse[]>();
  for (const use of uses) byId.set(use.id, [...(byId.get(use.id) ?? []), use]);
  const out = new Map<string, IdUse[]>();
  for (const [id, places] of byId) {
    if (places.length < 2) continue;
    const files = new Set(places.map((p) => p.file));
    if (files.size === 1 && CASE_GROUPS[id] === places[0]!.file) continue;
    out.set(id, places);
  }
  return out;
}

function walk(dir: string, out: string[]): string[] {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry)) out.push(full);
  }
  return out;
}

/** Every test id in the repository at `root`. */
export function repositoryIds(root: string): IdUse[] {
  const uses: IdUse[] = [];
  for (const base of ROOTS) {
    for (const full of walk(join(root, base), [])) {
      const file = full
        .slice(root.length + 1)
        .split(sep)
        .join(posix.sep);
      if (SKIP_FILES.has(file)) continue;
      uses.push(...idsIn(file, readFileSync(full, "utf8")));
    }
  }
  return uses;
}
