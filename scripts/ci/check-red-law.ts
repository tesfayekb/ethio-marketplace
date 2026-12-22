/**
 * INC-1681 (cursor-rules-4, DEC-712) — CI COUNTS A CURSOR BRANCH'S RED PUSHES (rule 00, THE RED LAW
 * (2): after a push whose CI is red you make at most one fix push; a second red push is a STOP).
 * ci.yml's job `red-law` runs this script on a pull request: it reads the completed runs of ci.yml
 * on the head branch from the Actions API (as data) and counts the commits, strictly after the
 * RESET POINT on the head's first-parent history, whose newest decisive run (`success` or `failure`)
 * ended `failure`. A count of FIX_PUSHES + 1 fails the job. The job runs this script, and all it
 * imports, from a worktree of the BASE the pull request is judged against (INC-1697, DEC-714), so
 * nothing of the pull request runs.
 *
 * THE RESET POINT is the newest commit of that history that ADDS `docs/governance/briefs/<stem>.md`,
 * `docs/governance/briefs/<stem>-ruling-<n>.md` or `docs/governance/reports/<stem>.stop-<n>.md`
 * (the stems are `reportStems`, the push judge's own names for a lane's report); with none, the
 * branch's first commit of its own (the oldest commit of the history that `origin/<base>` does not
 * hold). A head that adds one of those files is its own reset point, so a push that carries a stop
 * report always passes. Anywhere else — a push event, a branch of another prefix — the script says
 * so and passes without asking git or the API. An answer that cannot be read, a request that fails
 * or a git read that fails fails the job with its reason, never a silent pass.
 *
 *   REPO=<owner/repo> EVENT_NAME=<event> HEAD_REF=<branch> HEAD_SHA=<sha> BASE_REF=<branch> \
 *     GH_TOKEN=… bun scripts/ci/check-red-law.ts
 *
 * Guard: scripts/ci/check-red-law.test.ts (CF-REDLAW-1…6).
 */
import { spawnSync } from "node:child_process";
import { reportStems } from "../../.cursor/hooks/judge-git";
import { errorText } from "../../src/lib/error-text";

/** THE RED LAW (2): the fix pushes allowed after a red push; one red push more fails the job. */
export const FIX_PUSHES = 1;
/** The head-branch prefixes judged; a later executor's prefix is one more entry (and its stems in judge-git.ts). */
export const JUDGED_PREFIXES: readonly string[] = ["cursor/"];
export const CI_WORKFLOW = "ci.yml";
export const NOT_JUDGED = "not a cursor/… pull request: nothing to judge";
/** The Actions API's page size, and how many pages are read before the list is called too long. */
export const PER_PAGE = 100;
export const MAX_PAGES = 20;
export const BRIEFS = "docs/governance/briefs/";
export const REPORTS = "docs/governance/reports/";

/** The facts of a run that decide the count. */
export type CiRun = {
  id: number;
  head_sha: string;
  status: string;
  conclusion: string | null;
  created_at: string;
  run_attempt: number;
};
/** A read of git or of the API: its text, or the reason it failed. */
export type Read = { ok: true; text: string } | { ok: false; why: string };
export type Where = {
  repo: string;
  event: string;
  headRef: string;
  headSha: string;
  baseRef: string;
};
/** What the judge touches outside itself: the repository, and the Actions API's runs list. */
export type Io = { git: (args: string[]) => Read; read: (path: string) => Read };
export type Answer = { ok: boolean; message: string };
/** A commit of the head's first-parent history and the paths it adds under the briefs and reports. */
export type Added = { sha: string; paths: string[] };

const SHA = /^[0-9a-f]{40}$/;
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const BRANCH = /^[A-Za-z0-9._/-]+$/;
const short = (sha: string): string => sha.slice(0, 7);
const fail = (message: string): Answer => ({ ok: false, message });

