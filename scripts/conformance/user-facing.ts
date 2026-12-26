import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { pageRoutes } from "./failure-crawl";
import { errorText } from "../../src/lib/error-text";
import { type Allowance, readAllowlist, walkFiles } from "./kit";
import { leadingIdOf, titlesIn, type TestTitle } from "../test-ids";

/**
 * INC-1278, DEC-459, DEC-482, DEC-493 — THE USER-FACING LIST'S READER.
 *
 * Every control, event and list row a person meets is one row of
 * `scripts/conformance/user-facing-manifest.txt`; a row is answered by a test (a browser test or a
 * component test — DEC-493), and a row with no test, or a page route no screen names, has its line
 * in `scripts/conformance/user-facing-allowlist.txt`. This file reads the two files and the tests'
 * titles; `user-facing.test.ts` judges them (CF-UF-1 to 6). It reads and never runs a test.
 *
 * The files' grammar (docs/features/user-facing-list.md):
 *   screen <id> | <page paths, space-separated, or -> | <heading>
 *   <row id> | <test ids, comma-separated, or -> | <the control or event>
 * A row id is `<screen id>.<n>`. A test answers a row when its id is in the row's second cell, or
 * when its title carries `uf:<row id>` as a whole token. Titles are read by the one title reader,
 * `titlesIn` (scripts/test-ids.ts, INC-1337); a test's id is the leading id of its title by that
 * file's ONE_ID, followed by a character that is neither a word character nor a hyphen, or by the
 * end of the title.
 *
 * DEC-948 — `scripts/conformance/user-facing-browser.txt` names the rows a BROWSER test answers, as
 * ranges of the list, and each row of a range that only shows text.
 */

export const MANIFEST = "scripts/conformance/user-facing-manifest.txt";
export const ALLOWLIST = "scripts/conformance/user-facing-allowlist.txt";
/** The ranges of rows a browser test answers (DEC-948). */
export const BROWSER_SCOPE = "scripts/conformance/user-facing-browser.txt";
/** The folder of the browser tests, as a title's file names it. */
const BROWSER_ROOT = "e2e/";
/** The census the rows come from, kept byte for byte; its sha256 is in the manifest's header. */
export const CENSUS = "docs/governance/census/user-facing-8d64790.md";

/** The reason a `permanent` row line carries: the census cell names nothing the row must do. */
const PERMANENT_REASON = /^the census names nothing this row must do\b/;
/** The folders whose test files answer rows (DEC-493): browser tests and component tests. */
const TEST_ROOTS = ["e2e", "src"];
const TEST_FILE = /\.(?:spec\.ts|test\.tsx?)$/;

/** `S1`…`S14`, `S6a`…`S6e`, `S7s1`…`S7s8`, `A1`…`A29`. */
export const SCREEN_ID = /^(?:S(?:\d{1,2}[a-e]?|7s[1-8])|A\d{1,2})$/;
export type Finding = { file: string; line: number; what: string };
export type Screen = { id: string; pages: string[]; heading: string; line: number };
export type Row = { id: string; screen: string; tests: string[]; text: string; line: number };
export type Manifest = {
  /** The census sha256 the header names, or null when it names none. */
  sha: string | null;
  /** The census copy's path the header names (`copy: <path>`), or null when it names none. */
  copy: string | null;
  screens: Screen[];
  rows: Row[];
  findings: Finding[];
};

