import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  fixedJobs,
  JOB_TIMES_EVIDENCE,
  JOB_TIMES_FILE,
  judgedTimes,
  overdue,
  timesOfRun,
} from "./job-times";

/**
 * cursor-stage3-x2 (contract 14) — CF-JOBTIME-1: no fixed-name ci.yml job's last measured time on
 * dev is above 80 in 100 of its `timeout-minutes`. The times are dev's, read from ci-evidence by
 * the component-tests job (JOB_TIMES_FILE), else the committed copy.
 */
const ci = readFileSync(".github/workflows/ci.yml", "utf8");

describe("a job's time against its ceiling (cursor-stage3-x2)", () => {
  it("CF-JOBTIME-1 no fixed-name job is past 80 in 100 of its ceiling on dev", () => {
    const path = process.env["JOB_TIMES_FILE"];
    const published = path ? readFileSync(path, "utf8") : null;
    const times = judgedTimes(published, readFileSync(JOB_TIMES_FILE, "utf8"));
    expect(times, path ?? JOB_TIMES_FILE).not.toBeNull();
    if (times === null) return;
    const jobs = fixedJobs(ci);
    // never vacuous: the slowest fixed job is read with its time
    expect(jobs.find((job) => job.name === "Component tests")?.minutes).toBe(30);
    expect(times.seconds["Component tests"]).toBeGreaterThan(0);
    expect(jobs.some((job) => job.name.includes("Lane"))).toBe(false);
    expect(overdue(jobs, times)).toEqual([]);
    // planted: a job at 95 in 100
    expect(overdue(jobs, { run: 1, seconds: { "Component tests": 0.95 * 30 * 60 } })).toEqual([
      "Component tests took 1710 s of its 1800 s ceiling (run 1)",
    ]);
  });

  it("CF-JOBTIME-3 the middle of dev's runs is judged; fewer than three, the older one-run file and an unreadable one judge the committed copy (INC-1769)", () => {
    const run = (id: number, seconds: number) => ({
      run: id,
      seconds: { "Component tests": seconds },
    });
    const many = (...runs: ReturnType<typeof run>[]) => JSON.stringify({ runs });
    const committed = JSON.stringify(run(1, 500));
    const judged = (published: string | null) =>
      judgedTimes(published, committed)?.seconds["Component tests"];
    expect(judged(many(run(9, 1700), run(8, 600), run(7, 580)))).toBe(600);
    expect(judged(many(run(9, 100), run(8, 1700), run(7, 1600), run(6, 90), run(5, 1650)))).toBe(
      1600,
    );
    expect(judged(many(run(9, 580), run(8, 600), run(7, 1700), run(6, 1750)))).toBe(1700);
    expect(judged(many(run(9, 1700), run(8, 1750)))).toBe(500);
    expect(judged(JSON.stringify(run(9, 1700)))).toBe(500);
    expect(judged("not json")).toBe(500);
    expect(judged(null)).toBe(500);
    expect(judgedTimes(null, "{}")).toBeNull();
  });

  it("CF-JOBTIME-2 the reporter publishes dev's times and the component job reads them", () => {
    const reporter = readFileSync(".github/workflows/ci-status-report.yml", "utf8");
    expect(reporter).toContain("run.head_branch === 'dev'");
    expect(reporter).toContain("status: 'completed'");
    expect(reporter).toContain("j.conclusion === 'success' || j.conclusion === 'failure'");
    expect(reporter).toContain("core.warning(`job times not written: ");
    expect(reporter).toContain(JOB_TIMES_EVIDENCE);
    expect(ci).toContain(`git show FETCH_HEAD:${JOB_TIMES_EVIDENCE}`);
    const job = (at: string, seconds: number) => ({
      name: "Component tests",
      conclusion: at,
      startedAt: "2026-12-23T21:00:00Z",
      completedAt: new Date(Date.parse("2026-12-23T21:00:00Z") + seconds * 1000).toISOString(),
    });
    expect(timesOfRun({ databaseId: 7, jobs: [job("skipped", 9), job("success", 580)] })).toEqual({
      run: 7,
      seconds: { "Component tests": 580 },
    });
  });
});