/** The API's answer as the runs it holds, or null when it is not that shape (narrowed, never cast). */
export function parseRuns(text: string): CiRun[] | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (!Array.isArray(value)) return null;
  const runs: CiRun[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) return null;
    const id = Reflect.get(item, "id");
    const sha = Reflect.get(item, "head_sha");
    const status = Reflect.get(item, "status");
    const conclusion = Reflect.get(item, "conclusion");
    const created = Reflect.get(item, "created_at");
    const attempt = Reflect.get(item, "run_attempt");
    if (typeof id !== "number" || !Number.isSafeInteger(id)) return null;
    if (typeof sha !== "string" || !SHA.test(sha)) return null;
    if (typeof status !== "string") return null;
    if (conclusion !== null && typeof conclusion !== "string") return null;
    if (typeof created !== "string" || !Number.isFinite(Date.parse(created))) return null;
    if (typeof attempt !== "number" || !Number.isSafeInteger(attempt) || attempt < 1) return null;
    runs.push({ id, head_sha: sha, status, conclusion, created_at: created, run_attempt: attempt });
  }
  return runs;
}

/** Whether `path` is a file whose addition starts the count again for a lane of these stems. */
export function isResetFile(path: string, stems: readonly string[]): boolean {
  const numbered = (rest: string) => /^\d+\.md$/.test(rest);
  if (path.startsWith(BRIEFS)) {
    const name = path.slice(BRIEFS.length);
    const ruling = "-ruling-";
    return stems.some(
      (stem) =>
        name === `${stem}.md` ||
        (name.startsWith(`${stem}${ruling}`) && numbered(name.slice(stem.length + ruling.length))),
    );
  }
  if (path.startsWith(REPORTS)) {
    const name = path.slice(REPORTS.length);
    const stop = ".stop-";
    return stems.some(
      (stem) =>
        name.startsWith(`${stem}${stop}`) && numbered(name.slice(stem.length + stop.length)),
    );
  }
  return false;
}

/** `git log --first-parent --diff-filter=A --name-only --format=%x01%H` as rows, or null when malformed. */
export function parseAdded(text: string): Added[] | null {
  const rows: Added[] = [];
  for (const chunk of text.split("\u0001")) {
    if (chunk.trim() === "") continue;
    const [first = "", ...rest] = chunk.split("\n");
    const sha = first.trim();
    if (!SHA.test(sha)) return null;
    rows.push({ sha, paths: rest.map((line) => line.trim()).filter((line) => line !== "") });
  }
  return rows;
}

/** The newest commit (rows run newest first) that adds one of the lane's reset files, or null. */
export function resetPoint(added: readonly Added[], stems: readonly string[]): string | null {
  for (const row of added) if (row.paths.some((path) => isResetFile(path, stems))) return row.sha;
  return null;
}

/** The oldest commit of the chain (newest first) that is the branch's own, or null when none is. */
export function firstOwnCommit(chain: readonly string[], own: ReadonlySet<string>): string | null {
  for (let at = chain.length - 1; at >= 0; at -= 1) {
    const sha = chain[at];
    if (sha !== undefined && own.has(sha)) return sha;
  }
  return null;
}

/** The commits of the chain strictly after `reset` (newest first), or null when it is not on the chain. */
export function windowAfter(chain: readonly string[], reset: string): string[] | null {
  const at = chain.indexOf(reset);
  return at === -1 ? null : chain.slice(0, at);
}

const newerThan = (a: CiRun, b: CiRun): boolean =>
  (Date.parse(a.created_at) - Date.parse(b.created_at) ||
    a.run_attempt - b.run_attempt ||
    a.id - b.id) > 0;

/**
 * The red pushes: of each commit of the window (newest first) the newest completed run that ended
 * `success` or `failure` decides, and the commit counts when that run failed. `cancelled`,
 * `skipped`, `startup_failure` and the like never count, and never hide a failure; a commit off the
 * window never counts; two runs of one commit are one push.
 */
