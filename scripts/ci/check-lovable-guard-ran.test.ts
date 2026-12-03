import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DEADLINE_MS,
  GUARD_WORKFLOW,
  NOT_LOVABLE,
  POLL_MS,
  guardRan,
  judge,
  parseRuns,
  runsPath,
  type GuardRun,
  type Io,
  type Where,
} from "./check-lovable-guard-ran";

/**
 * INC-1460 (cursor bundle C13) — CI fails a Lovable pull request whose branch guard did not pass
 * (this file is scripts/ci/check-lovable-guard-ran.test.ts; the script it judges is named by ci.yml).
 * - CF-GUARDRAN-1…6: the judge on planted runs — success passes; startup_failure fails and names
 *   INC-1460; cancelled and failure fail; no run and a run in progress are not yet a verdict; of two
 *   runs the newer decides, either way.
 * - CF-GUARDRAN-7…10: the loop with the clock and the API answer injected — a run in progress then
 *   success passes; no run by the deadline fails and says what it read; an unreadable answer is asked
 *   again and fails at the deadline saying so; a push or a `cursor/*` head passes without one call.
 * - CF-GUARDRAN-11: the API answer is narrowed by a shape guard, never a cast.
 * - CF-GUARDRAN-12: ci.yml's job runs the script with the five facts, no `if:`, reading Actions only.
 */

const SHA = "933218461679e24237004d4deea70e9f3800270c";
const LOVABLE: Where = {
  repo: "tesfayekb/ethio-marketplace",
  event: "pull_request",
  headRef: "lovable/next",
  headSha: SHA,
};
const run = (created_at: string, status: string, conclusion: string | null): GuardRun => ({
  created_at,
  status,
  conclusion,
});
const T1 = "2026-12-03T10:00:00Z";
const T2 = "2026-12-03T10:05:00Z";

/** An injected API and clock: the n-th read answers `answers[n]` (the last one repeats). */
function plant(answers: Array<GuardRun[] | string | null>) {
  let clock = 0;
  const reads: string[] = [];
  const logs: string[] = [];
  const io: Io = {
    read: (path) => {
      reads.push(path);
      const answer = answers[Math.min(reads.length - 1, answers.length - 1)] ?? null;
      return answer === null || typeof answer === "string" ? answer : JSON.stringify(answer);
    },
    now: () => clock,
    sleep: (ms) => {
      clock += ms;
      return Promise.resolve();
    },
    log: (line) => logs.push(line),
  };
  return { io, reads, logs, slept: () => clock };
}

