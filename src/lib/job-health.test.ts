import { describe, expect, it } from "vitest";

import { ReaderError } from "@/lib/reader-failure";

import { jobLineOf, jobNeedsAttention, jobsHealthOf, type JobHealth } from "./job-health";

/** L5 (D4) — the shared job reader: the list door's answer, read whole or refused whole. */
const entry = (fields: Record<string, unknown>) => ({
  job: "ai-calls-prune",
  last: null,
  dispatched_unclaimed: false,
  paused: null,
  overdue: false,
  ...fields,
});
const run = (outcome: string, extra: Record<string, unknown> = {}) => ({
  outcome,
  reason: null,
  started_at: "2026-11-29T10:00:00Z",
  finished_at: "2026-11-29T10:00:20Z",
  ...extra,
});

describe("JBH — the jobs' health", () => {
  it("JBH-1 each entry reads in the door's order, with its last run, its pause and its flags", () => {
    expect(
      jobsHealthOf([
        entry({ last: run("ok") }),
        entry({
          job: "storage-purge",
          paused: { reason: "policy", since: "2026-11-29T09:00:00Z" },
          overdue: true,
        }),
      ]),
    ).toEqual([
      {
        job: "ai-calls-prune",
        last: {
          outcome: "ok",
          startedAt: "2026-11-29T10:00:00Z",
          finishedAt: "2026-11-29T10:00:20Z",
        },
        dispatchedUnclaimed: false,
        paused: null,
        overdue: false,
      },
      {
        job: "storage-purge",
        last: null,
        dispatchedUnclaimed: false,
        paused: { reason: "policy", since: "2026-11-29T09:00:00Z" },
        overdue: true,
      },
    ]);
    expect(jobsHealthOf([])).toEqual([]);
  });

  it("JBH-2 an answer out of shape is a typed failure, never an empty table", () => {
    for (const bad of [
      null,
      {},
      "[]",
      [entry({ overdue: "no" })],
      [entry({ job: "" })],
      [entry({ last: run("done") })],
      [entry({ last: run("ok"), dispatched_unclaimed: true })],
      [entry({ paused: { reason: "tired", since: "2026-11-29T09:00:00Z" } })],
      [entry({}), null],
    ]) {
      expect(() => jobsHealthOf(bad)).toThrow(ReaderError);
    }
  });

  it("JBH-3 a job needs attention when late, sent but unanswered, or paused; never otherwise", () => {
    const base: JobHealth = {
      job: "x",
      last: null,
      dispatchedUnclaimed: false,
      paused: null,
      overdue: false,
    };
    expect(jobNeedsAttention(base)).toBe(false);
    expect(jobNeedsAttention({ ...base, overdue: true })).toBe(true);
    expect(jobNeedsAttention({ ...base, dispatchedUnclaimed: true })).toBe(true);
    expect(
      jobNeedsAttention({ ...base, paused: { reason: "credits", since: "2026-11-29T09:00:00Z" } }),
    ).toBe(true);
  });

  it("JBH-4 the one-job line still names only its own job", () => {
    const one = {
      job: "name-check-catchup",
      last: null,
      dispatched_unclaimed: false,
      paused: null,
    };
    expect(jobLineOf(one)).toEqual({ kind: "notConfigured" });
    expect(() => jobLineOf({ ...one, job: "storage-purge" })).toThrow(ReaderError);
    expect(jobLineOf({ ...one, job: "storage-purge" }, "storage-purge")).toEqual({
      kind: "notConfigured",
    });
  });
});