export function redRuns(runs: readonly CiRun[], window: readonly string[]): CiRun[] {
  const inWindow = new Set(window);
  const newest = new Map<string, CiRun>();
  for (const run of runs) {
    if (run.status !== "completed" || !inWindow.has(run.head_sha)) continue;
    if (run.conclusion !== "success" && run.conclusion !== "failure") continue;
    const best = newest.get(run.head_sha);
    if (best === undefined || newerThan(run, best)) newest.set(run.head_sha, run);
  }
  return window.flatMap((sha) => {
    const run = newest.get(sha);
    return run !== undefined && run.conclusion === "failure" ? [run] : [];
  });
}

/** THE VERDICT: FIX_PUSHES + 1 red pushes or more fail, naming each counted run and the reset point. */
export function verdict(red: readonly CiRun[], reset: string): Answer {
  if (red.length < FIX_PUSHES + 1)
    return {
      ok: true,
      message: `${String(red.length)} red push(es) since ${short(reset)}; at most ${String(FIX_PUSHES)} fix push is allowed after a red (rule 00, THE RED LAW)`,
    };
  const named = red.map((run) => `run ${String(run.id)} on ${short(run.head_sha)}`).join(", ");
  return fail(
    `${String(red.length)} red pushes since ${short(reset)} (${named}); rule 00, THE RED LAW (2): a second red push is a STOP; push a stop report, never a third fix`,
  );
}

/** The runs list's path: the head branch's completed `ci.yml` runs of the pull_request event, one page. */
export function runsPath(repo: string, headRef: string, page: number): string {
  return `repos/${repo}/actions/workflows/${CI_WORKFLOW}/runs?branch=${encodeURIComponent(headRef)}&event=pull_request&status=completed&per_page=${String(PER_PAGE)}&page=${String(page)}`;
}

/** Every page of the runs list, or the reason one could not be read. */
function readRuns(where: Where, io: Io): { runs: CiRun[] } | { why: string } {
  const all: CiRun[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const read = io.read(runsPath(where.repo, where.headRef, page));
    if (!read.ok)
      return { why: `the Actions API's runs list (page ${String(page)}) failed: ${read.why}` };
    const runs = parseRuns(read.text);
    if (runs === null)
      return {
        why: `the Actions API's answer for page ${String(page)} of the runs list could not be read`,
      };
    all.push(...runs);
    if (runs.length < PER_PAGE) return { runs: all };
  }
  return {
    why: `more than ${String(MAX_PAGES * PER_PAGE)} completed runs of ${CI_WORKFLOW} on ${where.headRef}: the list cannot be read whole`,
  };
}

/** One line per commit of a `git rev-list`, or null when the line is no commit id. */
function commitList(text: string): string[] | null {
  const lines = text.split("\n").filter((line) => line.trim() !== "");
  return lines.every((line) => SHA.test(line.trim())) ? lines.map((line) => line.trim()) : null;
}

