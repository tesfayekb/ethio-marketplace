/**
 * DEC-361, housekeeping turn 2 (ruling 1, D324) — THE GO LAWS: a brief's claims about the tree are
 * checked by a script, not by the supervisor's eye. One law per function; each answers findings
 * `{ law, file, line, text }` (allowlist key `<file>:<line> <text>`). Two callers, one copy of each
 * law: scripts/conformance/briefs.test.ts (the text laws on the brief in force and its rulings, and
 * every law on planted fixtures) and scripts/brief/check-go.ts (every law on one file and a named
 * tree root — the supervisor's pre-send run, and the executor's at STEP 0 on the tree as saved).
 *
 * Text laws: CF-BRIEF-1 base line, CF-BRIEF-2 stop rule, CF-BRIEF-3 scope (the law brief (12) names),
 * CF-BRIEF-11 title (a code span after "Commit", "first line:" or "commit ("), CF-BRIEF-13 allowance,
 * CF-BRIEF-15 census items, CF-BRIEF-16 a SCOPE path rule 00 forbids, CF-BRIEF-17 a ruling saved bare. Tree laws: CF-BRIEF-3's K1 clause (a "(new)" test whose name the tree
 * holds), CF-BRIEF-5 cited path, CF-BRIEF-6 cited line, CF-BRIEF-7 free id, CF-BRIEF-8 option,
 * CF-BRIEF-9 assert, CF-BRIEF-10 count, CF-BRIEF-18 a setting's newest decision, CF-BRIEF-19 a
 * record's files inside SCOPE, CF-BRIEF-20 a cited list's reader, CF-BRIEF-21 the first-download
 * sentence (DEC-355's, read from the ledger), CF-BRIEF-22 a gate's census item `gate-reach`, CF-BRIEF-23 a user-facing
 * SCOPE's `user-cases`, CF-BRIEF-24 a CONFORMANCE GUARD's path, CF-BRIEF-25 a premise's and a user case's SOURCE:/OPEN:,
 * CF-BRIEF-26 a COVERED HERE INC's RED-FIRST:/CONTROL:, CF-BRIEF-28 a door's census item `permission-owner`
 * (CF-BRIEF-27, S830, is the user-cases bullets' SOURCE:/OPEN:), CF-BRIEF-29 a browser test's `SEEDED GATES:` line. CF-BRIEF-4 and CF-BRIEF-14 are the
 * self-tests in briefs.test.ts.
 * The window rules of CF-BRIEF-2 stand: a double-quoted (straight or curly) or code-span quotation
 * is not a claim (laws 2, 7, 10; law 11 keeps code spans, the titles' own form), and a sentence
 * with a negation word is not a claim (laws 2, 7). The laws guard carelessness, not evasion.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { walkFiles } from "../conformance/kit";
import { authored, exactWord, flaggedPattern, pattern } from "../lib/pattern";

export type Finding = { law: string; file: string; line: number; text: string };
export type Ruling = { file: string; text: string };

const PHRASE = /\b(?:any red|any growth|at or below|must be green|zero failures)\b/i;
const STOP = /\bSTOP\b/;
const NEGATION = /\b(?:never|not|no|none|forbidden|refuses)\b/i;
const QUOTED = /"[^"\n]*"|“[^”\n]*”|`[^`\n]*`/g;
const DOUBLE_QUOTED = /"[^"\n]*"|“[^”\n]*”/g;
const SENTENCE = /(?<=[.;!?])\s+/;
const FULL_SENTENCE = /(?<=[.!?])\s+/;
const CODE_FILE = /(?<![\w/.-])((?:src|e2e|scripts)\/[\w$./-]*[\w$-]\.(?:tsx?|mjs|sh))(?![\w/*])/g;
const FORBIDDEN_PATH =
  /(?<![\w/.-])(\.claude\/[\w$./*-]*|CLAUDE\.md|supabase\/migrations\/[\w$./*-]*)/g;
const FLAGS = /\bFLAGS:([^.\n]*)/;
const TREE_PREFIX = /(?:src|e2e|scripts|docs|supabase|\.github|\.cursor)\//;
const CITED_PATH = pattern`^${TREE_PREFIX}[^\\s\`]*$`;
const CITATION = flaggedPattern(
  "g",
)`(?<![\\w/.-])\`?(${TREE_PREFIX}[\\w$./*-]*[\\w$*-])\`? ?((?::\\d+)(?:\\s*(?:→|,|–)\\s*:\\d+)*)`;
const MADE_HERE = /\bnew\b|\bcreated here\b|\bbuilt as\b|\bbuilt here\b/i;
const ID_RUN = /[^\w$-]+/;
const ID_HEAD = /^[A-Z]{2,6}$/;
const ID_MIDDLE = /^[A-Z0-9]+$/;
const ID_TAIL = /^\d+$/;
const ID_WORD = /^\W*(?:new|free|gains)\W*$/i;
const COUNT_CLAUSE = /COUNT:\s*(\d+)\s*:=\s*(?:`([^`\n]+)`|([^\n;]+))/g;
const BARE_COUNT =
  /(?<![\w.:-])(\d+)\s+(files|steps|lines|modules|specs|tests|warnings|chunks|pages)\b/g;
const READ_COMMANDS = new Set([
  "rg",
  "grep",
  "find",
  "ls",
  "wc",
  "sort",
  "uniq",
  "cut",
  "head",
  "tail",
]);
const GIT_READS = new Set(["show", "log", "diff", "ls-files"]);
const CODE_WRITES =
  /\b(?:open|write\w*|unlink\w*|remove|rm\w*|rename\w*|mkdir\w*|spawn\w*|exec\w*|system|subprocess|Bun\.write)\b/;
const TITLE = /(?<!`)\b(?:Commit|first line):?\s*\(?`([^`\n]+)`/gi;
const NEW_TEST = /([\w$./-]*[\w$-]\.(?:test\.tsx?|selftest\.sh|spec\.ts))`?\s*\(new\)/g;
const TITLE_MAX = 72;
const SEARCHED = ["src", "e2e", "scripts"];
const TEXT_EXT = ["ts", "tsx", "mjs", "js", "cjs", "sh", "sql", "txt", "json", "md", "yml", "yaml"];
export const COUNT_DEADLINE_MS = 20_000;
export const CENSUS_MARKER = /<!--\s*CENSUS-ITEM:\s*([\w-]+)\s*-->/g;
const EXEMPT_TITLE = /\b(?:RECORDS|RULES) TURN\b/i;

function linesOf(text: string): string[] {
  return text.split("\n");
}

/** CF-BRIEF-1 — the brief's own base line. */
export function baseFindings(text: string, file: string): Finding[] {
  return /Base: dev [0-9a-f]{7,40}\b/.test(text)
    ? []
    : [{ law: "CF-BRIEF-1", file, line: 1, text: "carries no `Base: dev <sha>` line" }];
}

/** CF-BRIEF-2 — a sentence that makes a phrase an absolute STOP. */
export function stopRuleFindings(text: string, file: string): Finding[] {
  const findings: Finding[] = [];
  linesOf(text).forEach((content, index) => {
    for (const sentence of content.split(SENTENCE)) {
      const phrase = PHRASE.exec(sentence.replace(QUOTED, ""))?.[0];
      if (phrase === undefined || !STOP.test(sentence) || NEGATION.test(sentence)) continue;
      findings.push({ law: "CF-BRIEF-2", file, line: index + 1, text: phrase.toLowerCase() });
    }
  });
  return findings;
}