describe("CI judges a Lovable pull request's branch guard (INC-1460)", () => {
  it("CF-GUARDRAN-1 a completed success run passes", () => {
    expect(judge([run(T1, "completed", "success")])).toEqual({
      done: true,
      ok: true,
      message: "the Lovable branch guard passed",
    });
  });

  it("CF-GUARDRAN-2 a startup_failure run fails and names INC-1460 and the Actions policy", () => {
    const verdict = judge([run(T1, "completed", "startup_failure")]);
    expect(verdict.done).toBe(true);
    if (!verdict.done) return;
    expect(verdict.ok).toBe(false);
    expect(verdict.message).toContain("startup_failure");
    expect(verdict.message).toContain("INC-1460");
    expect(verdict.message).toContain('"Lovable branch guard"');
    expect(verdict.message).toContain("tell the operator");
  });

  it("CF-GUARDRAN-3 a cancelled run and a failure run each fail and name their conclusion", () => {
    for (const conclusion of ["cancelled", "failure", "skipped", "timed_out"]) {
      const verdict = judge([run(T1, "completed", conclusion)]);
      expect(verdict.done, conclusion).toBe(true);
      if (!verdict.done) continue;
      expect(verdict.ok, conclusion).toBe(false);
      expect(verdict.message, conclusion).toContain(`ended ${conclusion}`);
      expect(verdict.message, conclusion).not.toContain("Actions policy");
    }
    const none = judge([run(T1, "completed", null)]);
    expect(none).toMatchObject({ done: true, ok: false });
  });

  it("CF-GUARDRAN-4 an empty list is not yet a verdict", () => {
    expect(judge([])).toEqual({ done: false, message: "no run of the Lovable branch guard yet" });
  });

  it("CF-GUARDRAN-5 of two runs the newer one decides, either way, whatever their order in the list", () => {
    const older = run(T1, "completed", "failure");
    const newer = run(T2, "completed", "success");
    expect(judge([older, newer])).toMatchObject({ done: true, ok: true });
    expect(judge([newer, older])).toMatchObject({ done: true, ok: true });
    const olderGood = run(T1, "completed", "success");
    const newerBad = run(T2, "completed", "startup_failure");
    expect(judge([olderGood, newerBad])).toMatchObject({ done: true, ok: false });
    expect(judge([newerBad, olderGood])).toMatchObject({ done: true, ok: false });
  });

  it("CF-GUARDRAN-6 a run in progress is not yet a verdict, even beside an older success", () => {
    for (const status of ["in_progress", "queued", "waiting", "pending", "requested"]) {
      const verdict = judge([run(T1, "completed", "success"), run(T2, status, null)]);
      expect(verdict, status).toEqual({
        done: false,
        message: `the newest guard run (${T2}) is ${status}`,
      });
    }
  });

  it("CF-GUARDRAN-7 the loop: a run in progress, then success, passes; the API is asked by head commit", async () => {
    const world = plant([[run(T1, "in_progress", null)], [run(T1, "completed", "success")]]);
    const answer = await guardRan(LOVABLE, world.io);
    expect(answer).toEqual({ ok: true, message: "the Lovable branch guard passed" });
    expect(world.reads).toEqual([runsPath(LOVABLE.repo, SHA), runsPath(LOVABLE.repo, SHA)]);
    expect(world.reads[0]).toBe(
      `repos/tesfayekb/ethio-marketplace/actions/workflows/${GUARD_WORKFLOW}/runs?head_sha=${SHA}&event=pull_request_target`,
    );
    expect(world.slept()).toBe(POLL_MS);
  });

  it("CF-GUARDRAN-8 the loop: no run by the deadline fails and says what it read; a failed run fails at once", async () => {
    const waiting = plant([[]]);
    const late = await guardRan(LOVABLE, waiting.io);
    expect(late.ok).toBe(false);
    expect(late.message).toContain(SHA);
    expect(late.message).toContain("within 12 minutes");
    expect(late.message).toContain("last read: no run of the Lovable branch guard yet");
    expect(waiting.reads.length).toBeGreaterThan(40);
    expect(waiting.slept()).toBeLessThanOrEqual(DEADLINE_MS);

    const stuck = plant([[run(T1, "queued", null)]]);
    const never = await guardRan(LOVABLE, stuck.io);
    expect(never.ok).toBe(false);
    expect(never.message).toContain(`last read: the newest guard run (${T1}) is queued`);

    const broken = plant([[run(T1, "completed", "startup_failure")]]);
    const failed = await guardRan(LOVABLE, broken.io);
    expect(failed.ok).toBe(false);
    expect(failed.message).toContain("INC-1460");
    expect(broken.reads).toHaveLength(1);
    expect(broken.slept()).toBe(0);
  });

  it("CF-GUARDRAN-9 the loop: an answer that cannot be read is asked again; at the deadline it fails and says so", async () => {
    const recovers = plant([null, "not json", [run(T1, "completed", "success")]]);
    expect(await guardRan(LOVABLE, recovers.io)).toMatchObject({ ok: true });
    expect(recovers.reads).toHaveLength(3);

    const dead = plant([null]);
    const answer = await guardRan(LOVABLE, dead.io);
    expect(answer.ok).toBe(false);
    expect(answer.message).toContain("last read: the Actions API's answer could not be read");
    expect(dead.reads.length).toBeGreaterThan(40);
  });

  it("CF-GUARDRAN-10 a push, another pull-request event name or a cursor/* head passes without one call", async () => {
    const cases: Where[] = [
      { ...LOVABLE, event: "push", headRef: "", headSha: "" },
      { ...LOVABLE, headRef: "cursor/bundle-c13" },
      { ...LOVABLE, event: "pull_request_target" },
      { ...LOVABLE, headRef: "" },
    ];
    for (const where of cases) {
      const world = plant([[run(T1, "completed", "startup_failure")]]);
      expect(await guardRan(where, world.io), JSON.stringify(where)).toEqual({
        ok: true,
        message: NOT_LOVABLE,
      });
      expect(world.reads).toEqual([]);
    }
    expect(NOT_LOVABLE).toBe("not a lovable/* pull request: nothing to judge");
  });

  it("CF-GUARDRAN-10b an environment without the event name, or a lovable/* pull request without its head commit or repository, fails without a call", async () => {
    for (const where of [
      { ...LOVABLE, event: "" },
      { ...LOVABLE, headSha: "" },
      { ...LOVABLE, headSha: "933218461" },
      { ...LOVABLE, repo: "" },
      { ...LOVABLE, repo: "a b/c" },
    ]) {
      const world = plant([[run(T1, "completed", "success")]]);
      expect((await guardRan(where, world.io)).ok, JSON.stringify(where)).toBe(false);
      expect(world.reads).toEqual([]);
    }
  });

  it("CF-GUARDRAN-11 the API answer is narrowed by a shape guard: a wrong shape is unreadable, a good one parses", () => {
    expect(parseRuns("[]")).toEqual([]);
    expect(
      parseRuns(JSON.stringify([run(T1, "completed", "success"), run(T2, "queued", null)])),
    ).toEqual([run(T1, "completed", "success"), run(T2, "queued", null)]);
    for (const bad of [
      "",
      "{}",
      "null",
      "[1]",
      "[null]",
      '[{"created_at":"x","status":"completed","conclusion":"success"}]',
      '[{"created_at":"2026-12-03T10:00:00Z","status":1,"conclusion":"success"}]',
      '[{"created_at":"2026-12-03T10:00:00Z","status":"completed","conclusion":5}]',
      '[{"created_at":"2026-12-03T10:00:00Z","status":"completed"}]',
    ])
      expect(parseRuns(bad), bad).toBeNull();
  });

  it("CF-GUARDRAN-12 ci.yml's job runs the script on every event with the five facts, reads Actions only, and has no if:", () => {
    const ci = readFileSync(".github/workflows/ci.yml", "utf8");
    const start = ci.indexOf("\n  lovable-guard-ran:\n");
    expect(start).toBeGreaterThan(0);
    const rest = ci.slice(start + 1);
    const end = rest.slice(1).search(/\n {2}[a-z0-9-]+:\n/);
    const job = rest.slice(0, end + 1);
    expect(job).toContain("name: Lovable branch guard ran (INC-1460)");
    expect(job).toContain("runs-on: ubuntu-24.04");
    expect(job).toContain("timeout-minutes: 15");
    expect(job).toContain("permissions:\n      contents: read\n      actions: read\n");
    expect(job).not.toMatch(/^ {4}if:/m);
    for (const line of [
      "GH_TOKEN: ${{ github.token }}",
      "REPO: ${{ github.repository }}",
      "EVENT_NAME: ${{ github.event_name }}",
      "HEAD_REF: ${{ github.head_ref }}",
      "HEAD_SHA: ${{ github.event.pull_request.head.sha }}",
      "run: bun scripts/ci/check-lovable-guard-ran.ts",
    ])
      expect(job, line).toContain(line);
    expect(ci).toContain("lovable-guard-ran,\n");
    expect(ci).toContain("needs.lovable-guard-ran.result == 'success'");
  });
});
