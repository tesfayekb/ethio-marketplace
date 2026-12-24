#!/usr/bin/env bun
/**
 * U1e PART 1 — E2E FAILURE REPORTER.
 *
 * CI red on E2E used to mean a courier trip: download the Playwright artifact,
 * unzip it, read the HTML report. This script turns the machine-readable JSON
 * reporter output into ONE committed markdown file the supervisor reads by
 * clone: docs/tracking/e2e-last-failure.md.
 *
 * U2a / INC-083 rule 2 — EVIDENCE COMES FROM error-context.md, NOT FROM STEPS.
 * Playwright's JSON reporter emits NO `steps` array (verified against a real
 * captured run: scripts/fixtures/e2e-results-sample.json, `steps: 0` on every
 * result), so the old failed-step walker and the "last steps before timeout"
 * block could never fire. Both are REMOVED. What Playwright does write for a
 * failure is test-results/<slug>/error-context.md — the page snapshot at the
 * moment of death — and CI now uploads those; the reporter quotes each
 * failure's main part, headings and alerts first (INC-1720, `pagePart`).
 *
 * Laws it honours:
 *  - F1/F4: nothing secret is ever written. Every quoted text passes through
 *    `redact` (scripts/ci/redaction-rules.json, DEC-368) before it reaches the file.
 *  - Guard self-test (docs/features/ci-guards.md): SELF_TEST=1 renders REAL
 *    captured fixtures and asserts both failures, the quoted context and the
 *    missing-context branch are present — a reporter that only ever prints "no
 *    failures" proves nothing. CLASS RULE: reporter fixtures are captured from
 *    real output, never authored from assumption.
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { errorText } from "../src/lib/error-text";
import { DRAFT_LINE, SKIPPED_PREFIX } from "./ci/docs-only";
import { measuredSpreadLine } from "./ci/lane-plan";
import { laneSeconds, NUMBERED_LANES, runWeights, WEIGHTS_EVIDENCE } from "./ci/lane-weights";
import { SERIAL_CAP_LINE } from "./ci/repeat-cap";
import { repeatSummaryLine, type RepeatChoice } from "./e2e-select";
import { authored } from "./lib/pattern";

/**
 * INC-108 — THE OUTPUT PATH AND THE SOURCE LABEL ARE INPUTS, NOT CONSTANTS.
 * The nightly runs the same reporter over its own artifacts and commits the
 * evidence next to its heartbeat, so the destination file (E2E_OUT_PATH) and
 * the single-source label (E2E_SOURCE_LABEL, e.g. `nightly`) are read from the
 * environment. Defaults are the per-push contract, unchanged.
 */
const SELF_TEST = process.env["SELF_TEST"] === "1" || process.argv.includes("--self-test");
const OUT =
  process.env["E2E_OUT_PATH"] ??
  (SELF_TEST
    ? join(tmpdir(), "ethio-e2e-failure-report-self-test.md")
    : "docs/tracking/e2e-last-failure.md");
const SINGLE_SOURCE_LABEL = process.env["E2E_SOURCE_LABEL"] ?? "all";
const FIXTURE = "scripts/fixtures/e2e-results-sample.json";
/** DEC-177 — a REAL captured results.json (Playwright 1.58.1): a flaky test whose first attempt printed `[client-error]` lines. */
const FLAKY_STDOUT_FIXTURE = "scripts/fixtures/e2e-results-flaky-stdout.json";
/**
 * INC-1175 — the 2026-11-15 nightly's captured `[client-error] HTTP 500 POST …/auth/v1/signup …
 * "Error sending confirmation email"` line, verbatim from its evidence file.
 */
const STAGING_SINK_LINE = "scripts/fixtures/e2e-staging-sink-line.txt";

/**
 * INC-1175 — FIXTURE with ONE splice: the captured sink line as CAP-1's first attempt's stdout;
 * nothing else differs (the DEC-030 precedent). Spliced in memory: a tracked copy would carry
 * FIXTURE's synthetic token shapes outside the one path the secrets scan excludes.
 */
export function stagingSinkSample(): PwJson {
  const sample = JSON.parse(readFileSync(FIXTURE, "utf8")) as PwJson;
  const first = sample.suites?.[0]?.specs?.[0]?.tests?.[0]?.results?.[0];
  if (!first) throw new Error("INC-1175: the captured sample has no first attempt");
  first.stdout = [{ text: readFileSync(STAGING_SINK_LINE, "utf8") }];
  return sample;
}
/** DEC-083 — the quiet list; every entry names the test that provokes it. */
const SSR_ALLOWLIST = "docs/tracking/ssr-error-allowlist.txt";
/** DEC-083 — a REAL captured job log (local e2e run) for the census self-test. */
const CENSUS_FIXTURE = "scripts/fixtures/e2e-ssr-census/job.log.txt";
/** DEC-087 — a REAL captured results.json (local shard 3/6, 98 tests) for the timing self-test. */
const TIMING_FIXTURE = "scripts/fixtures/e2e-timing/results.json";
const CONTEXT_FIXTURE = "scripts/fixtures/e2e-context-sample";
/** INC-084g — the describe-nested shape, captured from a real Playwright run. */
const DESCRIBE_FIXTURE = "scripts/fixtures/e2e-context-sample-describe";

const LAYOUT_FIXTURES = "scripts/fixtures";
const MALFORMED_FIXTURE = "scripts/fixtures/e2e-results-malformed.json";
/**
 * INC-086 — a REAL zero-test results.json, captured by running Playwright with
 * an impossible `--grep` (`"suites": []`, every stat 0). Same shape a job
 * leaves behind when its webServer or global setup dies before any test runs.
 */
const EMPTY_FIXTURE = "scripts/fixtures/e2e-results-empty.json";
/**
 * DEC-059 — the REAL job log tail of shard 6, run 34741970648, captured
 * verbatim from "Running 85 tests" to "Error: Process completed with exit code
 * 1.": every test green or skipped, and a red job whose only cause was a
 * `fetch failed` inside the teardown's `admin.deleteUser` (INC-189).
 */
const POST_TEST_FIXTURE =
  "scripts/fixtures/e2e-post-test-error/shard-6-log-tail-run-34741970648.txt";
/**
 * INC-589 — a REAL capture (Playwright 1.58.1, two projects, `--reporter` as in
 * CI): both tests passed and the run exited 1 because its global teardown
 * threw. The JSON lists the error under the top-level `errors`; the log ends
 * "1 error was not a part of any test, see above for details".
 */
const OUTSIDE_FIXTURE = "scripts/fixtures/e2e-outside-error/results.json";
const OUTSIDE_LOG_FIXTURE = "scripts/fixtures/e2e-outside-error/changed.log.txt";
/**
 * INC-1107 — REAL captured: the repeat lane's selection file of run 43144538685 (108
 * `- Not repeated:` lines and the summary), as that lane's proof fragment carried it.
 */
const REPEAT_FIXTURE = "scripts/fixtures/local-backend-repeat.43144538685.txt";

/** DEC-030 — the ledger's header, written once when the file does not exist. */
export const FLAKE_LEDGER_HEADER = [
  "# Flake ledger (DEC-030 — auto-appended by scripts/e2e-failure-report.ts)",
  "",
  "One line per test that FAILED then PASSED on retry. Law (docs/features/ci-guards.md):",
  "a test flaky 3× in 7 days gets an INC and root-cause work — retries are evidence,",
  "not concealment.",
  "",
].join("\n");

type PwResult = {
  status?: string;
  error?: { message?: string };
  errors?: Array<{ message?: string }>;
  duration?: number;
  /** DEC-177 — what the attempt printed (the e2e fixture prints `[client-error]` lines on a failed attempt). */
  stdout?: Array<{ text?: string; buffer?: string }>;
};
type PwTest = { projectName?: string; status?: string; results?: PwResult[] };
type PwSpec = { title?: string; ok?: boolean; file?: string; tests?: PwTest[] };
type PwSuite = { title?: string; file?: string; specs?: PwSpec[]; suites?: PwSuite[] };
type PwJson = {
  suites?: PwSuite[];
  stats?: { expected?: number; skipped?: number; startTime?: string; duration?: number };
  /** INC-589 — Playwright's errors outside any test (global setup or teardown, a worker's own fixture). */
  errors?: Array<{ message?: string; stack?: string; location?: { file?: string; line?: number } }>;
};

/* -------------------------------------------------------------------------- */
/* redaction (DEC-368)                                                          */
/* -------------------------------------------------------------------------- */

/**
 * DEC-368 (housekeeping turn 3b) — the reporter redacts by scripts/ci/redaction-rules.json, the
 * rule set scripts/ci/redact.py reads too (CF-REDACT-3: the same bytes from both). A missing or
 * malformed file, or a pattern JavaScript cannot compile, throws at load: never a raw write. The
 * reporter's own identifiers (the run, the commit, the attempt, the lanes, the ledger's commit)
 * are written from `ReportMeta`, never through `redact`.
 */
export type RedactionRule =
  | { name: string; rx: RegExp; replacement: string; keepEnv: string | null }
  | { name: string; env: readonly string[]; replacement: string };

const RULES_FILE = join(dirname(fileURLToPath(import.meta.url)), "ci/redaction-rules.json");
const RULES_NAME = "redaction-rules.json";
const PATTERN_KEYS = "name,pattern,replacement";
const ENV_KEYS = "env,name,replacement";
const GROUP_REFERENCE = /\$([1-9])/g;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function ruleOf(raw: unknown): RedactionRule {
  if (!isRecord(raw) || typeof raw["name"] !== "string")
    throw new Error(`${RULES_NAME}: a rule without a name`);
  const name = raw["name"];
  const replacement = raw["replacement"];
  if (typeof replacement !== "string")
    throw new Error(`${RULES_NAME}: rule ${name}: no replacement`);
  const keys = Object.keys(raw).sort();
  const env = raw["env"];
  if (env !== undefined) {
    if (
      keys.join() !== ENV_KEYS ||
      !Array.isArray(env) ||
      !env.every((value): value is string => typeof value === "string")
    )
      throw new Error(`${RULES_NAME}: rule ${name}: an environment rule is { ${ENV_KEYS} }`);
    return { name, env, replacement };
  }
  const keepEnv = raw["keep_env"];
  const source = raw["pattern"];
  if (
    keys.filter((key) => key !== "keep_env").join() !== PATTERN_KEYS ||
    (keepEnv !== undefined && typeof keepEnv !== "string")
  )
    throw new Error(
      `${RULES_NAME}: rule ${name}: a pattern rule is { ${PATTERN_KEYS} } and keep_env`,
    );
  if (typeof source !== "string" || /\\[sS]/.test(source))
    throw new Error(`${RULES_NAME}: rule ${name}: a pattern is a string without \\s or \\S`);
  if (replacement.replace(GROUP_REFERENCE, "").includes("$"))
    throw new Error(`${RULES_NAME}: rule ${name}: a "$" that names no group`);
  let rx: RegExp;
  try {
    rx = authored(source, "g");
  } catch (error) {
    throw new Error(`${RULES_NAME}: rule ${name}: ${errorText(error)}`);
  }
  return { name, rx, replacement, keepEnv: keepEnv ?? null };
}

/** The ordered rules of the file's text; anything malformed throws. */
export function redactionRules(text: string): RedactionRule[] {
  const data: unknown = JSON.parse(text);
  if (
    !isRecord(data) ||
    Object.keys(data).sort().join() !== "about,rules" ||
    !Array.isArray(data["rules"])
  )
    throw new Error(`${RULES_NAME}: the file is { about, rules }`);
  return data["rules"].map(ruleOf);
}

const RULES = redactionRules(readFileSync(RULES_FILE, "utf8"));

function patternOf(name: string): RegExp {
  const rule = RULES.find((candidate) => candidate.name === name);
  if (rule === undefined || "env" in rule)
    throw new Error(`${RULES_NAME}: no pattern rule ${name}`);
  return rule.rx;
}

const ANSI = patternOf("ANSI");

/** `$1` … `$9` of a replacement, from the match's groups (an unmatched group is empty, as in Python). */
function expand(replacement: string, groups: readonly unknown[]): string {
  return replacement.replace(GROUP_REFERENCE, (_, n: string) => {
    const group = groups[Number(n) - 1];
    return typeof group === "string" ? group : "";
  });
}

/** Every rule of redaction-rules.json, in its order. */
export function redact(input: string, rules: readonly RedactionRule[] = RULES): string {
  let text = input;
  for (const rule of rules) {
    if ("env" in rule) {
      for (const name of rule.env) {
        const value = process.env[name];
        if (value) text = text.split(value).join(rule.replacement);
      }
      continue;
    }
    const keep = rule.keepEnv === null ? "" : (process.env[rule.keepEnv] ?? "");
    text = text.replace(rule.rx, (match: string, ...groups: unknown[]) =>
      keep !== "" && match === keep ? match : expand(rule.replacement, groups),
    );
  }
  return text;
}

/* -------------------------------------------------------------------------- */
/* error-context.md location                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Playwright's own output-directory sanitiser: every character outside
 * [A-Za-z0-9_-] collapses to a single dash, and leading/trailing dashes are
 * trimmed. (Observed verbatim on the captured run: "CAP-1 a missing testid
 * fails with a locator error" -> "CAP-1-a-missing-testid-fails-with-a-locator-error".)
 */
export function sanitizeSlug(input: string): string {
  return input
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** `e2e/admin-roles.spec.ts` -> `admin-roles` (Playwright drops the extensions). */
function specBase(file: string): string {
  const base = file.split("/").pop() ?? file;
  return base.replace(/\.(spec|test)\.[tj]sx?$/, "").replace(/\.[tj]sx?$/, "");
}

/**
 * THE MATCHING RULE (stated, because it is the whole mechanism).
 *
 * INC-084g — the slug carries the WHOLE titlePath, not just the test title.
 * Playwright names a failure's output directory
 *   `<spec-base>-<describe…>-<test-title>-<project>`
 * sanitised as above, and — when that exceeds its length budget — TRUNCATES
 * the middle, splicing in a five-hex-digit hash. Both shapes are real captures:
 *   `tmp-capture-CAP-1-a-missin-57ad1--fails-with-a-locator-error-desktop-1280`
 *   `tmp-capture-describe-panel-d893b-d-failure-records-its-chain-desktop-1280`
 * The second one's head (`tmp-capture-describe-panel`) only matches once the
 * describe title ("panel-scoped chrome") is part of the core — building the
 * core from the bare test title, as the first live read did, misses every
 * describe-nested failure, which is nearly all of them.
 *
 * So a candidate directory matches a failure when
 *   1. it ends with `-<sanitised project name>`, and
 *   2. the remainder either equals the sanitised
 *      `<spec-base>-<titlePath joined>` core, or splits at some `-<5 hex>-`
 *      marker into a prefix and a suffix of it.
 * Anything else is not this failure's directory, and the reporter says so
 * rather than quoting a neighbour's snapshot.
 */
type ContextSpec = { file: string; titlePath: string[]; project: string };

function contextCore(spec: ContextSpec): string {
  return sanitizeSlug([specBase(spec.file), ...spec.titlePath].join("-"));
}

/**
 * INC-429 — PLAYWRIGHT'S OWN NAME, computed the way Playwright computes it
 * (playwright 1.58.1, lib/worker/testInfo.js `outputDir`): the spec's path
 * under the test directory without `.spec.ts`, "/" as "-"; then "-" and the
 * describe chain and title joined by spaces through `sanitizeForFilePath`;
 * the whole cut to 60 characters by `trimLongString` (the head, "-" and the
 * first five hex digits of its sha1 and "-", the tail); then "-<project>".
 * Playwright's sanitiser keeps runs of "-", letters outside ASCII and a
 * trailing "-" (a title that ends in ")"), which `sanitizeSlug` drops, so a
 * title ending in punctuation never matched: AT-7 "… (DB truth)" and PW-74
 * "… (INC-329, big model list)" in run 38245598293.
 */
export function playwrightOutputDir(spec: ContextSpec): string {
  // `sanitizeForFilePath`: every run of ASCII other than "-", digits and
  // letters becomes one "-" (written as the complement, which is the same set).
  const sanitize = (text: string) => text.replace(/[^\-0-9A-Za-z\u0080-\uFFFF]+/g, "-");
  const trim = (text: string, length = 60) => {
    if (text.length <= length) return text;
    const middle = `-${createHash("sha1").update(text).digest("hex").slice(0, 5)}-`;
    const start = Math.floor((length - middle.length) / 2);
    const end = length - middle.length - start;
    return text.slice(0, start) + middle + text.slice(-end);
  };
  const file = spec.file.includes("/e2e/")
    ? spec.file.slice(spec.file.lastIndexOf("/e2e/") + "/e2e/".length)
    : spec.file;
  const relative = file
    .replace(/\.(spec|test)\.(js|ts|jsx|tsx|mjs|mts|cjs|cts)$/, "")
    .replace(/\//g, "-");
  return `${trim(`${relative}-${sanitize(spec.titlePath.join(" "))}`)}-${sanitize(spec.project)}`;
}

/**
 * INC-429 — WHEN NO CONTEXT MATCHES, THE LINE SAYS WHY: Playwright's own name
 * for the directory, how many context files the run carried, and the ones of
 * the same spec and project (at most five), so a missing upload is told apart
 * from a name the matcher cannot read.
 */
export function missingContextLine(spec: ContextSpec, candidates: string[]): string {
  const exact = playwrightOutputDir(spec);
  const head = exact.slice(0, 20);
  const near = candidates.filter((c) => c.startsWith(head)).slice(0, 5);
  return `Context: context file not found for \`${contextSlug(spec)}\` — Playwright's name \`${exact}\`; this run carried ${candidates.length} context file(s); of the same spec: ${near.length > 0 ? near.map((c) => `\`${c}\``).join(", ") : "none"}`;
}

export function matchContextDir(candidates: string[], spec: ContextSpec): string | null {
  // INC-429 — Playwright's exact name first.
  const exact = playwrightOutputDir(spec);
  if (candidates.includes(exact)) return exact;

  const core = contextCore(spec);
  const projectSlug = sanitizeSlug(spec.project);
  const suffix = `-${projectSlug}`;

  for (const candidate of candidates) {
    if (!candidate.endsWith(suffix)) continue;
    const body = candidate.slice(0, candidate.length - suffix.length);
    if (body === core) return candidate;

    const marker = /-[0-9a-f]{5}-/g;
    let hit: RegExpExecArray | null;
    while ((hit = marker.exec(body)) !== null) {
      const head = body.slice(0, hit.index);
      const tail = body.slice(hit.index + hit[0].length);
      if (core.startsWith(head) && core.endsWith(tail)) return candidate;
    }
  }

  // DEC-018 FALLBACK — CONTAINMENT, not equality. Playwright's truncation does
  // not always leave a clean `-<5 hex>-` seam (an apostrophe collapses to a
  // dash, and the hash can absorb a neighbouring dash), so the prefix/suffix
  // splice above misses shapes like the switcher slug. Last resort: strip the
  // hash tokens from the candidate and accept it when what remains is a
  // SUBSEQUENCE of the expected slug's tokens — order-preserving, so it can
  // still never match a different test's directory.
  for (const candidate of candidates) {
    if (!candidate.endsWith(suffix)) continue;
    const body = candidate.slice(0, candidate.length - suffix.length);
    if (isTokenSubsequence(body, core)) return candidate;
  }
  return null;
}

/** `a-b-c` tokens minus 5-hex hash tokens, in order, contained in the core. */
export function isTokenSubsequence(body: string, core: string): boolean {
  const tokens = body.split("-").filter((t) => t.length > 0 && !/^[0-9a-f]{5}$/.test(t));
  const coreTokens = core.split("-").filter((t) => t.length > 0);
  if (tokens.length === 0) return false;
  let i = 0;
  for (const token of coreTokens) {
    if (token === tokens[i]) i += 1;
    if (i === tokens.length) return true;
  }
  return false;
}

/** The human-readable slug a failure WOULD have; printed when nothing matches. */
export function contextSlug(spec: ContextSpec): string {
  return `${contextCore(spec)}-${sanitizeSlug(spec.project)}`;
}

/**
 * Walks a downloaded artifact root and indexes every error-context.md by the
 * name of the directory that holds it (the Playwright slug).
 */
export function collectContextFiles(root: string): Map<string, string> {
  const found = new Map<string, string>();
  const walk = (dir: string, depth: number) => {
    if (depth > 8) return;
    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch {
      return; // an absent or unreadable root is simply "no context uploaded"
    }
    for (const entry of entries) {
      const path = `${dir}/${entry}`;
      let isDir = false;
      try {
        isDir = statSync(path).isDirectory();
      } catch {
        continue;
      }
      if (isDir) {
        walk(path, depth + 1);
      } else if (entry === "error-context.md") {
        const slug = dir.split("/").pop() ?? dir;
        if (!found.has(slug)) found.set(slug, path);
      }
    }
  };
  walk(root, 0);
  return found;
}

/**
 * INC-084f — WHEN ZERO CONTEXT FILES ARE FOUND, THE SEARCH NAMES ITSELF.
 * The layout fixtures were absent in CI (excluded by an unanchored
 * `test-results/` ignore) and the only signal was "found 0". A zero result now
 * prints the glob it looked for and every path it actually walked, so the next
 * environment gap is diagnosable from the log alone.
 */
export function describeSearch(root: string): string[] {
  const seen: string[] = [];
  const walk = (dir: string, depth: number) => {
    if (depth > 8) return;
    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch {
      seen.push(`${dir} (unreadable or absent)`);
      return;
    }
    if (entries.length === 0) seen.push(`${dir} (empty)`);
    for (const entry of entries) {
      const path = `${dir}/${entry}`;
      let isDir = false;
      try {
        isDir = statSync(path).isDirectory();
      } catch {
        seen.push(`${path} (unstatable)`);
        continue;
      }
      if (isDir) walk(path, depth + 1);
      else seen.push(path);
    }
  };
  walk(root, 0);
  return seen;
}

/** Prints the glob + every walked path when a context search came back empty. */
export function reportEmptySearch(root: string, label: string): void {
  const paths = describeSearch(root);
  console.error(`${label}: 0 context files found.`);
  console.error(`  glob: ${root}/**/error-context.md`);
  if (paths.length === 0) {
    console.error(`  searched: nothing — \`${root}\` does not exist or is empty.`);
    return;
  }
  for (const path of paths) console.error(`  searched: ${path}`);
}

