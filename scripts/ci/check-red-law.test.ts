import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  BRIEFS,
  FIX_PUSHES,
  MAX_PAGES,
  NOT_JUDGED,
  PER_PAGE,
  REPORTS,
  gitIn,
  isResetFile,
  parseRuns,
  redLaw,
  redRuns,
  runsPath,
  type CiRun,
  type Io,
  type Read,
  type Where,
} from "./check-red-law";

/**
 * INC-1681 (cursor-rules-4, DEC-712) — CI counts a cursor branch's red pushes (rule 00, THE RED LAW
 * (2)). The script it judges is named by ci.yml's job `red-law`; every case below runs the judge on a
 * scratch git repository under tmpdir() and a planted Actions API, never the network.
 * - CF-REDLAW-1: two red runs since the brief and a head that adds no stop report fail, the message
 *   naming the count, both runs, the reset point and the rule; every page of the runs list is read.
 * - CF-REDLAW-2: one red run passes and prints its count; a red run on the reset point or before it
 *   does not count; with no brief, ruling or stop report the branch's first own commit is the reset
 *   point.
 * - CF-REDLAW-3: cancelled, success, startup_failure and skipped runs never count, nor a run of a
 *   commit off the head's first-parent history; two runs of one commit are one push.
 * - CF-REDLAW-4: a head that adds a stop report, a ruling or the brief is its own reset point and
 *   passes without asking the API; only an ADDED file of this lane's stems resets the count.
 * - CF-REDLAW-5: a head that is no cursor/ branch and a push event pass without a read; an answer
 *   that cannot be read, a failed request and a failed git read each fail with their reason; the
 *   API's real answer parses; ci.yml's job runs the script on pull requests only.
 * - CF-REDLAW-6 (INC-1697): ci.yml's own steps take the judge from the BASE: two red pushes fail
 *   though the head's copy of the script passes everything, a head with no copy of it is judged the
 *   same, and one red push passes.
 */

/**
 * A real answer of the Actions API, captured by `gh api 'repos/tesfayekb/ethio-marketplace/actions/workflows/ci.yml/runs?branch=cursor/stage3-x1&event=pull_request&status=completed&per_page=3&page=1' --jq '[.workflow_runs[] | {id, head_sha, status, conclusion, created_at, run_attempt}]'`
 * on 2026-12-20 (sha256 of the captured file: e029bea097e13d4657296d629ecf089b0db8dddedb6691faa6061aab4b9dc0ea). Two of its runs are of one commit.
 */
const REAL_ANSWER = String.raw`[{"conclusion":"success","created_at":"2026-12-20T20:21:23Z","head_sha":"a6cea4eeeac2c7d3845d424bad7f836dbf19ddde","id":50675231613,"run_attempt":1,"status":"completed"},{"conclusion":"success","created_at":"2026-12-20T19:58:14Z","head_sha":"9d62af01c1b760c70b7234b0090080985587e4ac","id":50672740112,"run_attempt":1,"status":"completed"},{"conclusion":"success","created_at":"2026-12-20T19:39:34Z","head_sha":"9d62af01c1b760c70b7234b0090080985587e4ac","id":50670870450,"run_attempt":1,"status":"completed"}]`;

const REPO = "tesfayekb/ethio-marketplace";
const STOP_RULE =
  "rule 00, THE RED LAW (2): a second red push is a STOP; push a stop report, never a third fix";
