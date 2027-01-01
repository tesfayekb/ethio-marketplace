import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Cursor stage 3 x1 (contract 4, DEC-682) — THE REVIEW OF A REPORTED MESSAGE, RRV-1 to RRV-6. The
 * service client is the test's own: a builder that records every filter it was given and answers from
 * a table of cases and jobs, and a settle door that answers by the test and records its calls. Every id
 * is made at run time. The door's own proofs (it closes, it tells the reporter) are the migration's;
 * here the module is judged on WHEN it asks the door, WITH WHAT, and what it does with the answer.
 */

type Op = [string, unknown[]];
type Case = { id: string; message_id: string; created_at: string };
type Job = {
  state: "queued" | "claimed" | "done" | "failed";
  outcome: "applied" | "shadow" | "stale" | "superseded" | "failed" | null;
  last_failure: string | null;
  updated_at: string;
  appeal_id: string | null;
};

const REPORTED = "2026-12-19T10:00:00+00:00";
const BEFORE = "2026-12-19T09:00:00+00:00";
const AFTER = "2026-12-19T10:05:00+00:00";

const world = {
  cases: [] as Case[],
  jobs: new Map<string, Job[]>(),
  /** What the settle door answers by case when it is asked as the judge's reading (not as staff's). */
  closing: new Map<string, string>(),
  settled: [] as Array<{ case: string; staff: boolean }>,
  reads: [] as string[],
  settleOverride: null as null | { data: unknown; error: { message: string } | null },
  casesFailure: null as { message: string } | null,
  caseRows: null as unknown[] | null,
  /** cursor-s2f1: the ads' reports in review, what their settle door answers, and what it was asked. */
  ads: [] as Array<{ id: string; listing_id: string; created_at: string }>,
  adSettled: [] as Array<{ report: string; staff: boolean }>,
  adAnswer: "cleared" as unknown,
};

/** The filters a read carried, by operation name, last one winning. */
function filtersOf(ops: Op[]): Map<string, unknown[]> {
  return new Map(ops.map(([name, args]) => [name, args]));
}

function answer(table: string, ops: Op[]): { data: unknown; error: { message: string } | null } {
  const filters = filtersOf(ops);
  if (table === "staff_cases") {
    world.reads.push("staff_cases");
    if (world.casesFailure !== null) return { data: null, error: world.casesFailure };
    const eq = ops
      .filter(([name]) => name === "eq")
      .map(([, args]) => `${String(args[0])}=${String(args[1])}`);
    expect(eq.sort()).toEqual(["kind=report", "state=review"]);
    const after = filters.get("gt")?.[1];
    const limit = Number(filters.get("limit")?.[0]);
    const rows = [...world.cases]
      .sort((a, b) => a.id.localeCompare(b.id))
      .filter((row) => typeof after !== "string" || row.id > after)
      .slice(0, limit);
    return { data: world.caseRows ?? rows, error: null };
  }
  if (table === "listing_reports") {
    // not pushed on `reads`, which RRV-1 and RRV-6 hold to the messages' own reads
    expect(
      ops.filter(([name]) => name === "eq" || name === "is").map(([, args]) => args.join("=")),
    ).toEqual(["status=review", "case_id="]);
    const after = filters.get("gt")?.[1];
    return {
      data: world.ads.filter((row) => typeof after !== "string" || row.id > after),
      error: null,
    };
  }
  if (table === "screening_jobs") {
    const message = String(
      ops.find(([name, args]) => name === "eq" && args[0] === "item_id")?.[1][1],
    );
    const jobs = world.jobs.get(message) ?? [];
    const states = (filters.get("in")?.[1] ?? []) as string[];
    if (states.includes("queued")) {
      world.reads.push("open");
      return {
        data: jobs.filter((job) => states.includes(job.state)).map(() => ({ id: randomUUID() })),
        error: null,
      };
    }
    world.reads.push("ended");
    expect(filters.get("is")).toEqual(["appeal_id", null]);
    const since = String(filters.get("gte")?.[1]);
    const rows = jobs
      .filter(
        (job) => job.appeal_id === null && states.includes(job.state) && job.updated_at >= since,
      )
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .slice(0, 1)
      .map((job) => ({ outcome: job.outcome }));
    return { data: rows, error: null };
  }
  throw new Error(`the review read an unexpected table: ${table}`);
}