/** The manifest's text read into screens and rows; a line that fits no grammar is a finding. */
export function parseManifest(text: string, file: string = MANIFEST): Manifest {
  const manifest: Manifest = { sha: null, copy: null, screens: [], rows: [], findings: [] };
  const header: string[] = [];
  const find = (line: number, what: string) => manifest.findings.push({ file, line, what });
  const seenScreens = new Set<string>();
  const seenRows = new Set<string>();
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    if (raw.trim() === "") return;
    if (raw.startsWith("#")) {
      header.push(raw.replace(/^#\s?/, ""));
      return;
    }
    const cells = raw.split(" | ");
    if (cells.length < 3 || cells.slice(0, 2).some((cell) => cell.trim() === "")) {
      find(line, `expected three cells (key | tests or pages | text): ${raw}`);
      return;
    }
    const [key = "", second = ""] = cells.map((cell) => cell.trim());
    const rest = cells.slice(2).join(" | ").trim();
    const screen = /^screen (\S+)$/.exec(key);
    if (screen?.[1] !== undefined) {
      const id = screen[1];
      if (!SCREEN_ID.test(id)) find(line, `screen id ${id} is not of the grammar`);
      if (seenScreens.has(id)) find(line, `screen ${id} is declared twice`);
      seenScreens.add(id);
      const pages = second === "-" ? [] : second.split(/\s+/);
      for (const page of pages)
        if (!page.startsWith("/")) find(line, `screen ${id}: ${page} is not a page path`);
      manifest.screens.push({ id, pages, heading: rest, line });
      return;
    }
    const row = /^(.+)\.(\d+)$/.exec(key);
    if (row?.[1] === undefined) {
      find(line, `${key} is neither a screen line nor a row id (<screen>.<n>)`);
      return;
    }
    if (seenRows.has(key)) find(line, `row ${key} is listed twice`);
    seenRows.add(key);
    const tests = second === "-" ? [] : second.split(",").map((id) => id.trim());
    for (const id of tests)
      if (leadingIdOf(id) !== id) find(line, `row ${key}: ${id} is not a test id`);
    manifest.rows.push({ id: key, screen: row[1], tests, text: rest, line });
  });
  const declared = new Set(manifest.screens.map((screen) => screen.id));
  for (const row of manifest.rows)
    if (!declared.has(row.screen)) find(row.line, `row ${row.id} is under no declared screen`);
  manifest.sha = /\bsha256\s+([0-9a-f]{64})\b/.exec(header.join(" "))?.[1] ?? null;
  manifest.copy = /\bcopy:\s*([^\s;)]+)/.exec(header.join(" "))?.[1] ?? null;
  return manifest;
}