/** The SCOPE paragraph: its first line's index and its text, or null. */
function scopeOf(text: string): { start: number; scope: string } | null {
  const lines = linesOf(text);
  const start = lines.findIndex((l) => /^SCOPE\b/.test(l));
  if (start < 0) return null;
  const end = lines.findIndex((l, i) => i > start && l.trim() === "");
  return { start, scope: lines.slice(start, end < 0 ? lines.length : end).join("\n") };
}

/** CF-BRIEF-3 — each single code file the SCOPE paragraph names comes with its test. */
export function scopeFindings(text: string, file: string): Finding[] {
  const paragraph = scopeOf(text);
  if (paragraph === null) return [];
  const { start, scope } = paragraph;
  const named = [...scope.matchAll(CODE_FILE)].map((m) => m[1]);
  const findings: Finding[] = [];
  for (const path of new Set(named)) {
    if (/\.(?:test|spec)\.tsx?$/.test(path)) continue;
    const stem = path.replace(/\.(?:tsx?|mjs|sh)$/, "");
    const ownTest = named.some((g) => g === `${stem}.test.ts` || g === `${stem}.test.tsx`);
    const spec = path.startsWith("e2e/") && named.some((g) => g.endsWith(".spec.ts"));
    if (!ownTest && !spec)
      findings.push({
        law: "CF-BRIEF-3",
        file,
        line: start + 1,
        text: `SCOPE names ${path} without its test`,
      });
  }
  return findings;
}

/**
 * CF-BRIEF-16 (housekeeping turn 3c, S588) — the SCOPE paragraph names no path rule 00 forbids the
 * executor: nothing under `.claude/`, no `CLAUDE.md`, and nothing under `supabase/migrations/` while
 * the brief's FLAGS carry `no-migration`. A sentence with a negation word, "nothing" or a condition
 * ("only with", the GO template's own SCOPE sentence) is not a claim.
 */
export function forbiddenScopeFindings(text: string, file: string): Finding[] {
  const paragraph = scopeOf(text);
  if (paragraph === null) return [];
  const noMigration = /\bno-migration\b/.test(FLAGS.exec(text)?.[1] ?? "");
  const findings: Finding[] = [];
  linesOf(paragraph.scope).forEach((content, offset) => {
    for (const sentence of content.split(SENTENCE)) {
      if (NEGATION.test(sentence) || /\b(?:nothing|only with)\b/i.test(sentence)) continue;
      for (const match of sentence.matchAll(FORBIDDEN_PATH)) {
        const path = match[1];
        if (path.startsWith("supabase/") && !noMigration) continue;
        findings.push({
          law: "CF-BRIEF-16",
          file,
          line: paragraph.start + offset + 1,
          text: `SCOPE names ${path}, which rule 00 forbids the executor`,
        });
      }
    }
  });
  return findings;
}

/**
 * CF-BRIEF-17 (the pictures turn, ruling 2) — a ruling is saved bare: its file begins with the
 * ruling's own first line, `RULING — …`, never a heading or a fence of the saver's (its sha256 is then
 * the file's). Judged on the rulings of the brief in force, as the other text laws are.
 */
export function rulingFormFindings(text: string, file: string): Finding[] {
  const first = linesOf(text)[0] ?? "";
  return first.startsWith("RULING — ")
    ? []
    : [
        {
          law: "CF-BRIEF-17",
          file,
          line: 1,
          text: `a ruling saved with a wrapper: its first line is \`${first.slice(0, 40)}\`, not "RULING — "`,
        },
      ];
}