function builder(table: string, ops: Op[] = []): unknown {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "then")
          return (resolve: (value: unknown) => void, reject: (reason: unknown) => void) =>
            Promise.resolve(answer(table, ops)).then(resolve, reject);
        return (...args: unknown[]) => builder(table, [...ops, [String(prop), args]]);
      },
    },
  );
}

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => builder(table),
    rpc: (name: string, args: { p_case: string; p_report: string; p_staff: boolean }) => {
      if (name === "listing_report_settle") {
        world.adSettled.push({ report: args.p_report, staff: args.p_staff });
        return Promise.resolve({ data: world.adAnswer, error: null });
      }
      if (name !== "message_report_settle") throw new Error(`the review called ${name}`);
      world.settled.push({ case: args.p_case, staff: args.p_staff });
      if (world.settleOverride !== null) return Promise.resolve(world.settleOverride);
      return Promise.resolve({
        data: args.p_staff ? "staff" : (world.closing.get(args.p_case) ?? "cleared"),
        error: null,
      });
    },
  },
}));

const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
const { reviewReports } = await import("./report-review");

const OPEN = { judgeOpen: true };
const SHUT = { judgeOpen: false };

/** A case in review and the jobs its message has had. */
function report(jobs: Array<Partial<Job>>): Case {
  const row = { id: randomUUID(), message_id: randomUUID(), created_at: REPORTED };
  world.cases.push(row);
  world.jobs.set(
    row.message_id,
    jobs.map((job) => ({
      state: "done",
      outcome: "applied",
      last_failure: null,
      updated_at: AFTER,
      appeal_id: null,
      ...job,
    })),
  );
  return row;
}

beforeEach(() => {
  world.cases = [];
  world.jobs = new Map();
  world.closing = new Map();
  world.settled = [];
  world.reads = [];
  world.settleOverride = null;
  world.casesFailure = null;
  world.caseRows = null;
  world.ads = [];
  world.adSettled = [];
  world.adAnswer = "cleared";
});

/** A report of an ad in review and the jobs its ad has had. */
function adReport(jobs: Array<Partial<Job>>): string {
  const row = { id: randomUUID(), listing_id: randomUUID(), created_at: REPORTED };
  world.ads.push(row);
  world.jobs.set(
    row.listing_id,
    jobs.map((job) => ({
      state: "done",
      outcome: "applied",
      last_failure: null,
      updated_at: AFTER,
      appeal_id: null,
      ...job,
    })),
  );
  return row.id;
}