const indentOf = (line: string) => line.length - line.trimStart().length;

/** The lines of the node at `at`: its own and every deeper one after it. */
function subtree(lines: readonly string[], at: number): number[] {
  const depth = indentOf(lines[at] ?? "");
  const out = [at];
  for (let next = at + 1; next < lines.length; next += 1) {
    if (indentOf(lines[next] ?? "") <= depth) break;
    out.push(next);
  }
  return out;
}

/**
 * INC-1720 — the page's main part, headings and alerts first: the main part's headings, every
 * alert of the page with its words, then the main part's other lines, at most `count` in all. A
 * snapshot with no main part gives its last `count` lines.
 */
export function pagePart(text: string, count = 20): string {
  const lines = text.replace(/\s+$/, "").split("\n");
  const main = lines.findIndex((line) => /^\s*- main\b/.test(line));
  if (main < 0) return lines.slice(-count).join("\n");
  const inMain = subtree(lines, main);
  const first = [
    ...inMain.filter((at) => /^\s*- heading\b/.test(lines[at] ?? "")),
    ...lines.flatMap((line, at) =>
      /^\s*- alert(?:dialog)?\b/.test(line) ? subtree(lines, at) : [],
    ),
  ];
  return [...new Set([...first, ...inMain])]
    .slice(0, count)
    .map((at) => lines[at] ?? "")
    .join("\n");
}

/** The quoted part of a context file (pagePart), redacted. */
export function contextTail(path: string, count = 20): string {
  return pagePart(redact(readFileSync(path, "utf8")), count);
}

/* -------------------------------------------------------------------------- */
/* collection + rendering                                                       */
/* -------------------------------------------------------------------------- */

type Failure = {
  project: string;
  title: string;
  message: string;
  /** Spec file as the JSON reporter records it, e.g. `admin-roles.spec.ts`. */
  file: string;
  /** Bare test title (no suite trail) — kept for display/debugging. */
  specTitle: string;
  /**
   * INC-084g — describe chain + test title, exactly as Playwright joins them
   * into the output-directory slug. The FILE suite (whose title is the file
   * name) is excluded: the slug already opens with the spec base.
   */
  titlePath: string[];
  /** INC-1175 — the `[client-error]` lines its failed attempts printed (DEC-177's reading). */
  clientErrors: string[];
};

/*
 * INC-1148 — `@global-state` is no quarantine. A test so tagged mutates a surface every
 * concurrent project shares (the language roster, the publication gate), so it runs in the
 * per-push serial lane (`--workers=1` on the temporary backend) and its red gates the push like
 * any other. The nightly's serial `runfull` run and its non-gating label retired with DEC-393.
 */

/** INC-1175 — the label a failure gets when the staging mail sink refused the send. */
export const STAGING_SINK_LABEL =
  "STAGING-SINK (environment: the staging mail sink refused the send — INC-1175)";

/**
 * INC-1175 — the sink's refusal, as the 2026-11-15 nightly captured it: the sign-up call answered
 * HTTP 500 with the auth server's "Error sending confirmation email". All three parts must be on
 * one client-error line; the label only names the cause, and the failure still gates.
 */
export function isStagingSinkRefusal(line: string): boolean {
  return (
    line.includes("auth/v1/signup") &&
    line.includes("HTTP 500") &&
    line.includes("Error sending confirmation email")
  );
}

/** INC-1175 — a failure whose own attempts carry the sink's refusal. */
export function isStagingSinkFailure(failure: { clientErrors: string[] }): boolean {
  return failure.clientErrors.some(isStagingSinkRefusal);
}

/** INC-1175 — the verdict-class file's second line, or nothing when no failure carries the refusal. */
export function stagingSinkLine(sources: Source[]): string | null {
  const count = sources
    .flatMap((s) => (s.json ? collect(s.json).failures : []))
    .filter(isStagingSinkFailure).length;
  if (count === 0) return null;
  const [word, ...rest] = STAGING_SINK_LABEL.split(" ");
  return `${word} ${count} ${rest.join(" ")}`;
}

/**
 * DEC-030 — A FLAKY TEST IS NOT A PASS AND NOT A FAILURE. With `retries: 1` in
 * the parallel matrix, Playwright records `status: "flaky"` for a test that
 * failed then passed on retry. Retries are EVIDENCE, NOT CONCEALMENT: such a
 * test never gates the run, but it is named in the report's Flake ledger and
 * appended to docs/tracking/flake-ledger.md so a repeat offender is visible.
 */
export type Flake = {
  project: string;
  title: string;
  /** First (failing) attempt's message, trimmed to one line for the ledger. */
  message: string;
  file: string;
  /** DEC-078 — the first failed attempt's full 40-line message, as a failure carries it. */
  body: string;
  specTitle: string;
  titlePath: string[];
};

/** DEC-177 — at most this many of a flaky attempt's own `[client-error]` lines in its body. */
export const ATTEMPT_CLIENT_LINES = 24;

/**
 * DEC-177 (bundle 11 turn C10) — A FLAKY BODY CARRIES ITS OWN ATTEMPT'S CLIENT
 * ERRORS. The e2e fixture prints a failed test's `[client-error]` lines (page
 * errors, console errors, 5xx, and DEC-175's 4xx answers and posting-door
 * refusals) to the attempt's stdout. The shard-wide "Client errors" section is
 * written only for a source with a hard failure, so a test that failed and passed
 * on retry left its refusals unread. Here they come from the attempt itself,
 * redacted and capped; other stdout lines are left out.
 */
export function attemptClientErrors(result: PwResult | undefined): string[] {
  const out: string[] = [];
  for (const entry of result?.stdout ?? []) {
    const text =
      entry.text ??
      (entry.buffer === undefined ? "" : Buffer.from(entry.buffer, "base64").toString("utf8"));
    for (const line of text.split("\n")) {
      if (line.startsWith("[client-error]")) out.push(redact(line));
    }
  }
  return out.slice(0, ATTEMPT_CLIENT_LINES);
}

export function collect(json: PwJson): {
  failures: Failure[];
  flaky: Flake[];
  passed: number;
  skipped: number;
} {
  const failures: Failure[] = [];
  const flaky: Flake[] = [];

  const walk = (suite: PwSuite, trail: string[], file: string, isRoot: boolean) => {
    const suiteFile = suite.file ?? file;
    // The root suite IS the spec file (title === file name); it contributes the
    // spec base, never a describe segment.
    const isFileSuite = isRoot || suite.title === suiteFile || suite.title === file;
    const path = suite.title && !isFileSuite ? [...trail, suite.title] : trail;
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        const status = test.status ?? "";
        if (status === "expected" || status === "skipped") continue;
        const result = (test.results ?? []).find((r) => r.status && r.status !== "passed");
        const raw = result?.error?.message ?? "(no error message captured)";
        // INC-462 / DEC-143 — after the first error, up to three FURTHER errors
        // that differ from it (a timeout's first says only "Test timeout"; a
        // later one names the action that was waiting).
        const further = (result?.errors ?? [])
          .map((entry) => entry.message ?? "")
          .filter((text) => text !== "" && text !== raw)
          .slice(0, 3)
          .map(
            (text, index) =>
              `--- further error ${index + 1} ---\n` +
              redact(text).split("\n").slice(0, 20).join("\n"),
          );
        const message = [redact(raw).split("\n").slice(0, 40).join("\n"), ...further].join("\n");
        const specTitle = spec.title ?? "(untitled)";
        const title = redact([suiteFile, ...path, specTitle].filter(Boolean).join(" › "));
        if (status === "flaky") {
          const attemptLines = attemptClientErrors(result);
          flaky.push({
            project: test.projectName ?? "unknown",
            title,
            message: message.split("\n")[0] ?? "(no error message captured)",
            file: spec.file ?? suiteFile,
            body:
              attemptLines.length === 0
                ? message
                : [
                    message,
                    "--- client errors of this attempt (DEC-177) ---",
                    ...attemptLines,
                  ].join("\n"),
            specTitle,
            titlePath: [...path, specTitle],
          });
          continue;
        }
        failures.push({
          project: test.projectName ?? "unknown",
          title,
          message,
          file: spec.file ?? suiteFile,
          specTitle,
          titlePath: [...path, specTitle],
          clientErrors: (test.results ?? [])
            .filter((r) => r.status && r.status !== "passed")
            .flatMap(attemptClientErrors),
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, path, suiteFile, false);
  };

  for (const suite of json.suites ?? []) walk(suite, [], suite.file ?? "", true);

  return {
    failures,
    flaky,
    passed: json.stats?.expected ?? 0,
    skipped: json.stats?.skipped ?? 0,
  };
}

/** DEC-030 — one ledger line per flaky test, appended by the CI ledger step. */
export function ledgerLines(
  flaky: (Flake & { source?: string })[],
  meta: { runUrl?: string; runId: string; sha: string; ref?: string },
  now = new Date(),
): string[] {
  const date = now.toISOString().slice(0, 10);
  const run = meta.runUrl || meta.runId;
  // DEC-321 — the ledger stays one file for every ref, so each line names the ref its run tested.
  const ref = meta.ref ? ` · ref \`${meta.ref}\`` : "";
  return flaky.map(
    (f) =>
      `- ${date} · \`${f.project}\` · ${f.title}${f.source ? ` · source \`${f.source}\`` : ""} · run ${run} · commit \`${meta.sha}\`${ref} · ${f.message}`,
  );
}

/**
 * INC-495 — ONE LINE PER TEST, SOURCE AND RUN. A re-run of failed jobs reads
 * the first attempt's results again for the jobs it did not re-run, and the
 * publish step re-runs this pass on every retry, so the same flaky test of the
 * same run came back as a second line. A line is keyed by everything from the
 * project to the commit (project, title, source, run, commit) — never by the
 * date or the message, which a re-run on another day can change — and a line
 * whose key the ledger already holds is not written again.
 */
export function ledgerKey(line: string): string | null {
  const match = /^- \d{4}-\d{2}-\d{2} · (`[^`]*` · .+? · run \S+ · commit `[^`]*`)/.exec(line);
  return match ? match[1]! : null;
}

