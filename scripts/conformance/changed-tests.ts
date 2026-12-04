import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * INC-1306 (cursor bundle 8a, fix 3b) — A TEST THAT PASSES WARM AND FAILS ALONE DOES NOT REACH
 * DEV. The component job runs the whole suite once, warm: a test file that leans on a module
 * another file loaded first passes there and fails alone. So the job's step "Changed test files,
 * each alone" runs every test file the push changes in its own process:
 *   `bun scripts/conformance/changed-tests.ts base` — prints the base it compares with, or fails
 *     loudly when there is none to read, never skips: on a push, dev's previous head
 *     (`CHANGED_BASE`, never the zero commit of a new branch); on a pull request, the commit its
 *     merge is built on (below);
 *   `bun scripts/conformance/changed-tests.ts run` — the test files changed against that base
 *     (the step fetched it), each by `vitest run <file>`; a file that fails alone fails the job,
 *     and the step's time is printed.
 *
 * INC-1476 (cursor stage2-a1) — A PULL REQUEST'S CHANGES ARE READ AGAINST THE COMMIT ITS MERGE IS
 * BUILT ON. A pull request's run checks out GitHub's merge commit, built on dev's head of the hour;
 * the event's recorded base (`pull_request.base.sha`) is where the pull request was opened and does
 * not move when dev does. Read against it, the step ran every test file dev had gained since — 254
 * files for a lane that changed six (run 47233734833), and the job was cut at its ceiling. So on a
 * pull request the base is the merge commit's first parent, read from the commit itself (the
 * checkout is one commit deep, and a commit names its parents), and its second parent must be the
 * pull request's head (`PR_HEAD`): a checkout that is not that merge fails loudly.
 * Read by CF-ALONE-1…5 (changed-tests.test.ts) and the component job of .github/workflows/ci.yml;
 * the workflows' census of the recorded base is CF-EVB-1…2 (event-base.test.ts).
 */

/** The test files vitest runs (vitest.config.ts `include`). */
const TEST_FILE = /^(?:src\/.+\.test\.tsx?|scripts\/.+\.test\.ts)$/;

export type Base = { base: string } | { problem: string };

/** The base a push compares with, or the loud reason there is none. */
export function baseOf(value: string | undefined): Base {
  const base = (value ?? "").trim();
  if (!/^[0-9a-f]{40}$/.test(base))
    return {
      problem: `CHANGED_BASE is not a commit (“${base}”): the changed files cannot be read`,
    };
  if (/^0+$/.test(base))
    return { problem: "CHANGED_BASE is the zero commit (a new branch): no previous head to read" };
  return { base };
}

/** A commit's parents, from its raw text (`git cat-file -p <commit>`): its header's `parent` lines, in order. */
export function parentsOf(commitText: string): string[] {
  const header = commitText.split("\n\n")[0] ?? "";
  return header.split("\n").flatMap((line) => {
    const parent = /^parent ([0-9a-f]{40})$/.exec(line)?.[1];
    return parent ? [parent] : [];
  });
}

/** The base a pull request's merge commit compares with: its first parent, when its second is the head. */
export function pullRequestBase(commitText: string, head: string | undefined): Base {
  const pull = (head ?? "").trim();
  if (!/^[0-9a-f]{40}$/.test(pull))
    return {
      problem: `PR_HEAD is not a commit (“${pull}”): the pull request's head cannot be read`,
    };
  const parents = parentsOf(commitText);
  if (parents.length !== 2 || parents[1] !== pull)
    return {
      problem: `the checkout is not the pull request's merge commit: its parents are “${parents.join(", ")}”, the pull request's head is ${pull}`,
    };
  return { base: parents[0] ?? "" };
}

/** The base this run compares with: a pull request's merge commit's first parent, or dev's previous head on a push. */
export function resolveBase(
  env: Readonly<Record<string, string | undefined>>,
  readHead: () => string,
): Base {
  if (env.GITHUB_EVENT_NAME === "pull_request") return pullRequestBase(readHead(), env.PR_HEAD);
  if (env.GITHUB_EVENT_NAME === "push") return baseOf(env.CHANGED_BASE);
  return {
    problem: `GITHUB_EVENT_NAME is “${env.GITHUB_EVENT_NAME ?? ""}”: the changed files are read for a push or a pull request`,
  };
}

/** The changed paths that are test files vitest runs and still exist, in a stable order. */
export function changedTestFiles(paths: readonly string[], exists: (path: string) => boolean) {
  return [...new Set(paths.map((path) => path.trim()))]
    .filter((path) => TEST_FILE.test(path) && exists(path))
    .sort();
}

function fail(message: string): never {
  console.error(`::error::changed tests alone (INC-1306): ${message}`);
  process.exit(1);
}

/** The test files changed between `base` and HEAD in `cwd` (the step's checkout by default). */
export function changedAgainst(base: string, cwd?: string): Base & { files?: string[] } {
  const diff = spawnSync("git", ["diff", "--name-only", "--diff-filter=d", base, "HEAD"], {
    encoding: "utf8",
    cwd,
  });
  if (diff.status !== 0)
    return { problem: `git diff against ${base} failed: ${diff.stderr.trim()}` };
  const exists = (path: string) => existsSync(cwd ? join(cwd, path) : path);
  return { base, files: changedTestFiles(diff.stdout.split("\n").filter(Boolean), exists) };
}

/** HEAD's raw commit text, which names its parents even in a one-commit-deep checkout. */
function headText(): string {
  const read = spawnSync("git", ["cat-file", "-p", "HEAD"], { encoding: "utf8" });
  if (read.status !== 0) fail(`git cat-file -p HEAD failed: ${read.stderr.trim()}`);
  return read.stdout;
}

function main(mode: string | undefined): void {
  const read = resolveBase(process.env, headText);
  if ("problem" in read) fail(read.problem);
  if (mode === "base") {
    console.log(read.base);
    return;
  }
  if (mode !== "run") fail(`unknown mode “${mode ?? ""}”: base or run`);
  const changed = changedAgainst(read.base);
  if ("problem" in changed) fail(changed.problem);
  const files = changed.files ?? [];
  console.log(`changed tests alone: ${files.length} test file(s) changed against ${read.base}`);
  const began = Date.now();
  const failed: string[] = [];
  for (const file of files) {
    const started = Date.now();
    const run = spawnSync("bunx", ["vitest", "run", file], { stdio: "inherit" });
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    console.log(
      `changed tests alone: ${file} ${run.status === 0 ? "passed" : "FAILED"} (${seconds} s)`,
    );
    if (run.status !== 0) failed.push(file);
  }
  console.log(
    `changed tests alone: ${files.length} file(s) in ${((Date.now() - began) / 1000).toFixed(1)} s`,
  );
  if (failed.length > 0) fail(`failed alone: ${failed.join(", ")}`);
}

if (import.meta.main) main(process.argv[2]);