describe("the review of a reported message (contract 4)", () => {
  it("RRV-1 a report whose re-reading ended applied and left the message hidden is settled as confirmed, as the reading and not as staff", async () => {
    const row = report([{ state: "done", outcome: "applied" }]);
    world.closing.set(row.id, "confirmed");
    const counts = await reviewReports(supabaseAdmin, OPEN);
    expect(counts).toEqual({ confirmed: 1, cleared: 0, staff: 0, pending: 0, unchanged: 0 });
    expect(world.settled).toEqual([{ case: row.id, staff: false }]);
    // the open jobs are asked first, then the newest to end since the report
    expect(world.reads).toEqual(["staff_cases", "open", "ended"]);
  });

  it("RRV-2 a report whose re-reading ended applied and left the message delivered is settled as cleared; a job that ended before the report is no reading of it", async () => {
    const row = report([{ state: "done", outcome: "applied" }]);
    world.closing.set(row.id, "cleared");
    expect(await reviewReports(supabaseAdmin, OPEN)).toMatchObject({ cleared: 1, staff: 0 });
    expect(world.settled).toEqual([{ case: row.id, staff: false }]);
    // the only job to end is the one that delivered the message, before the report: nothing read it
    world.settled = [];
    world.cases = [];
    const stale = report([{ state: "done", outcome: "applied", updated_at: BEFORE }]);
    expect(await reviewReports(supabaseAdmin, OPEN)).toMatchObject({ cleared: 0, staff: 1 });
    expect(world.settled).toEqual([{ case: stale.id, staff: true }]);
  });

  it("RRV-3 the judge late: a job that failed on its timeouts is a case for staff, and a job still waiting while the judges are open is left alone", async () => {
    const late = report([{ state: "failed", outcome: "failed", last_failure: "timeout" }]);
    const waiting = report([{ state: "queued", outcome: null, updated_at: BEFORE }]);
    const reading = report([{ state: "claimed", outcome: null }]);
    const counts = await reviewReports(supabaseAdmin, OPEN);
    expect(counts).toEqual({ confirmed: 0, cleared: 0, staff: 1, pending: 2, unchanged: 0 });
    expect(world.settled).toEqual([{ case: late.id, staff: true }]);
    expect(world.settled.map((call) => call.case)).not.toContain(waiting.id);
    expect(world.settled.map((call) => call.case)).not.toContain(reading.id);
  });

  it("RRV-4 the judge refusing: a job that failed on a switch or the budget, a reading that was only a shadow, and a waiting job while a judge is shut are cases for staff, each settled as staff and never as a verdict", async () => {
    const off = report([{ state: "failed", outcome: "failed", last_failure: "featureOff" }]);
    const spent = report([{ state: "failed", outcome: "failed", last_failure: "budget" }]);
    const shadow = report([{ state: "done", outcome: "shadow" }]);
    const stale = report([{ state: "done", outcome: "stale" }]);
    const superseded = report([{ state: "done", outcome: "superseded" }]);
    const counts = await reviewReports(supabaseAdmin, OPEN);
    expect(counts).toMatchObject({ staff: 5, confirmed: 0, cleared: 0, pending: 0 });
    expect(world.settled.every((call) => call.staff)).toBe(true);
    expect(world.settled.map((call) => call.case).sort()).toEqual(
      [off.id, spent.id, shadow.id, stale.id, superseded.id].sort(),
    );
    // a job waiting while a judge is switched off or spent (the run claimed nothing) is a case for staff
    world.settled = [];
    world.cases = [];
    const queued = report([{ state: "queued", outcome: null }]);
    expect(await reviewReports(supabaseAdmin, SHUT)).toMatchObject({ staff: 1, pending: 0 });
    expect(world.settled).toEqual([{ case: queued.id, staff: true }]);
  });

  it("RRV-5 the reporter is told by the door alone: a closing verdict is asked only as the reading's, a staff case only as staff's, nothing else is sent, and a case another run closed is counted unchanged", async () => {
    const verdict = report([{ state: "done", outcome: "applied" }]);
    const staff = report([{ state: "failed", outcome: "failed", last_failure: "timeout" }]);
    world.closing.set(verdict.id, "confirmed");
    await reviewReports(supabaseAdmin, OPEN);
    const call = (id: string) => world.settled.filter((entry) => entry.case === id);
    // each case reached the door once, with its case and its flag and no other argument of its own
    expect(call(verdict.id)).toEqual([{ case: verdict.id, staff: false }]);
    expect(call(staff.id)).toEqual([{ case: staff.id, staff: true }]);
    // another run settled the case between the read and the door: the door says so, and it is no error
    world.settled = [];
    world.settleOverride = { data: "unchanged", error: null };
    expect(await reviewReports(supabaseAdmin, OPEN)).toMatchObject({ unchanged: 2, confirmed: 0 });
    // and a closed job's case the door still holds open (a second job began) is left, not forced
    world.settleOverride = { data: "pending", error: null };
    expect(await reviewReports(supabaseAdmin, OPEN)).toMatchObject({ pending: 2, confirmed: 0 });
  });

  it("RRV-6 every case is read by keyset across pages, and a read that fails, a row or an answer out of shape, or a refusal of the door throws", async () => {
    const many = Array.from({ length: 1001 }, () =>
      report([{ state: "done", outcome: "applied" }]),
    );
    const counts = await reviewReports(supabaseAdmin, OPEN);
    expect(counts.cleared).toBe(1001);
    expect(new Set(world.settled.map((call) => call.case)).size).toBe(many.length);
    expect(world.reads.filter((read) => read === "staff_cases")).toHaveLength(2);

    world.cases = [];
    world.casesFailure = { message: "boom" };
    await expect(reviewReports(supabaseAdmin, OPEN)).rejects.toBeTruthy();
    world.casesFailure = null;

    for (const bad of [
      [{ id: "x" }],
      [{ id: randomUUID(), message_id: null, created_at: REPORTED }],
    ]) {
      world.caseRows = bad;
      await expect(reviewReports(supabaseAdmin, OPEN)).rejects.toThrow(
        "staff_cases: answer out of shape",
      );
    }
    world.caseRows = null;

    report([{ state: "done", outcome: "applied" }]);
    for (const data of ["badValue", "closed", null, 3]) {
      world.settleOverride = { data, error: null };
      await expect(reviewReports(supabaseAdmin, OPEN)).rejects.toThrow(
        "message_report_settle: answer out of shape",
      );
    }
    world.settleOverride = { data: null, error: { message: "TypeError: Failed to fetch" } };
    await expect(reviewReports(supabaseAdmin, OPEN)).rejects.toThrow(
      "message_report_settle: TypeError: Failed to fetch",
    );
  });
});