const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** A scratch repository: `dev` of one commit, `origin/dev` at it, and the lane's branch from it. */
function scratch(branch: string) {
  const dir = mkdtempSync(join(tmpdir(), "redlaw-"));
  dirs.push(dir);
  const git = (...args: string[]): string => {
    const result = spawnSync(
      "git",
      ["-c", "user.name=lane", "-c", "user.email=lane@example.invalid", ...args],
      { cwd: dir, encoding: "utf8" },
    );
    expect(result.status, `git ${args.join(" ")}: ${result.stderr}`).toBe(0);
    return result.stdout.trim();
  };
  const commit = (message: string, ...files: Array<[string, string]>): string => {
    for (const [path, text] of files) {
      mkdirSync(join(dir, path, ".."), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
    git("add", "-A");
    git("commit", "-q", "--no-gpg-sign", "-m", message);
    return git("rev-parse", "HEAD");
  };
  git("init", "-q", "-b", "dev");
  commit("the base", ["README.md", "base\n"]);
  git("update-ref", "refs/remotes/origin/dev", "HEAD");
  git("switch", "-q", "-c", branch);
  return { dir, git, commit };
}

const where = (headSha: string, over: Partial<Where> = {}): Where => ({
  repo: REPO,
  event: "pull_request",
  headRef: "cursor/x",
  headSha,
  baseRef: "dev",
  ...over,
});

/** A completed run of a commit; its time follows its id. */
const run = (
  id: number,
  sha: string,
  conclusion: string | null,
  over: Partial<CiRun> = {},
): CiRun => ({
  id,
  head_sha: sha,
  status: "completed",
  conclusion,
  created_at: new Date(Date.UTC(2026, 11, 20, 12, 0, 0) + id * 1000)
    .toISOString()
    .replace(".000Z", "Z"),
  run_attempt: 1,
  ...over,
});

/** A planted API: the n-th read answers `pages[n]` (a list as JSON, a string as it is, null as a failed request). */
function api(...pages: Array<CiRun[] | string | null>) {
  const paths: string[] = [];
  const read = (path: string): Read => {
    const answer = pages[paths.length];
    paths.push(path);
    if (answer === undefined || answer === null) return { ok: false, why: "HTTP 502: Bad Gateway" };
    return { ok: true, text: typeof answer === "string" ? answer : JSON.stringify(answer) };
  };
  return { read, paths };
}

/** An Io that must never be asked. */
const UNTOUCHED: Io = {
  git: () => {
    throw new Error("git was asked");
  },
  read: () => {
    throw new Error("the API was asked");
  },
};

describe("CI counts a cursor branch's red pushes (INC-1681)", () => {
  it("CF-REDLAW-1 two red runs since the brief and a head that adds no stop report fail, naming the count, both runs, the reset point and the rule; every page of the runs list is read", () => {
    expect(FIX_PUSHES).toBe(1);
    const lane = scratch("cursor/x");
    const brief = lane.commit("task saved", [`${BRIEFS}cursor-x.md`, "brief\n"]);
    const first = lane.commit("the first push", ["src/a.txt", "a\n"]);
    const fix = lane.commit("the fix push", ["src/b.txt", "b\n"]);
    const head = lane.commit("a third push", ["src/c.txt", "c\n"]);
    const planted = api([run(11, first, "failure"), run(12, fix, "failure")]);
    const answer = redLaw(where(head), { git: gitIn(lane.dir), read: planted.read });
    expect(answer.ok).toBe(false);
    for (const part of [
      "2 red pushes",
      `since ${brief.slice(0, 7)}`,
      `run 11 on ${first.slice(0, 7)}`,
      `run 12 on ${fix.slice(0, 7)}`,
      STOP_RULE,
    ])
      expect(answer.message, part).toContain(part);
    expect(planted.paths).toEqual([runsPath(REPO, "cursor/x", 1)]);
    expect(planted.paths[0]).toContain(
      "/actions/workflows/ci.yml/runs?branch=cursor%2Fx&event=pull_request&status=completed",
    );
    // the list is read whole: a full first page asks for the second, where the second red run is
    const filler = Array.from({ length: PER_PAGE - 1 }, (_, at) =>
      run(1_000 + at, "e".repeat(40), "success"),
    );
    const paged = api([...filler, run(11, first, "failure")], [run(12, fix, "failure")]);
    const pagedAnswer = redLaw(where(head), { git: gitIn(lane.dir), read: paged.read });
    expect(pagedAnswer.ok).toBe(false);
    expect(pagedAnswer.message).toContain("2 red pushes");
    expect(paged.paths).toEqual([runsPath(REPO, "cursor/x", 1), runsPath(REPO, "cursor/x", 2)]);
    // a list that never ends is refused, not read for ever
    const endless = api(
      ...Array.from({ length: MAX_PAGES }, () => filler.concat(run(1, first, "success"))),
    );
    const endlessAnswer = redLaw(where(head), { git: gitIn(lane.dir), read: endless.read });
    expect(endlessAnswer.ok).toBe(false);
    expect(endlessAnswer.message).toContain("cannot be read whole");
    expect(endless.paths).toHaveLength(MAX_PAGES);
  }, 60_000);

  it("CF-REDLAW-2 one red run passes and prints its count; a red run on the reset point or before it does not count; with no brief, ruling or stop report the branch's first own commit is the reset point", () => {
    const lane = scratch("cursor/x");
    const before = lane.commit("code before the brief", ["src/p.txt", "p\n"]);
    const brief = lane.commit("task saved", [`${BRIEFS}cursor-x.md`, "brief\n"]);
    const first = lane.commit("the first push", ["src/a.txt", "a\n"]);
    const head = lane.commit("the fix push", ["src/b.txt", "b\n"]);
    const planted = api([
      run(1, before, "failure"),
      run(2, brief, "failure"),
      run(3, first, "failure"),
    ]);
    const answer = redLaw(where(head), { git: gitIn(lane.dir), read: planted.read });
    expect(answer.ok, answer.message).toBe(true);
    expect(answer.message).toContain(`1 red push(es) since ${brief.slice(0, 7)}`);
    // no brief at all: the first own commit is the reset point, and its own red does not count
    const bare = scratch("cursor/x");
    const one = bare.commit("one", ["src/1.txt", "1\n"]);
    const two = bare.commit("two", ["src/2.txt", "2\n"]);
    const three = bare.commit("three", ["src/3.txt", "3\n"]);
    const bareHead = bare.commit("four", ["src/4.txt", "4\n"]);
    const bareIo = (runs: CiRun[]): Io => ({ git: gitIn(bare.dir), read: api(runs).read });
    const onTwo = redLaw(where(bareHead), bareIo([run(1, one, "failure"), run(2, two, "failure")]));
    expect(onTwo.ok, onTwo.message).toBe(true);
    expect(onTwo.message).toContain(`1 red push(es) since ${one.slice(0, 7)}`);
    const onThree = redLaw(
      where(bareHead),
      bareIo([run(1, one, "failure"), run(2, two, "failure"), run(3, three, "failure")]),
    );
    expect(onThree.ok).toBe(false);
    expect(onThree.message).toContain(`since ${one.slice(0, 7)}`);
    expect(onThree.message).toContain(`run 2 on ${two.slice(0, 7)}`);
    expect(onThree.message).toContain(`run 3 on ${three.slice(0, 7)}`);
    expect(onThree.message).not.toContain(`run 1 on`);
    // a branch with no commit of its own has nothing to count
    const empty = scratch("cursor/x");
    const emptyHead = empty.git("rev-parse", "HEAD");
    expect(redLaw(where(emptyHead), { git: gitIn(empty.dir), read: UNTOUCHED.read }).ok).toBe(true);
  }, 60_000);

  it("CF-REDLAW-3 cancelled, success, startup_failure and skipped runs never count, nor a run of a commit off the head's first-parent history; two runs of one commit are one push, and the newest success or failure of a commit decides", () => {
    const lane = scratch("cursor/x");
    lane.commit("task saved", [`${BRIEFS}cursor-x.md`, "brief\n"]);
    const a = lane.commit("a", ["src/a.txt", "a\n"]);
    const b = lane.commit("b", ["src/b.txt", "b\n"]);
    const c = lane.commit("c", ["src/c.txt", "c\n"]);
    const head = lane.commit("d", ["src/d.txt", "d\n"]);
    const io = (runs: CiRun[]): Io => ({ git: gitIn(lane.dir), read: api(runs).read });
    const calm = redLaw(
      where(head),
      io([
        run(1, a, "cancelled"),
        run(2, a, "skipped"),
        run(3, b, "success"),
        run(4, c, "startup_failure"),
        run(5, c, null, { status: "in_progress" }),
      ]),
    );
    expect(calm.ok, calm.message).toBe(true);
    expect(calm.message).toContain("0 red push(es)");
    // two runs of one commit are one push; a later success erases a red (a re-run that passed); a later
    // cancelled run hides nothing; a later failure after a success counts
    const oncePerCommit = redLaw(where(head), io([run(1, a, "failure"), run(2, a, "failure")]));
    expect(oncePerCommit.ok, oncePerCommit.message).toBe(true);
    expect(oncePerCommit.message).toContain("1 red push(es)");
    const rerunPassed = redLaw(
      where(head),
      io([run(1, a, "failure"), run(2, a, "success"), run(3, b, "failure")]),
    );
    expect(rerunPassed.ok, rerunPassed.message).toBe(true);
    expect(rerunPassed.message).toContain("1 red push(es)");
    const cancelledAfter = redLaw(
      where(head),
      io([run(1, a, "failure"), run(2, a, "cancelled"), run(3, b, "failure")]),
    );
    expect(cancelledAfter.ok).toBe(false);
    expect(cancelledAfter.message).toContain("2 red pushes");
    const failedAfter = redLaw(
      where(head),
      io([run(1, a, "success"), run(2, a, "failure"), run(3, b, "failure")]),
    );
    expect(failedAfter.ok).toBe(false);
    expect(failedAfter.message).toContain("2 red pushes");
    // the same rule on the pure counter: a run in progress and a commit outside the window never count
    expect(
      redRuns(
        [
          run(1, a, "failure", { status: "in_progress", conclusion: null }),
          run(2, "9".repeat(40), "failure"),
        ],
        [a, b],
      ),
    ).toEqual([]);

    // a commit off the first-parent history: a merged side branch's commit is no push of this branch
    const tree = scratch("cursor/x");
    tree.commit("task saved", [`${BRIEFS}cursor-x.md`, "brief\n"]);
    const fork = tree.commit("a", ["src/a.txt", "a\n"]);
    tree.git("switch", "-q", "-c", "side");
    const side = tree.commit("on the side", ["src/side.txt", "s\n"]);
    tree.git("switch", "-q", "cursor/x");
    const own = tree.commit("b", ["src/b.txt", "b\n"]);
    tree.git("merge", "--no-ff", "--no-gpg-sign", "-q", "side", "-m", "merge the side");
    const merged = tree.git("rev-parse", "HEAD");
    expect(tree.git("rev-parse", "HEAD^1")).toBe(own);
    expect(tree.git("rev-parse", "HEAD^2")).toBe(side);
    const offHistory = redLaw(where(merged), {
      git: gitIn(tree.dir),
      read: api([
        run(1, side, "failure"),
        run(2, own, "failure"),
        run(3, "9".repeat(40), "failure"),
      ]).read,
    });
    expect(offHistory.ok, offHistory.message).toBe(true);
    expect(offHistory.message).toContain("1 red push(es)");
    // the control: a red run on a commit of the history itself, in the side's place, makes two and fails
    const onHistory = redLaw(where(merged), {
      git: gitIn(tree.dir),
      read: api([run(1, fork, "failure"), run(2, own, "failure")]).read,
    });
    expect(onHistory.ok).toBe(false);
    expect(onHistory.message).toContain("2 red pushes");
  }, 60_000);

  it("CF-REDLAW-4 a head that adds a stop report, a ruling or the brief is its own reset point and passes without asking the API; only an added file of this lane's stems resets the count, and a stop report starts it again", () => {
    const cases: Array<[string, string]> = [
      ["a stop report", `${REPORTS}cursor-x.stop-1.md`],
      ["a ruling", `${BRIEFS}cursor-x-ruling-1.md`],
      ["the brief", `${BRIEFS}cursor-x.md`],
    ];
    for (const [label, path] of cases) {
      const lane = scratch("cursor/x");
      const first = lane.commit("the first push", ["src/a.txt", "a\n"]);
      const fix = lane.commit("the fix push", ["src/b.txt", "b\n"]);
      const head = lane.commit(label, [path, "text\n"]);
      const planted = api([run(1, first, "failure"), run(2, fix, "failure")]);
      const answer = redLaw(where(head), { git: gitIn(lane.dir), read: planted.read });
      expect(answer.ok, `${label}: ${answer.message}`).toBe(true);
      expect(answer.message).toContain(`its own reset point (${head.slice(0, 7)})`);
      expect(planted.paths, label).toEqual([]);
    }
    // a stop report resets the count; two reds after it fail again; a third push then needs another stop report
    const lane = scratch("cursor/x");
    lane.commit("task saved", [`${BRIEFS}cursor-x.md`, "brief\n"]);
    const first = lane.commit("the first push", ["src/a.txt", "a\n"]);
    const fix = lane.commit("the fix push", ["src/b.txt", "b\n"]);
    const stop = lane.commit("a stop report", [`${REPORTS}cursor-x.stop-1.md`, "STOP\n"]);
    const after = lane.commit("one push after the stop", ["src/c.txt", "c\n"]);
    const head = lane.commit("the next push", ["src/d.txt", "d\n"]);
    const reds = (...shas: string[]) => shas.map((sha, at) => run(at + 1, sha, "failure"));
    const io = (runs: CiRun[]): Io => ({ git: gitIn(lane.dir), read: api(runs).read });
    const afterStop = redLaw(where(head), io(reds(first, fix, after)));
    expect(afterStop.ok, afterStop.message).toBe(true);
    expect(afterStop.message).toContain(`1 red push(es) since ${stop.slice(0, 7)}`);
    // a stop report that is edited, not added, resets nothing: the head only edits stop-1
    const edited = lane.commit("the stop report edited", [
      `${REPORTS}cursor-x.stop-1.md`,
      "STOP, edited\n",
    ]);
    const afterEdit = redLaw(where(edited), io(reds(first, fix, after, head)));
    expect(afterEdit.ok).toBe(false);
    expect(afterEdit.message).toContain(`since ${stop.slice(0, 7)}`);
    expect(afterEdit.message).toContain(STOP_RULE);
    // another lane's stop report, a misnamed one and a file of another folder reset nothing
    for (const path of [
      `${REPORTS}cursor-y.stop-1.md`,
      `${REPORTS}cursor-x.stop-x.md`,
      `${REPORTS}cursor-x.stop-2.txt`,
      `${REPORTS}cursor-x.report.md`,
      `${BRIEFS}cursor-y.md`,
      `${BRIEFS}cursor-x-ruling-x.md`,
      `docs/cursor-x.stop-3.md`,
    ]) {
      const planted = scratch("cursor/x");
      planted.commit("task saved", [`${BRIEFS}cursor-x.md`, "brief\n"]);
      const one = planted.commit("one", ["src/1.txt", "1\n"]);
      const two = planted.commit("two", ["src/2.txt", "2\n"]);
      const tip = planted.commit("a file that is no reset", [path, "text\n"]);
      const answer = redLaw(where(tip), {
        git: gitIn(planted.dir),
        read: api([run(1, one, "failure"), run(2, two, "failure")]).read,
      });
      expect(answer.ok, path).toBe(false);
    }
    expect(isResetFile(`${REPORTS}cursor-x.stop-12.md`, ["x", "cursor-x"])).toBe(true);
    expect(isResetFile(`${BRIEFS}x-ruling-3.md`, ["x", "cursor-x"])).toBe(true);
    expect(isResetFile(`${REPORTS}cursor-xx.stop-1.md`, ["x", "cursor-x"])).toBe(false);
  }, 60_000);

  it("CF-REDLAW-5 a head that is no cursor/ branch and a push event pass without a read; an answer that cannot be read, a failed request and a failed git read each fail with their reason; the API's real answer parses; ci.yml's job runs the script on pull requests only", () => {
    const sha = "a".repeat(40);
    expect(redLaw(where(sha, { headRef: "lovable/next" }), UNTOUCHED)).toEqual({
      ok: true,
      message: NOT_JUDGED,
    });
    expect(redLaw(where(sha, { event: "push" }), UNTOUCHED)).toEqual({
      ok: true,
      message: NOT_JUDGED,
    });
    expect(redLaw(where(sha, { event: "" }), UNTOUCHED).ok).toBe(false);
    for (const over of [{ headSha: "abc" }, { repo: "" }, { baseRef: "" }, { headRef: "cursor/" }])
      expect(redLaw(where(sha, over), UNTOUCHED).ok, JSON.stringify(over)).toBe(false);

    const lane = scratch("cursor/x");
    lane.commit("task saved", [`${BRIEFS}cursor-x.md`, "brief\n"]);
    const first = lane.commit("one", ["src/a.txt", "a\n"]);
    const head = lane.commit("two", ["src/b.txt", "b\n"]);
    const asked = (...pages: Array<CiRun[] | string | null>) =>
      redLaw(where(head), { git: gitIn(lane.dir), read: api(...pages).read });
    const notJson = asked("<html>rate limited</html>");
    expect(notJson.ok).toBe(false);
    expect(notJson.message).toContain("could not be read");
    expect(asked(JSON.stringify({ workflow_runs: [] })).ok).toBe(false);
    expect(asked(JSON.stringify([{ id: 1, head_sha: first }])).ok).toBe(false);
    expect(asked(JSON.stringify([{ ...run(1, first, "failure"), head_sha: "short" }])).ok).toBe(
      false,
    );
    expect(asked(JSON.stringify([{ ...run(1, first, "failure"), conclusion: 7 }])).ok).toBe(false);
    const refused = asked(null);
    expect(refused.ok).toBe(false);
    expect(refused.message).toContain("HTTP 502: Bad Gateway");
    expect(asked([]).ok).toBe(true);
    // a git read that fails fails with git's own words, whichever read it is
    const gitFails = (when: string) =>
      redLaw(where(head), {
        git: (args) =>
          args.includes(when) ? { ok: false, why: "fatal: bad object" } : gitIn(lane.dir)(args),
        read: UNTOUCHED.read,
      });
    for (const [when, what] of [
      ["rev-list", "first-parent history"],
      ["log", "added briefs and reports"],
    ] as const) {
      const answer = gitFails(when);
      expect(answer.ok, when).toBe(false);
      expect(answer.message).toContain(what);
      expect(answer.message).toContain("fatal: bad object");
    }
    // no brief and no origin/dev: the branch's own commits cannot be read
    const noBase = scratch("cursor/x");
    noBase.commit("one", ["src/a.txt", "a\n"]);
    noBase.git("update-ref", "-d", "refs/remotes/origin/dev");
    const noBaseAnswer = redLaw(where(noBase.git("rev-parse", "HEAD")), {
      git: gitIn(noBase.dir),
      read: UNTOUCHED.read,
    });
    expect(noBaseAnswer.ok).toBe(false);
    expect(noBaseAnswer.message).toContain("origin/dev");

    // the API's real answer: narrowed, never cast, and two of its runs are of one commit
    expect(createHash("sha256").update(`${REAL_ANSWER}\n`).digest("hex")).toBe(
      "e029bea097e13d4657296d629ecf089b0db8dddedb6691faa6061aab4b9dc0ea",
    );
    const real = parseRuns(REAL_ANSWER);
    expect(real).toHaveLength(3);
    expect(real?.map((one) => one.conclusion)).toEqual(["success", "success", "success"]);
    expect(new Set(real?.map((one) => one.head_sha)).size).toBe(2);
    expect(parseRuns("[]")).toEqual([]);
    expect(parseRuns("{}")).toBeNull();

    // ci.yml's job: pull requests only, the head's whole history, read-only tokens, the six facts
    const ci = readFileSync(join(process.cwd(), ".github/workflows/ci.yml"), "utf8");
    const start = ci.indexOf("\n  red-law:\n");
    expect(start).toBeGreaterThan(-1);
    const rest = ci.slice(start + 1);
    const next = rest.search(/\n {2}[a-z][a-z0-9-]*:\n/u);
    const block = next === -1 ? rest : rest.slice(0, next);
    for (const part of [
      "if: github.event_name == 'pull_request'",
      "runs-on: ubuntu-24.04",
      "timeout-minutes: 10",
      "contents: read",
      "actions: read",
      "ref: ${{ github.event.pull_request.head.sha }}",
      "fetch-depth: 0",
      "bun-version: 1.3.14",
      "GH_TOKEN: ${{ github.token }}",
      "REPO: ${{ github.repository }}",
      "EVENT_NAME: ${{ github.event_name }}",
      "HEAD_REF: ${{ github.head_ref }}",
      "HEAD_SHA: ${{ github.event.pull_request.head.sha }}",
      "BASE_REF: ${{ github.base_ref }}",
      "run: bun scripts/ci/check-red-law.ts",
    ])
      expect(block, part).toContain(part);
    expect(block).not.toContain("secrets.");
    expect(block).not.toMatch(/: write\b/u);
  }, 60_000);

  it("CF-REDLAW-6 ci.yml's own steps take the judge from the base: two red pushes fail though the head's copy passes everything, a head without the script is judged the same, and one red push passes", () => {
    const steps = judgeSteps();
    expect(steps.map((step) => step.run)).toEqual([
      'git worktree add --detach "$RUNNER_TEMP/red-law-base" "origin/$BASE_REF"',
      "bun scripts/ci/check-red-law.ts",
    ]);
    // what the base holds: the judge and everything it runs or imports
    const judge: Array<[string, string]> = [
      "scripts/ci/check-red-law.ts",
      "scripts/ci/with-deadline.sh",
      "scripts/ci/gh-read.ts",
      ".cursor/hooks/judge-git.ts",
      ".cursor/hooks/args.ts",
      ".cursor/hooks/hook-types.ts",
      "src/lib/error-text.ts",
    ].map((path) => [path, readFileSync(join(process.cwd(), path), "utf8")]);
    const PASSES_EVERYTHING = 'console.log("red-law: passed");\n';
    const heads: Array<[string, (lane: ReturnType<typeof scratch>) => void]> = [
      [
        "a head whose copy of the script passes everything",
        (lane) => void lane.commit("tamper", ["scripts/ci/check-red-law.ts", PASSES_EVERYTHING]),
      ],
      [
        "a head cut before the script existed",
        (lane) => {
          rmSync(join(lane.dir, "scripts/ci/check-red-law.ts"));
          lane.commit("no script", ["src/n.txt", "n\n"]);
        },
      ],
    ];
    for (const [label, shape] of heads) {
      const lane = scratch("cursor/x");
      lane.git("switch", "-q", "dev");
      lane.commit("the base holds the judge", ...judge);
      lane.git("update-ref", "refs/remotes/origin/dev", "HEAD");
      lane.git("switch", "-q", "-C", "cursor/x", "dev");
      lane.commit("task saved", [`${BRIEFS}cursor-x.md`, "brief\n"]);
      const first = lane.commit("the first push", ["src/a.txt", "a\n"]);
      const fix = lane.commit("the fix push", ["src/b.txt", "b\n"]);
      shape(lane);
      const head = lane.git("rev-parse", "HEAD");
      const two = runSteps(steps, lane.dir, head, [
        run(1, first, "failure"),
        run(2, fix, "failure"),
      ]);
      expect(two.status, `${label}: ${two.output}`).toBe(1);
      expect(two.output, label).toContain("2 red pushes");
      const one = runSteps(steps, lane.dir, head, [run(1, first, "failure")]);
      expect(one.status, `${label}: ${one.output}`).toBe(0);
      expect(one.output, label).toContain("1 red push(es)");
    }
  }, 120_000);
});

/** The `run:` lines of the red-law job and where each runs, read from ci.yml itself. */
function judgeSteps(): Array<{ run: string; inBase: boolean }> {
  const ci = readFileSync(join(process.cwd(), ".github/workflows/ci.yml"), "utf8");
  const job = ci.slice(ci.indexOf("\n  red-law:\n") + 1);
  const next = job.search(/\n {2}[a-z][a-z0-9-]*:\n/u);
  return job
    .slice(0, next === -1 ? job.length : next)
    .split(/\n {6}- /u)
    .flatMap((step) => {
      const found = /^ {8}run: (.+)$/mu.exec(step)?.[1];
      if (found === undefined) return [];
      const inBase = step.includes("working-directory: ${{ runner.temp }}/red-law-base");
      return [{ run: found, inBase }];
    });
}

/**
 * Runs the job's steps as the runner would, in a checkout of `head`, with a planted `gh` (and a
 * `timeout` that runs its command) on PATH. Each call starts with no base worktree.
 */
function runSteps(
  steps: Array<{ run: string; inBase: boolean }>,
  checkout: string,
  head: string,
  runs: CiRun[],
): { status: number | null; output: string } {
  const temp = mkdtempSync(join(tmpdir(), "redlaw-runner-"));
  dirs.push(temp);
  const bin = join(temp, "bin");
  mkdirSync(bin);
  writeFileSync(join(temp, "runs.json"), JSON.stringify(runs));
  writeFileSync(join(bin, "gh"), `#!/bin/sh\ncat "${join(temp, "runs.json")}"\n`);
  writeFileSync(join(bin, "timeout"), '#!/bin/sh\nshift 2\nexec "$@"\n');
  chmodSync(join(bin, "gh"), 0o755);
  chmodSync(join(bin, "timeout"), 0o755);
  const env = {
    ...process.env,
    PATH: `${bin}:${process.env.PATH ?? ""}`,
    RUNNER_TEMP: temp,
    REPO,
    EVENT_NAME: "pull_request",
    HEAD_REF: "cursor/x",
    HEAD_SHA: head,
    BASE_REF: "dev",
  };
  let output = "";
  let status: number | null = 0;
  for (const step of steps) {
    const cwd = step.inBase ? join(temp, "red-law-base") : checkout;
    const result = spawnSync("bash", ["-e", "-c", step.run], { cwd, env, encoding: "utf8" });
    output += `${result.stdout}${result.stderr}`;
    status = result.status;
    if (status !== 0) break;
  }
  spawnSync("git", ["worktree", "remove", "--force", join(temp, "red-law-base")], {
    cwd: checkout,
  });
  return { status, output };
}