export function newLedgerLines(existing: string, lines: string[]): string[] {
  const seen = new Set(
    existing
      .split("\n")
      .map(ledgerKey)
      .filter((key): key is string => key !== null),
  );
  return lines.filter((line) => {
    const key = ledgerKey(line);
    if (key === null) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * One CI job that produced (or failed to produce) test results. INC-081: the
 * merged report must name WHICH job a failure came from, and must quote a red
 * job that produced no results at all instead of silently counting it as zero.
 */
export type Source = {
  /** Human label: "smoke" or "shard 3". */
  label: string;
  json: PwJson | null;
  /** Last lines of the job log, already redacted, when results are missing. */
  logTail: string | null;
  /**
   * DEC-018 — every `[ssr-error]` line the job's log carried, redacted. The
   * server logs the true exception behind a failed page delivery; quoting it
   * is INDEPENDENT of whether an error-context.md matched.
   */
  serverErrors?: string[];
  /**
   * INC-085f — every `[client-error]` line the job's log carried, redacted. A
   * client crash during hydration leaves the server log silent; this is the
   * only channel that names it.
   */
  clientErrors?: string[];
  /**
   * DEC-059 — every POST-TEST error line the job's log carried, redacted: the
   * `[e2e:teardown]` / `[e2e:sweep]` voices plus the trailing `Error:` block
   * printed after the last test result. These are reported and NEVER counted as
   * test failures — a shard whose every test passed is green even when its
   * fixture cleanup could not reach Supabase (INC-189).
   */
  postTestErrors?: string[];
  /** DEC-083 — every `[ssr-error]` line, uncapped, for the census count only. */
  ssrAll?: string[];
  /** DEC-084 — every `[a11y]` summary line the a11y smoke printed. */
  a11yLines?: string[];
  /** INC-1464 — every `[a11y-verdict]` line the crawl printed: the gating and the allowed rules of a page check. */
  a11yVerdicts?: string[];
  /** INC-1467 — every `[a11y-nodes]` line the audit printed: the elements of each finding. */
  a11yNodes?: string[];
  /** DEC-083/084 R1 — true when this source's log was read; absent = unavailable. */
  logRead?: boolean;
  /** INC-589 — the count in the log's "N error(s) … not a part of any test" line; 0 when absent. */
  outsideSummary?: number;
  /** INC-973 — the lane's redacted start-failure lines (failing migration + last ERROR/FATAL), when the backend never came up. */
  startFailure?: string[];
  /** INC-1101 — the lane's redacted step file (INC-992's `Step <id>: outcome <o>` lines and their tails), when a step failed. */
  stepFailure?: string[];
  /** INC-398 — every `[ssr-error]` line with the tests that finished next in its log. */
  ssrNext?: { line: string; next: string[] }[];
};

/** DEC-083/084 R1 (G20) — which expected logs a section read. */
export function logCoverage(sources: { label: string; logRead?: boolean }[]): {
  line: string;
  missing: string[];
  read: number;
} {
  const read = sources.filter((s) => s.logRead === true).map((s) => s.label);
  const missing = sources.filter((s) => s.logRead !== true).map((s) => s.label);
  return {
    line: `Logs read: ${read.length === 0 ? "none" : read.join(", ")} · unavailable: ${missing.length === 0 ? "none" : missing.join(", ")}`,
    missing,
    read: read.length,
  };
}

/** DEC-083/084 R1 — the zero sentence, or the named gaps; never zero for a missing log. */
function zeroOrGaps(tag: string, cov: ReturnType<typeof logCoverage>, anyLines: boolean): string[] {
  if (cov.missing.length > 0)
    return [`${cov.missing.map((m) => `\`${m}\``).join(", ")}: log unavailable.`, ""];
  if (!anyLines) return [`No \`[${tag}]\` lines in any source (all ${cov.read} logs read).`, ""];
  return [];
}

/**
 * INC-973 — a source whose backend never started has no results and no lane log,
 * so the report used to say only "log unavailable". When the lane uploaded its
 * redacted start-failure lines, name the failing migration and quote the last
 * ERROR/FATAL lines. One lane's lines stand for every lane that failed the same
 * way; the first carrier in source order is quoted, the rest are named.
 */
export function startFailureSection(sources: Source[]): string[] {
  const carriers = sources.filter((s) => (s.startFailure ?? []).length > 0);
  if (carriers.length === 0) return [];
  const first = carriers[0];
  const firstLines = first.startFailure ?? [];
  return [
    "## Backend start failure (INC-973)",
    "",
    `The temporary backend never came up, so these sources have neither results nor a lane log: ${carriers.map((s) => s.label).join(", ")}. The start log's error lines, redacted, from \`${first.label}\` (one lane's lines stand for every lane that failed the same way):`,
    "",
    "```text",
    ...firstLines,
    "```",
    "",
  ];
}

/**
 * INC-1101 (housekeeping turn 3) — THE STEPS BEFORE ANY TEST. A lane that died at one of these
 * produced no results because the runner failed it, not the code: the report names it INFRA and
 * the verdict says "re-run the failed jobs". The ids are the lane job's step ids in
 * .github/workflows/local-backend-proof.yml (the self-test reads that file, so a renamed step
 * cannot drop out of the class silently). `backend` counts only when the step file carries
 * DEC-313's start line; its migration apply, the build and the smoke guards are code findings.
 */
export const INFRA_STEP_IDS = [
  "checkout",
  "setup-bun",
  "cache-bun-install",
  "install-dependencies",
  "setup-cli",
  "restore-backend-images",
  "load-backend-images",
  "make-the-temporary-backend-s-certificate",
  "install-chromium-s-system-libraries",
  "install-chromium",
  "cache-playwright-browsers",
  "backend",
] as const;
/** DEC-313 — the backend step's own line when the start failed before any migration ran. */
export const BACKEND_START_LINE = "start failed before any migration ran";

/** One failed step of a lane's step file (scripts/ci/step-failures.mjs's shape). */
export type FailedStep = { id: string; outcome: string; tail: string[] };

/** The failed steps a step file names, in order, each with its kept tail. */
export function failedSteps(lines: string[]): FailedStep[] {
  const steps: FailedStep[] = [];
  for (const line of lines) {
    const named = /^Step (\S+): outcome (\S+)$/.exec(line);
    if (named) {
      steps.push({ id: named[1] ?? "", outcome: named[2] ?? "", tail: [] });
      continue;
    }
    const last = steps[steps.length - 1];
    if (last && line.startsWith("  ")) last.tail.push(line.slice(2));
  }
  return steps;
}

/** The step's error line: the first E:/Error:/::error/fatal line, else apt's Err:, else its last line. */
export function stepErrorLine(step: FailedStep): string {
  const lines = step.tail.map((line) => line.trim()).filter((line) => line !== "");
  const pick =
    lines.find((line) => /^(?:E:|Error:|error:|::error|FATAL|fatal:)/.test(line)) ??
    lines.find((line) => line.startsWith("Err:")) ??
    lines[lines.length - 1] ??
    `(step ${step.id} kept no output)`;
  return pick.slice(0, 200);
}

/** The step a lane died at when every failed step is before any test, else null. */
export function infraDeath(source: Source): FailedStep | null {
  const lines = source.stepFailure ?? [];
  const steps = failedSteps(lines);
  if (steps.length === 0) return null;
  const startFailed = lines.some((line) => line.includes(BACKEND_START_LINE));
  const infra = steps.every(
    (step) =>
      (INFRA_STEP_IDS as readonly string[]).includes(step.id) &&
      (step.id !== "backend" || startFailed),
  );
  return infra ? (steps[0] ?? null) : null;
}

/** A source that recorded no usable results (INC-086's two shapes). */
function isSilent(source: Source): boolean {
  return !source.json || countTests(source.json) === 0;
}

/**
 * INC-1101 — the verdict's class (DEC-028: the Verdict step reads it for its `::error` text only):
 * `INFRA <n> <step[,step]>` when every red source died before any test at an INFRA step and no
 * test failed, else `TESTS`.
 */
export function verdictClass(sources: Source[]): string {
  const silent = sources.filter(isSilent);
  const testFailed = sources.some(
    (s) => s.json && !isSilent(s) && collect(s.json).failures.length > 0,
  );
  const deaths = silent.map(infraDeath);
  const steps: string[] = [];
  for (const death of deaths) {
    if (death === null) return "TESTS";
    if (!steps.includes(death.id)) steps.push(death.id);
  }
  if (silent.length === 0 || testFailed) return "TESTS";
  return `INFRA ${silent.length} ${steps.join(",")}`;
}

/** INC-1101 — a silent source's label in the head block, marked when it died in infrastructure. */
function silentLabel(source: Source): string {
  const death = infraDeath(source);
  return death ? `${source.label} (INFRA: ${death.id})` : source.label;
}

/** INC-1101 — the head block's line for lanes that died before any test, or nothing. */
function infraHeadline(silent: Source[]): string[] {
  const deaths = silent.flatMap((source) => {
    const death = infraDeath(source);
    return death ? [death] : [];
  });
  const first = deaths[0];
  if (!first) return [];
  const steps = [...new Set(deaths.map((d) => d.id))].join(", ");
  return [
    `- Infrastructure: ${deaths.length} lane(s) died before any test at ${steps} — ${stepErrorLine(first)}`,
  ];
}

/** INC-1101 — a silent source's failed steps, from its step file; nothing when it uploaded none. */
function stepFailureLines(source: Source): string[] {
  const steps = failedSteps(source.stepFailure ?? []);
  if (steps.length === 0) return [];
  const death = infraDeath(source);
  return [
    ...(death
      ? [
          `- Class: **infrastructure** (INC-1101) — died before any test at \`${death.id}\`; re-run the failed jobs, never a code finding`,
        ]
      : []),
    ...steps.map(
      (step) => `- Failed step: \`${step.id}\` (outcome ${step.outcome}) — ${stepErrorLine(step)}`,
    ),
    "",
    "```text",
    ...(source.stepFailure ?? []),
    "```",
    "",
  ];
}

/** DEC-084 — `[a11y] <page> <project> serious=<n> critical=<n>`. */
export function grepA11y(text: string | null): string[] {
  if (!text) return [];
  const out: string[] = [];
  for (const line of text.split("\n")) {
    const m = /\[a11y\] (\S+) (\S+) serious=(\d+) critical=(\d+)/.exec(line);
    if (m) out.push(`${m[1]} ${m[2]} serious=${m[3]} critical=${m[4]}`);
  }
  return [...new Set(out)];
}

/** INC-1467 — `[a11y-nodes] <page> <project> <rule> <selector>… | …`, each once, as printed. */
export function grepA11yNodes(text: string | null): string[] {
  if (!text) return [];
  const out: string[] = [];
  for (const line of text.split("\n")) {
    const at = line.indexOf("[a11y-nodes] ");
    if (at >= 0) out.push(line.slice(at).trimEnd());
  }
  return [...new Set(out)];
}

/**
 * INC-1464 — `[a11y-verdict] <page> <where> gating=<rule>×<n>,… allowed=<rule>×<n>,…` (`none` for an
 * empty side), each once, as the crawl prints it beside the page's `[a11y]` line. A line whose lists
 * do not follow that form is not read here, and its page check is gating whole (`a11ySection`).
 */
export function grepA11yVerdicts(text: string | null): string[] {
  if (!text) return [];
  const out: string[] = [];
  for (const line of text.split("\n")) {
    const m = /\[a11y-verdict\] (\S+) (\S+) gating=(\S+) allowed=(\S+)/.exec(line);
    if (m) out.push(`${m[1]} ${m[2]} gating=${m[3]} allowed=${m[4]}`);
  }
  return [...new Set(out)];
}

/** One side of a verdict line as its rules (`none` is no rule), or null when it is not that form. */
function verdictRules(side: string): string[] | null {
  if (side === "none") return [];
  const rules = side.split(",");
  return rules.every((rule) => /^[a-z][a-z0-9-]*×\d+$/.test(rule)) ? rules : null;
}

/** A page check of the section: its two words, its `[a11y]` counts and, when read, its verdict. */
type A11yCheck = { at: string; serious: number; critical: number; verdict: string[][] | null };

/**
 * DEC-084, INC-1464 — the accessibility section: the coverage line, then the violations that fail the
 * run ("Gating") and the ones an allowance line excuses ("Allowed"), each counted under its own
 * heading with one line per page check, then the clean page checks in one line; INC-1467 — the
 * elements, on a green run too. A page check with no verdict line (the smoke's, which has no allowance
 * lines), with a malformed one, or with one whose rules do not add up to its `[a11y]` counts, is gating
 * whole: it is named by its counts, never dropped.
 */
export function a11ySection(
  sources: {
    label: string;
    a11yLines?: string[];
    a11yVerdicts?: string[];
    a11yNodes?: string[];
    logRead?: boolean;
  }[],
): string[] {
  const lines = sources.flatMap((s) => s.a11yLines ?? []);
  const nodes = [...new Set(sources.flatMap((s) => s.a11yNodes ?? []))];
  const verdicts = new Map<string, string[][]>();
  for (const line of sources.flatMap((s) => s.a11yVerdicts ?? [])) {
    const m = /^(\S+ \S+) gating=(\S+) allowed=(\S+)$/.exec(line);
    const gating = verdictRules(m?.[2] ?? "");
    const allowed = verdictRules(m?.[3] ?? "");
    if (m && gating && allowed) verdicts.set(m[1], [gating, allowed]);
  }
  const checks: A11yCheck[] = lines.map((line) => {
    const m = /^(\S+ \S+) serious=(\d+) critical=(\d+)/.exec(line);
    const at = m?.[1] ?? line;
    const serious = Number(m?.[2] ?? 0);
    const critical = Number(m?.[3] ?? 0);
    const read = verdicts.get(at) ?? null;
    const adds = read !== null && read[0].length + read[1].length === serious + critical;
    return { at, serious, critical, verdict: adds ? read : null };
  });
  const gatingChecks = checks.filter((c) =>
    c.verdict === null ? c.serious + c.critical > 0 : c.verdict[0].length > 0,
  );
  const allowedChecks = checks.filter((c) => c.verdict !== null && c.verdict[1].length > 0);
  const gatingCount = gatingChecks.reduce(
    (sum, c) => sum + (c.verdict === null ? c.serious + c.critical : c.verdict[0].length),
    0,
  );
  const allowedCount = allowedChecks.reduce((sum, c) => sum + (c.verdict?.[1].length ?? 0), 0);
  const clean = checks.length - new Set([...gatingChecks, ...allowedChecks]).size;
  const cov = logCoverage(sources);
  return [
    "## Accessibility (DEC-084)",
    "",
    cov.line,
    "",
    ...zeroOrGaps("a11y", cov, lines.length > 0),
    ...(lines.length === 0
      ? []
      : [
          `Gating — fails the run: ${gatingCount} violation(s) on ${gatingChecks.length} page check(s)`,
          "",
          ...gatingChecks.map((c) =>
            c.verdict === null
              ? `- ${c.at}: serious=${c.serious} critical=${c.critical} (no verdict line: gating whole)`
              : `- ${c.at}: ${c.verdict[0].join(", ")}`,
          ),
          ...(gatingChecks.length > 0 ? [""] : []),
          `Allowed by an allowance line: ${allowedCount} violation(s) on ${allowedChecks.length} page check(s)`,
          "",
          ...allowedChecks.map((c) => `- ${c.at}: ${(c.verdict?.[1] ?? []).join(", ")}`),
          ...(allowedChecks.length > 0 ? [""] : []),
          `Clean page checks: ${clean} of ${checks.length}`,
          "",
        ]),
    ...(nodes.length === 0
      ? []
      : [
          `Elements of the findings (INC-1467), ${nodes.length} line(s):`,
          "",
          "```text",
          ...nodes,
          "```",
          "",
        ]),
  ];
}

/** DEC-087 — minutes with one decimal, from milliseconds. */
function minutes(ms: number): string {
  return `${(ms / 60_000).toFixed(1)} min`;
}

/** DEC-087 — every (file, title, project, summed duration) a results.json records. */
export function testTimings(
  json: PwJson,
): { file: string; title: string; project: string; ms: number }[] {
  const out: { file: string; title: string; project: string; ms: number }[] = [];
  const walk = (suite: PwSuite, file: string | undefined) => {
    const here = suite.file ?? file;
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests ?? []) {
        // Every attempt counts: a retried test cost its shard both runs.
        const ms = (t.results ?? []).reduce((sum, r) => sum + (r.duration ?? 0), 0);
        out.push({
          file: spec.file ?? here ?? "?",
          title: spec.title ?? "?",
          project: t.projectName ?? "?",
          ms,
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, here);
  };
  for (const suite of json.suites ?? []) walk(suite, undefined);
  return out;
}

/**
 * DEC-087 — THE TIMING CENSUS (non-gating), identical in the red and green
 * forms: per source the wall time from `stats`; per spec FILE the summed test
 * duration and the source(s) that ran it; the 15 slowest tests. A spec file is
 * one sharding unit (`fullyParallel: false`), so the file table names the long
 * pole. Coverage is stated as in DEC-083: a source without a parseable
 * results.json is named, never counted as zero.
 */
export function timingSection(sources: { label: string; json: PwJson | null }[]): string[] {
  const read = sources.filter((s) => s.json !== null && typeof s.json.stats?.duration === "number");
  const missing = sources.filter((s) => !read.includes(s)).map((s) => s.label);
  const out = [
    "## Timing (DEC-087, non-gating)",
    "",
    `Results read: ${read.length === 0 ? "none" : read.map((s) => s.label).join(", ")} · unavailable: ${missing.length === 0 ? "none" : missing.join(", ")}`,
    "",
  ];
  if (read.length === 0) return [...out, "No timing: no source carried a results.json.", ""];
  out.push("| Source | Started (UTC) | Wall time |", "| --- | --- | --- |");
  for (const s of read)
    out.push(
      `| ${s.label} | ${s.json?.stats?.startTime ?? "?"} | ${minutes(s.json?.stats?.duration ?? 0)} |`,
    );
  out.push("");
  const files = new Map<string, { ms: number; tests: number; sources: Set<string> }>();
  const all: { file: string; title: string; project: string; ms: number }[] = [];
  for (const s of read) {
    for (const t of testTimings(s.json as PwJson)) {
      all.push(t);
      const row = files.get(t.file) ?? { ms: 0, tests: 0, sources: new Set<string>() };
      row.ms += t.ms;
      row.tests += 1;
      row.sources.add(s.label);
      files.set(t.file, row);
    }
  }
  out.push("| Spec file | Tests | Summed duration | Ran in |", "| --- | --- | --- | --- |");
  for (const [file, row] of [...files].sort((a, b) => b[1].ms - a[1].ms))
    out.push(
      `| \`${file}\` | ${row.tests} | ${minutes(row.ms)} | ${[...row.sources].join(", ")} |`,
    );
  out.push("", "15 slowest tests:", "", "| Test | Project | Duration |", "| --- | --- | --- |");
  for (const t of [...all].sort((a, b) => b.ms - a.ms).slice(0, 15))
    out.push(
      `| \`${t.file}\` › ${mdCell(t.title)} | ${t.project} | ${(t.ms / 1000).toFixed(1)} s |`,
    );
  out.push("");
  return out;
}

/**
 * INC-085f — ONE tag-grep for every runtime-error channel. `[ssr-error]` is
 * the server's voice, `[client-error]` the browser's (pageerror + console
 * errors, printed by the e2e fixture on failure). Both are greppable from the
 * same job log by the same rule, capped so one bad run cannot flood.
 */
export function grepTag(text: string | null, tag: string, limit = 20): string[] {
  if (!text) return [];
  const lines = text.split("\n").filter((line) => line.includes(tag));
  return collapseConsecutive(lines.map((line) => redact(line.trim()))).slice(-limit);
}

/** INC-085i — preserve the evidence while making repeated loops readable. */
export function collapseConsecutive(lines: string[]): string[] {
  const collapsed: string[] = [];
  for (const line of lines) {
    const previous = collapsed.at(-1);
    if (!previous) {
      collapsed.push(line);
      continue;
    }
    const match = previous.match(/^(.*) ×(\d+)$/);
    const previousLine = match?.[1] ?? previous;
    if (previousLine === line) {
      const count = Number(match?.[2] ?? "1") + 1;
      collapsed[collapsed.length - 1] = `${line} ×${count}`;
    } else {
      collapsed.push(line);
    }
  }
  return collapsed;
}

/** Every `[ssr-error]` line in a job log. */
export function grepSsrErrors(text: string | null, limit = 20): string[] {
  return grepTag(text, "[ssr-error]", limit);
}

/**
 * DEC-083 — THE SERVER-ERROR CENSUS. Every `[ssr-error]` line of every source,
 * on every run, green or red. The 20-line cap binds QUOTING only; counting reads
 * the whole log. Lines are redacted exactly as the quoted ones are.
 */
export function allSsrLines(text: string | null): string[] {
  if (!text) return [];
  return (
    text
      .split("\n")
      .filter((line) => line.includes("[ssr-error]"))
      // redact() also strips the ANSI colour codes a TTY runner wraps lines in.
      .map((line) => redact(line).trim())
  );
}

/**
 * DEC-083 — a message's census key: the text after `[ssr-error]`, minus the
 * route path prefix, with every UUID, number and quoted value replaced, so one
 * door refusal counts as one message however many rows provoked it.
 * INC-1371 (cursor bundle C4): the server logger's `[req <id>]` prefix (src/server/log.ts) names one
 * request, so it is dropped wherever it stands — before the tag, or right after it — before the
 * route path prefix is removed and before anything is compared: two requests' copies of one line
 * are one message.
 */
export function normaliseSsr(line: string): string {
  const at = line.indexOf("[ssr-error]");
  let message = (at === -1 ? line : line.slice(at + "[ssr-error]".length)).trim();
  message = message.replace(/\[req [^\]\s]*\]\s*/g, "").trim();
  message = message.replace(/ ×\d+$/, "");
  message = message.replace(/^\/\S*\s*/, "");
  message = message.replace(
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
    "<uuid>",
  );
  message = message.replace(/"[^"]*"|'[^']*'|`[^`]*`/g, "<q>");
  message = message.replace(/\d+(\.\d+)?/g, "<n>");
  return message.replace(/\s+/g, " ").trim();
}

/** DEC-083 — the allowlist: one pattern per line; `#` starts a comment. */
export function parseSsrAllowlist(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/#.*$/, "").trim())
    .filter(Boolean);
}

export type SsrCensusRow = {
  message: string;
  count: number;
  sources: string[];
  example: string;
  quiet: boolean;
  /** INC-398 — for a line off the allowlist: the tests that finished next, counted. */
  next?: Record<string, number>;
};

/**
 * INC-398 — WHO WROTE A LINE OFF THE ALLOWLIST. A server line names no test.
 * The list reporter prints a test's line when the test finishes, so the tests
 * that finish next in the same log include the one that was running when the
 * server wrote the line (two workers: two candidates). Counted per message over
 * a run, they name the test that keeps provoking it. The real capture behind
 * the census self-test shows it: its "listing not found" lines were followed by
 * A11Y-2, the wizard walk that then purged its seller's draft.
 */
const SSR_NEIGHBOURS = 2;

export function ssrNeighbours(text: string | null): { line: string; next: string[] }[] {
  if (!text) return [];
  const lines = text.split("\n").map((line) => redact(line).trim());
  const out: { line: string; next: string[] }[] = [];
  lines.forEach((line, index) => {
    if (!line.includes("[ssr-error]")) return;
    const next: string[] = [];
    for (let j = index + 1; j < lines.length && next.length < SSR_NEIGHBOURS; j += 1) {
      const candidate = lines[j] ?? "";
      if (TEST_RESULT_LINE.test(candidate)) next.push(resultTitle(candidate));
    }
    out.push({ line, next });
  });
  return out;
}

/** A result line's test title: its last segment, without the duration (both projects count as one test). */
export function resultTitle(line: string): string {
  const parts = line.split(" › ");
  return (parts[parts.length - 1] ?? line)
    .replace(/\s*\(\d+(?:\.\d+)?(?:ms|s|m|h)\)$/, "")
    .trim()
    .slice(0, 80);
}

/** DEC-083 — count by normalised message, across every source. */
export function ssrCensus(
  sources: {
    label: string;
    ssrAll?: string[];
    ssrNext?: { line: string; next: string[] }[];
  }[],
  allowlist: string[],
): SsrCensusRow[] {
  const rows = new Map<string, SsrCensusRow>();
  const keyOf = (line: string) => {
    const message = normaliseSsr(line);
    // Quietness is judged per LINE, on the key and on the redacted line, so a
    // pattern may name a quoted value (a constraint) the key replaced. A key
    // whose lines split is two rows: the quiet part never hides the loud part.
    const quiet = allowlist.some((pattern) => message.includes(pattern) || line.includes(pattern));
    return { message, quiet, key: `${quiet ? "q" : "l"}\u0000${message}` };
  };
  for (const source of sources) {
    for (const line of source.ssrAll ?? []) {
      const { message, quiet, key } = keyOf(line);
      const row = rows.get(key) ?? { message, count: 0, sources: [], example: line, quiet };
      row.count += 1;
      if (!row.sources.includes(source.label)) row.sources.push(source.label);
      rows.set(key, row);
    }
    // INC-398 — the tests that finished next, for the lines off the allowlist.
    for (const entry of source.ssrNext ?? []) {
      const { quiet, key } = keyOf(entry.line);
      const row = rows.get(key);
      if (quiet || row === undefined) continue;
      const next = row.next ?? {};
      for (const title of entry.next) next[title] = (next[title] ?? 0) + 1;
      row.next = next;
    }
  }
  return [...rows.values()].sort((a, b) => b.count - a.count || a.message.localeCompare(b.message));
}

/**
 * DEC-154 — one Markdown table cell: a backslash is escaped FIRST, then the
 * pipe, so a title ending in "\\" can never swallow the cell's closing pipe.
 */
export function mdCell(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\|/g, "\\|");
}

/** INC-398 — the six tests that most often finished next, most first; "none read" without result lines. */
export function nextLine(next: Record<string, number> | undefined): string {
  const entries = Object.entries(next ?? {});
  if (entries.length === 0) return "none read";
  return entries
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([title, count]) => `${title} ×${count}`)
    .join(" · ");
}

/** DEC-083 — the census section, identical in the red and the green forms. */
export function ssrCensusSection(
  rows: SsrCensusRow[],
  sources: { label: string; logRead?: boolean }[],
): string[] {
  const cell = mdCell;
  const loud = rows.filter((row) => !row.quiet);
  const quiet = rows.filter((row) => row.quiet);
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const cov = logCoverage(sources);
  const out = ["## Server errors — census (DEC-083, non-gating)", "", cov.line, ""];
  out.push(...zeroOrGaps("ssr-error", cov, rows.length > 0));
  if (rows.length === 0) return out;
  out.push(
    `${total} line(s), ${rows.length} message(s): ${loud.length} off the allowlist, ${quiet.length} allowlisted.`,
    "",
    "| Message | Count | Sources |",
    "| --- | --- | --- |",
    ...rows.map(
      (row) =>
        `| \`${cell(row.message)}\`${row.quiet ? " (quiet)" : ""} | ${row.count} | ${cell(row.sources.join(", "))} |`,
    ),
    "",
    `Quiet (allowlisted): ${quiet.length === 0 ? "none" : quiet.map((row) => `${row.message} ×${row.count}`).join(" · ")}`,
    "",
  );
  if (loud.length === 0) {
    out.push("Off the allowlist: none.", "");
    return out;
  }
  out.push("Off the allowlist:", "");
  for (const row of loud) {
    out.push(
      `### ${row.message}`,
      "",
      `- Count: ${row.count} · Sources: ${row.sources.join(", ")}`,
      `- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): ${nextLine(row.next)}`,
      "",
      "```text",
      row.example,
      "```",
      "",
    );
  }
  return out;
}

/** Every `[client-error]` line in a job log (INC-085f). */
export function grepClientErrors(text: string | null, limit = 20): string[] {
  return grepTag(text, "[client-error]", limit);
}

/**
 * DEC-059 — THE POST-TEST BAND (INC-189).
 *
 * Playwright prints teardown failures AFTER the last test line and exits 1 —
 * "1 error was not a part of any test". Shard 6 of run 34741970648 was exactly
 * that: 75 passed, 10 skipped, 0 failed, and a red job whose only cause was a
 * `fetch failed` inside `admin.deleteUser`. The harness must never turn a green
 * shard red, and the reporter must never leave that error unheard, so the band
 * is extracted and rendered on its own:
 *
 *  - every `[e2e:teardown]` / `[e2e:sweep]` line, wherever it appears;
 *  - the trailing block — from the first `Error:` / "was not a part of any
 *    test" line after the FINAL Playwright SUMMARY line to the end of the log,
 *    blank lines dropped.
 *
 * INC-194 — WHY THE SUMMARY, NOT THE LAST TEST LINE. Playwright prints a
 * FAILING test's own error block in the failure summary, i.e. after the last
 * numbered result line. Anchoring the window there swept TR-24's failure into
 * "Post-test errors" as well as its own section (run 34753266967, shard 2). The
 * final summary block (`N passed (…)`, `N failed`, `N skipped`) is the true
 * end of the test phase: anything after it belongs to teardown / process exit.
 */