describe("the review of a reported ad (cursor-s2f1, contracts 5 and 6)", () => {
  it("S2F1-U9 an ad read and applied since the report is settled as the reading; a job that ended another way, or none, is staff's; a waiting job is left", async () => {
    const read = adReport([{ state: "done", outcome: "applied" }]);
    const late = adReport([{ state: "failed", outcome: "failed" }]);
    const none = adReport([]);
    const before = adReport([{ state: "done", outcome: "applied", updated_at: BEFORE }]);
    const waiting = adReport([{ state: "queued", outcome: null }]);
    const counts = await reviewReports(supabaseAdmin, OPEN);
    const asked = (report: string) =>
      world.adSettled.filter((call) => call.report === report).map((call) => call.staff);
    expect(asked(read)).toEqual([false]);
    for (const report of [late, none, before]) expect(asked(report)).toEqual([true]);
    expect(asked(waiting)).toEqual([]);
    // the four answers are the door's ("cleared" here) and the waiting one is counted as pending
    expect(counts).toEqual({ confirmed: 0, cleared: 4, staff: 0, pending: 1, unchanged: 0 });
    // no message case was settled by an ad's report
    expect(world.settled).toEqual([]);
  });

  it("S2F1-U10 a waiting report with a judge shut is staff's, and both kinds are counted together", async () => {
    const waiting = adReport([{ state: "queued", outcome: null }]);
    report([{ state: "queued", outcome: null }]);
    world.adAnswer = "staff";
    const counts = await reviewReports(supabaseAdmin, SHUT);
    expect(world.adSettled).toEqual([{ report: waiting, staff: true }]);
    expect(counts).toMatchObject({ staff: 2, pending: 0 });
  });

  it("S2F1-U11 a code the listing door does not give, or a row out of shape, throws", async () => {
    adReport([{ state: "done", outcome: "applied" }]);
    for (const answer of ["badValue", "confirmed", null]) {
      world.adAnswer = answer;
      await expect(reviewReports(supabaseAdmin, OPEN)).rejects.toThrow(
        "listing_report_settle: answer out of shape",
      );
    }
    world.adAnswer = "cleared";
    world.ads = [{ id: randomUUID(), listing_id: "x", created_at: REPORTED }];
    await expect(reviewReports(supabaseAdmin, OPEN)).rejects.toThrow(
      "listing_reports: answer out of shape",
    );
  });
});
