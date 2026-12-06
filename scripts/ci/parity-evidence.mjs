#!/usr/bin/env node
// INC-1459 (Stage 2, pull request B, part 1) — THE PARITY SMOKE'S FAILURE FILE QUOTES ITS SERVER.
// The nightly's Cloudflare parity job serves the app with a process it started (wrangler dev, under
// Playwright's web server). When the job fails, "Keep the parity failure's error lines"
// (.github/workflows/nightly-e2e.yml) runs this on the smoke log and on the log files wrangler wrote,
// and writes parity-evidence/parity-failure.md, which the status job reads into the night's failure
// file (nightly-last-failure.md). One script cuts the parity failure's evidence (INC-1402's cut, kept
// as it was, and INC-1459's second half):
//   1. the smoke log's error lines — a count and the first SMOKE_LINES, each cut at LINE_CHARS,
//      colour codes removed — or, in words, that the smoke log does not exist;
//   2. for each file wrangler wrote, named: its error lines (a count and the first WRANGLER_ERRORS),
//      then its last WRANGLER_TAIL lines — or, in words, that wrangler wrote none.
// A log is never echoed whole. Plain Node, no packages, no directory walk (CF-ADOPT-1): the workflow
// passes wrangler's files by the shell's glob, and a glob that matched nothing arrives as a path that
// does not exist.
// Usage: node scripts/ci/parity-evidence.mjs <smoke-log> <evidence-file> [<wrangler-log> …]
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { pathToFileURL } from "node:url";

export const SMOKE_LINES = 60;
export const WRANGLER_ERRORS = 40;
export const WRANGLER_TAIL = 40;
export const LINE_CHARS = 300;

/** A colour code: what a terminal log carries and a failure file must not. */
const COLOUR_CODES = /\x1b\[[0-9;]*m/g;

/** The smoke log's error lines: the form INC-1402's inline step cut (Playwright's own words). */
const SMOKE_ERROR = /(^|\s)(Error|TimeoutError)\b|::error::|^\s+[0-9]+\) |✘|failed|refused/;

/** Wrangler's own words for a failure: its level word, an error class, the runtime's refusals. */
const WRANGLER_ERROR =
  /\[ERROR\]|\b(?:error|ERROR|[A-Za-z]+Error|Uncaught|Unhandled|fatal|FATAL|EADDRINUSE|ECONNREFUSED|ECONNRESET|ETIMEDOUT)\b|✘|\bfailed\b|\brefused\b|\bcrash(?:ed)?\b/;

/** The lines of a log, colour codes removed; the final newline is not a line. */
function linesOf(text) {
  const lines = text.replace(COLOUR_CODES, "").split(/\r?\n/);
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/** A line is matched whole, then shown cut at LINE_CHARS (the step's order: match, then cut). */
const indented = (lines) => lines.map((line) => `    ${line.slice(0, LINE_CHARS)}`);

/** The smoke log's section, or the words that there is none (`text` null). */
export function smokeSection(text) {
  if (text === null)
    return [
      "- No smoke log: the job ended before the smoke tier wrote one (a build or a verification step failed).",
    ];
  const errors = linesOf(text).filter((line) => SMOKE_ERROR.test(line));
  return [
    `- Error lines in the smoke log: ${errors.length} (the first ${SMOKE_LINES} follow)`,
    "",
    ...indented(errors.slice(0, SMOKE_LINES)),
  ];
}

/** One wrangler log file's section: its error lines, then its last lines. */
export function wranglerSection(name, text) {
  const all = linesOf(text);
  const errors = all.filter((line) => WRANGLER_ERROR.test(line));
  return [
    `- Wrangler's own log \`${name}\`: ${all.length} line(s); error lines: ${errors.length} (the first ${WRANGLER_ERRORS} follow)`,
    "",
    ...indented(errors.slice(0, WRANGLER_ERRORS)),
    "",
    `- Last ${Math.min(WRANGLER_TAIL, all.length)} line(s) of \`${name}\`:`,
    "",
    ...indented(all.slice(-WRANGLER_TAIL)),
  ];
}

/**
 * The evidence file's lines. `smoke` is the smoke log's text, or null when there is none; `wrangler`
 * holds one `{ name, text }` per file wrangler wrote (an empty list: it wrote none).
 */
export function parityEvidence(smoke, wrangler) {
  const out = smokeSection(smoke);
  out.push("");
  if (wrangler.length === 0) {
    out.push(
      "- No wrangler log: wrangler wrote no file in its log directory (the server never started, or it wrote none).",
    );
    return out;
  }
  wrangler.forEach(({ name, text }, index) => {
    if (index > 0) out.push("");
    out.push(...wranglerSection(name, text));
  });
  return out;
}

/** The text of a file the workflow named, or null when there is no such file (an unmatched glob). */
function readIfFile(path) {
  if (!existsSync(path) || !statSync(path).isFile()) return null;
  return readFileSync(path, "utf8");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [smokePath, evidencePath, ...wranglerPaths] = process.argv.slice(2);
  if (!smokePath || !evidencePath) {
    console.error("usage: parity-evidence.mjs <smoke-log> <evidence-file> [<wrangler-log> …]");
    process.exit(2);
  }
  const wrangler = [];
  for (const path of wranglerPaths) {
    const text = readIfFile(path);
    if (text !== null) wrangler.push({ name: basename(path), text });
  }
  mkdirSync(dirname(evidencePath), { recursive: true });
  writeFileSync(evidencePath, parityEvidence(readIfFile(smokePath), wrangler).join("\n") + "\n");
  console.log(
    `Parity evidence: smoke log ${readIfFile(smokePath) === null ? "absent" : "read"}, ${wrangler.length} wrangler log file(s)`,
  );
}