const POST_TEST_TAG = /\[e2e:teardown\]|\[e2e:sweep\]/;
const TEST_RESULT_LINE = /^\s*[✓✘±✕\-»]\s+\d+\s+\[/;
const SUMMARY_LINE =
  /^\s*\d+\s+(passed|failed|skipped|flaky|interrupted|did not run)\b|^\s*\d+\s+(passed|failed)\s*\(/;
const POST_TEST_BLOCK_START = /^Error:|was not a part of any test/;
const POST_TEST_CAP = 40;

export function grepPostTestErrors(text: string | null, limit = POST_TEST_CAP): string[] {
  if (!text) return [];
  const lines = text.split("\n");
  // INC-194 — the window opens at the FINAL summary line, never at the last
  // numbered result line (a failing test's error block sits between the two).
  let windowStart = -1;
  lines.forEach((line, index) => {
    if (SUMMARY_LINE.test(line)) windowStart = index;
  });

  const out: string[] = [];
  const push = (line: string) => {
    const value = redact(line.trimEnd());
    if (value.trim().length === 0) return;
    if (TEST_RESULT_LINE.test(value)) return;
    if (!out.includes(value)) out.push(value);
  };

  for (const line of lines) if (POST_TEST_TAG.test(line)) push(line);

  const trailing = lines.slice(windowStart + 1);
  const start = trailing.findIndex((line) => POST_TEST_BLOCK_START.test(line.trim()));
  if (start >= 0) for (const line of trailing.slice(start)) push(line);

  return out.slice(0, limit);
}

/**
 * INC-088 — WHAT A ZERO-TEST SOURCE'S LOG MUST SHOW.
 *
 * A runner that died in `webServer` prints its cause EARLY (the boot banner,
 * the crash) and then floods the tail with unrelated retry/teardown noise — a
 * raw 40-line tail quoted the noise and hid the cause. The wrangler
 * compatibility-date crash was invisible for exactly this reason: the asset
 * table alone is longer than 40 lines.
 *
 * The summary is therefore two bands, in order:
 *  1. every ERROR-shaped line from the FULL log (capped at 30, oldest kept —
 *     the FIRST error is the cause, later ones are consequences);
 *  2. the final 10 lines, so the exit status is still visible.
 */
const ERROR_LINE = /✘|ERROR|error:|Error:|exited with code/;
const ERROR_LINE_CAP = 30;
const LOG_TAIL_LINES = 10;

export function summarizeLog(text: string | null): string | null {
  if (!text) return null;
  const lines = text.split("\n");
  const errors = collapseConsecutive(
    lines
      .filter((line) => ERROR_LINE.test(line))
      .map((line) => redact(line.trimEnd()))
      .filter((line) => line.trim().length > 0),
  ).slice(0, ERROR_LINE_CAP);
  const tail = lines
    .slice(-LOG_TAIL_LINES)
    .map((line) => redact(line.trimEnd()))
    .join("\n")
    .trim();
  const parts: string[] = [];
  if (errors.length > 0) parts.push(`--- error lines (${errors.length}) ---`, ...errors);
  parts.push(`--- final ${LOG_TAIL_LINES} lines ---`, tail || "(empty)");
  return parts.join("\n");
}

/**
 * INC-589 — ERRORS OUTSIDE ANY TEST. Playwright fails a run whose every test
 * passed when an error happens outside any test (global setup or teardown, a
 * worker's own fixture). Its JSON reporter lists those errors under the
 * top-level `errors`, and its list reporter ends with "1 error was not a part
 * of any test". The fast lane of run 38339977292 exited 1 with every test
 * green and this file named no cause: neither channel was read. Both are read
 * now, for every source, and rendered on both forms. The verdict file is
 * unchanged: a job's own exit still decides its colour.
 */
const OUTSIDE_SUMMARY = /(\d+) errors? (?:was|were) not a part of any test/;
const OUTSIDE_ERROR_CAP = 5;
const OUTSIDE_LINE_CAP = 12;

export function outsideSummaryCount(text: string | null): number {
  if (!text) return 0;
  let count = 0;
  for (const line of text.split("\n")) {
    const hit = OUTSIDE_SUMMARY.exec(line.replace(ANSI, ""));
    if (hit) count = Math.max(count, Number(hit[1]));
  }
  return count;
}

/** Each listed error as its own lines (the stack carries its place), redacted and capped. */
export function outsideErrors(json: PwJson | null): string[][] {
  return (json?.errors ?? []).slice(0, OUTSIDE_ERROR_CAP).map((error) => {
    const where = error.location?.file
      ? `at ${error.location.file}:${error.location.line ?? "?"}`
      : "(no place given)";
    const text = error.stack ?? [error.message ?? "(no message)", where].join("\n");
    return redact(text)
      .split("\n")
      .map((line) => line.trimEnd())
      .filter((line) => line.trim().length > 0)
      .slice(0, OUTSIDE_LINE_CAP);
  });
}

function outsideEntries(sources: Source[]) {
  return sources
    .map((source) => ({
      source,
      listed: source.json?.errors?.length ?? 0,
      summary: source.outsideSummary ?? 0,
    }))
    .filter((entry) => entry.listed > 0 || entry.summary > 0);
}

/** The header line: "none", or each source with the larger of its two counts. */
export function outsideHeadline(sources: Source[]): string {
  const named = outsideEntries(sources);
  return `- Errors outside any test (INC-589): ${
    named.length === 0
      ? "none"
      : named.map((e) => `${e.source.label} (${Math.max(e.listed, e.summary)})`).join(", ")
  }`;
}

export function outsideErrorsSection(sources: Source[]): string[] {
  const named = outsideEntries(sources);
  const read = sources.filter((source) => source.json !== null).length;
  const logs = sources.filter((source) => source.logRead === true).length;
  const lines = ["## Errors outside any test (INC-589)", ""];
  if (named.length === 0) {
    lines.push(
      `None: no results file lists one and no log's summary names one (${read} of ${sources.length} results files read, ${logs} of ${sources.length} logs read).`,
      "",
    );
    return lines;
  }
  lines.push(
    "Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.",
    "",
  );
  for (const { source, listed, summary } of named) {
    lines.push(
      `### ${source.label}: ${listed} in the results file; the log's summary says ${summary}`,
      "",
    );
    for (const error of outsideErrors(source.json)) lines.push("```text", ...error, "```", "");
    if (listed > OUTSIDE_ERROR_CAP) {
      lines.push(`(${listed - OUTSIDE_ERROR_CAP} more in the results file, not shown)`, "");
    }
    if (listed === 0) {
      lines.push(
        "The results file lists none, so the log's own lines are quoted:",
        "",
        "```text",
        source.logTail ?? "(no log was uploaded for this source)",
        "```",
        "",
      );
    }
  }
  return lines;
}

/**
 * INC-088 — PLATFORM-ORIGIN LABEL. Lovable's own auto-pushes land on main with
 * a fixed commit subject; a red run on such a commit is very likely not ours.
 * One string check, no heuristics, and it only ever ADDS a hint.
 */
const PLATFORM_COMMIT_SUBJECTS = ["Lovable update", "Work in progress"];

export function isPlatformOriginCommit(message: string | undefined): boolean {
  if (!message) return false;
  const subject = message.split("\n")[0]?.trim() ?? "";
  return PLATFORM_COMMIT_SUBJECTS.includes(subject);
}

/**
 * INC-086 — HOW MANY TESTS THIS FILE ACTUALLY RECORDS.
 * A results.json from a runner that died before executing anything parses
 * perfectly and contains `"suites": []` (real capture:
 * scripts/fixtures/e2e-results-empty.json, stats all zero). Treating that as
 * "has results" is how run 32564655998 published "Failed 0 · Sources without
 * results: none" while six jobs were red. Counting is structural — the suite
 * tree, not `stats` — so a reporter-shape change cannot fake a non-zero count.
 */
export function countTests(json: PwJson): number {
  let total = 0;
  const walk = (suite: PwSuite) => {
    for (const spec of suite.specs ?? []) total += (spec.tests ?? []).length;
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of json.suites ?? []) walk(suite);
  return total;
}

/** `e2e-results-smoke` → `smoke`; `e2e-results-3` → `shard 3`; `e2e-results-repeat` → `repeat` (DEC-283). */
export function sourceLabel(artifactDir: string): string {
  const id = artifactDir.replace(/^e2e-results-/, "");
  return /^\d+$/.test(id) ? `shard ${id}` : id;
}

/** Run identity carried into every rendered report. */
export type ReportMeta = {
  runId: string;
  runUrl: string;
  sha: string;
  /** INC-088 — the head commit's message, for the PLATFORM-ORIGIN? hint. */
  commitMessage?: string;
  /** DEC-321 — the ref the run tested (EVIDENCE_REF), written into each new flake-ledger line. */
  ref?: string;
  /**
   * DEC-365 — the scope job's line (`ran — …`, `skipped — …` or cursor-ci-speed's
   * `skipped: draft pull request`), shown as `- Lanes:` when set.
   */
  lanes?: string;
  /** cursor-ci-speed — the numbered lanes' measured spread (`measuredSpreadLine`); a finding, never a verdict. */
  measuredSpread?: string;
  /**
   * INC-100 — the GitHub run ATTEMPT this report describes. Re-runs used to be
   * blind: upload-artifact@v4 refused to replace attempt-1 artifacts, the
   * merged reporter downloaded nothing and published a wipeout that looked
   * exactly like "no tests ran". Every report now names its attempt, so a
   * wipeout on attempt >= 2 reads as "artifact contract broken".
   */
  attempt?: string;
  /**
   * INC-1107 — the repeat lane's selection file (redacted) when `repeat` is an expected source: its
   * text, or null when the lane uploaded none. Undefined when the run has no repeat lane.
   */
  repeatSelection?: string | null;
};

/** INC-100 — the attempt line every rendered report carries. */
export function attemptLine(meta: ReportMeta): string {
  return `- Attempt: ${meta.attempt && meta.attempt.trim() !== "" ? meta.attempt.trim() : "1"}`;
}

/** DEC-365 — the scope's decision, after the attempt line; nothing when the run carried none. */
export function lanesLines(meta: ReportMeta): string[] {
  return meta.lanes && meta.lanes.trim() !== "" ? [`- Lanes: ${meta.lanes.trim()}`] : [];
}

/** cursor-ci-speed — the measured-spread line, after the lanes' lines; nothing when not measured. */
export function spreadLines(meta: ReportMeta): string[] {
  return meta.measuredSpread ? [meta.measuredSpread] : [];
}

/** The numbered lanes' wall seconds, from the results each recorded (`laneSeconds`). */
export function measuredSeconds(lanes: ReadonlyMap<number, unknown>): Map<number, number> {
  const seconds = new Map<number, number>();
  for (const [lane, results] of lanes) {
    const value = laneSeconds(results);
    if (value !== null) seconds.set(lane, value);
  }
  return seconds;
}

/** INC-1107 — the repeat lane's selection file, uploaded inside its `e2e-log-repeat` artifact. */
export const REPEAT_SELECTION_FILE = "local-backend-repeat.txt";
/**
 * The line scripts/ci/repeat-cap.ts appends for each test run the time cap left unrun. The serial
 * pass's own cap line (`SERIAL_CAP_LINE`, the one definition) starts with the same words and is
 * not a test run: it is read apart (INC-1232).
 */
export const TIME_CAP_LINE = "- Not repeated (time cap): ";
/** The selection step's summary line (local-backend-proof.yml), its counts captured. */
const REPEAT_SUMMARY =
  /^- Repeat: each \d+ on both projects; (\d+) tests selected, (\d+) repeated; budget (\d+) s at [\d.]+ s a test; directly changed: (\d+) of (\d+) repeated; importers of a changed helper: (\d+) of (\d+)$/;

/**
 * INC-1107 — the head's repeat-coverage line, only where the repeat lane is an expected source. An
 * absent file is named; the selector's "nothing to repeat" is kept; a summary that does not parse
 * is quoted raw, never counted.
 */
export function repeatLines(meta: ReportMeta): string[] {
  const text = meta.repeatSelection;
  if (text === undefined) return [];
  if (text === null) return ["- Repeat: selection not written"];
  const lines = text
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line !== "");
  const summary = lines.filter((line) => line.startsWith("- Repeat: ")).at(-1);
  if (summary === undefined)
    return [`- Repeat: the selection holds no summary line; its first line: \`${lines[0] ?? ""}\``];
  if (summary === "- Repeat: nothing to repeat") return [summary];
  const m = REPEAT_SUMMARY.exec(summary);
  if (m === null) return [`- Repeat: the selection's summary did not parse: \`${summary}\``];
  const [, selected, repeated, budget, direct, directAll, helper, helperAll] = m;
  const serialLine = SERIAL_CAP_LINE.trimEnd();
  const capped = lines.filter(
    (line) => line.startsWith(TIME_CAP_LINE) && line !== serialLine,
  ).length;
  const serialCapped = lines.includes(serialLine);
  return [
    `- Repeat: ${repeated} of ${selected} tests repeated — specs directly changed ${direct}/${directAll}, importers of a changed helper ${helper}/${helperAll}; budget ${budget} s${capped > 0 ? `; the time cap left ${capped} test runs` : ""}${serialCapped ? "; the time cap stopped the serial pass" : ""}`,
  ];
}

/**
 * The reason the scope's skipped line gives (`skipped — <reason> (…)`, or the draft line), or null
 * when the line has another form.
 */
export function lanesSkippedReason(lanes: string | undefined): string | null {
  const line = (lanes ?? "").trim();
  if (line === DRAFT_LINE) return "a draft pull request";
  if (!line.startsWith(SKIPPED_PREFIX)) return null;
  const reason = line.slice(SKIPPED_PREFIX.length).split(" (")[0]?.trim() ?? "";
  return reason === "" ? null : reason;
}

/**
 * DEC-375 (a) — a push whose code tree was proven ran no lane: the evidence names the run that
 * proved it and reads no sources, so a reader never mistakes the empty run for twenty dead lanes.
 * A draft pull request's run (cursor-ci-speed) takes the same form, naming the draft.
 */
export function renderLanesSkipped(meta: ReportMeta): string {
  const reason = lanesSkippedReason(meta.lanes) ?? "the scope job's line names no reason";
  return [
    "# Last E2E failure (auto-generated — do not edit by hand)",
    "",
    `last E2E run ${meta.runId} ran no lanes — ${reason}`,
    "",
    `- Run: ${meta.runUrl || meta.runId}`,
    `- Commit: \`${meta.sha}\``,
    attemptLine(meta),
    `- Written (UTC): ${new Date().toISOString()}`,
    ...lanesLines(meta),
    "",
  ].join("\n");
}

/** DEC-078 — at most this many flaky bodies per run; the rest are listed by title. */
export const FLAKY_BODY_CAP = 10;

/**
 * DEC-078 — FLAKY BODIES. Every flaky test's FIRST failed attempt, in the same
 * shape as a failure body (the 40-line message, then the matched error-context
 * tail or the "context file not found" line), rendered right after the Flake
 * ledger and BEFORE the green early return, so a run whose only anomaly was a
 * retry still carries the evidence. Capped; the ledger line stays one line.
 */
export function flakyBodiesSection(
  flaky: (Flake & { source: string })[],
  contexts: Map<string, string>,
): string[] {
  if (flaky.length === 0) return [];
  const candidates = [...contexts.keys()];
  const out = ["## Flaky bodies (DEC-078)", ""];
  flaky.forEach((f, i) => {
    if (i >= FLAKY_BODY_CAP) {
      out.push(`- ${f.title} · \`${f.project}\` · source \`${f.source}\` — body omitted: cap`);
      return;
    }
    out.push(
      `### ${f.title}`,
      "",
      `- Source: \`${f.source}\``,
      `- Project: \`${f.project}\``,
      "",
      "```text",
      f.body,
      "```",
      "",
    );
    const spec = { file: f.file, titlePath: f.titlePath, project: f.project };
    const dir = matchContextDir(candidates, spec);
    if (dir) out.push("Context:", "", "```text", contextTail(contexts.get(dir)!), "```", "");
    else out.push(missingContextLine(spec, candidates), "");
  });
  if (flaky.length > FLAKY_BODY_CAP) out.push("");
  return out;
}

/**
 * DEC-030 — THE FLAKE LEDGER SECTION, one definition shared by the red report
 * (renderSources) and the green report (renderGreen, DEC-078 part 2).
 */
export function flakeLedgerSection(flaky: (Flake & { source: string })[]): string[] {
  if (flaky.length === 0) return [];
  return [
    "## Flake ledger (DEC-030)",
    "",
    "These tests FAILED then PASSED on retry. Retries are evidence, not concealment:",
    "a test flaky 3× in 7 days gets an INC and root-cause work.",
    "",
    ...flaky.map(
      (f) =>
        `- FLAKY (passed on retry) · \`${f.project}\` · source \`${f.source}\` · ${f.title} — ${f.message}`,
    ),
    "",
  ];
}

export function renderSources(
  sources: Source[],
  meta: ReportMeta,
  contexts: Map<string, string> = new Map(),
  ssrAllowlist: string[] = [],
): string {
  let passed = 0;
  let skipped = 0;
  const failures: (Failure & { source: string })[] = [];
  const flaky: (Flake & { source: string })[] = [];
  /**
   * INC-086 — THREE-WAY CLASSIFICATION PER SOURCE:
   *  (a) results with >= 1 test  -> normal path;
   *  (b) no parseable results    -> "no results file";
   *  (c) results parse, 0 tests  -> "produced no tests" (the runner died in
   *      webServer/global setup). (b) and (c) are BOTH sources without results
   *      and both are quoted; neither may be counted as a clean zero.
   */
  const silent: { source: Source; kind: "missing" | "zero-test" }[] = [];

  for (const source of sources) {
    if (!source.json) {
      silent.push({ source, kind: "missing" });
      continue;
    }
    if (countTests(source.json) === 0) {
      silent.push({ source, kind: "zero-test" });
      continue;
    }
    const collected = collect(source.json);
    passed += collected.passed;
    skipped += collected.skipped;
    for (const f of collected.failures) failures.push({ ...f, source: source.label });
    for (const f of collected.flaky) flaky.push({ ...f, source: source.label });
  }

  // DEC-030 — the Flake ledger section. Rendered whether or not anything
  // failed: a fully green run that only passed on retry must still say so.
  const flakeSection = flakeLedgerSection(flaky);

  // DEC-059 — sources whose log carried a post-test band, in source order.
  const postTestSources = sources.filter((s) => (s.postTestErrors ?? []).length > 0);

  const lines = [
    "# Last E2E failure (auto-generated — do not edit by hand)",
    "",
    `- Run: ${meta.runUrl || meta.runId}`,
    `- Commit: \`${meta.sha}\``,
    ...(isPlatformOriginCommit(meta.commitMessage)
      ? [
          `- PLATFORM-ORIGIN? the head commit's subject is \`${meta.commitMessage?.split("\n")[0]?.trim()}\` — a Lovable auto-push, so suspect platform-injected code before ours.`,
        ]
      : []),
    attemptLine(meta),
    ...lanesLines(meta),
    ...repeatLines(meta),
    ...spreadLines(meta),
    `- Written (UTC): ${new Date().toISOString()}`,
    `- Passed: ${passed} · Skipped: ${skipped} · Failed: ${failures.length}`,
    // DEC-028 — the verdict line; every failure gates (INC-1148), a STAGING-SINK one included.
    `- Gating failures: ${failures.length} · STAGING-SINK (INC-1175, still gating): ${failures.filter(isStagingSinkFailure).length}`,
    // DEC-030 — flaky tests are non-gating but never invisible.
    `- Flaky (passed on retry, DEC-030, non-gating): ${flaky.length}`,
    // DEC-059 — post-test errors are reported, never counted as failures.
    `- Post-test errors (DEC-059, non-gating): ${postTestSources.length === 0 ? "none" : postTestSources.map((s) => s.label).join(", ")}`,
    `- Sources without results: ${silent.length === 0 ? "none" : silent.map((s) => silentLabel(s.source)).join(", ")}`,
    // INC-1101 — lanes that died before any test, named by the step.
    ...infraHeadline(silent.map((s) => s.source)),
    outsideHeadline(sources),
    "",
    // INC-1272 (EFR-6) — the gating failures first: what turned the run red is read before any census.
    ...gatingFailuresSection(failures, contexts),
    ...flakeSection,
    ...flakyBodiesSection(flaky, contexts),
    // INC-589 — rendered on every red form, whatever else failed.
    ...outsideErrorsSection(sources),
    // INC-973 — when the backend never started, the start log's error lines.
    ...startFailureSection(sources),
    // DEC-083 / DEC-084 — rendered on every red form, failed sources or not.
    ...ssrCensusSection(ssrCensus(sources, ssrAllowlist), sources),
    ...a11ySection(sources),
    // DEC-087 — the timing census, in both forms.
    ...timingSection(sources),
  ];

  // DEC-059 — THE POST-TEST SECTION. Rendered for every source that carried one,
  // whether or not any test failed: shard 6 of run 34741970648 had zero failures
  // and a red exit code, and the cause lived only in this band.
  const postTestSection = postTestSources.flatMap((source) => [
    `## Post-test errors: ${source.label}`,
    "",
    `${source.label}: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.`,
    "",
    "```text",
    ...collapseConsecutive(source.postTestErrors ?? []),
    "```",
    "",
  ]);

  if (failures.length === 0 && silent.length === 0) {
    lines.push(
      ...postTestSection,
      "No failed tests were recorded in the JSON reporter output.",
      "",
    );
    return lines.join("\n");
  }

  lines.push(...postTestSection);

  // DEC-018 — SERVER ERRORS, per source, quoted whether or not any context
  // file matched. INC-085d: the cause was logged but unhearable.
  for (const source of sources) {
    const failed =
      failures.some((f) => f.source === source.label) || silent.some((s) => s.source === source);
    if (!failed) continue;
    const ssr = collapseConsecutive(source.serverErrors ?? []);
    lines.push(
      `## Server errors: ${source.label}`,
      "",
      ...(ssr.length === 0
        ? [`No \`[ssr-error]\` lines in the \`${source.label}\` log (or no log was uploaded).`, ""]
        : ["```text", ...ssr, "```", ""]),
    );
    // INC-085f — the browser's channel, quoted next to the server's. A blank
    // ARIA snapshot with no server error is a CLIENT crash; these lines name it.
    const client = collapseConsecutive(source.clientErrors ?? []);
    lines.push(
      `## Client errors: ${source.label}`,
      "",
      ...(client.length === 0
        ? [
            `No \`[client-error]\` lines in the \`${source.label}\` log (or no log was uploaded).`,
            "",
          ]
        : ["```text", ...client, "```", ""]),
    );
  }

  // Law F4: a red job that wrote no results is quoted, never counted as zero.
  // INC-086: "wrote a results.json containing zero tests" is the same thing —
  // the runner died before executing, so its own log IS the evidence.
  for (const { source: s, kind } of silent) {
    const heading =
      kind === "missing"
        ? `## ${s.label}: no results file`
        : `## ${s.label}: results file with zero tests`;
    const sentence =
      kind === "missing"
        ? `${s.label}: no results file — the process failed outside test results (setup/teardown/preflight).`
        : `${s.label}: SOURCE PRODUCED NO TESTS — the runner died before executing (webServer/setup): its results.json parsed but recorded zero tests.`;
    lines.push(
      heading,
      "",
      sentence,
      "",
      // INC-1101 — the failed steps from the lane's step file, when it uploaded one.
      ...stepFailureLines(s),
      "```text",
      s.logTail ?? "(no log tail was uploaded for this source)",
      "```",
      "",
    );
    const ssr = collapseConsecutive(s.serverErrors ?? []);
    if (ssr.length > 0) lines.push("```text", ...ssr, "```", "");
    const clientLines = collapseConsecutive(s.clientErrors ?? []);
    if (clientLines.length > 0) lines.push("```text", ...clientLines, "```", "");
  }

  return lines.join("\n");
}

/**
 * INC-1272 (EFR-6) — THE GATING FAILURES, FIRST. Every failed test, its source and project, its error
 * and the page snapshot Playwright wrote at its death (INC-083 rule 2: the snapshot quoted, or the
 * plain sentence that it is missing), written ahead of the flake, outside-error, start, server-error,
 * accessibility and timing sections, so a reader who stops early has read what gates. Nothing when no
 * test failed.
 */
export function gatingFailuresSection(
  failures: readonly (Failure & { source: string })[],
  contexts: Map<string, string>,
): string[] {
  if (failures.length === 0) return [];
  const candidates = [...contexts.keys()];
  const lines = ["## Gating failures", ""];
  for (const f of failures) {
    // INC-1175 — a LABEL only: it names the environment as the cause and the failure still gates.
    lines.push(
      `### ${f.title}`,
      "",
      ...(isStagingSinkFailure(f) ? [`- Class: **${STAGING_SINK_LABEL}**`, ""] : []),
      `- Source: \`${f.source}\``,
      `- Project: \`${f.project}\``,
      "",
      "```text",
      f.message,
      "```",
      "",
    );
    const spec = { file: f.file, titlePath: f.titlePath, project: f.project };
    const dir = matchContextDir(candidates, spec);
    if (dir) {
      lines.push("Context:", "", "```text", contextTail(contexts.get(dir)!), "```", "");
    } else {
      lines.push(missingContextLine(spec, candidates), "");
    }
  }
  return lines;
}

export function render(json: PwJson, meta: ReportMeta): string {
  return renderSources(
    [{ label: "all", json, logTail: null, serverErrors: [], clientErrors: [] }],
    meta,
  );
}

/**
 * DEC-059 — the green form names its post-test warnings. A run may be green in
 * every test and still have failed to reap a fixture; the count keeps that
 * visible without gating on it.
 */
export function renderGreen(
  meta: ReportMeta,
  postTestWarnings = 0,
  flaky: (Flake & { source: string })[] = [],
  contexts: Map<string, string> = new Map(),
  sources: Source[] = [],
  ssrAllowlist: string[] = [],
): string {
  return [
    "# Last E2E failure (auto-generated — do not edit by hand)",
    "",
    `last E2E run ${meta.runId} passed`,
    "",
    `- Run: ${meta.runUrl || meta.runId}`,
    `- Commit: \`${meta.sha}\``,
    attemptLine(meta),
    ...lanesLines(meta),
    ...repeatLines(meta),
    ...spreadLines(meta),
    `- Written (UTC): ${new Date().toISOString()}`,
    `- Post-test warnings: ${postTestWarnings}`,
    // DEC-078 part 2 — a green run names its flaky count and carries the sections.
    `- Flaky (passed on retry, DEC-030, non-gating): ${flaky.length}`,
    outsideHeadline(sources),
    "",
    ...flakeLedgerSection(flaky),
    ...flakyBodiesSection(flaky, contexts),
    // INC-589 — a green verdict can sit beside a red job that failed outside any test.
    ...outsideErrorsSection(sources),
    // DEC-083 / DEC-084 — the green form carries the same census and summary.
    ...ssrCensusSection(ssrCensus(sources, ssrAllowlist), sources),
    ...a11ySection(sources),
    // DEC-087 — the timing census, in both forms.
    ...timingSection(sources),
  ].join("\n");
}

/**
 * NEVER-SILENT LAW (INC-084e). The reporter's first live run died namelessly:
 * a source's results.json was unreadable, the exception escaped `main`, no
 * file was written, and the only visible signal was the ABSENCE of a report
 * commit while ci-status published normally. A reporter that can die without
 * naming itself is worse than no reporter, so every crash now renders into the
 * very file everyone reads — header, error, and a best-effort titles-only
 * failure list scraped from whatever results.json can still be parsed.
 */
export function renderCrash(error: unknown, meta: ReportMeta, titles: string[]): string {
  const err = error instanceof Error ? error : new Error(String(error));
  const firstStackLine = (err.stack ?? "").split("\n")[1]?.trim() ?? "(no stack)";
  return [
    "# Last E2E failure (auto-generated — do not edit by hand)",
    "",
    `- Run: ${meta.runUrl || meta.runId}`,
    `- Commit: \`${meta.sha}\``,
    attemptLine(meta),
    `- Written (UTC): ${new Date().toISOString()}`,
    "",
    `REPORTER ERROR: ${redact(err.message)} — ${redact(firstStackLine)}`,
    "",
    "## Best-effort failure list (titles only)",
    "",
    ...(titles.length === 0
      ? ["(no failure titles could be recovered from the results files)"]
      : titles.map((t) => `- ${redact(t)}`)),
    "",
  ].join("\n");
}

/**
 * Titles-only rescue pass for the crash path: reads every results.json it can,
 * ignores every one it cannot, and never throws.
 */
export async function rescueTitles(resultsDir: string | undefined): Promise<string[]> {
  const titles: string[] = [];
  if (!resultsDir) return titles;
  let entries: string[] = [];
  try {
    entries = readdirSync(resultsDir);
  } catch {
    return titles;
  }
  for (const entry of entries) {
    const parsed = await readJson(`${resultsDir}/${entry}/results.json`);
    if (!parsed.json) continue;
    try {
      for (const f of collect(parsed.json).failures)
        titles.push(`${sourceLabel(entry)}: ${f.title}`);
    } catch {
      /* a shape we cannot walk contributes nothing; it must never throw */
    }
  }
  return titles;
}

/**
 * Reads a results.json defensively. ROOT CAUSE OF INC-084e: an empty or
 * truncated results.json (a job killed mid-write) made `file.json()` throw
 * from `main`, killing the reporter before it wrote anything. A source we
 * cannot parse is now exactly what it is — a source without usable results —
 * and it is QUOTED in the report, never silently counted as zero.
 */
export async function readJson(
  path: string,
): Promise<{ json: PwJson | null; error: string | null }> {
  if (!existsSync(path)) return { json: null, error: null };
  try {
    return { json: jsonFile(path), error: null };
  } catch (e) {
    const message = errorText(e);
    return { json: null, error: `results.json exists but could not be parsed: ${redact(message)}` };
  }
}

/** The whole job log, redacted; `null` when the artifact was not uploaded. */
async function readLog(path: string): Promise<string | null> {
  if (!existsSync(path)) return null;
  return redact(readFileSync(path, "utf8"));
}

/** A Playwright JSON report read from disk (a lane's upload or a captured fixture). */
function jsonFile(path: string): PwJson {
  return JSON.parse(readFileSync(path, "utf8")) as PwJson;
}

/** A file's text, or `fallback` when it cannot be read (a missing allowlist or ledger). */
function textOr(path: string, fallback: string): string {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return fallback;
  }
}