const CODE_SPAN = /`[^`\n]*`/g;
const SETTING = /\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/g;
const LEDGER = "docs/spec/spec-ledger.md";
const LEDGER_ENTRY = /^- (DEC-(\d+))\b/;
const WORKFLOWS = ".github/workflows";
const PLAYWRIGHT_CONFIG = "playwright.config.ts";

/** Whether `name` is a key of a workflow (a YAML key) or of playwright.config.ts (an env read). */
function isSettingKey(name: string, workflows: string[], config: string): boolean {
  const yamlKey = flaggedPattern("m")`^\\s*(?:-\\s*)?${name}\\s*:`;
  const envRead = pattern`process\\.env(?:\\.${name}\\b|\\[\\s*["']${name}["']\\s*\\])`;
  return workflows.some((text) => yamlKey.test(text)) || envRead.test(config);
}

/** The newest decision (highest id) whose spec-ledger entry names `name`, or null. */
function newestDecision(name: string, entries: { id: string; n: number; text: string }[]) {
  const word = pattern`(?<![\\w])${name}(?![\\w])`;
  const naming = entries.filter((entry) => word.test(entry.text));
  return naming.length === 0 ? null : naming.reduce((a, b) => (b.n > a.n ? b : a)).id;
}

/**
 * CF-BRIEF-18 (the speed turn, ruling 1 item 6) — a brief that names, in a code span, a setting that
 * is a key in `.github/workflows/` or `playwright.config.ts` (an upper-case name with an underscore)
 * cites the NEWEST decision whose `docs/spec/spec-ledger.md` entry (a line `- DEC-<n> …`) names it.
 * One finding per setting, at its first line.
 */
export function settingDecisionFindings(text: string, file: string, root: string): Finding[] {
  const ledger = join(root, LEDGER);
  if (!existsSync(ledger)) return [];
  const entries = linesOf(readFileSync(ledger, "utf8")).flatMap((line) => {
    const head = LEDGER_ENTRY.exec(line);
    return head === null ? [] : [{ id: head[1], n: Number(head[2]), text: line }];
  });
  const workflows = filesUnder(root, WORKFLOWS)
    .filter((path) => /\.ya?ml$/.test(path))
    .map((path) => readFileSync(join(root, path), "utf8"));
  const configPath = join(root, PLAYWRIGHT_CONFIG);
  const config = existsSync(configPath) ? readFileSync(configPath, "utf8") : "";
  const firstLine = new Map<string, number>();
  linesOf(text).forEach((content, index) => {
    for (const span of content.match(CODE_SPAN) ?? [])
      for (const name of span.match(SETTING) ?? [])
        if (!firstLine.has(name)) firstLine.set(name, index + 1);
  });
  const findings: Finding[] = [];
  for (const [name, line] of firstLine) {
    if (!isSettingKey(name, workflows, config)) continue;
    const id = newestDecision(name, entries);
    if (id === null || pattern`(?<![\\w-])${id}(?!\\d)`.test(text)) continue;
    findings.push({
      law: "CF-BRIEF-18",
      file,
      line,
      text: `names ${name}; its newest decision is ${id}`,
    });
  }
  return findings;
}

const LIST_PATH = /(?<![\w/.-])(scripts\/conformance\/[\w.-]+\.txt)(?![\w/.-])/g;
const TEST_PATH = /(?<![\w/.-])((?:src|e2e|scripts)\/[\w$./-]*[\w$-]\.test\.tsx?)(?![\w/.-])/g;

/**
 * CF-BRIEF-20 (the CI turn, S603) — a brief that cites an allowlist or a manifest under
 * `scripts/conformance/` also cites a test that reads it by name: a cited `*.test.ts` whose text in
 * the tree holds the list's file name. A list the tree does not hold yet (the turn makes it) is
 * read by a test the brief cites. One finding per list, at its first line, naming the tree's own
 * readers when it has some.
 */
export function listReaderFindings(text: string, file: string, root: string): Finding[] {
  const firstLine = new Map<string, number>();
  const cited = new Set<string>();
  linesOf(text).forEach((content, index) => {
    for (const match of content.matchAll(LIST_PATH))
      if (!firstLine.has(match[1])) firstLine.set(match[1], index + 1);
    for (const match of content.matchAll(TEST_PATH)) cited.add(match[1]);
  });
  const reads = (test: string, name: string) => {
    const full = join(root, test);
    return existsSync(full) && !statSync(full).isDirectory()
      ? readFileSync(full, "utf8").includes(name)
      : false;
  };
  const findings: Finding[] = [];
  for (const [list, line] of firstLine) {
    const name = basename(list);
    if (!existsSync(join(root, list))) {
      if (cited.size === 0)
        findings.push({
          law: "CF-BRIEF-20",
          file,
          line,
          text: `cites ${list}, which the tree does not hold, and no test to read it`,
        });
      continue;
    }
    if ([...cited].some((test) => reads(test, name))) continue;
    const readers = filesUnder(root, "scripts")
      .filter((path) => /\.test\.tsx?$/.test(path) && reads(path, name))
      .slice(0, 2);
    findings.push({
      law: "CF-BRIEF-20",
      file,
      line,
      text: `cites ${list}; no test it cites reads it by name${readers.length > 0 ? ` (the tree's: ${readers.join(", ")})` : ""}`,
    });
  }
  return findings;
}

const TOLERANCES_HEAD = /^(?:\d+\.\s+)?TOLERANCES\b/;
const FIRST_DOWNLOAD = /\bfirst[- ]download\b/i;
const DEC_355_SENTENCE = /a page's first download grows only by a named cause[^.\n]*/;
const BARE_FIGURE = /\b\d+(?:\.\d+)?\s*(?:KiB\b|%)/;

/**
 * CF-BRIEF-21 (the tests and CI turn, G68's addendum) — a brief's first-download tolerance is
 * DEC-355's sentence word for word, read from that decision's `docs/spec/spec-ledger.md` entry: a
 * TOLERANCES paragraph (its head line to the next blank line) that names a page's first download
 * carries the sentence verbatim, and no sentence of the brief puts a KiB figure or a percentage
 * beside "first download". A brief without a TOLERANCES paragraph is not read for the first half.
 */
export function firstDownloadFindings(text: string, file: string, root: string): Finding[] {
  const ledger = join(root, LEDGER);
  const entry = existsSync(ledger)
    ? linesOf(readFileSync(ledger, "utf8")).find(
        (line) => LEDGER_ENTRY.exec(line)?.[1] === "DEC-355",
      )
    : undefined;
  const sentence = entry === undefined ? null : (DEC_355_SENTENCE.exec(entry)?.[0] ?? null);
  const findings: Finding[] = [];
  const lines = linesOf(text);
  lines.forEach((content, index) => {
    if (!TOLERANCES_HEAD.test(content)) return;
    const end = lines.findIndex((line, at) => at > index && line.trim() === "");
    const paragraph = lines.slice(index, end === -1 ? lines.length : end).join(" ");
    if (!FIRST_DOWNLOAD.test(paragraph)) return;
    if (sentence === null)
      findings.push({
        law: "CF-BRIEF-21",
        file,
        line: index + 1,
        text: "names a page's first download; DEC-355's sentence is not in the spec ledger to read",
      });
    else if (!paragraph.includes(sentence))
      findings.push({
        law: "CF-BRIEF-21",
        file,
        line: index + 1,
        text: `names a page's first download without DEC-355's sentence: "${sentence}"`,
      });
  });
  lines.forEach((content, index) => {
    for (const part of content.split(SENTENCE)) {
      if (!FIRST_DOWNLOAD.test(part) || !BARE_FIGURE.test(part)) continue;
      findings.push({
        law: "CF-BRIEF-21",
        file,
        line: index + 1,
        text: `a bare figure beside "first download": ${part.trim().slice(0, 80)}`,
      });
    }
  });
  return findings;
}

const RECORDS_HEAD = /^(?:\d+\.\s+)?RECORDS\b/;
const RECORD_ID = /^(?:-\s+)?((?:INC|DEC)-\d+)\b/;
const CHANGED_ID =
  /\b(?:fix(?:es|ed)?|chang(?:es|ed)|amend(?:s|ed)|supersed(?:es|ed)|revis(?:es|ed))\s+((?:INC|DEC)-\d+)\b/gi;
const WHY_NOT = /\b(?:not in|outside|out of)\s+(?:the\s+)?SCOPE\b/i;
const SCOPE_SPAN = /`([^`\s]+)`/g;

/** The RECORDS section: its heading line through the next blank line, each line with its number. */
function recordsOf(text: string): Array<{ line: number; content: string }> {
  const lines = linesOf(text);
  const start = lines.findIndex((l) => RECORDS_HEAD.test(l));
  if (start < 0) return [];
  const end = lines.findIndex((l, i) => i > start && l.trim() === "");
  return lines
    .slice(start, end < 0 ? lines.length : end)
    .map((content, offset) => ({ line: start + offset + 1, content }));
}

/** The paths the SCOPE paragraph grants: its code spans, outside a "read only" or "never" sentence. */
function scopeGrants(scope: string): string[] {
  return scope
    .split(SENTENCE)
    .filter((sentence) => !/\b(?:read only|never)\b/i.test(sentence))
    .flatMap((sentence) => [...sentence.matchAll(SCOPE_SPAN)].map((m) => m[1]));
}

function granted(path: string, grants: string[]): boolean {
  return grants.some((grant) => {
    const prefix = grant.includes("*") ? grant.slice(0, grant.indexOf("*")) : grant;
    return grant.endsWith("/") || grant.includes("*") ? path.startsWith(prefix) : path === grant;
  });
}

const WIDENING = /THE BRIEF'S SCOPE GROWS BY\b/;

/**
 * The paths a text widens its brief's SCOPE by (INC-1260): the first sentence after "THE BRIEF'S
 * SCOPE GROWS BY" on a line, and a paragraph opening `SCOPE` (a ruling's own, read as a widening and
 * never a replacement). Their code spans outside a "read only" or "never" sentence.
 */
function wideningGrants(text: string): string[] {
  const lines = linesOf(text);
  const grants = lines.flatMap((line, index) => {
    const at = line.search(WIDENING);
    if (at < 0) return [];
    const continued: string[] = [line.slice(at)];
    for (let next = index + 1; next < lines.length && /^\s+\S/.test(lines[next] ?? ""); next += 1)
      continued.push(lines[next] ?? "");
    return scopeGrants(continued.join(" ").split(SENTENCE).slice(0, 1).join(" "));
  });
  const own = scopeOf(text);
  return own === null ? grants : [...grants, ...scopeGrants(own.scope)];
}

/**
 * CF-BRIEF-19 (app-fixes ruling 2, built by the CI turn's ruling 1 item 5; INC-1260) — for every INC
 * or DEC a brief's RECORDS say it fixes or changes, each file under `scripts/` that names that id
 * lies inside the brief's SCOPE, or the brief says why not. An id is fixed or changed when a RECORDS
 * line opens with it (`INC-n —`, `DEC-n (…) —`, `- DEC-n …`) or when "fixes", "changes", "amends",
 * "supersedes" or "revises" precedes it. SCOPE grants the code spans of its paragraph outside a
 * "read only" or "never" sentence (a path ending in `/` or holding `*` grants what starts with it);
 * the brief says why not by naming the file on a line that says "not in SCOPE", "outside SCOPE" or
 * "out of scope". The SCOPE is the brief's joined with every ruling's widening (`joined`: the texts
 * of the brief in force and its other rulings): a ruling that widens its brief needs no allowlist
 * line, and a ruling's RECORDS are judged against the joined SCOPE. With no SCOPE anywhere in the
 * joined texts there is nothing to judge.
 */
export function recordScopeFindings(
  text: string,
  file: string,
  root: string,
  joined: string[] = [],
): Finding[] {
  const texts = [text, ...joined];
  if (!texts.some((one) => scopeOf(one) !== null)) return [];
  const grants = texts.flatMap((one) => wideningGrants(one));
  const whyNot = texts.flatMap((one) => linesOf(one)).filter((line) => WHY_NOT.test(line));
  const ids = new Map<string, number>();
  for (const { line, content } of recordsOf(text)) {
    const head = RECORD_ID.exec(content.trim())?.[1];
    if (head !== undefined && !ids.has(head)) ids.set(head, line);
    for (const match of content.matchAll(CHANGED_ID))
      if (!ids.has(match[1])) ids.set(match[1], line);
  }
  if (ids.size === 0) return [];
  const scripts = filesUnder(root, "scripts").map((path) => ({
    path,
    text: readFileSync(join(root, path), "utf8"),
  }));
  const findings: Finding[] = [];
  for (const [id, line] of ids) {
    const named = pattern`(?<![\\w-])${id}(?!\\d)`;
    for (const script of scripts) {
      if (!named.test(script.text) || granted(script.path, grants)) continue;
      if (whyNot.some((reason) => reason.includes(script.path))) continue;
      findings.push({
        law: "CF-BRIEF-19",
        file,
        line,
        text: `${id} (RECORDS) is named by ${script.path}, outside SCOPE`,
      });
    }
  }
  return findings;
}

/**
 * CF-BRIEF-3, the K1 clause (S581) — SCOPE names a test, self-test or spec "(new)" whose file name
 * the tree already holds under src/, e2e/ or scripts/: the stem has its test, which the turn extends.
 */
export function newTestFindings(text: string, file: string, root: string): Finding[] {
  const paragraph = scopeOf(text);
  if (paragraph === null) return [];
  const names = new Set(
    [...paragraph.scope.matchAll(NEW_TEST)].map((m) => basename(m[1] ?? "")).filter(Boolean),
  );
  if (names.size === 0) return [];
  const files = SEARCHED.flatMap((dir) => filesUnder(root, dir));
  return [...names].flatMap((name) =>
    files
      .filter((path) => basename(path) === name)
      .map((path) => ({
        law: "CF-BRIEF-3",
        file,
        line: paragraph.start + 1,
        text: `SCOPE names ${name} (new); the tree holds ${path}`,
      })),
  );
}

/** The brief's title: its first line of text (a saved brief's heading and fence skipped). */
export function titleOf(text: string): string {
  return linesOf(text).find((l) => l.trim() !== "" && !/^(?:#|`{3,})/.test(l.trim())) ?? "";
}