/** Judges the head's red pushes; git and the Actions API are injected. */
export function redLaw(where: Where, io: Io): Answer {
  if (where.event === "") return fail("the event name is not in the environment");
  if (
    where.event !== "pull_request" ||
    !JUDGED_PREFIXES.some((prefix) => where.headRef.startsWith(prefix))
  )
    return { ok: true, message: NOT_JUDGED };
  if (!SHA.test(where.headSha))
    return fail("the pull request's head commit is not in the environment");
  if (!REPO.test(where.repo)) return fail("the repository is not in the environment");
  if (!BRANCH.test(where.headRef)) return fail("the pull request's head branch is not readable");
  if (!BRANCH.test(where.baseRef))
    return fail("the pull request's base branch is not in the environment");
  const stems = reportStems(where.headRef);
  if (stems.length === 0) return fail(`the head branch ${where.headRef} names no report stem`);

  const chainRead = io.git(["rev-list", "--first-parent", where.headSha]);
  if (!chainRead.ok)
    return fail(`the head's first-parent history could not be read: ${chainRead.why}`);
  const chain = commitList(chainRead.text);
  if (chain === null || chain[0] !== where.headSha)
    return fail("the head's first-parent history is not a list of commits that starts at the head");

  const addedRead = io.git([
    "log",
    "--first-parent",
    "--diff-filter=A",
    "--name-only",
    "--format=%x01%H",
    where.headSha,
    "--",
    BRIEFS,
    REPORTS,
  ]);
  if (!addedRead.ok)
    return fail(`the head's added briefs and reports could not be read: ${addedRead.why}`);
  const added = parseAdded(addedRead.text);
  if (added === null) return fail("the head's added briefs and reports could not be parsed");

  let reset = resetPoint(added, stems);
  if (reset === null) {
    const ownRead = io.git(["rev-list", where.headSha, `^origin/${where.baseRef}`]);
    if (!ownRead.ok)
      return fail(
        `the branch's own commits (against origin/${where.baseRef}) could not be read: ${ownRead.why}`,
      );
    const own = commitList(ownRead.text);
    if (own === null) return fail("the branch's own commits could not be parsed");
    reset = firstOwnCommit(chain, new Set(own));
    if (reset === null)
      return {
        ok: true,
        message: `the branch holds no commit of its own beyond origin/${where.baseRef}: no red push`,
      };
  }
  const window = windowAfter(chain, reset);
  if (window === null) return fail(`the reset point ${short(reset)} is not on the head's history`);
  if (window.length === 0)
    return {
      ok: true,
      message: `the head is its own reset point (${short(reset)}): no red push since`,
    };

  const read = readRuns(where, io);
  if ("why" in read) return fail(read.why);
  return verdict(redRuns(read.runs, window), reset);
}

/** The reason of a failed process: its first stderr line, bounded. */
function why(result: { status: number | null; stderr: string; error?: Error }): string {
  const line = result.stderr.split("\n").find((text) => text.trim() !== "") ?? "";
  const reason = result.error !== undefined ? errorText(result.error) : line.trim();
  return (reason === "" ? `exit ${String(result.status)}` : reason).slice(0, 300);
}

/** git in `cwd`, under a deadline. */
export function gitIn(cwd: string): Io["git"] {
  return (args) => {
    const result = spawnSync("git", args, {
      cwd,
      encoding: "utf8",
      timeout: 60_000,
      maxBuffer: 64 * 1024 * 1024,
    });
    return result.status === 0
      ? { ok: true, text: result.stdout }
      : { ok: false, why: why(result) };
  };
}

/** The fields the count reads, and nothing else of a run. */
const RUN_FIELDS =
  "[.workflow_runs[] | {id, head_sha, status, conclusion, created_at, run_attempt}]";

/** One `gh api` read under the deadline wrapper (30 s, a second try: a GET can be asked again). */
function ghRead(path: string): Read {
  const result = spawnSync(
    "bash",
    ["scripts/ci/with-deadline.sh", "30", "2", "--", "gh", "api", path, "--jq", RUN_FIELDS],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
  return result.status === 0 ? { ok: true, text: result.stdout } : { ok: false, why: why(result) };
}

if (import.meta.main) {
  const env = (name: string) => process.env[name] ?? "";
  try {
    const answer = redLaw(
      {
        repo: env("REPO"),
        event: env("EVENT_NAME"),
        headRef: env("HEAD_REF"),
        headSha: env("HEAD_SHA"),
        baseRef: env("BASE_REF"),
      },
      { git: gitIn("."), read: ghRead },
    );
    if (answer.ok) console.log(`red-law: ${answer.message}`);
    else {
      console.error(`::error title=Red law (INC-1681)::${answer.message}`);
      process.exit(1);
    }
  } catch (error: unknown) {
    console.error(`::error title=Red law (INC-1681)::${errorText(error)}`);
    process.exit(1);
  }
}