/** Writes `text` to `path`, its folder made first. */
function writeText(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

/**
 * Housekeeping turn 3b (E vi) — a failed self-test check prints under the record its name leads
 * with (INC-…, DEC-…, R1a/R1b); a name with no record prints under `fallback`. One line per record,
 * in the order the records first fail.
 */
export function selfTestFailureLines(failed: readonly string[], fallback: string): string[] {
  const byRecord = new Map<string, string[]>();
  for (const name of failed) {
    const record = /^(?:INC|DEC)-\d+\w*|^R1[ab]\b/.exec(name)?.[0] ?? fallback;
    byRecord.set(record, [...(byRecord.get(record) ?? []), name]);
  }
  return [...byRecord].map(
    ([record, names]) => `SELF-TEST FAILED — ${record}: ${names.join("; ")}`,
  );
}

async function main() {
  const meta: ReportMeta = {
    runId: process.env["GITHUB_RUN_ID"] ?? "local",
    runUrl: process.env["E2E_RUN_URL"] ?? "",
    sha: process.env["GITHUB_SHA"] ?? "local",
    commitMessage: process.env["E2E_HEAD_COMMIT_MESSAGE"] ?? "",
    attempt: process.env["GITHUB_RUN_ATTEMPT"] ?? "1",
    ref: process.env["EVIDENCE_REF"] ?? "",
    lanes: process.env["E2E_LANES"] ?? "",
  };

  if (SELF_TEST) {
    // BOTH fixtures are REAL captured output (a two-failure Playwright run:
    // one locator failure with a page snapshot, one test-level timeout whose
    // context directory is deliberately NOT bundled).
    const fixture = jsonFile(FIXTURE);
    const contexts = collectContextFiles(CONTEXT_FIXTURE);
    if (contexts.size !== 1) {
      // INC-084f: a 0-found result must name the glob and every walked path —
      // that is exactly the signal the untracked-fixture failure lacked.
      if (contexts.size === 0) reportEmptySearch(CONTEXT_FIXTURE, "sample fixture");
      console.error(`SELF-TEST FAILED — expected 1 bundled context file, found ${contexts.size}.`);
      process.exit(1);
    }
    const out = renderSources(
      [
        {
          label: "shard 2",
          json: fixture,
          logTail: null,
          // DEC-018: server errors are quoted for a source that DID produce
          // results — independent of context matching.
          serverErrors: [
            "[ssr-error] /admin/users TypeError: boom at ssr.mjs:1",
            "[ssr-error] /admin/users TypeError: boom at ssr.mjs:1",
          ],
          // INC-085f — the browser channel must reach the report too.
          clientErrors: [
            "[client-error] TypeError: t is not a function at chunk-abc.js:1",
            "[client-error] TypeError: t is not a function at chunk-abc.js:1",
          ],
        },
        { label: "smoke", json: null, logTail: "Error: browserType.launch failed\nexit code 1" },
      ],
      { runId: "self-test", runUrl: "", sha: "self-test" },
      contexts,
    );
    const required = [
      "CAP-1 a missing testid fails with a locator error",
      "CAP-2 a test-level timeout records no failed step",
      "Test timeout of 20000ms exceeded.",
      // INC-462 / DEC-143 — a timed-out test names the action it waited on.
      "page.waitForTimeout",
      "- Source: `shard 2`",
      // The quoted main part of the REAL page snapshot, its headings first.
      "Context:",
      'heading "Listings near you" [level=1]',
      'heading "Nothing here yet in your area" [level=2]',
      // The no-context branch, named by the slug it looked for.
      "Context: context file not found for `tmp-capture-CAP-2-a-test-level-timeout-records-no-failed-step-desktop-1280`",
      "smoke: no results file — the process failed outside test results (setup/teardown/preflight).",
      "browserType.launch failed",
      // DEC-018 — the [ssr-error] grep must reach the report for a FAILED
      // source that produced results, and a source without any must say so.
      "## Server errors: shard 2",
      "[ssr-error] /admin/users TypeError: boom at ssr.mjs:1 ×2",
      "No `[ssr-error]` lines in the `smoke` log",
      // INC-085f — client-error quoting, and the explicit absence sentence.
      "## Client errors: shard 2",
      "[client-error] TypeError: t is not a function at chunk-abc.js:1 ×2",
      "No `[client-error]` lines in the `smoke` log",
    ];
    const missing = required.filter((needle) => !out.includes(needle));
    if (missing.length > 0) {
      console.error("SELF-TEST FAILED — missing from rendered report:", missing);
      process.exit(1);
    }
    // INC-1720 — the footer is not the page: it is quoted only when a snapshot has no main part.
    const footer = "© 2026 ethio.com — All rights reserved.";
    const [captured = ""] = [...contexts.values()];
    const snapshot = readFileSync(captured, "utf8");
    const noMain = pagePart(snapshot.replace("- main [", "- region ["));
    const quoted = contextTail(captured);
    if (quoted.includes(footer) || !snapshot.includes(footer) || !noMain.includes(footer)) {
      console.error(
        "SELF-TEST FAILED — the context must quote the main part, the tail only without one.",
      );
      process.exit(1);
    }
    // INC-086 — THE WIPEOUT CASE. Every source wrote a results.json that
    // parses and records ZERO tests (real capture: an impossible --grep, the
    // same shape a dead webServer leaves behind). The old reporter printed
    // "Failed 0 · Sources without results: none" and quoted nothing.
    const emptyJson = jsonFile(EMPTY_FIXTURE);
    if (countTests(emptyJson) !== 0 || countTests(fixture) !== 2) {
      console.error("SELF-TEST FAILED — countTests miscounted the captured fixtures.");
      process.exit(1);
    }
    const wipeout = renderSources(
      [
        {
          label: "shard 1",
          json: emptyJson,
          logTail: "Error: Timed out waiting 120000ms from config.webServer.\nexit code 1",
          serverErrors: ["[ssr-error] / TypeError: dead at ssr.mjs:9"],
          clientErrors: ["[client-error] ReferenceError: hydrate is not defined"],
        },
        { label: "smoke", json: emptyJson, logTail: "Error: No tests found", serverErrors: [] },
      ],
      { runId: "self-test", runUrl: "", sha: "self-test" },
      new Map(),
    );
    for (const needle of [
      "- Passed: 0 · Skipped: 0 · Failed: 0",
      "- Sources without results: shard 1, smoke",
      "## shard 1: results file with zero tests",
      "shard 1: SOURCE PRODUCED NO TESTS — the runner died before executing (webServer/setup): its results.json parsed but recorded zero tests.",
      "Timed out waiting 120000ms from config.webServer.",
      "[ssr-error] / TypeError: dead at ssr.mjs:9",
      "[client-error] ReferenceError: hydrate is not defined",
      "## smoke: results file with zero tests",
      "Error: No tests found",
    ]) {
      if (!wipeout.includes(needle)) {
        console.error(`SELF-TEST FAILED — wipeout report missing: ${needle}`);
        process.exit(1);
      }
    }
    if (wipeout.includes("Sources without results: none")) {
      console.error("SELF-TEST FAILED — wipeout header still claims every source reported.");
      process.exit(1);
    }

    // DEC-018 — GREP + CONTAINMENT FALLBACK. The switcher slug is the shape
    // that defeated the prefix/suffix splice: the apostrophe token vanished in
    // truncation, leaving no clean `-<5 hex>-` seam.
    if (
      grepSsrErrors("noise\n[ssr-error] /c/slug Error: nope\nmore noise").length !== 1 ||
      grepSsrErrors(null).length !== 0
    ) {
      console.error("SELF-TEST FAILED — [ssr-error] grep did not isolate the server lines.");
      process.exit(1);
    }
    if (
      grepClientErrors("noise\n[client-error] TypeError: boom\n[ssr-error] other").length !== 1 ||
      grepClientErrors(null).length !== 0 ||
      grepTag("a\n[client-error] one\n[client-error] two", "[client-error]", 1).length !== 1
    ) {
      console.error("SELF-TEST FAILED — [client-error] grep did not isolate the browser lines.");
      process.exit(1);
    }
    const switcherSlug = "shell-panel-switcher-the-switcher-drawer-opens-mobile-360";
    const switcherMatch = matchContextDir([switcherSlug], {
      file: "e2e/shell.spec.ts",
      titlePath: ["panel switcher", "the switcher's drawer opens"],
      project: "mobile-360",
    });
    if (switcherMatch !== switcherSlug) {
      console.error("SELF-TEST FAILED — containment fallback missed the switcher slug.");
      process.exit(1);
    }
    if (
      matchContextDir(["shell-panel-switcher-a-different-test-mobile-360"], {
        file: "e2e/shell.spec.ts",
        titlePath: ["panel switcher", "the switcher's drawer opens"],
        project: "mobile-360",
      }) !== null
    ) {
      console.error("SELF-TEST FAILED — containment fallback matched a foreign directory.");
      process.exit(1);
    }

    if (
      sourceLabel("e2e-results-3") !== "shard 3" ||
      sourceLabel("e2e-results-smoke") !== "smoke" ||
      // DEC-283: the repeat lane is a source of its own, named `repeat` in every
      // section and on its flake-ledger line (retries 0: a failed repetition is
      // a failure, never flaky).
      sourceLabel("e2e-results-repeat") !== "repeat"
    ) {
      console.error("SELF-TEST FAILED — source labelling is wrong.");
      process.exit(1);
    }
    if (out.includes("eyJhbGciOi") || /sb-[a-z]+-auth-token/.test(out)) {
      console.error("SELF-TEST FAILED — secret-shaped text survived redaction.");
      process.exit(1);
    }
    {
      // DEC-368 — the union masks every 32+ hex string but GITHUB_SHA's; the reporter's own
      // identifiers never pass through it, so a head block keeps a commit the rules would mask.
      const sha = "0123456789abcdef".repeat(3).slice(0, 40);
      const headMeta = { runId: "self-test", runUrl: "", sha, attempt: "2" };
      const crash = renderCrash(new Error(`boom at ${sha}`), headMeta, [`title ${sha}`]);
      const green = renderGreen(headMeta);
      const headChecks: Array<[string, boolean]> = [
        ["the crash form's head block keeps its commit", crash.includes(`- Commit: \`${sha}\``)],
        ["the green form's head block keeps its commit", green.includes(`- Commit: \`${sha}\``)],
        [
          "the quoted text masks it",
          crash.split(sha).length === 2 && crash.includes("[masked hex]"),
        ],
        ["the rules are the file's, ANSI first", RULES[0]?.name === "ANSI"],
      ];
      const headFailed = headChecks.filter(([, ok]) => !ok).map(([name]) => name);
      if (headFailed.length > 0) {
        console.error(`SELF-TEST FAILED — DEC-368 head block: ${headFailed.join("; ")}`);
        process.exit(1);
      }
    }

    // INC-084e — LIVE-SHAPE REHEARSAL. actions/download-artifact@v4 with a
    // `pattern` and merge-multiple:false drops EACH artifact into its own
    // subdirectory named after the artifact; with merge-multiple:true they
    // land flat; when no artifact matches, the path is an empty directory.
    // All three shapes are permanent fixtures, because "it works on my
    // hand-made directory" is exactly how the first live run died.
    const layouts: [string, string, number][] = [
      ["per-artifact subdir", `${LAYOUT_FIXTURES}/e2e-context-layout-subdir`, 1],
      ["merged flat", `${LAYOUT_FIXTURES}/e2e-context-layout-flat`, 1],
      ["zero artifacts", `${LAYOUT_FIXTURES}/e2e-context-layout-empty`, 0],
      ["missing directory", `${LAYOUT_FIXTURES}/e2e-context-layout-absent`, 0],
    ];
    for (const [name, path, expectedCount] of layouts) {
      const found = collectContextFiles(path);
      if (found.size !== expectedCount) {
        if (found.size === 0) reportEmptySearch(path, `layout "${name}"`);
        console.error(
          `SELF-TEST FAILED — layout "${name}": expected ${expectedCount} context file(s), found ${found.size}.`,
        );
        process.exit(1);
      }
      // Every layout must still RENDER, with the missing-context branch when
      // nothing matches — never a crash.
      const rendered = renderSources(
        [{ label: "smoke", json: fixture, logTail: null }],
        { runId: "self-test", runUrl: "", sha: "self-test" },
        found,
      );
      if (!rendered.includes("CAP-1 a missing testid fails with a locator error")) {
        console.error(`SELF-TEST FAILED — layout "${name}" rendered no failure body.`);
        process.exit(1);
      }
      if (expectedCount === 0 && !rendered.includes("Context: context file not found for")) {
        console.error(`SELF-TEST FAILED — layout "${name}" lost the missing-context branch.`);
        process.exit(1);
      }
      console.log(`  layout OK — ${name}: ${found.size} context file(s), report rendered.`);
    }

    // INC-084g — DESCRIBE-NESTED SHAPE (real capture). The slug carries the
    // describe title, so a matcher built from the bare test title finds
    // nothing. This fixture fails loudly if that regression ever returns.
    const describeJson = jsonFile(`${DESCRIBE_FIXTURE}/results.json`);
    const describeContexts = collectContextFiles(DESCRIBE_FIXTURE);
    if (describeContexts.size !== 1) {
      if (describeContexts.size === 0) reportEmptySearch(DESCRIBE_FIXTURE, "describe fixture");
      console.error(
        `SELF-TEST FAILED — expected 1 describe-nested context file, found ${describeContexts.size}.`,
      );
      process.exit(1);
    }
    const describeOut = renderSources(
      [{ label: "shard 1", json: describeJson, logTail: null }],
      { runId: "self-test", runUrl: "", sha: "self-test" },
      describeContexts,
    );
    if (
      describeOut.includes("context file not found") ||
      !describeOut.includes("panel-scoped chrome › CAP-3")
    ) {
      console.error(
        "SELF-TEST FAILED — describe-nested failure did not resolve its error-context (titlePath matching regressed).",
      );
      process.exit(1);
    }
    // INC-429 — PLAYWRIGHT'S EXACT NAME. The two fixture directories are REAL
    // captures (hash included); the two run-38245598293 names were computed by
    // Playwright 1.58.1's own `sanitizeForFilePath` and `trimLongString` for
    // titles ending in ")", which the slug matcher never found.
    {
      const named: Array<[ContextSpec, string]> = [
        [
          {
            file: "tmp-capture.spec.ts",
            titlePath: ["CAP-1 a missing testid fails with a locator error"],
            project: "desktop-1280",
          },
          "tmp-capture-CAP-1-a-missin-57ad1--fails-with-a-locator-error-desktop-1280",
        ],
        [
          {
            file: "tmp-capture-describe.spec.ts",
            titlePath: ["panel-scoped chrome", "CAP-3 a describe-nested failure records its chain"],
            project: "desktop-1280",
          },
          "tmp-capture-describe-panel-d893b-d-failure-records-its-chain-desktop-1280",
        ],
        [
          {
            file: "post-wizard-specs.spec.ts",
            titlePath: [
              "POSTING WIZARD",
              "PW-74 a step-3 round trip keeps every answer (INC-329, big model list)",
            ],
            project: "mobile-360",
          },
          "post-wizard-specs-POSTING--c2c01-wer-INC-329-big-model-list--mobile-360",
        ],
        [
          {
            file: "admin-attributes-library.spec.ts",
            titlePath: [
              "C3 attributes console",
              "AT-7 filter: a category narrows the library to its linked attributes (DB truth)",
            ],
            project: "desktop-1280",
          },
          "admin-attributes-library-C-fa897-linked-attributes-DB-truth--desktop-1280",
        ],
      ];
      for (const [spec, name] of named) {
        if (playwrightOutputDir(spec) !== name || matchContextDir([name], spec) !== name) {
          console.error(
            `SELF-TEST FAILED — INC-429: Playwright's name for ${spec.titlePath.join(" › ")} is ${name}; got ${playwrightOutputDir(spec)}.`,
          );
          process.exit(1);
        }
      }
      const missLine = missingContextLine(named[2]![0], [
        named[3]![1],
        "post-wizard-specs-POSTING--00000-another-test-mobile-360",
      ]);
      if (
        !missLine.startsWith(
          "Context: context file not found for `post-wizard-specs-POSTING-WIZARD-PW-74-",
        ) ||
        !missLine.includes(
          "Playwright's name `post-wizard-specs-POSTING--c2c01-wer-INC-329-big-model-list--mobile-360`",
        ) ||
        !missLine.includes("this run carried 2 context file(s)") ||
        !missLine.includes(
          "of the same spec: `post-wizard-specs-POSTING--00000-another-test-mobile-360`",
        )
      ) {
        console.error(
          `SELF-TEST FAILED — INC-429: the missing-context line does not say why: ${missLine}`,
        );
        process.exit(1);
      }
    }
    // INC-495 — a re-run writes no second line for a test, source and run the
    // ledger already holds; a new test, or the same test in another run, is written.
    {
      const run = "https://github.com/tesfayekb/ethio-marketplace/actions/runs/1";
      const line = (date: string, title: string, runUrl: string, message: string) =>
        `- ${date} · \`mobile-360\` · ${title} · source \`shard 3\` · run ${runUrl} · commit \`abc\` · ${message}`;
      const existing = `${FLAKE_LEDGER_HEADER}${line("2026-10-08", "a.spec.ts › R-4 one", run, "Timeout")}\n`;
      const fresh = newLedgerLines(existing, [
        line("2026-10-09", "a.spec.ts › R-4 one", run, "another message"),
        line("2026-10-09", "a.spec.ts › AT-3 two", run, "Timeout"),
        line("2026-10-09", "a.spec.ts › R-4 one", `${run}0`, "Timeout"),
        line("2026-10-09", "a.spec.ts › AT-3 two", run, "Timeout"),
      ]);
      if (
        fresh.length !== 2 ||
        !fresh[0]!.includes("AT-3 two") ||
        !fresh[1]!.includes(`runs/10 `) ||
        ledgerKey("- not a ledger line") !== null
      ) {
        console.error(
          `SELF-TEST FAILED — INC-495: the ledger keeps one line per test, source and run: ${JSON.stringify(fresh)}`,
        );
        process.exit(1);
      }
      // DEC-321 — a line names the ref its run tested after the commit; the key is unchanged.
      const flake: Flake = {
        project: "mobile-360",
        title: "a.spec.ts › R-4 one",
        message: "Timeout",
        file: "a.spec.ts",
        body: "Timeout",
        specTitle: "R-4 one",
        titlePath: ["R-4 one"],
      };
      const [withRef] = ledgerLines(
        [{ ...flake, source: "shard 3" }],
        { runId: "1", runUrl: run, sha: "abc", ref: "cursor/housekeeping" },
        new Date("2026-10-09T00:00:00Z"),
      );
      if (
        withRef !==
          `${line("2026-10-09", flake.title, run, "Timeout")}`.replace(
            "commit `abc` · ",
            "commit `abc` · ref `cursor/housekeeping` · ",
          ) ||
        ledgerKey(withRef) !== ledgerKey(line("2026-10-08", flake.title, run, "Timeout"))
      ) {
        console.error(`SELF-TEST FAILED — DEC-321: the ledger line's ref: ${String(withRef)}`);
        process.exit(1);
      }
    }
    // DEC-365 — the scope's line heads both forms when the run carried one, and only then; a
    // proven tree's form names the run that proved it and quotes no source (DEC-375 a).
    {
      const plain = { runId: "self-test", runUrl: "", sha: "self-test" };
      const skippedLine =
        "skipped — the code tree was proven by run 7 (pull_request, cursor/a, head abcdef1)";
      const ranLine =
        "ran — no proven code tree: no green ci.yml run of this repository holds code-tree-abc… (0 read)";
      const skipped = renderLanesSkipped({ ...plain, lanes: skippedLine });
      const lanesChecks: Array<[string, boolean]> = [
        ["no line without a decision", !renderGreen(plain).includes("- Lanes:")],
        [
          "the green form",
          renderGreen({ ...plain, lanes: ranLine }).includes(`- Lanes: ${ranLine}`),
        ],
        [
          "the red form",
          renderSources([], { ...plain, lanes: ranLine }).includes(`- Lanes: ${ranLine}`),
        ],
        ["the skipped form", skipped.includes(`- Lanes: ${skippedLine}`)],
        [
          "the skipped form's headline",
          skipped.includes("ran no lanes — the code tree was proven by run 7\n"),
        ],
        ["no source in the skipped form", !skipped.includes("Sources without results")],
      ];
      const lanesFailed = lanesChecks.filter(([, ok]) => !ok).map(([name]) => name);
      if (lanesFailed.length > 0) {
        console.error(`SELF-TEST FAILED — DEC-365 lanes line: ${lanesFailed.join("; ")}`);
        process.exit(1);
      }
    }
    // INC-589 — ERRORS OUTSIDE ANY TEST, on the real capture: both tests passed
    // and the run exited 1 (its teardown threw). Both forms name the source, the
    // count from each channel and the error itself; either channel alone is
    // enough; a source with neither renders "None" with what was read.
    {
      const outsideJson = (await readJson(OUTSIDE_FIXTURE)).json;
      const outsideLog = readFileSync(OUTSIDE_LOG_FIXTURE, "utf8");
      const cleanJson = (await readJson(FIXTURE)).json;
      const outside: Source = {
        label: "changed",
        json: outsideJson,
        logTail: summarizeLog(outsideLog),
        outsideSummary: outsideSummaryCount(outsideLog),
        logRead: true,
      };
      const clean: Source = { label: "shard 1", json: cleanJson, logTail: null, logRead: true };
      const logOnly: Source = { ...outside, json: { ...outsideJson, errors: [] } };
      const jsonOnly: Source = { ...outside, outsideSummary: 0 };
      const green = renderGreen(meta, 0, [], new Map(), [outside, clean]);
      const red = renderSources([outside, clean], meta);
      const none = renderGreen(meta, 0, [], new Map(), [clean]);
      const fromLog = renderGreen(meta, 0, [], new Map(), [logOnly]);
      const fromJson = renderGreen(meta, 0, [], new Map(), [jsonOnly]);
      const checks: [string, boolean][] = [
        ["O1 the capture's tests all passed", collect(outsideJson!).failures.length === 0],
        ["O2 the log's summary counts 1", outside.outsideSummary === 1],
        [
          "O3 the green form's headline",
          green.includes("- Errors outside any test (INC-589): changed (1)"),
        ],
        [
          "O4 the green form's section",
          green.includes("### changed: 1 in the results file; the log's summary says 1"),
        ],
        [
          "O5 the error itself, with its place",
          green.includes("TypeError: fetch failed") && green.includes("global-teardown.ts:2:9"),
        ],
        [
          "O6 the red form carries the same",
          red.includes("- Errors outside any test (INC-589): changed (1)") &&
            red.includes("TypeError: fetch failed"),
        ],
        ["O7 a clean source is never named", !green.includes("### shard 1")],
        [
          "O8 none: says what was read",
          none.includes(
            "None: no results file lists one and no log's summary names one (1 of 1 results files read, 1 of 1 logs read).",
          ) && none.includes("- Errors outside any test (INC-589): none"),
        ],
        [
          "O9 the log alone quotes the log",
          fromLog.includes("### changed: 0 in the results file; the log's summary says 1") &&
            fromLog.includes("The results file lists none") &&
            fromLog.includes("1 error was not a part of any test"),
        ],
        [
          "O10 the results file alone",
          fromJson.includes("### changed: 1 in the results file; the log's summary says 0") &&
            fromJson.includes("TypeError: fetch failed"),
        ],
      ];
      const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
      if (failed.length > 0) {
        console.error(`SELF-TEST FAILED — INC-589 errors outside any test: ${failed.join("; ")}`);
        console.error(green);
        process.exit(1);
      }
    }
    // INC-088 — BANNER-THEN-CRASH. The cause is printed near the TOP of the
    // log and the tail is 35 lines of "waiting for the web server": a raw tail
    // quotes only the noise. The summary must carry the workerd error AND the
    // final lines, and must collapse the repeated wait line.
    const bootLog = readFileSync("scripts/fixtures/e2e-log-boot-crash.log.txt", "utf8");
    const bootSummary = summarizeLog(bootLog) ?? "";
    for (const needle of [
      "--- error lines",
      "newest date supported by this server binary",
      "The Workers runtime failed to start",
      "--- final 10 lines ---",
      "Timed out waiting 120000ms from config.webServer.",
    ]) {
      if (!bootSummary.includes(needle)) {
        console.error(`SELF-TEST FAILED — zero-test log summary missing: ${needle}`);
        process.exit(1);
      }
    }
    const errorBand = bootSummary.split("--- final 10 lines ---")[0] ?? "";
    if (errorBand.includes("waiting for the web server")) {
      console.error("SELF-TEST FAILED — wait noise leaked into the error band.");
      process.exit(1);
    }
    const bootReport = renderSources(
      [{ label: "shard 2", json: { suites: [] }, logTail: bootSummary }],
      { runId: "self-test", runUrl: "", sha: "self-test", commitMessage: "Lovable update" },
    );
    if (
      !bootReport.includes("results file with zero tests") ||
      !bootReport.includes("The Workers runtime failed to start") ||
      !bootReport.includes("PLATFORM-ORIGIN?")
    ) {
      console.error(
        "SELF-TEST FAILED — the zero-test report lost the summarized log or the PLATFORM-ORIGIN? hint.",
      );
      process.exit(1);
    }
    if (isPlatformOriginCommit("fix(e2e): serve on node")) {
      console.error("SELF-TEST FAILED — PLATFORM-ORIGIN? fired on a human commit.");
      process.exit(1);
    }

    // NEVER-SILENT LAW: a malformed results.json is (a) survivable as a source
    // and (b) renderable as a REPORTER ERROR when something does escape.
    const malformed = await readJson(MALFORMED_FIXTURE);
    if (malformed.json !== null || !malformed.error) {
      console.error("SELF-TEST FAILED — malformed results.json was not reported as unparseable.");
      process.exit(1);
    }
    const crash = renderCrash(new Error("boom while rendering"), meta, [
      "smoke: shell.spec.ts › drawer switcher",
    ]);
    for (const needle of [
      "REPORTER ERROR: boom while rendering",
      "## Best-effort failure list (titles only)",
      "- smoke: shell.spec.ts › drawer switcher",
      "- Commit: `",
    ]) {
      if (!crash.includes(needle)) {
        console.error(`SELF-TEST FAILED — crash report missing: ${needle}`);
        process.exit(1);
      }
    }

    // INC-100 — THE ATTEMPT LINE. A re-run whose artifacts could not overwrite
    // attempt 1's reads as an empty download; the header must name the attempt
    // so that emptiness is legible as a broken artifact contract rather than
    // "no tests ran". Fixture: the same wipeout shape, rendered on attempt 2.
    const attemptMeta: ReportMeta = {
      runId: "self-test",
      runUrl: "",
      sha: "self-test",
      attempt: "2",
    };
    const rerun = renderSources(
      [{ label: "shard 1", json: emptyJson, logTail: null, serverErrors: [], clientErrors: [] }],
      attemptMeta,
      new Map(),
    );
    // DEC-154 — a title carrying both a backslash and a pipe renders with both escaped.
    const cellNeedle = mdCell("a\\b|c");
    if (cellNeedle !== "a\\\\b\\|c") {
      console.error(`SELF-TEST FAILED — table cell not escaped: ${cellNeedle}`);
      process.exit(1);
    }
    for (const needle of ["- Attempt: 2", "- Passed: 0 · Skipped: 0 · Failed: 0"]) {
      if (!rerun.includes(needle)) {
        console.error(`SELF-TEST FAILED — re-run report missing: ${needle}`);
        process.exit(1);
      }
    }
    if (
      !renderGreen(attemptMeta).includes("- Attempt: 2") ||
      !renderCrash(new Error("boom"), attemptMeta, []).includes("- Attempt: 2") ||
      !renderGreen({ runId: "self-test", runUrl: "", sha: "self-test" }).includes("- Attempt: 1")
    ) {
      console.error("SELF-TEST FAILED — a rendered report did not name its attempt.");
      process.exit(1);
    }

    // DEC-030 — THE FLAKE SPLIT, in both directions. A `flaky` test (failed,
    // then passed on retry) must leave the failure list, appear in the Flake
    // ledger section, and produce exactly one ledger line; an ordinary red must
    // stay a failure. The fixture is the REAL captured results.json with the
    // first test's status flipped to `flaky` — the shape is not invented.
    const flakeJson = JSON.parse(JSON.stringify(fixture)) as PwJson;
    const firstTest = flakeJson.suites?.[0]?.specs?.[0]?.tests?.[0];
    if (!firstTest) {
      console.error("SELF-TEST FAILED — the captured fixture has no test to mark flaky.");
      process.exit(1);
    }
    const failuresBefore = collect(fixture).failures.length;
    // DEC-078 — the ledger line must be byte-identical with and without bodies:
    // captured from the first failed attempt as a failure BEFORE the flip.
    const firstFailure = collect(fixture).failures[0];
    firstTest.status = "flaky";
    const flakeCollected = collect(flakeJson);
    const flakeReport = render(flakeJson, {
      runId: "self-test",
      runUrl: "",
      sha: "self-test",
    });
    const lines = ledgerLines(
      flakeCollected.flaky,
      { runId: "self-test", runUrl: "", sha: "deadbeef" },
      new Date("2026-09-01T00:00:00Z"),
    );
    if (
      flakeCollected.flaky.length !== 1 ||
      flakeCollected.failures.length !== failuresBefore - 1 ||
      !flakeReport.includes("## Flake ledger (DEC-030)") ||
      !flakeReport.includes("FLAKY (passed on retry)") ||
      !flakeReport.includes("- Flaky (passed on retry, DEC-030, non-gating): 1") ||
      lines.length !== 1 ||
      !lines[0]?.startsWith("- 2026-09-01 · ") ||
      !lines[0]?.includes("commit `deadbeef`") ||
      // The ordinary red is untouched by the flake path.
      render(fixture, { runId: "self-test", runUrl: "", sha: "self-test" }).includes(
        "## Flake ledger (DEC-030)",
      )
    ) {
      console.error(
        "SELF-TEST FAILED — DEC-030 flake ledger did not record a retry-recovered test.",
      );
      process.exit(1);
    }

    // DEC-078 — FLAKY BODIES on the same flipped capture: the section exists,
    // sits after the Flake ledger, quotes the flipped test's first message line,
    // and the ledger line is byte-identical to the pre-DEC-078 form.
    const bodyStart = flakeReport.indexOf("## Flaky bodies (DEC-078)");
    const firstLine = (firstFailure?.message ?? "").split("\n")[0] ?? "";
    const expectedLedger = `- 2026-09-01 · \`${firstFailure?.project}\` · ${firstFailure?.title} · run self-test · commit \`deadbeef\` · ${firstLine}`;
    if (
      !firstFailure ||
      bodyStart < 0 ||
      bodyStart < flakeReport.indexOf("## Flake ledger (DEC-030)") ||
      !flakeReport.slice(bodyStart).includes(firstLine) ||
      lines[0] !== expectedLedger
    ) {
      console.error("SELF-TEST FAILED — DEC-078 flaky body missing, misplaced or ledger changed.");
      process.exit(1);
    }
    // DEC-177 — on a REAL capture whose first attempt printed two `[client-error]`
    // lines and one ordinary line, the flaky body carries exactly the two; the
    // ledger line stays the first message line; the capture above, whose stdout
    // is empty, carries no such block.
    const stdoutJson = JSON.parse(readFileSync(FLAKY_STDOUT_FIXTURE, "utf8")) as PwJson;
    const stdoutFlaky = collect(stdoutJson).flaky;
    const stdoutBody = stdoutFlaky[0]?.body ?? "";
    const blockAt = stdoutBody.indexOf("--- client errors of this attempt (DEC-177) ---");
    const printed = stdoutBody
      .slice(blockAt)
      .split("\n")
      .filter((line) => line.startsWith("[client-error]"));
    if (
      stdoutFlaky.length !== 1 ||
      blockAt < 0 ||
      printed.length !== 2 ||
      !printed[0]?.startsWith("[client-error] HTTP 429 POST /api/listings/identity") ||
      !printed[1]?.startsWith("[client-error] refused POST /api/listings/draft") ||
      stdoutBody.slice(blockAt).includes("an ordinary line") ||
      (stdoutFlaky[0]?.message ?? "").includes("[client-error]") ||
      (flakeCollected.flaky[0]?.body ?? "").includes("(DEC-177)")
    ) {
      console.error(
        "SELF-TEST FAILED — DEC-177 a flaky attempt's client errors not carried exactly.",
      );
      process.exit(1);
    }
    // INC-1175 — both directions: the spliced capture's first failure carries the sink's
    // refusal and is labelled, its second is not; the unspliced capture labels none.
    const sinkFailures = collect(stagingSinkSample()).failures;
    if (
      sinkFailures.length !== 2 ||
      !isStagingSinkFailure(sinkFailures[0] ?? { clientErrors: [] }) ||
      isStagingSinkFailure(sinkFailures[1] ?? { clientErrors: [] }) ||
      collect(fixture).failures.some(isStagingSinkFailure)
    ) {
      console.error("SELF-TEST FAILED — INC-1175 the STAGING-SINK label misread a failure.");
      process.exit(1);
    }
    // A second flip of 11 tests: 10 bodies, one "body omitted: cap" line.
    const capJson = JSON.parse(JSON.stringify(fixture)) as PwJson;
    const capTarget = collect(capJson).flaky.length;
    // The capture carries fewer than 11 reds: its first real spec is replayed
    // (copied, never authored) under the captured suite until 11 flaky exist.
    const capSuite = capJson.suites?.[0];
    while (capSuite && collect(capJson).flaky.length - capTarget < 11) {
      const spec = JSON.parse(JSON.stringify(capSuite.specs?.[0] ?? {}));
      for (const t of spec.tests ?? []) t.status = "flaky";
      if ((spec.tests ?? []).length === 0) break;
      capSuite.specs = [...(capSuite.specs ?? []), spec];
    }
    const capReport = render(capJson, { runId: "self-test", runUrl: "", sha: "self-test" });
    const capFlaky = collect(capJson).flaky.length;
    const omitted = capReport.split("\n").filter((l) => l.endsWith("body omitted: cap")).length;
    if (capFlaky < 11 || omitted !== capFlaky - FLAKY_BODY_CAP) {
      console.error(
        `SELF-TEST FAILED — DEC-078 cap: ${capFlaky} flaky, ${omitted} omitted (expected ${capFlaky - FLAKY_BODY_CAP}).`,
      );
      process.exit(1);
    }
    console.log(
      `DEC-078: flaky body rendered after the ledger; ledger line byte-identical; cap flip of ${capFlaky} rendered ${FLAKY_BODY_CAP} bodies + ${omitted} "body omitted: cap".`,
    );

    // DEC-078 part 2 — THE GREEN FORM CARRIES THE SECTIONS, on the same flipped
    // capture: "passed", the ledger, the bodies and the flipped test's first
    // message line, in that order; with no flakes, the count is 0 and no heading.
    const greenMeta: ReportMeta = { runId: "self-test", runUrl: "", sha: "self-test" };
    const greenFlaky = flakeCollected.flaky.map((f) => ({ ...f, source: SINGLE_SOURCE_LABEL }));
    const greenFlake = renderGreen(greenMeta, 0, greenFlaky, new Map());
    const gPassed = greenFlake.indexOf("passed");
    const gLedger = greenFlake.indexOf("## Flake ledger (DEC-030)");
    const gBodies = greenFlake.indexOf("## Flaky bodies (DEC-078)");
    const gLine = gBodies < 0 ? -1 : greenFlake.indexOf(firstLine, gBodies);
    const greenClean = renderGreen(greenMeta);
    if (
      !(gPassed >= 0 && gPassed < gLedger && gLedger < gBodies && gBodies < gLine) ||
      !greenFlake.includes("- Flaky (passed on retry, DEC-030, non-gating): 1") ||
      !greenClean.includes("non-gating): 0") ||
      // DEC-083/084 — a clean green form now carries the census and a11y
      // sections; it still carries no FLAKE section.
      greenClean.includes("## Flake") ||
      greenClean.includes("## Flaky")
    ) {
      console.error(
        "SELF-TEST FAILED — DEC-078 part 2 green form did not carry the flake sections.",
      );
      process.exit(1);
    }
    console.log(
      "DEC-078 part 2: green form carries passed → Flake ledger → Flaky bodies → the flipped first line; a clean green renders non-gating): 0 and no flake section.",
    );

    // DEC-059 — THE POST-TEST BAND, proved on the REAL captured shard-6 log tail
    // of run 34741970648: 75 passed, 10 skipped, 0 failed, and exit code 1 whose
    // only cause was `fetch failed` inside the teardown's `admin.deleteUser`.
    const postTestLog = readFileSync(POST_TEST_FIXTURE, "utf8");
    const postTest = grepPostTestErrors(postTestLog);
    const hasTeardownLine = postTest.some(
      (line) => line.includes("[e2e:teardown] failed to delete") && line.includes("fetch failed"),
    );
    const hasTrailingBlock =
      postTest.some((line) => line.includes("1 error was not a part of any test")) &&
      postTest.some((line) => line.trim() === "Error: Process completed with exit code 1.");
    // The band is POST-test: not one numbered test result may leak into it.
    const leakedTestLine = postTest.some((line) => TEST_RESULT_LINE.test(line));
    if (!hasTeardownLine || !hasTrailingBlock || leakedTestLine) {
      console.error(
        `SELF-TEST FAILED — DEC-059 post-test extraction: teardown line=${hasTeardownLine}, trailing Error: block=${hasTrailingBlock}, leaked test line=${leakedTestLine} (${postTest.length} line(s) from ${POST_TEST_FIXTURE}).`,
      );
      process.exit(1);
    }
    // INC-194 — the window opens at the FINAL summary line: a FAILING test's own
    // error block (printed in the failure summary, before it) is not swept in,
    // while a teardown line after the summary still is.
    const windowLog = [
      "  ✓  1 [mobile-360] › e2e/x.spec.ts:1:1 › a passing test (1.0s)",
      "  1) [mobile-360] › e2e/admin-translations-data.spec.ts:211:3 › TR-24 ─────",
      "    Error: entity stats never moved below 5",
      "      expect(received).toBeLessThan(expected)",
      "  1 failed",
      "    [mobile-360] › e2e/admin-translations-data.spec.ts:211:3 › TR-24",
      "  87 passed (6.0m)",
      "[e2e:teardown] deleted 58 user(s) owned by process 34753266967-2",
      "Error: Process completed with exit code 1.",
    ].join("\n");
    const windowBand = grepPostTestErrors(windowLog);
    const sweptOwnFailure = windowBand.some((line) =>
      line.includes("entity stats never moved below 5"),
    );
    const keptTeardown = windowBand.some((line) => line.includes("[e2e:teardown] deleted 58"));
    const keptExit = windowBand.some(
      (line) => line.trim() === "Error: Process completed with exit code 1.",
    );
    if (sweptOwnFailure || !keptTeardown || !keptExit) {
      console.error(
        `SELF-TEST FAILED — INC-194 post-test window: swept own failure=${sweptOwnFailure}, kept teardown=${keptTeardown}, kept exit=${keptExit} (${windowBand.length} line(s)).`,
      );
      process.exit(1);
    }

    const withoutBand = renderSources(
      [{ label: "shard 6", json: fixture, logTail: null, serverErrors: [], clientErrors: [] }],
      meta,
      contexts,
    );
    const withBand = renderSources(
      [
        {
          label: "shard 6",
          json: fixture,
          logTail: null,
          serverErrors: [],
          clientErrors: [],
          postTestErrors: postTest,
        },
      ],
      meta,
      contexts,
    );
    const failedLine = (report: string) =>
      report.split("\n").find((line) => line.startsWith("- Passed: ")) ?? "";
    if (
      !withBand.includes("## Post-test errors: shard 6") ||
      !withBand.includes("- Post-test errors (DEC-059, non-gating): shard 6") ||
      !withBand.includes("[e2e:teardown] failed to delete") ||
      !withBand.includes("Error: Process completed with exit code 1.") ||
      // Non-gating: the band changes no count, and its absence renders "none".
      failedLine(withBand) !== failedLine(withoutBand) ||
      !withoutBand.includes("- Post-test errors (DEC-059, non-gating): none") ||
      withoutBand.includes("## Post-test errors:") ||
      // The green form carries the warning count, in both directions.
      !renderGreen(meta, 3).includes("- Post-test warnings: 3") ||
      !renderGreen(meta).includes("- Post-test warnings: 0")
    ) {
      console.error("SELF-TEST FAILED — DEC-059 post-test band was not rendered as scoped.");
      process.exit(1);
    }

    // DEC-083 / DEC-084 — THE CENSUS AND THE A11Y LINE, from a REAL captured
    // local job log (import-security IG-1, posting-routes PR-10/13/14, a11y).
    {
      const log = redact(readFileSync(CENSUS_FIXTURE, "utf8"));
      const allow = parseSsrAllowlist(readFileSync(SSR_ALLOWLIST, "utf8"));
      const censusSource: Source = {
        label: "shard 3",
        json: null,
        logTail: null,
        ssrAll: allSsrLines(log),
        ssrNext: ssrNeighbours(log),
        a11yLines: grepA11y(log),
        a11yVerdicts: grepA11yVerdicts(log),
        logRead: true,
      };
      const rows = ssrCensus([censusSource], allow);
      const total = rows.reduce((sum, row) => sum + row.count, 0);
      const loud = rows.filter((row) => !row.quiet);
      const notFound = rows.find((row) => row.message === "listing not found");
      const green = renderGreen(meta, 0, [], new Map(), [censusSource], allow);
      const red = renderSources([censusSource], meta, new Map(), allow);
      const checks: [string, boolean][] = [
        ["54 [ssr-error] lines counted (no 20-line cap)", total === 54],
        ["27 rows", rows.length === 27],
        ["one off-allowlist row", loud.length === 1],
        ["listing not found ×2 is loud", notFound?.count === 2 && !notFound.quiet],
        // INC-398 — on this capture both "listing not found" lines were followed by
        // A11Y-2 (one in each project), the wizard walk that purged its seller's draft.
        [
          "INC-398 the lines off the allowlist name the test that finished next",
          notFound?.next?.["A11Y-2 wizard steps 1, 3 and 5 for a scratch seller"] === 2,
        ],
        [
          "INC-398 the section prints them, most first",
          green.includes(
            "- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): A11Y-2 wizard steps 1, 3 and 5 for a scratch seller ×2",
          ),
        ],
        [
          "INC-398 a quiet row carries none",
          rows.every((row) => !row.quiet || row.next === undefined),
        ],
        [
          "path, quotes and ANSI stripped from the key",
          rows.every(
            (r) => !/^\/|"/.test(r.message) && !r.message.includes(String.fromCharCode(27)),
          ),
        ],
        [
          "a quoted constraint on the allowlist is quiet",
          rows.some((r) => r.quiet && r.message.includes("check constraint")),
        ],
        [
          "green form carries the section",
          green.includes("## Server errors — census (DEC-083, non-gating)"),
        ],
        [
          "red form carries the section",
          red.includes("## Server errors — census (DEC-083, non-gating)"),
        ],
        [
          "quiet line",
          green.includes("Quiet (allowlisted): ") && green.includes("strings wrongFile ×2"),
        ],
        [
          "off-allowlist listing with a verbatim example",
          green.includes("### listing not found") &&
            green.includes("[ssr-error] /api/listings/draft listing not found"),
        ],
        [
          "a11y line in both forms",
          green.includes("## Accessibility (DEC-084)") &&
            red.includes("## Accessibility (DEC-084)"),
        ],
        [
          // The capture has the smoke's lines and no verdict line: every violation is gating whole.
          "a11y counts read, gating and allowed apart",
          green.includes("Gating — fails the run: 1 violation(s) on 1 page check(s)") &&
            green.includes(
              "- wizard-1 mobile-360: serious=1 critical=0 (no verdict line: gating whole)",
            ) &&
            green.includes("Allowed by an allowance line: 0 violation(s) on 0 page check(s)") &&
            green.includes("Clean page checks: 9 of 10"),
        ],
      ];
      // R1 (G20) — coverage: (a) one real log + one expected source without a log.
      const noLog: Source = { label: "shard 5", json: null, logTail: null, logRead: false };
      const gapped = renderGreen(meta, 0, [], new Map(), [censusSource, noLog], allow);
      checks.push(
        [
          "R1a census names the missing log",
          gapped.includes("Logs read: shard 3 · unavailable: shard 5") &&
            gapped.includes("`shard 5`: log unavailable.") &&
            !gapped.includes("No `[ssr-error]` lines"),
        ],
        ["R1a a11y never states zero with a gap", !gapped.includes("No `[a11y]` lines")],
      );
      // INC-973 — a lane whose backend never started uploads its redacted
      // start-failure lines; the report quotes them instead of a bare gap.
      // DEC-340 — the REAL local-backend-start-failure.txt of run 41966759770
      // (lane smoke, the planted failure; redacted as captured, never retyped):
      // the server's record with its PL/pgSQL CONTEXT frames follows the
      // Cause lines, and the report must show the frames.
      const startFailureLines = readFileSync(
        "scripts/fixtures/local-backend-start-failure.dec340.txt",
        "utf8",
      )
        .split("\n")
        .filter((line) => line.trim() !== "");
      const startFailed: Source = {
        label: "shard 7",
        json: null,
        logTail: null,
        logRead: false,
        startFailure: startFailureLines,
      };
      const startRed = renderSources([startFailed, noLog], meta, new Map(), []);
      const startQuiet = renderSources([noLog], meta, new Map(), []);
      checks.push(
        [
          "INC-973 a failed start's lines reach the report",
          startRed.includes("## Backend start failure (INC-973)") &&
            startRed.includes("Applying migration 20261105041444") &&
            startRed.includes("DEC-340 planted failure: the server record must show this stack") &&
            startRed.includes("`shard 7`"),
        ],
        [
          "DEC-340 the server record's CONTEXT frames reach the INC-973 section",
          startRed.includes("Server record (DEC-340, stream):") &&
            startRed.includes(
              "CONTEXT:  PL/pgSQL function dec340_planted_raise() line 3 at RAISE",
            ) &&
            startRed.includes('\tSQL statement "SELECT public.dec340_planted_raise()"') &&
            startRed.includes("\tPL/pgSQL function inline_code_block line 3 at PERFORM"),
        ],
        [
          "INC-973 no start-failure file keeps the bare gap",
          !startQuiet.includes("## Backend start failure") &&
            startQuiet.includes("Sources without results: shard 5"),
        ],
      );
      // INC-1101 — a lane that died before any test is named by its step. REAL step files, as the
      // lanes published them: lane 1 of run 43033934604 (ci-evidence 612e89e9c — the install step,
      // INFRA) and lane 5 of run 42587592780 (ci-evidence 44d29e7d8 — the proof lane's own step, a
      // code finding). No backend start has failed since DEC-313, so that shape is made by the real
      // tools: the workflow's own DEC-313 line, then step-failures.mjs naming a failed `backend`.
      const stepFile = async (path: string) =>
        readFileSync(path, "utf8")
          .split("\n")
          .filter((line) => line !== "");
      const installDied: Source = {
        label: "shard 1",
        json: null,
        logTail: null,
        logRead: false,
        stepFailure: await stepFile("scripts/fixtures/lane-step-failure.install.txt"),
      };
      const proofDied: Source = {
        label: "shard 2",
        json: null,
        logTail: null,
        logRead: false,
        stepFailure: await stepFile("scripts/fixtures/lane-step-failure.smoke.txt"),
      };
      const laneWorkflow = readFileSync(".github/workflows/local-backend-proof.yml", "utf8");
      const dec313 =
        /echo "(start failed before any migration ran[^"]*)" >> local-backend-failure\.txt/.exec(
          laneWorkflow,
        )?.[1] ?? "";
      const stepDir = join(tmpdir(), `inc-1101-${process.pid}`);
      const failureFile = join(stepDir, "local-backend-failure.txt");
      writeText(failureFile, `${dec313}\n`);
      spawnSync("node", ["scripts/ci/step-failures.mjs"], {
        env: {
          ...process.env,
          STEPS_JSON: JSON.stringify({ backend: { outcome: "failure" } }),
          RUNNER_TEMP: stepDir,
          FAILURE_FILE: failureFile,
        },
      });
      const backendLines = await stepFile(failureFile);
      const startDied: Source = {
        label: "shard 3",
        json: null,
        logTail: null,
        logRead: false,
        stepFailure: backendLines,
      };
      const applyDied: Source = {
        ...startDied,
        label: "shard 4",
        stepFailure: backendLines.filter((line) => !line.includes(BACKEND_START_LINE)),
      };
      const testsFailed: Source = {
        label: "smoke",
        json: jsonFile(FIXTURE),
        logTail: null,
      };
      const infraRed = renderSources([installDied, noLog], meta, new Map(), []);
      const proofRed = renderSources([proofDied], meta, new Map(), []);
      checks.push(
        [
          "INC-1101 an install death is INFRA in the head block and its section",
          infraRed.includes(
            "- Sources without results: shard 1 (INFRA: install-chromium-s-system-libraries), shard 5",
          ) &&
            infraRed.includes(
              "- Infrastructure: 1 lane(s) died before any test at install-chromium-s-system-libraries — E: Failed to fetch https://security.ubuntu.com/",
            ) &&
            infraRed.includes(
              "- Failed step: `install-chromium-s-system-libraries` (outcome failure) — E: Failed to fetch",
            ) &&
            infraRed.includes("- Class: **infrastructure** (INC-1101)"),
        ],
        [
          "INC-1101 a proof-lane death is named by its step and is not INFRA",
          proofRed.includes("- Sources without results: shard 2\n") &&
            !proofRed.includes("- Infrastructure:") &&
            !proofRed.includes("(INFRA:") &&
            proofRed.includes(
              "- Failed step: `smoke` (outcome failure) — (step smoke kept no output)",
            ),
        ],
        [
          "INC-1101 no step file keeps today's words",
          !startQuiet.includes("- Failed step:") &&
            !startQuiet.includes("- Infrastructure:") &&
            verdictClass([noLog]) === "TESTS",
        ],
        [
          "INC-1101 a backend death is INFRA only with DEC-313's start line",
          dec313 !== "" &&
            backendLines[1] === "Step backend: outcome failure" &&
            infraDeath(startDied)?.id === "backend" &&
            infraDeath(applyDied) === null,
        ],
        [
          "INC-1101 the verdict class: INFRA only when every red source died in infrastructure",
          verdictClass([installDied]) === "INFRA 1 install-chromium-s-system-libraries" &&
            verdictClass([installDied, startDied]) ===
              "INFRA 2 install-chromium-s-system-libraries,backend" &&
            verdictClass([installDied, proofDied]) === "TESTS" &&
            verdictClass([installDied, testsFailed]) === "TESTS",
        ],
        [
          "INC-1101 every INFRA step id is a step of the lane job",
          INFRA_STEP_IDS.every((id) =>
            laneWorkflow.split("\n").some((line) => line.trim() === `id: ${id}`),
          ),
        ],
      );
      // INC-1107 — the head's repeat-coverage line. The selection file is REAL (REPEAT_FIXTURE);
      // the two summary shapes are the workflow's own echo lines, filled in; the time-cap line is
      // repeat-cap.ts's own words.
      const realSelection = readFileSync(REPEAT_FIXTURE, "utf8");
      const repeatMeta = (repeatSelection: string | null): ReportMeta => ({
        ...meta,
        repeatSelection,
      });
      // The summary line is the plan's own (scripts/e2e-select.ts, INC-1333): two choices, filled
      // from the real selection's counts (38 of 1393 repeated, 5 of 53 and 0 of 60 specs, a budget
      // of 720 s at 4.7 s a test), the second repeating none.
      const choice = (repeated: number): RepeatChoice => ({
        each: 2,
        whole: [],
        byId: [],
        left: [],
        selected: 1393,
        repeated,
        seconds: repeated * 4.7,
        webkit: 0,
        serial: 0,
        atMedian: { tests: 0, specs: [] },
        direct: { taken: repeated > 0 ? 5 : 0, all: 53 },
        helper: { taken: 0, all: 60 },
      });
      const noneFits = repeatSummaryLine(choice(0), 720);
      const someFit = repeatSummaryLine(choice(38), 720);
      const realLine =
        "- Repeat: 38 of 1393 tests repeated — specs directly changed 5/53, importers of a changed helper 0/60; budget 720 s";
      const capped = `${realSelection}${TIME_CAP_LINE}e2e/a.spec.ts › A-1 [mobile-360]\n${TIME_CAP_LINE}e2e/a.spec.ts › A-1 [desktop-1280]\n`;
      const oneSource: Source = { label: "repeat", json: null, logTail: null };
      checks.push(
        [
          "INC-1107 the real selection reads as its counts",
          repeatLines(repeatMeta(realSelection)).join("\n") === realLine,
        ],
        [
          "INC-1107 the workflow's summary echo is the shape the reader parses",
          laneWorkflow.includes("scripts/e2e-select.ts --repeat-plan") &&
            repeatLines(repeatMeta(`${someFit}\n`)).join("\n") === realLine,
        ],
        [
          "INC-1107 selected but none fits: the workflow writes the counts, 0 repeated",
          repeatLines(repeatMeta(`- Not repeated: e2e/a.spec.ts (20 tests)\n${noneFits}\n`)).join(
            "\n",
          ) ===
            "- Repeat: 0 of 1393 tests repeated — specs directly changed 0/53, importers of a changed helper 0/60; budget 720 s" &&
            laneWorkflow.split('echo "- Repeat: nothing to repeat"').length === 2,
        ],
        [
          "INC-1107 the time cap's lines are counted in repeat-cap.ts's own words",
          readFileSync("scripts/ci/repeat-cap.ts", "utf8").includes(
            `\`${TIME_CAP_LINE}\${title}\\n\``,
          ) &&
            repeatLines(repeatMeta(capped)).join("\n") ===
              `${realLine}; the time cap left 2 test runs`,
        ],
        [
          "INC-1107 nothing selected, no file, no summary, an unparsed summary",
          repeatLines(repeatMeta("- Repeat: nothing to repeat\n")).join("\n") ===
            "- Repeat: nothing to repeat" &&
            repeatLines(repeatMeta(null)).join("\n") === "- Repeat: selection not written" &&
            repeatLines(repeatMeta("- Not repeated: e2e/a.spec.ts (20 tests)\n")).join("\n") ===
              "- Repeat: the selection holds no summary line; its first line: `- Not repeated: e2e/a.spec.ts (20 tests)`" &&
            repeatLines(repeatMeta("- Repeat: each two on both projects\n")).join("\n") ===
              "- Repeat: the selection's summary did not parse: `- Repeat: each two on both projects`",
        ],
        [
          "INC-1107 the line sits in the head only where the repeat lane is expected",
          renderGreen(repeatMeta(realSelection), 0, [], new Map(), [], allow).includes(
            `${realLine}\n`,
          ) &&
            renderSources([oneSource], repeatMeta(null), new Map(), []).includes(
              "- Repeat: selection not written\n",
            ) &&
            !renderGreen(meta, 0, [], new Map(), [], allow).includes("- Repeat:") &&
            !renderSources([oneSource], meta, new Map(), []).includes("- Repeat:") &&
            !renderLanesSkipped(repeatMeta(realSelection)).includes("- Repeat:"),
        ],
      );
      // (b) every expected log read, none carrying either tag: REAL captured
      // smoke log from the existing fixture tree (no [ssr-error]/[a11y] lines).
      const quietLog = redact(readFileSync("scripts/fixtures/e2e-log-boot-crash.log.txt", "utf8"));
      const quiet = [1, 2].map(
        (n): Source => ({
          label: `shard ${n}`,
          json: null,
          logTail: null,
          ssrAll: allSsrLines(quietLog),
          a11yLines: grepA11y(quietLog),
          a11yVerdicts: grepA11yVerdicts(quietLog),
          logRead: true,
        }),
      );
      const allRead = renderGreen(meta, 0, [], new Map(), quiet, allow);
      checks.push(
        [
          "R1b census: all N logs read",
          allRead.includes("Logs read: shard 1, shard 2 · unavailable: none") &&
            allRead.includes("No `[ssr-error]` lines in any source (all 2 logs read)."),
        ],
        [
          "R1b a11y: all N logs read",
          allRead.includes("No `[a11y]` lines in any source (all 2 logs read)."),
        ],
      );
      const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
      for (const [name, ok] of checks) if (ok && name.startsWith("R1")) console.log(`ok — ${name}`);
      if (failed.length > 0) {
        for (const line of selfTestFailureLines(failed, "DEC-083/084 census")) console.error(line);
        console.error(green);
        process.exit(1);
      }
    }

    // DEC-087 — the timing census, from a REAL captured results.json (a local
    // before-split shard 3/6 run, 98 tests, CI-T1).
    {
      const timingJson = jsonFile(TIMING_FIXTURE);
      const rows = testTimings(timingJson);
      const shard: Source = { label: "shard 1", json: timingJson, logTail: null };
      const gap: Source = { label: "shard 4", json: null, logTail: null };
      const section = timingSection([shard, gap]);
      const text = section.join("\n");
      const slowStart = section.indexOf("15 slowest tests:");
      const slowRows = section.slice(slowStart + 4).filter((l) => l.startsWith("| `"));
      const slowMs = slowRows.map((l) => Number(/\| ([\d.]+) s \|$/.exec(l)?.[1] ?? NaN));
      const fileRows = section
        .slice(0, slowStart)
        .filter((l) => l.startsWith("| `") && l.endsWith("| shard 1 |"));
      const fileTests = fileRows.reduce((n, l) => n + Number(l.split(" | ")[1]), 0);
      const meta0: ReportMeta = { runId: "self-test", runUrl: "", sha: "self-test" };
      const checks: [string, boolean][] = [
        ["T1 fixture has > 15 timed tests", rows.length > 15 && rows.every((r) => r.ms > 0)],
        ["T2 heading", text.includes("## Timing (DEC-087, non-gating)")],
        [
          "T3 coverage names the missing source",
          text.includes("Results read: shard 1 · unavailable: shard 4"),
        ],
        [
          "T4 wall time is stats.duration",
          text.includes(
            `| shard 1 | ${timingJson.stats?.startTime} | ${((timingJson.stats?.duration ?? 0) / 60_000).toFixed(1)} min |`,
          ),
        ],
        [
          "T5 exactly 15 slowest, descending",
          slowRows.length === 15 && slowMs.every((ms, i) => i === 0 || ms <= (slowMs[i - 1] ?? 0)),
        ],
        ["T6 file table accounts for every test", fileTests === rows.length],
        [
          "T7 both forms carry it",
          renderGreen(meta0, 0, [], new Map(), [shard]).includes("## Timing (DEC-087") &&
            renderSources([shard], meta0).includes("## Timing (DEC-087"),
        ],
        [
          "T8 no source → stated, not silent",
          timingSection([gap]).includes("No timing: no source carried a results.json."),
        ],
      ];
      const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
      if (failed.length > 0) {
        console.error(`SELF-TEST FAILED — DEC-087 timing: ${failed.join("; ")}`);
        console.error(text);
        process.exit(1);
      }
    }

    console.log(
      "Self-test OK: DEC-087 timing census (real local capture: wall time, per-file sums, 15 slowest, coverage gap, both forms), DEC-083 server-error census and DEC-084 a11y line (real local capture: 54 lines counted uncapped, one off-allowlist message named with the tests that finished next (INC-398), quiet line, both forms), DEC-059 post-test band (real shard-6 capture: the [e2e:teardown] fetch-failed line and the trailing Error: block extracted and rendered under 'Post-test errors: shard 6', no test line leaked, no count changed, green form names its warning count), DEC-030 flake ledger (flaky leaves the failure list, is rendered and ledgered; a clean red renders no ledger), INC-1175 STAGING-SINK label (the spliced capture's failure labelled, its sibling and the unspliced capture not), attempt line (INC-100), failures, quoted error-context, missing-context branch, source labels, crash quoting, redaction, all three artifact layouts, describe-nested titlePath matching, the [ssr-error] and [client-error] tag-greps, the containment fallback (switcher slug + its refusal of a foreign directory), the zero-test wipeout case (real empty capture), malformed-results survival, the REPORTER ERROR path, Playwright's exact output-directory name (INC-429: two real captures, two names computed by Playwright 1.58.1) and the flake ledger's one line per test, source and run (INC-495) and the errors outside any test, from the results file and from the log's summary, on both forms (INC-589: a real capture whose two tests passed and whose run exited 1) verified (real captured fixtures).",
    );

    return;
  }

  // DEC-030 — LEDGER-ONLY MODE. A run whose only anomaly was a retry-recovered
  // test is GREEN to Playwright, so the green branch would hide it. CI runs the
  // reporter once more with E2E_FLAKE_ONLY=1: it reads the same sources, appends
  // the flake ledger, and writes neither the evidence file nor the verdict.
  const flakeOnly = process.env["E2E_FLAKE_ONLY"] === "1";

  // DEC-375 (a) — a proven code tree skipped the lanes: no source exists, no ledger line is due.
  if (process.env["E2E_DOCS_ONLY"] === "1") {
    if (!flakeOnly) {
      writeText(OUT, renderLanesSkipped(meta));
      console.log(`Wrote ${OUT} (run ${meta.runId} ran no lanes: ${meta.lanes ?? ""}).`);
    }
    return;
  }

  // SHARDED RUNS: every source (smoke tier + six shards — DEC-029) uploads its own
  // results.json, so the reporter reads them ALL, labels each failure with its
  // source, and quotes the log tail of any source that produced no results.
  // DEC-078 part 2 — loaded ABOVE the green branch, so a green run reads the
  // same sources (and the same context index) the red path renders from.
  const dir = process.env["E2E_RESULTS_DIR"];
  const logsDir = process.env["E2E_LOGS_DIR"];
  const contextsDir = process.env["E2E_CONTEXT_DIR"];
  // DEC-023-B — OPTIONAL SOURCES. An id may carry a trailing `?` ("changed?"),
  // meaning: label and read it exactly like any other source WHEN it uploaded
  // results, and omit it silently when it did not. The changed-spec fast lane
  // skips cleanly on branches that touched no spec, and a skipped signal-only
  // lane must not render as a missing-source alarm. Required ids keep their
  // old behaviour: absence is still reported.
  const expected = (process.env["E2E_EXPECTED_SOURCES"] ?? "smoke,1,2,3,4,5,6")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => ({ id: s.replace(/\?$/, ""), optional: s.endsWith("?") }));
  // INC-1107 — read outside the source loop: a repeat lane that repeated nothing uploads no results.
  if (expected.some((source) => source.id === "repeat"))
    meta.repeatSelection = logsDir
      ? await readLog(`${logsDir}/e2e-log-repeat/${REPEAT_SELECTION_FILE}`)
      : null;

  const sources: Source[] = [];
  let found = 0;
  // cursor-ci-speed — the numbered lanes' results, for their measured spread and the run's weights.
  const laneResults = new Map<number, unknown>();

  if (dir) {
    for (const { id, optional } of expected) {
      const parsed = await readJson(`${dir}/e2e-results-${id}/results.json`);
      if (/^\d+$/.test(id)) laneResults.set(Number(id), parsed.json);
      if (optional && !parsed.json && !parsed.error) continue;
      // INC-086: "found" means USABLE results (>= 1 recorded test), so the
      // console line cannot claim a source reported when it reported nothing.
      if (parsed.json && countTests(parsed.json) > 0) found += 1;

      // DEC-018: the log is read for EVERY source, not only for sources that
      // produced no results — `[ssr-error]` lines matter most next to a
      // failure that DID get recorded.
      const log = logsDir ? await readLog(`${logsDir}/e2e-log-${id}/${id}.log`) : null;
      // INC-973: when the backend never started there is no lane log at all; the
      // lane then uploads its redacted start-failure lines beside it.
      const startFailureText = logsDir
        ? await readLog(`${logsDir}/e2e-log-${id}/local-backend-start-failure.txt`)
        : null;
      // INC-1101: the lane's step file (redacted by the lane), redacted again here.
      const stepFailureText = logsDir
        ? await readLog(`${logsDir}/e2e-log-${id}/local-backend-step-failure.txt`)
        : null;
      // INC-088: error lines from the WHOLE log first, then the final 10 —
      // never a bare tail, which quotes the noise and hides the cause.
      const tail = summarizeLog(log);

      sources.push({
        label: sourceLabel(`e2e-results-${id}`),
        json: parsed.json,
        // INC-086: a zero-test source needs its log tail too, so it is kept for
        // every source and only rendered where a source has no usable results.
        logTail: parsed.error ?? tail,
        serverErrors: grepSsrErrors(log),
        clientErrors: grepClientErrors(log),
        // DEC-059: teardown/exit errors live outside every test; extracted here.
        postTestErrors: grepPostTestErrors(log),
        // DEC-083 — uncapped, for counting; DEC-084 — the a11y summary lines.
        ssrAll: allSsrLines(log),
        // INC-398 — which tests finished next after each server line.
        ssrNext: ssrNeighbours(log),
        a11yLines: grepA11y(log),
        // INC-1464 — the crawl's verdict on each page check (the smoke's has none: gating whole).
        a11yVerdicts: grepA11yVerdicts(log),
        a11yNodes: grepA11yNodes(log),
        logRead: log !== null,
        // INC-589 — the log's own count of errors outside any test.
        outsideSummary: outsideSummaryCount(log),
        // INC-973 — the redacted start-failure lines, when the lane uploaded them.
        startFailure: startFailureText
          ? startFailureText.split("\n").filter((line) => line.trim() !== "")
          : undefined,
        stepFailure: stepFailureText
          ? redact(stepFailureText)
              .split("\n")
              .filter((line) => line !== "")
          : undefined,
      });
    }
  } else {
    const path = process.env["E2E_RESULTS_JSON"] ?? "test-results/results.json";
    const parsed = await readJson(path);
    if (parsed.json && countTests(parsed.json) > 0) found += 1;
    sources.push({
      label: SINGLE_SOURCE_LABEL,
      json: parsed.json,
      logTail: parsed.error,
      serverErrors: [],
      clientErrors: [],
    });
  }

  // DEC-083 — the allowlist is read on every run; a missing file is an empty list
  // (every message then shows as off-list), never a crash.
  const ssrAllowlist = parseSsrAllowlist(
    textOr(process.env["E2E_SSR_ALLOWLIST"] ?? SSR_ALLOWLIST, ""),
  );

  const contexts =
    contextsDir && !flakeOnly ? collectContextFiles(contextsDir) : new Map<string, string>();
  if (contextsDir && !flakeOnly && contexts.size === 0)
    reportEmptySearch(contextsDir, "context download");

  // DEC-030 — every source's flaky tests, labelled by source. One list feeds the
  // green report, the ledger pass and both verdict writers.
  const allFlaky = sources.flatMap((s) =>
    s.json ? collect(s.json).flaky.map((f) => ({ ...f, source: s.label })) : [],
  );

  // cursor-ci-speed (ruling 1, decision 3) — the measured spread is a finding line in the evidence
  // and the run's summary, never a verdict; only where the run expected the numbered lanes.
  if (laneResults.size === NUMBERED_LANES && !flakeOnly) {
    meta.measuredSpread = measuredSpreadLine(measuredSeconds(laneResults));
    const summary = process.env["GITHUB_STEP_SUMMARY"];
    if (summary) appendFileSync(summary, `${meta.measuredSpread}\n`);
  }

  if (process.env["E2E_GREEN"] === "1" && !flakeOnly) {
    // cursor-ci-speed — a green run whose numbered lanes all recorded results publishes its weights.
    const outcome = runWeights(laneResults, Number(meta.runId), true);
    const weightsPath = process.env["E2E_LANE_WEIGHTS_PATH"] ?? WEIGHTS_EVIDENCE;
    if ("weights" in outcome) {
      writeText(weightsPath, `${JSON.stringify(outcome.weights, null, 2)}\n`);
      console.log(`Lane weights: run ${meta.runId}'s written to ${weightsPath}.`);
    } else {
      console.log(`Lane weights: none written (${outcome.reason}).`);
    }
    // DEC-059 — a green run counts its post-test warnings from the same logs the
    // red path greps, so a cleanup that could not reach Supabase is still named.
    let postTestWarnings = 0;
    if (logsDir) {
      for (const { id } of expected) {
        const log = await readLog(`${logsDir}/e2e-log-${id}/${id}.log`);
        postTestWarnings += grepPostTestErrors(log).length;
      }
    }
    // DEC-078 part 2 — the green report carries the flake ledger and bodies.
    writeText(OUT, renderGreen(meta, postTestWarnings, allFlaky, contexts, sources, ssrAllowlist));
    // DEC-028 — a green run still publishes its verdict, so a consumer never
    // has to treat a missing verdict file as "probably green". The flaky count
    // is the real one (DEC-078 part 2).
    const greenVerdict = process.env["E2E_VERDICT_PATH"];
    if (greenVerdict) writeText(greenVerdict, `gating=0\nsilent=0\nflaky=${allFlaky.length}\n`);
    console.log(
      `Wrote ${OUT} (green run ${meta.runId}, ${postTestWarnings} post-test warning line(s), ${allFlaky.length} flaky, ${contexts.size} context file(s) found).`,
    );
    return;
  }

  if (!flakeOnly) {
    writeText(OUT, renderSources(sources, meta, contexts, ssrAllowlist));
    console.log(
      `Wrote ${OUT} (${found}/${sources.length} source(s) with usable results, ${contexts.size} context file(s) found).`,
    );
    // INC-1101 — the class the Verdict step names in its error (DEC-028: never its exit).
    // INC-1175 — a second line names the STAGING-SINK failures; ci.yml reads the first line only.
    const classPath = process.env["E2E_VERDICT_CLASS_PATH"];
    if (classPath) {
      const verdict = verdictClass(sources);
      const sink = stagingSinkLine(sources);
      writeText(classPath, sink === null ? `${verdict}\n` : `${verdict}\n${sink}\n`);
      console.log(`Verdict class: ${verdict}${sink === null ? "" : ` · ${sink}`} (${classPath}).`);
    }
  }

  // DEC-030 — THE FLAKE LEDGER. Every test that failed then passed on retry
  // gets one appended line in docs/tracking/flake-ledger.md ([skip ci] path),
  // so "it passed eventually" is a tracked event and never a silent one.
  const ledgerPath = process.env["E2E_FLAKE_LEDGER"] ?? "docs/tracking/flake-ledger.md";
  if (allFlaky.length > 0) {
    const existing = textOr(ledgerPath, FLAKE_LEDGER_HEADER);
    const body = existing.endsWith("\n") ? existing : `${existing}\n`;
    const fresh = newLedgerLines(existing, ledgerLines(allFlaky, meta));
    if (fresh.length > 0) writeText(ledgerPath, `${body}${fresh.join("\n")}\n`);
    console.log(
      `Flake ledger: appended ${fresh.length} line(s) to ${ledgerPath}; ${allFlaky.length - fresh.length} already there for this run (INC-495).`,
    );
  }

  // DEC-028 — THE VERDICT FILE. The nightly and the flake check decide their
  // heartbeat from THIS, not from the raw Playwright exit code. `gating=` is
  // the only field a verdict may read; every failure gates (INC-1148).
  const verdictPath = flakeOnly ? undefined : process.env["E2E_VERDICT_PATH"];
  if (verdictPath) {
    const all = sources.flatMap((s) => (s.json ? collect(s.json).failures : []));
    // A source that produced no results at all gates on its own: the runner
    // died (law F4).
    const silentSources = sources.filter((s) => !s.json || countTests(s.json) === 0).length;
    const gatingCount = all.length + silentSources;
    writeText(
      verdictPath,
      `gating=${gatingCount}\nsilent=${silentSources}\nflaky=${allFlaky.length}\n`,
    );
    console.log(
      `Verdict: gating=${gatingCount} silent=${silentSources} flaky=${allFlaky.length} (${verdictPath}).`,
    );
  }
}

/**
 * THE WRAPPER (INC-084e). Whatever happens inside `main`, this file gets
 * written and the process exit code tells the truth. Self-test failures keep
 * their own `process.exit(1)` path (they must not overwrite the live report).
 */
if (import.meta.main) {
  try {
    await main();
  } catch (error) {
    const meta = {
      runId: process.env["GITHUB_RUN_ID"] ?? "local",
      runUrl: process.env["E2E_RUN_URL"] ?? "",
      sha: process.env["GITHUB_SHA"] ?? "local",
      attempt: process.env["GITHUB_RUN_ATTEMPT"] ?? "1",
    };
    let titles: string[] = [];
    try {
      titles = await rescueTitles(process.env["E2E_RESULTS_DIR"]);
    } catch {
      /* the rescue pass is best-effort by definition */
    }
    try {
      writeText(OUT, renderCrash(error, meta, titles));
      console.error(`REPORTER ERROR written to ${OUT}.`);
    } catch (writeError) {
      console.error("REPORTER ERROR could not be written:", writeError);
    }
    console.error(error);
    process.exit(1);
  }
}