/** CF-BRIEF-11 — every commit title the brief dictates fits the executor's 72 characters. */
export function titleFindings(text: string, file: string): Finding[] {
  const findings: Finding[] = [];
  linesOf(text).forEach((content, index) => {
    for (const match of content.replace(DOUBLE_QUOTED, "").matchAll(TITLE)) {
      const title = match[1];
      if (title.length > TITLE_MAX)
        findings.push({
          law: "CF-BRIEF-11",
          file,
          line: index + 1,
          text: `dictates a commit title of ${title.length} characters: ${title}`,
        });
    }
  });
  return findings;
}

/** CF-BRIEF-13 — the brief allowlist holds lines keyed only to the given brief files. */
export function allowanceFindings(
  allowlist: string,
  allowlistFile: string,
  briefFiles: string[],
): Finding[] {
  const findings: Finding[] = [];
  linesOf(allowlist).forEach((content, index) => {
    const trimmed = content.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const key = trimmed.split("|")[0].trim();
    const keyed = /^(.+?):\d+ /.exec(key)?.[1] ?? key;
    if (!briefFiles.includes(keyed))
      findings.push({
        law: "CF-BRIEF-13",
        file: allowlistFile,
        line: index + 1,
        text: `keyed to ${keyed}, not the brief in force or its rulings`,
      });
  });
  return findings;
}

/** The census items the GO template marks (`<!-- CENSUS-ITEM: <key> -->`). */
export function templateKeys(template: string): string[] {
  return [...template.matchAll(CENSUS_MARKER)].map((m) => m[1]);
}

function stepOneOf(text: string): { line: number; text: string } | null {
  const lines = linesOf(text);
  const start = lines.findIndex((l) => /^STEP 1\b/.test(l));
  if (start < 0) return null;
  const end = lines.findIndex((l, i) => i > start && (l.trim() === "" || /^STEP \d/.test(l)));
  return { line: start + 1, text: lines.slice(start, end < 0 ? lines.length : end).join("\n") };
}

/**
 * CF-BRIEF-15 — the brief's STEP 1 names every census item of the template by its key word
 * (case-insensitive; a hyphen may be a space), or the STEP 1 or a ruling answers it on a line
 * `CENSUS-ITEM <key>: …` ("not applicable — <why>", "covered — …", "named …"). The one exception:
 * a brief whose title says RECORDS TURN or RULES TURN (records-only or exact-copy-only).
 */
export function censusFindings(
  text: string,
  file: string,
  rulings: Ruling[],
  keys: string[],
): Finding[] {
  if (keys.length === 0)
    return [{ law: "CF-BRIEF-15", file, line: 1, text: "the GO template marks no census item" }];
  if (EXEMPT_TITLE.test(titleOf(text))) return [];
  const step = stepOneOf(text);
  if (step === null) return [{ law: "CF-BRIEF-15", file, line: 1, text: "carries no STEP 1" }];
  const answers = [step.text, ...rulings.map((r) => r.text)].join("\n");
  return keys
    .filter((key) => {
      const pieces = key.split("-");
      const spaced = (before: string, after: string): RegExp =>
        flaggedPattern("i")([before, ...pieces.slice(1).map(() => "[- ]"), after], ...pieces);
      return (
        !spaced("(?<![\\w-])", "(?![\\w-])").test(step.text) &&
        !spaced("CENSUS-ITEM ", ":").test(answers)
      );
    })
    .map((key) => ({
      law: "CF-BRIEF-15",
      file,
      line: step.line,
      text: `STEP 1 does not name the census item ${key}`,
    }));
}

const GATE_MECHANISM =
  /\b(?:AdminGate|door_context|has_permission(?:_scoped)?|callerHasPermission|requireSignedIn)\b/;
const GATE_VERB = /\b(?:gates?|gated|refus\w*|requires?|required)\b/i;
const USER_FACING = /(?<![\w/.-])src\/(?:routes|components|features)\//;

/** A census item's key as a pattern: a hyphen may be a space (CF-BRIEF-15's reading). */
function itemWords(key: string): RegExp {
  const pieces = key.split("-");
  return flaggedPattern("i")(
    ["(?<![\\w-])", ...pieces.slice(1).map(() => "[- ]"), "(?![\\w-])"],
    ...pieces,
  );
}

/**
 * The shared half of CF-BRIEF-22 and CF-BRIEF-23: a census item the brief's own words make
 * necessary is ANSWERED — the brief's STEP 1 names it, or one of its rulings does, and no line
 * `CENSUS-ITEM <key>: not applicable` says it does not apply. One finding, at `where`.
 */
function answeredItemFindings(
  law: string,
  key: string,
  text: string,
  file: string,
  rulings: Ruling[],
  trigger: { line: number; what: string } | null,
): Finding[] {
  if (trigger === null || EXEMPT_TITLE.test(titleOf(text))) return [];
  const step = stepOneOf(text);
  const words = itemWords(key);
  const notApplicable = flaggedPattern("i")(["CENSUS-ITEM\\s+", "\\s*:\\s*not applicable"], key);
  const answers = [text, ...rulings.map((r) => r.text)].join("\n");
  const named =
    (step !== null && words.test(step.text)) ||
    rulings.some((r) => flaggedPattern("i")(["CENSUS-ITEM\\s+", "\\s*:"], key).test(r.text));
  if (named && !notApplicable.test(answers)) return [];
  return [
    {
      law,
      file,
      line: trigger.line,
      text: `${trigger.what}, so the census item ${key} is answered, never marked not applicable`,
    },
  ];
}