/** A test call that never runs its body: what it promises is not proven, so it answers no row. */
const NEVER_RUNS = /(?<![\w$.])(?:test|it)\.(?:skip|fixme)\(/;

/** The titles of one file's tests that run (a `test.skip(…)` or `it.fixme(…)` title answers nothing). */
export function runningTitles(file: string, text: string): TestTitle[] {
  const lines = text.split("\n");
  return titlesIn(file, text).filter(({ line }) => !NEVER_RUNS.test(lines[line - 1] ?? ""));
}

/** Every title of a browser or component test under `root` that runs. */
export function testTitles(root: string): TestTitle[] {
  const titles: TestTitle[] = [];
  const files = walkFiles(
    TEST_ROOTS.map((base) => join(root, base)),
    { ext: ["ts", "tsx"] },
  ).filter((file) => TEST_FILE.test(file));
  for (const full of files)
    titles.push(...runningTitles(relative(root, full), readFileSync(full, "utf8")));
  return titles;
}

/** A title's id: its leading token when that is a test id (ONE_ID) and ends there. */
export function testIdOf(title: string): string | null {
  return leadingIdOf(title);
}

/** The row ids a title answers by `uf:<row id>` — each a whole token (set apart by spaces or marks). */
export function ufRowsOf(title: string): string[] {
  const rows: string[] = [];
  for (const token of title.split(/[\s,;()[\]{}"'`]+/))
    if (token.startsWith("uf:") && token.length > 3) rows.push(token.slice(3));
  return rows;
}

export type Answers = {
  /** Test id → the files that hold a test with it. */
  ids: Map<string, string[]>;
  /** Row id → the files that hold a test whose title carries `uf:<row id>`. */
  uf: Map<string, string[]>;
};

export function answersOf(titles: TestTitle[]): Answers {
  const answers: Answers = { ids: new Map(), uf: new Map() };
  const add = (map: Map<string, string[]>, key: string, file: string) =>
    map.set(key, [...(map.get(key) ?? []), file]);
  for (const { file, title } of titles) {
    const id = testIdOf(title);
    if (id !== null) add(answers.ids, id, file);
    for (const row of ufRowsOf(title)) add(answers.uf, row, file);
  }
  return answers;
}

/** True when a test answers the row: one of its ids is held, or a title carries `uf:<its id>`. */
export function answered(row: Row, answers: Answers): boolean {
  return row.tests.some((id) => answers.ids.has(id)) || answers.uf.has(row.id);
}

/**
 * A reader that finds nothing proves nothing (INC-1308): the census fails when the tree's titles
 * give no test, or titles give no test id.
 */
export function floorFindings(titles: TestTitle[], answers: Answers): Finding[] {
  if (titles.length === 0)
    return [{ file: "e2e", line: 1, what: "the reader found no test title under e2e/ or src/" }];
  if (answers.ids.size === 0)
    return [{ file: "e2e", line: 1, what: "the reader found no test id in any test title" }];
  return [];
}

/** The sha256 of a file's bytes. */
export function sha256Of(bytes: Buffer | string): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/**
 * CF-UF-1 — the census copy is the one the header names (its path is CENSUS, its sha256 the
 * header's); ids, screens and grammar are sound. INC-1335: a header naming a path the reader does
 * not read is a finding.
 */
export function manifestFindings(manifest: Manifest, censusBytes: Buffer | null): Finding[] {
  const findings = [...manifest.findings];
  if (manifest.screens.length === 0 || manifest.rows.length === 0)
    findings.push({ file: MANIFEST, line: 1, what: "the manifest holds no screen or no row" });
  if (manifest.copy === null)
    findings.push({ file: MANIFEST, line: 1, what: "the header names no census copy (copy: …)" });
  else if (manifest.copy !== CENSUS)
    findings.push({
      file: MANIFEST,
      line: 1,
      what: `the header names the census copy ${manifest.copy}; the copy the reader reads is ${CENSUS}`,
    });
  if (manifest.sha === null)
    findings.push({ file: MANIFEST, line: 1, what: "the header names no census sha256" });
  else if (censusBytes === null)
    findings.push({ file: CENSUS, line: 1, what: "the census copy is missing" });
  else if (sha256Of(censusBytes) !== manifest.sha)
    findings.push({
      file: CENSUS,
      line: 1,
      what: `the census copy's sha256 ${sha256Of(censusBytes)} is not the manifest header's ${manifest.sha}`,
    });
  return findings;
}

/** CF-UF-2 — every test id a row names is a test id the tree holds; a `uf:` token names a row. */
export function namedTestFindings(manifest: Manifest, answers: Answers): Finding[] {
  const findings: Finding[] = [];
  for (const row of manifest.rows)
    for (const id of row.tests)
      if (!answers.ids.has(id))
        findings.push({
          file: MANIFEST,
          line: row.line,
          what: `row ${row.id} names ${id}, which no test of e2e/ or src/ carries`,
        });
  const known = new Set(manifest.rows.map((row) => row.id));
  for (const id of answers.uf.keys())
    if (!known.has(id))
      findings.push({
        file: (answers.uf.get(id) ?? [])[0] ?? MANIFEST,
        line: 1,
        what: `a title carries uf:${id}, which is no row of the list`,
      });
  return findings;
}

/** The pages no screen names: a page route that is on no screen line. */
export function unnamedPages(manifest: Manifest, routes: string[]): string[] {
  const named = new Set(manifest.screens.flatMap((screen) => screen.pages));
  return routes.filter((route) => !named.has(route));
}

/** CF-UF-4 — every page route is named by a screen or has a `page` line; no screen names a stray. */
export function pageFindings(
  manifest: Manifest,
  routes: string[],
  allowances: Map<string, Allowance>,
): Finding[] {
  const findings: Finding[] = [];
  const known = new Set(routes);
  for (const screen of manifest.screens)
    for (const page of screen.pages)
      if (!known.has(page))
        findings.push({
          file: MANIFEST,
          line: screen.line,
          what: `screen ${screen.id} names ${page}, which is no page route of src/routeTree.gen.ts`,
        });
  for (const route of unnamedPages(manifest, routes))
    if (!allowances.has(`page ${route}`))
      findings.push({
        file: ALLOWLIST,
        line: 1,
        what: `the page route ${route} is named by no screen and has no \`page ${route}\` line`,
      });
  return findings;
}

/** The allowlist keys the tree owes: each row no test answers, each page route no screen names. */
export function owedKeys(manifest: Manifest, answers: Answers, routes: string[]): string[] {
  return [
    ...manifest.rows.filter((row) => !answered(row, answers)).map((row) => row.id),
    ...unnamedPages(manifest, routes).map((route) => `page ${route}`),
  ];
}

/** The allowlist's lines, read by the kit against the keys the tree owes; a refusal is a finding. */
export function readAllowances(
  keys: string[],
  allowlist: string = ALLOWLIST,
): { allowances: Map<string, Allowance>; findings: Finding[] } {
  try {
    return { allowances: readAllowlist(allowlist, keys, { permanent: true }), findings: [] };
  } catch (error) {
    return {
      allowances: new Map(),
      findings: [{ file: allowlist, line: 1, what: errorText(error) }],
    };
  }
}

/**
 * CF-UF-3 — a row no test answers has its allowlist line; a line for an answered row or a named
 * page is stale (the kit fails it); the kit's grammar holds; `permanent` only for a row whose
 * census cell names nothing it must do, or for a development page.
 */
export function allowlistFindings(
  manifest: Manifest,
  answers: Answers,
  allowances: Map<string, Allowance>,
  allowlist: string = ALLOWLIST,
): Finding[] {
  const findings: Finding[] = [];
  for (const row of manifest.rows)
    if (!answered(row, answers) && !allowances.has(row.id))
      findings.push({
        file: MANIFEST,
        line: row.line,
        what: `row ${row.id} has no test and no allowlist line`,
      });
  for (const { key, reason, until, line } of allowances.values()) {
    if (until !== "permanent") continue;
    const page = key.startsWith("page ");
    const permitted = page ? key.startsWith("page /dev/") : PERMANENT_REASON.test(reason);
    if (!permitted)
      findings.push({
        file: allowlist,
        line,
        what: page
          ? `${key}: permanent is only for a development page (/dev/…)`
          : `${key}: permanent is only for a row whose census cell names nothing it must do`,
      });
  }
  return findings;
}

export type RowRange = { screen: string; from: number; to: number; text: string; line: number };
export type BrowserScope = {
  ranges: RowRange[];
  /** The rows of the ranges that only show text, by row id, with their line. */
  shown: Map<string, number>;
  findings: Finding[];
};

/**
 * DEC-948 — the scope file read: `<first row>..<last row> | <what> | DEC-<n>` and
 * `shown <row> | <what it shows> | DEC-<n>`; a line of neither form is a finding.
 */
export function parseBrowserScope(text: string, file: string = BROWSER_SCOPE): BrowserScope {
  const scope: BrowserScope = { ranges: [], shown: new Map(), findings: [] };
  text.split(/\r?\n/).forEach((raw, index) => {
    if (raw.trim() === "" || raw.startsWith("#")) return;
    const line = index + 1;
    const [key = "", what = "", decision = ""] = raw.split("|").map((cell) => cell.trim());
    const stated = what !== "" && /^DEC-\d+$/.test(decision);
    const row = /^shown (\S+\.\d+)$/.exec(key)?.[1];
    const [, screen = "", first = "", lastScreen = "", last = ""] =
      /^(\S+)\.(\d+)\.\.(\S+)\.(\d+)$/.exec(key) ?? [];
    if (stated && row !== undefined && !scope.shown.has(row)) scope.shown.set(row, line);
    else if (stated && screen !== "" && screen === lastScreen && Number(first) <= Number(last))
      scope.ranges.push({ screen, from: Number(first), to: Number(last), text: key, line });
    else
      scope.findings.push({
        file,
        line,
        what: `expected \`<first row>..<last row> | <what> | DEC-<n>\` (one screen, in order) or \`shown <row> | <what it shows> | DEC-<n>\` (once a row): ${raw}`,
      });
  });
  if (scope.ranges.length === 0 && scope.findings.length === 0)
    scope.findings.push({ file, line: 1, what: "the scope names no range" });
  return scope;
}

/** True when a test under e2e/ answers the row. */
function answeredInBrowser(row: Row, answers: Answers): boolean {
  const files = [
    ...row.tests.flatMap((id) => answers.ids.get(id) ?? []),
    ...(answers.uf.get(row.id) ?? []),
  ];
  return files.some((file) => file.startsWith(BROWSER_ROOT));
}

/**
 * CF-UF-6 (DEC-948) — a row in a range is answered by a browser test, or has a `shown` line and no
 * browser test; a range's two ends are rows; a `shown` line names a row of a range.
 */
export function browserFindings(
  manifest: Manifest,
  answers: Answers,
  { ranges, shown }: BrowserScope,
  file: string = BROWSER_SCOPE,
): Finding[] {
  const findings: Finding[] = [];
  const known = new Set(manifest.rows.map((row) => row.id));
  for (const { screen, from, to, text, line } of ranges)
    for (const end of new Set([from, to]))
      if (!known.has(`${screen}.${end}`))
        findings.push({
          file,
          line,
          what: `the range ${text} ends at ${screen}.${end}, which is no row`,
        });
  const bound = manifest.rows.filter((row) => {
    const number = Number(row.id.slice(row.screen.length + 1));
    return ranges.some(
      (range) => range.screen === row.screen && range.from <= number && number <= range.to,
    );
  });
  for (const row of bound) {
    const mark = shown.get(row.id);
    const pressed = answeredInBrowser(row, answers);
    if (mark === undefined && !pressed)
      findings.push({
        file: MANIFEST,
        line: row.line,
        what: `row ${row.id} needs a browser test under e2e/ (DEC-948); a row that only shows text has a \`shown ${row.id}\` line in ${file}`,
      });
    if (mark !== undefined && pressed)
      findings.push({
        file,
        line: mark,
        what: `shown ${row.id}: a browser test answers the row, so the line is stale`,
      });
  }
  const inRange = new Set(bound.map((row) => row.id));
  for (const [row, line] of shown)
    if (!inRange.has(row))
      findings.push({ file, line, what: `shown ${row}: no range holds such a row` });
  return findings;
}

/** Every finding of the repository at `root`, CF-UF-1 to 4 and CF-UF-6 in order. */
export function userFacingFindings(root: string): Finding[] {
  const manifest = parseManifest(readFileSync(join(root, MANIFEST), "utf8"));
  const census = existsSync(join(root, CENSUS)) ? readFileSync(join(root, CENSUS)) : null;
  const titles = testTitles(root);
  const answers = answersOf(titles);
  const routes = pageRoutes(root);
  const owed = owedKeys(manifest, answers, routes);
  const { allowances, findings: unread } = readAllowances(owed, join(root, ALLOWLIST));
  const scope = parseBrowserScope(readFileSync(join(root, BROWSER_SCOPE), "utf8"));
  return [
    ...manifestFindings(manifest, census),
    ...floorFindings(titles, answers),
    ...namedTestFindings(manifest, answers),
    ...unread,
    ...allowlistFindings(manifest, answers, allowances),
    ...pageFindings(manifest, routes, allowances),
    ...scope.findings,
    ...browserFindings(manifest, answers, scope),
  ];
}