/**
 * CF-BRIEF-22 (cursor bundle 6, decision 2; BRIEF-22) — a brief whose text adds a gate (a line
 * naming `AdminGate`, `door_context`, `has_permission`, `callerHasPermission` or `requireSignedIn`
 * beside a word that gates, refuses or requires) answers the census item `gate-reach`: every
 * sign-in a new gate reaches, and every path the gated authority is reachable by.
 */
export function gateReachFindings(text: string, file: string, rulings: Ruling[] = []): Finding[] {
  const lines = linesOf(text);
  const at = lines.findIndex(
    (line) => !/^STEP 1\b/.test(line) && GATE_MECHANISM.test(line) && GATE_VERB.test(line),
  );
  const mechanism = at < 0 ? null : (GATE_MECHANISM.exec(lines[at] ?? "")?.[0] ?? null);
  return answeredItemFindings(
    "CF-BRIEF-22",
    "gate-reach",
    text,
    file,
    rulings,
    at < 0 ? null : { line: at + 1, what: `the brief gates through ${mechanism ?? "a gate"}` },
  );
}

/**
 * CF-BRIEF-23 (cursor bundle 6, decision 12; BRIEF-23) — a brief whose SCOPE names a route or a
 * component under `src/routes/`, `src/components/` or `src/features/` answers the census item
 * `user-cases`: every case a person can produce for each user-facing action the turn touches.
 */
export function userCasesFindings(text: string, file: string, rulings: Ruling[] = []): Finding[] {
  const paragraph = scopeOf(text);
  const hit = paragraph === null ? null : USER_FACING.exec(paragraph.scope);
  return answeredItemFindings(
    "CF-BRIEF-23",
    "user-cases",
    text,
    file,
    rulings,
    paragraph === null || hit === null
      ? null
      : { line: paragraph.start + 1, what: "SCOPE names a route or component" },
  );
}

/**
 * A `door_context(` call that names a permission: the class (`staff` or `staff-reader`), then the resource and the
 * action, each bare or quoted.
 */
const DOOR_PERMISSION_CALL =
  /\bdoor_context\(\s*['"]?staff(?:-reader)?['"]?\s*,\s*['"]?[a-z][a-z0-9_]*['"]?\s*,\s*['"]?[a-z][a-z0-9_]*['"]?/;
const DOORS_MANIFEST = "scripts/doors/manifest.txt";

/**
 * CF-BRIEF-28 (cursor bundle C10 Part C, DEC-538 C7) — a brief whose text names `door_context(` with a permission, or
 * puts `scripts/doors/manifest.txt` in its SCOPE, answers the census item `permission-owner`: for every door it
 * adds or moves, the resource that owns what it writes or answers, the action that names its act, and the permission
 * it therefore asks. Named, never marked not applicable (the shared half of CF-BRIEF-22 and CF-BRIEF-23).
 */
export function permissionOwnerFindings(
  text: string,
  file: string,
  rulings: Ruling[] = [],
): Finding[] {
  const lines = linesOf(text);
  const paragraph = scopeOf(text);
  if (paragraph !== null && paragraph.scope.includes(DOORS_MANIFEST))
    return answeredItemFindings("CF-BRIEF-28", "permission-owner", text, file, rulings, {
      line: paragraph.start + 1,
      what: `SCOPE names ${DOORS_MANIFEST}`,
    });
  const at = lines.findIndex((line) => !/^STEP 1\b/.test(line) && DOOR_PERMISSION_CALL.test(line));
  return answeredItemFindings(
    "CF-BRIEF-28",
    "permission-owner",
    text,
    file,
    rulings,
    at < 0 ? null : { line: at + 1, what: "the brief names door_context( with a permission" },
  );
}

const SEEDED_GATES_LINE = /^\s*SEEDED GATES:/;
/** Lines the law does not read: the supervisor's checks and lists, and a diff quoted into the text. */
const UNREAD_LINE = /^\s*(?:CHECKED|OWED RUN|CALLERS)\b|^\s*(?:\+|@@|diff --git|index [0-9a-f]|> )/;
const NOT_A_TEST = /^(?:DEC|INC|REQ|PR|UTF|SHA|ISO|RFC|HTTP|TLS|AES)-/;
const TEST_ID = /(?<![\w-])[A-Z]{2,4}-\d+(?![\w-])/g;
const SPEC_PATH = /(?<![\w/.-])e2e\/[\w$./-]*[\w$-]\.spec\.ts(?![\w/*])/g;
const OUTCOME_VERB = /\b(?:asserts?|asserting|expects?|expecting|shows?|showing)\b/i;

/**
 * CF-BRIEF-29 (cursor stage 2 B4, Part G; S1072's repository prevention) — a GO or a ruling that asks a
 * browser test (an id of two to four capitals and a number, or a spec path) to assert, expect or show an
 * outcome carries a line that starts `SEEDED GATES:` — the dials and feature switches the outcome's branch
 * reads with their shipped values, or `SEEDED GATES: none — <why>`. Lines that start `CHECKED`, `OWED RUN`
 * or `CALLERS`, and quoted diff lines, are not read.
 */
export function seededGatesFindings(text: string, file: string): Finding[] {
  if (EXEMPT_TITLE.test(titleOf(text))) return [];
  const lines = linesOf(text);
  if (lines.some((line) => SEEDED_GATES_LINE.test(line))) return [];
  for (const [index, content] of lines.entries()) {
    if (UNREAD_LINE.test(content)) continue;
    for (const sentence of content.split(FULL_SENTENCE)) {
      const verb = OUTCOME_VERB.exec(sentence)?.[0];
      const test = [...sentence.matchAll(TEST_ID), ...sentence.matchAll(SPEC_PATH)]
        .map((hit) => hit[0])
        .find((name) => !NOT_A_TEST.test(name));
      if (verb === undefined || test === undefined) continue;
      return [
        {
          law: "CF-BRIEF-29",
          file,
          line: index + 1,
          text: `${test} is asked to ${verb.toLowerCase()} an outcome and no line starts SEEDED GATES:`,
        },
      ];
    }
  }
  return [];
}

const PREMISES_HEAD = /^-\s+(?:CENSUS-ITEM\s+)?premises\b/i;
const USER_CASES_HEAD = /^-\s+(?:CENSUS-ITEM\s+)?user-cases\b/i;
const SOURCED = /\b(?:SOURCE|OPEN):/;
const PROVED = /\b(?:RED-FIRST|CONTROL):/;
const BULLET = /^\s+-\s/;
const INDENTED = /^\s+\S/;
const INC_ID = /\bINC-\d+\b/g;
const SYSTEM_HEAD = /^THE SYSTEM\b/;
const SYSTEM_END = /^(?:SCOPE\b|THE TURN\b|STEP \d)/;
const COVERED_HEAD = /^COVERED HERE\b/;
const LEFT_PART = /\|\s*LEFT:.*$/;

type Premise = { line: number; text: string };
type Premises = { items: Premise[]; bare: boolean };

/**
 * The premises item of STEP 1 (S822): from its `- premises` or `- CENSUS-ITEM premises:` line to the
 * line before the next census item (the next line that is not indented). Its premises are its
 * indented bullets, each with its continuation lines; an item with no bullet is one premise, the
 * item's own text. Null when STEP 1 holds no premises item.
 */
function premisesOf(text: string, headLine: RegExp = PREMISES_HEAD): Premises | null {
  const step = stepOneOf(text);
  if (step === null) return null;
  const lines = linesOf(step.text);
  const head = lines.findIndex((l) => headLine.test(l));
  if (head < 0) return null;
  const after = lines.findIndex((l, i) => i > head && !INDENTED.test(l));
  const item = lines.slice(head, after < 0 ? lines.length : after);
  const bullets: Premise[] = [];
  item.forEach((content, offset) => {
    const line = step.line + head + offset;
    if (BULLET.test(content)) bullets.push({ line, text: content.trim() });
    else if (offset > 0 && bullets.length > 0)
      bullets[bullets.length - 1].text += ` ${content.trim()}`;
  });
  if (bullets.length > 0) return { items: bullets, bare: false };
  return { items: [{ line: step.line + head, text: item.join(" ").trim() }], bare: true };
}

/**
 * CF-BRIEF-25 (S822; widened by S830, cursor-bundle-8c-2b) — every premise of STEP 1's premises
 * item names its evidence: each indented bullet carries `SOURCE:` (the repository record read) or
 * `OPEN:` (the question the census answers); an item with no bullet carries one of them, or says
 * `not applicable`. A STEP 1 with no premises item is a finding, never a pass. The same holds for
 * the `user-cases` item's case bullets (the file and line that produces a case's answer, or the
 * question the census answers): each bullet names `SOURCE:` or `OPEN:`; an item with no bullet
 * is CF-BRIEF-23's to judge, and a STEP 1 with no such item is too. A RECORDS TURN or RULES TURN is
 * exempt, as from CF-BRIEF-15.
 */
export function premiseSourceFindings(text: string, file: string): Finding[] {
  const step = stepOneOf(text);
  if (step === null || EXEMPT_TITLE.test(titleOf(text))) return [];
  const premises = premisesOf(text);
  if (premises === null)
    return [{ law: "CF-BRIEF-25", file, line: step.line, text: "STEP 1 carries no premises item" }];
  const cases = premisesOf(text, USER_CASES_HEAD);
  return [
    ...premises.items
      .filter((p) => !SOURCED.test(p.text) && !(premises.bare && /not applicable/i.test(p.text)))
      .map((p) => ({
        law: "CF-BRIEF-25",
        file,
        line: p.line,
        text: `a premise names no SOURCE: or OPEN: — ${p.text.slice(0, 60)}`,
      })),
    ...(cases === null || cases.bare ? [] : cases.items)
      .filter((p) => !SOURCED.test(p.text))
      .map((p) => ({
        law: "CF-BRIEF-25",
        file,
        line: p.line,
        text: `a user case names no SOURCE: or OPEN: — ${p.text.slice(0, 60)}`,
      })),
  ];
}

/**
 * The INC numbers a THE SYSTEM block's `COVERED HERE` lines name, with the line of their first
 * mention: the line itself (up to a `| LEFT:` part, which is not covered) and its indented
 * continuation bullets.
 */
function coveredIncs(text: string): Map<string, number> {
  const found = new Map<string, number>();
  const lines = linesOf(text);
  let inSystem = false;
  for (let at = 0; at < lines.length; at += 1) {
    const content = lines[at] ?? "";
    if (SYSTEM_HEAD.test(content)) inSystem = true;
    else if (SYSTEM_END.test(content)) inSystem = false;
    if (!inSystem || !COVERED_HEAD.test(content)) continue;
    let next = at;
    do {
      const row = lines[next] ?? "";
      const own = next === at ? row.replace(LEFT_PART, "") : row;
      for (const id of own.match(INC_ID) ?? []) if (!found.has(id)) found.set(id, next + 1);
      next += 1;
    } while (next < lines.length && INDENTED.test(lines[next] ?? ""));
  }
  return found;
}

/**
 * CF-BRIEF-26 (S817) — an INC a THE SYSTEM block's `COVERED HERE` line (or its indented
 * continuation bullets) says the turn fixes appears in STEP 1's premises item on a premise that
 * carries `RED-FIRST:` (the test shown failing against the base) or `CONTROL:` (the positive control
 * of a test that cannot be shown red). A RECORDS TURN or RULES TURN is exempt, as from CF-BRIEF-15.
 */
export function redFirstFindings(text: string, file: string): Finding[] {
  if (EXEMPT_TITLE.test(titleOf(text))) return [];
  const covered = coveredIncs(text);
  if (covered.size === 0 || stepOneOf(text) === null) return [];
  const premises = premisesOf(text)?.items ?? [];
  const proved = new Set(
    premises.filter((p) => PROVED.test(p.text)).flatMap((p) => p.text.match(INC_ID) ?? []),
  );
  return [...covered]
    .filter(([id]) => !proved.has(id))
    .map(([id, line]) => ({
      law: "CF-BRIEF-26",
      file,
      line,
      text: `${id} is covered here, but no premise of STEP 1 names it with RED-FIRST: or CONTROL:`,
    }));
}

const GUARD_HEAD = /^CONFORMANCE GUARD:/;
const GUARD_PATH =
  /(?<![\w/.-])`?((?:src|e2e|scripts|docs|supabase|\.github)\/[\w$./*-]*[\w$*-])`?(\s*\((?:new|exists)\b[^)]*\))?/g;

/**
 * CF-BRIEF-24 (cursor bundle 6, decision 17; BRIEF-24) — a GO's CONFORMANCE GUARD line names a
 * path that exists at the base, or a path marked "(new)". A guard named without a path is a
 * finding; so is a path that is neither.
 */
export function guardPathFindings(text: string, file: string, root: string): Finding[] {
  const findings: Finding[] = [];
  linesOf(text).forEach((content, index) => {
    if (!GUARD_HEAD.test(content.trim())) return;
    const named = [...content.matchAll(GUARD_PATH)];
    if (named.length === 0) {
      findings.push({
        law: "CF-BRIEF-24",
        file,
        line: index + 1,
        text: "the CONFORMANCE GUARD names no path",
      });
      return;
    }
    for (const match of named) {
      const path = match[1] ?? "";
      const marked = /\(new\b/.test(match[2] ?? "");
      if (!marked && !existsSync(join(root, path)))
        findings.push({
          law: "CF-BRIEF-24",
          file,
          line: index + 1,
          text: `the CONFORMANCE GUARD names ${path}, which the base does not hold and the line does not mark (new)`,
        });
    }
  });
  return findings;
}

/** A root the tree laws can read: a git tree, or a `git show` snapshot with the repository's markers. */
export function treeRootProblem(root: string): string | null {
  if (!existsSync(root) || !statSync(root).isDirectory())
    return `the root ${root} is not a directory`;
  if (existsSync(join(root, ".git"))) return null;
  if (existsSync(join(root, "AGENTS.md")) && existsSync(join(root, "roadmap.md"))) return null;
  return `the root ${root} is not a git tree`;
}

function globRegex(glob: string): RegExp {
  const tokens = glob.split(/(\*\*|\*)/);
  const pieces = tokens.filter((_, i) => i % 2 === 0);
  const stars = tokens.filter((_, i) => i % 2 === 1).map((t) => (t === "**" ? ".*" : "[^/]*"));
  return pattern(["^", ...stars, "$"], ...pieces);
}

/** The text files under one folder of the tree, root-relative (the kit's walker). */
function filesUnder(root: string, dir: string): string[] {
  const full = join(root, dir);
  if (!existsSync(full) || !statSync(full).isDirectory()) return [];
  return walkFiles([full], { ext: TEXT_EXT }).map((f) => relative(root, f).split("\\").join("/"));
}

/** The tree's files a path or glob names (a directory: every text file under it). */
function filesAt(root: string, path: string): string[] {
  const clean = path.replace(/\/$/, "");
  if (!clean.includes("*")) {
    const full = join(root, clean);
    if (!existsSync(full)) return [];
    return statSync(full).isDirectory() ? filesUnder(root, clean) : [clean];
  }
  const fixed = clean.slice(0, clean.indexOf("*")).replace(/\/[^/]*$/, "");
  const rx = globRegex(clean);
  return filesUnder(root, fixed).filter((f) => rx.test(f));
}

function pathPresent(root: string, path: string): boolean {
  if (!path.includes("*")) return existsSync(join(root, path.replace(/\/$/, "")));
  return filesAt(root, path).length > 0;
}

/**
 * CF-BRIEF-5 — every backticked tree path exists, unless the brief says it makes it. The brief's own
 * path is not judged: STEP 0 saves it, so the commit STEP 0 began from (check-go's `--at`) lacks it.
 */
export function citedPathFindings(text: string, file: string, root: string): Finding[] {
  const own = file.split("\\").join("/");
  const lines = linesOf(text);
  const scopeStart = lines.findIndex((l) => /^SCOPE\b/.test(l));
  const scopeEnd = lines.findIndex((l, i) => i > scopeStart && l.trim() === "");
  const scope =
    scopeStart < 0
      ? ""
      : lines.slice(scopeStart, scopeEnd < 0 ? lines.length : scopeEnd).join("\n");
  const markedNew = (path: string) => pattern`${path}\`?\\s*\\(new\\)`.test(scope);
  const findings: Finding[] = [];
  lines.forEach((content, index) => {
    for (const sentence of content.split(FULL_SENTENCE)) {
      for (const span of sentence.matchAll(/`([^`\n]+)`/g)) {
        const path = span[1].trim().replace(/:\d+$/, "");
        if (!CITED_PATH.test(path) || /[<>{}]/.test(path) || pathPresent(root, path)) continue;
        if (own === path || own.endsWith(`/${path}`)) continue;
        if (MADE_HERE.test(sentence) || sentence.includes("(new)") || markedNew(path)) continue;
        findings.push({
          law: "CF-BRIEF-5",
          file,
          line: index + 1,
          text: `cites ${path}, not in the tree`,
        });
      }
    }
  });
  return findings;
}

function nameOf(span: string): string | null {
  return /[A-Za-z_$][\w$-]*/.exec(span)?.[0] ?? null;
}

/** The names a citation at `at` (its match start) in `sentence` is about. */
function citedNames(sentence: string, at: number, after: number): string[] {
  const names: string[] = [];
  const before = sentence.slice(0, at);
  const lead = /(?:\(\s*|\s+at\s+)$/.exec(before);
  if (lead !== null) {
    const head = before.slice(0, lead.index).trimEnd();
    const run = /((?:`[^`\n]+`(?:\s*(?:\/|,|and)\s*)?)+)$/.exec(head);
    if (run !== null) {
      for (const m of run[1].matchAll(/`([^`\n]+)`/g)) {
        const name = nameOf(m[1]);
        if (name !== null) names.push(name);
      }
    } else {
      const bare = /([A-Za-z][\w-]*)$/.exec(head);
      if (bare !== null) names.push(bare[1]);
    }
  }
  const next = /`([^`\n]+)`/.exec(sentence.slice(after));
  if (next !== null) {
    const name = nameOf(next[1]);
    if (name !== null) names.push(name);
  }
  return names;
}

/** CF-BRIEF-6 — a cited `path :N` holds the cited name on line N, or two lines either side. */
export function citedLineFindings(text: string, file: string, root: string): Finding[] {
  const findings: Finding[] = [];
  linesOf(text).forEach((content, index) => {
    for (const sentence of content.split(SENTENCE)) {
      for (const citation of sentence.matchAll(CITATION)) {
        const path = citation[1];
        const at = citation.index ?? 0;
        const names = citedNames(sentence, at, at + citation[0].length);
        if (names.length === 0) continue;
        const numbers = [...citation[2].matchAll(/:(\d+)/g)].map((m) => Number(m[1]));
        const full = join(root, path);
        if (!existsSync(full) || statSync(full).isDirectory()) {
          findings.push({
            law: "CF-BRIEF-6",
            file,
            line: index + 1,
            text: `cites ${path}, a file the tree cannot read`,
          });
          continue;
        }
        const cited = linesOf(readFileSync(full, "utf8"));
        for (const n of numbers) {
          const window = cited.slice(Math.max(0, n - 3), n + 2).join("\n");
          if (names.some((name) => window.includes(name))) continue;
          findings.push({
            law: "CF-BRIEF-6",
            file,
            line: index + 1,
            text: `${path} :${n} holds "${(cited[n - 1] ?? "").trim()}", not ${names.join(" / ")}`,
          });
        }
      }
    }
  });
  return findings;
}

/**
 * A test id: a run of word characters, `$` and `-` whose `-`-separated tokens are `[A-Z]{2,6}`, zero or
 * more `[A-Z0-9]+`, then `\d+` — each token judged by a flat anchored class (linear; alert #453).
 */
export function isTestId(run: string): boolean {
  const tokens = run.split("-");
  const head = tokens.shift();
  const tail = tokens.pop();
  if (head === undefined || tail === undefined) return false;
  return ID_HEAD.test(head) && ID_TAIL.test(tail) && tokens.every((token) => ID_MIDDLE.test(token));
}

/** CF-BRIEF-7 — every test id the brief calls new, free or gained appears nowhere under src/, e2e/, scripts/. */
export function freeIdFindings(text: string, file: string, root: string): Finding[] {
  const claimed: Array<{ id: string; line: number }> = [];
  linesOf(text).forEach((content, index) => {
    // The window counts words across a `;` (`(new; CF-X-1 …`); a negation exempts its own sentence.
    const words = content
      .replace(QUOTED, "")
      .split(SENTENCE)
      .flatMap((sentence) => {
        const negated = NEGATION.test(sentence);
        return sentence
          .split(/\s+/)
          .filter(Boolean)
          .map((word) => ({ word, negated }));
      });
    words.forEach(({ word, negated }, i) => {
      if (negated) return;
      const near = words.some((w, j) => j !== i && Math.abs(j - i) <= 3 && ID_WORD.test(w.word));
      if (!near) return;
      for (const id of word.split(ID_RUN).filter(isTestId)) claimed.push({ id, line: index + 1 });
    });
  });
  if (claimed.length === 0) return [];
  const used = new Set<string>();
  const files = SEARCHED.flatMap((dir) => filesUnder(root, dir));
  const ids = [...new Set(claimed.map((c) => c.id))];
  const patterns = ids.map((id) => ({ id, rx: exactWord(id) }));
  for (const rel of files) {
    const body = readFileSync(join(root, rel), "utf8");
    for (const { id, rx } of patterns) if (!used.has(id) && rx.test(body)) used.add(id);
  }
  return claimed
    .filter((c) => used.has(c.id))
    .map((c) => ({
      law: "CF-BRIEF-7",
      file,
      line: c.line,
      text: `calls ${c.id} new or free; the tree already uses it`,
    }));
}

/** CF-BRIEF-8 — `OPTION: <name> in <d.ts path>` names an option there with no `@deprecated` above it. */
export function optionFindings(text: string, file: string, root: string): Finding[] {
  const findings: Finding[] = [];
  linesOf(text).forEach((content, index) => {
    const m = /^OPTION:\s*`?([\w$]+)`?\s+in\s+`?([^`\s]+)`?/.exec(content.trim());
    if (m === null) return;
    const [, name, path] = m;
    const push = (what: string) =>
      findings.push({ law: "CF-BRIEF-8", file, line: index + 1, text: what });
    const full = join(root, path);
    if (!existsSync(full) || statSync(full).isDirectory()) {
      push(`names ${path}, a file the tree cannot read`);
      return;
    }
    const lines = linesOf(readFileSync(full, "utf8"));
    const declared = pattern`(?<![\\w$.])${name}\\??\\s*:`;
    const sites = lines.flatMap((l, i) => (declared.test(l) ? [i] : []));
    if (sites.length === 0) {
      push(`names the option ${name}, which ${path} does not declare`);
      return;
    }
    const deprecated = (i: number): boolean => {
      let j = i - 1;
      while (j >= 0 && lines[j].trim() === "") j--;
      if (j < 0 || !lines[j].trim().endsWith("*/")) return false;
      const end = j;
      while (j >= 0 && !lines[j].includes("/*")) j--;
      return lines.slice(Math.max(0, j), end + 1).some((l) => l.includes("@deprecated"));
    };
    if (sites.every(deprecated)) push(`names the option ${name}, @deprecated in ${path}`);
  });
  return findings;
}

/** CF-BRIEF-9 — `ASSERT-PRESENT: <regex> in <path>` / `ASSERT-ABSENT: …` hold on the tree. */
export function assertFindings(text: string, file: string, root: string): Finding[] {
  const findings: Finding[] = [];
  linesOf(text).forEach((content, index) => {
    const m = /^ASSERT-(PRESENT|ABSENT):\s*(.+?)\s+in\s+(\S+)\s*$/.exec(content.trim());
    if (m === null) return;
    const [, kind, rawPattern, rawPath] = m;
    const pattern = rawPattern.replace(/^`(.*)`$/, "$1");
    const path = rawPath.replace(/^`(.*)`$/, "$1");
    const push = (what: string) =>
      findings.push({ law: "CF-BRIEF-9", file, line: index + 1, text: what });
    let rx: RegExp;
    try {
      rx = authored(pattern, "m");
    } catch {
      push(`ASSERT-${kind} carries a pattern that does not compile: ${pattern}`);
      return;
    }
    const files = filesAt(root, path);
    if (files.length === 0) {
      push(`ASSERT-${kind} names ${path}, which the tree does not hold`);
      return;
    }
    const hits = files.filter((f) => rx.test(readFileSync(join(root, f), "utf8")));
    if (kind === "PRESENT" && hits.length === 0)
      push(`ASSERT-PRESENT ${pattern} is absent from ${path}`);
    if (kind === "ABSENT" && hits.length > 0)
      push(`ASSERT-ABSENT ${pattern} is present in ${hits.slice(0, 3).join(", ")}`);
  });
  return findings;
}

/** Why a COUNT command is not a read-only shell line, or null when it is. */
export function countCommandRefusal(command: string): string | null {
  if (/[>;&`\n]|\$\(/.test(command)) return "carries a redirect, a chain or a substitution";
  const unquoted = command.replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '""');
  if (/\b(?:rm|mv|cp|curl)\b|\bsed\s+-i\b/.test(unquoted)) return "carries a write";
  for (const segment of command.split("|")) {
    const words = segment.trim().split(/\s+/);
    const [head, verb] = words;
    if (READ_COMMANDS.has(head)) {
      if (head === "find" && /\s-(?:delete|exec|execdir|ok|fprint\w*)\b/.test(segment))
        return "carries a write";
      continue;
    }
    if (head === "git" && GIT_READS.has(verb)) continue;
    if ((head === "python3" && verb === "-c") || (head === "bun" && verb === "-e")) {
      if (CODE_WRITES.test(segment)) return "carries a write";
      continue;
    }
    return `runs ${head}, not a read-only command`;
  }
  return null;
}

/** A COUNT command whose first segment is a git read: it reads history, which a snapshot lacks. */
export function isGitRead(command: string): boolean {
  const [head, verb] = (command.split("|")[0] ?? "").trim().split(/\s+/);
  return head === "git" && GIT_READS.has(verb);
}

/**
 * CF-BRIEF-10 — a count is a `COUNT: N := COMMAND` whose COMMAND prints N; a bare count is refused.
 * A git read runs in `repository` (check-go's `--at`: the repository, not its snapshot).
 */
export function countFindings(
  text: string,
  file: string,
  root: string,
  repository: string = root,
): Finding[] {
  const findings: Finding[] = [];
  linesOf(text).forEach((content, index) => {
    const push = (what: string) =>
      findings.push({ law: "CF-BRIEF-10", file, line: index + 1, text: what });
    for (const bare of content.replace(COUNT_CLAUSE, "").replace(QUOTED, "").matchAll(BARE_COUNT))
      push(`a bare count "${bare[1]} ${bare[2]}" — write COUNT: N := COMMAND`);
    for (const clause of content.matchAll(COUNT_CLAUSE)) {
      const expected = Number(clause[1]);
      const command = (clause[2] ?? clause[3]).trim();
      const refusal = countCommandRefusal(command);
      if (refusal !== null) {
        push(`COUNT ${expected} := ${command} — refused: ${refusal}`);
        continue;
      }
      const run = spawnSync("/bin/sh", ["-c", command], {
        cwd: isGitRead(command) ? repository : root,
        encoding: "utf8",
        timeout: COUNT_DEADLINE_MS,
      });
      if (run.error !== undefined || run.signal !== null) {
        push(
          `COUNT ${expected} := ${command} — did not finish: ${run.error?.message ?? run.signal}`,
        );
        continue;
      }
      const last = run.stdout.trimEnd().split("\n").pop() ?? "";
      const printed = /\d+/.exec(last)?.[0];
      if (printed === undefined || Number(printed) !== expected)
        push(`COUNT ${expected} := ${command} — prints ${printed ?? `no number ("${last}")`}`);
    }
  });
  return findings;
}

/** Every text law over one brief or ruling (laws 1, 2, 3, 11, 16, 29). */
export function textFindings(text: string, file: string): Finding[] {
  return [
    ...baseFindings(text, file),
    ...stopRuleFindings(text, file),
    ...scopeFindings(text, file),
    ...titleFindings(text, file),
    ...forbiddenScopeFindings(text, file),
    ...seededGatesFindings(text, file),
  ];
}

/**
 * Every tree law over one brief or ruling (law 3's K1 clause, laws 5 → 10, laws 18 → 21); a root the laws cannot
 * read fails each. `repository` (check-go's `--at`): where a COUNT that is a git read runs.
 */
export function treeFindings(
  text: string,
  file: string,
  root: string,
  repository: string = root,
  joined: string[] = [],
): Finding[] {
  const problem = treeRootProblem(root);
  if (problem !== null)
    return [
      "CF-BRIEF-3",
      "CF-BRIEF-5",
      "CF-BRIEF-6",
      "CF-BRIEF-7",
      "CF-BRIEF-8",
      "CF-BRIEF-9",
      "CF-BRIEF-10",
      "CF-BRIEF-18",
      "CF-BRIEF-19",
      "CF-BRIEF-20",
      "CF-BRIEF-21",
      "CF-BRIEF-24",
    ].map((law) => ({ law, file, line: 1, text: problem }));
  return [
    ...newTestFindings(text, file, root),
    ...settingDecisionFindings(text, file, root),
    ...recordScopeFindings(text, file, root, joined),
    ...listReaderFindings(text, file, root),
    ...firstDownloadFindings(text, file, root),
    ...guardPathFindings(text, file, root),
    ...citedPathFindings(text, file, root),
    ...citedLineFindings(text, file, root),
    ...freeIdFindings(text, file, root),
    ...optionFindings(text, file, root),
    ...assertFindings(text, file, root),
    ...countFindings(text, file, root, repository),
  ];
}

export function keyOf(f: Finding): string {
  return `${f.file}:${f.line} ${f.text}`;
}

/** Findings in the conformance kit's `report` shape. */
export function asReported(
  findings: Finding[],
): Array<{ file: string; line: number; what: string }> {
  return findings.map((f) => ({ file: f.file, line: f.line, what: `${f.law} ${f.text}` }));
}
