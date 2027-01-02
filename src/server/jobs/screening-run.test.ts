import { beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";
import { WORDING_KEY } from "@/server/ai/wording";
import { OTHER_READING } from "@/server/screening/judge-instructions";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — SJK: THE SCREENING RUN's core. The service client
 * is a counted fake and the gateway is a fake that answers by the test: the core is judged on what
 * it asks of the three doors, how it reads their answers, what it hands the judges, and the
 * figures it writes once. The orchestrator itself is judged on fakes in worker.test.ts.
 */

type Call = { name: string; args: Record<string, unknown> };

const state = vi.hoisted(() => ({
  rpc: [] as Call[],
  ai: [] as {
    task: string;
    material: Record<string, unknown>;
    options: unknown;
    images: readonly unknown[] | undefined;
  }[],
  /** The keys the fake storage was asked for, and what it answers for each (a Blob), in the test's hand. */
  downloads: [] as string[],
  objects: new Map<string, Blob>(),
  leaseFree: true,
  claims: [] as unknown[],
  judge: { kind: "answer" } as
    | { kind: "answer" }
    | { kind: "blocked" }
    | { kind: "failed"; reason: string; gate: boolean },
  gates: { on: true } as { on: true } | { on: false; reason: "staff" | "budget" | "unavailable" },
  logs: [] as string[],
  /** The messages' minute work (cursor-stage3-x1): what its two count doors answer, and the step that fails. */
  minute: { reminded: 2, speeds: 3, fails: null as null | "review" | "remind" | "speed" },
  /** The cases' and the age rule's minute work: the rpc names made before each of its calls. */
  cases: [] as string[][],
  /** What the door that queues the ads with no job answers (cursor-s2f1). */
  unread: 0 as unknown,
}));

// the cases' and the age rule's minute work has its own tests (case-minute.test.ts): here it is a counted step
vi.mock("@/server/jobs/case-minute", () => ({
  caseMinuteWork: async () => {
    state.cases.push(state.rpc.map((call) => call.name));
  },
}));

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    state.logs.push(errorText(error));
  },
}));

vi.mock("@/server/ai/meter", () => ({
  aiGate: async () => state.gates,
}));

vi.mock("@/server/ai/gateway", () => ({
  taskStamp: (id: string) => ({ task: id, version: 1, model: `model-of-${id}` }),
  aiCall: async (
    task: string,
    material: Record<string, unknown>,
    options: unknown,
    images?: readonly unknown[],
  ) => {
    state.ai.push({ task, material, options, images });
    const judge = state.judge;
    if (judge.kind === "answer")
      return {
        ok: true,
        // a call that carries images is answered with the photos word, as the task's check requires
        value: {
          codes: [],
          risk: 0.2,
          language: "en",
          fit: images === undefined ? { category: "yes" } : { category: "yes", photos: "yes" },
        },
        fake: false,
        latencyMs: 1,
      };
    if (judge.kind === "blocked") return { ok: false, reason: "providerBlocked", code: "x" };
    return { ok: false, reason: judge.reason, gate: judge.gate };
  },
}));

// the review of reported messages has its own tests (report-review.test.ts): here it is a counted step
vi.mock("@/server/messages/report-review", () => ({
  reviewReports: async (_admin: unknown, judges: { judgeOpen: boolean }) => {
    state.rpc.push({ name: "reviewReports", args: { judgeOpen: judges.judgeOpen } });
    if (state.minute.fails === "review") throw new Error("review failed");
    return { confirmed: 1, cleared: 0, staff: 0, pending: 0, unchanged: 0 };
  },
}));

const CLAIM_TOKEN = "00000000-0000-4000-8000-0000000000c1";

const CLEAN_JOB = {
  job: "00000000-0000-4000-8000-000000000001",
  kind: "listing",
  claim: CLAIM_TOKEN,
  stage: "rules",
  fingerprint: "fp",
  rules_version: "v+p",
  material: {
    judge: {
      category: ["Home"],
      answers: {},
      title: "A red sofa",
      description: "Three seats.",
      price: { mode: "fixed", amount: 100, currency: "USD" },
      place: { name: "Springfield", country: "XZ" },
      photos: [],
    },
  },
};

const NEXT: Record<string, string> = { rules: "first", first: "apply", second: "apply" };

const admin = {
  storage: {
    from: () => ({
      download: async (key: string) => {
        state.downloads.push(key);
        const data = state.objects.get(key) ?? null;
        return { data, error: null };
      },
    }),
  },
  rpc: async (name: string, args: Record<string, unknown> = {}) => {
    state.rpc.push({ name, args });
    if (name === "job_lease_take") return { data: state.leaseFree, error: null };
    // cursor-s2f1: the ads with no job are queued before the claim; the door answers a count
    if (name === "screening_unread_enqueue") return { data: state.unread, error: null };
    if (name === "screening_claim") {
      const jobs = state.claims.shift();
      return {
        data: {
          ok: true,
          jobs: jobs ?? [],
          policies: { "v+p": [{ code: "child_safety", refuses: "unsafe", allows: "" }] },
          words: { "v+p": [] },
        },
        error: null,
      };
    }
    if (name === "screening_record") {
      const pass = String(args["p_pass"]);
      const answer = args["p_answer"];
      const failed = typeof answer === "object" && answer !== null && "failed" in answer;
      return { data: { ok: true, next: failed ? "retry" : (NEXT[pass] ?? "apply") }, error: null };
    }
    if (name === "screening_apply") return { data: { ok: true, applied: true }, error: null };
    if (name === "message_remind_run")
      return state.minute.fails === "remind"
        ? { data: null, error: { message: "TypeError: Failed to fetch" } }
        : { data: state.minute.reminded, error: null };
    if (name === "reply_speed_run")
      return state.minute.fails === "speed"
        ? { data: null, error: { message: "TypeError: Failed to fetch" } }
        : { data: state.minute.speeds, error: null };
    return { data: true, error: null };
  },
};

const { runScreeningJob, screenMessageNow } = await import("@/server/jobs/screening-run");
const run = () => runScreeningJob(admin as never, "run-1", { holder: "holder-1" });
const names = () => state.rpc.map((call) => call.name);
const finish = () => state.rpc.filter((call) => call.name === "job_run_finish");

beforeEach(() => {
  state.rpc.length = 0;
  state.ai.length = 0;
  state.downloads.length = 0;
  state.objects.clear();
  NEXT["first"] = "apply";
  state.claims.length = 0;
  state.logs.length = 0;
  state.leaseFree = true;
  state.judge = { kind: "answer" };
  state.gates = { on: true };
  state.minute.reminded = 2;
  state.minute.speeds = 3;
  state.minute.fails = null;
  state.unread = 0;
});

describe("the screening run's core (SJK-1 to SJK-4)", () => {
  it("SJK-1 a lease held by another run answers busy, claims nothing and writes its heartbeat once", async () => {
    state.leaseFree = false;
    const result = await run();
    expect(result).toEqual({
      outcome: "busy",
      reason: null,
      asked: 0,
      clean: 0,
      imitates: 0,
      unavailable: 0,
    });
    expect(names()).toEqual(["job_lease_take", "job_run_finish"]);
  });

  it("SJK-2 a clean job goes through the three doors and nothing else; the lease is released and the figures written once", async () => {
    state.claims.push([CLEAN_JOB]);
    const result = await run();
    expect(result).toEqual({
      outcome: "ok",
      reason: null,
      asked: 1,
      clean: 1,
      imitates: 0,
      unavailable: 0,
    });
    const doors = names().filter((name) => name.startsWith("screening_"));
    expect(doors).toEqual([
      "screening_unread_enqueue",
      "screening_claim",
      "screening_record",
      "screening_record",
      "screening_apply",
    ]);
    expect(names().at(-2)).toBe("job_lease_release");
    expect(finish()).toHaveLength(1);
    expect(finish()[0]?.args).toMatchObject({
      p_run: "run-1",
      p_outcome: "ok",
      p_asked: 1,
      p_clean: 1,
    });
    const recorded = state.rpc.filter((call) => call.name === "screening_record");
    expect(recorded.map((call) => call.args["p_pass"])).toEqual(["rules", "first"]);
    expect(recorded[1]?.args["p_answer"]).toMatchObject({
      model: "model-of-screening_first",
      model_version: "screening_first:1",
      rules_version: "v+p",
    });
    // every record and the apply carry the claim's token, and the job's own id beside it
    const calls = state.rpc.filter(
      (call) =>
        call.name.startsWith("screening_") &&
        !["screening_claim", "screening_unread_enqueue"].includes(call.name),
    );
    expect(calls.map((call) => call.args["p_claim"])).toEqual([
      CLAIM_TOKEN,
      CLAIM_TOKEN,
      CLAIM_TOKEN,
    ]);
    expect(calls.map((call) => call.args["p_job"])).toEqual([
      CLEAN_JOB.job,
      CLEAN_JOB.job,
      CLEAN_JOB.job,
    ]);
    // the claim carries the code's half of the version, nothing else of the ad
    expect(state.rpc.find((call) => call.name === "screening_claim")?.args).toMatchObject({
      p_limit: 4,
    });
  });

  it("SJK-3 the judge is called through the gateway with no acting person, and a block or a gate answer is recorded as what it is", async () => {
    state.claims.push([CLEAN_JOB]);
    state.judge = { kind: "blocked" };
    await run();
    // INC-1959: the first judge reads an ad twice, the second time under the task's other wording
    expect(state.ai.map((call) => [call.task, call.material[WORDING_KEY]])).toEqual([
      ["screening_first", undefined],
      ["screening_first", OTHER_READING],
    ]);
    expect(state.ai[0]?.options).toEqual({
      actorId: null,
      path: "/api/public/jobs/screening-run",
    });
    const blocked = state.rpc.filter((call) => call.name === "screening_record")[1];
    expect(blocked?.args["p_answer"]).toMatchObject({ blocked: true });
    state.rpc.length = 0;
    state.claims.push([CLEAN_JOB]);
    state.judge = { kind: "failed", reason: "budget", gate: true };
    const result = await run();
    expect(result.outcome).toBe("budget_spent");
    expect(
      state.rpc.filter((call) => call.name === "screening_record")[1]?.args["p_answer"],
    ).toEqual({
      failed: "budget",
    });
    expect(finish()[0]?.args).toMatchObject({ p_outcome: "budget_spent", p_unavailable: 1 });
  });

  it("SJK-4 a closed gate claims nothing; a refused or unreadable claim fails the run, and the heartbeat still lands", async () => {
    state.gates = { on: false, reason: "staff" };
    expect((await run()).outcome).toBe("switch_off");
    expect(names()).not.toContain("screening_claim");
    expect(finish()).toHaveLength(1);

    state.rpc.length = 0;
    state.gates = { on: true };
    const refused = {
      rpc: async (name: string, args: Record<string, unknown> = {}) => {
        state.rpc.push({ name, args });
        if (name === "job_lease_take") return { data: true, error: null };
        if (name === "screening_unread_enqueue") return { data: 0, error: null };
        if (name === "screening_claim")
          return { data: { ok: false, refusals: [{ reason: "badValue" }] }, error: null };
        return { data: true, error: null };
      },
    };
    const result = await runScreeningJob(refused as never, "run-2", { holder: "h" });
    expect(result).toMatchObject({ outcome: "failed", reason: "claim_refused" });
    expect(state.logs).toContain("screening claim refused badValue");
    expect(names().slice(-2)).toEqual(["job_lease_release", "job_run_finish"]);

    state.rpc.length = 0;
    const odd = {
      rpc: async (name: string, args: Record<string, unknown> = {}) => {
        state.rpc.push({ name, args });
        if (name === "job_lease_take") return { data: "yes", error: null };
        return { data: true, error: null };
      },
    };
    expect(await runScreeningJob(odd as never, "run-3", { holder: "h" })).toMatchObject({
      outcome: "failed",
      reason: "server_error",
    });
    expect(names()).toEqual(["job_lease_take", "job_run_finish"]);
  });
});

describe("the screening run reads a doubted photo for the second judge (SJK-5)", () => {
  const CARD_KEY = "default/u/l/p2/card.webp";
  const PHOTO_JOB = {
    ...CLEAN_JOB,
    material: {
      judge: {
        ...CLEAN_JOB.material.judge,
        photos: [
          { check: "held", order: 1, doubted: false, card: null },
          {
            check: "unclear",
            order: 2,
            doubted: true,
            card: { partition: "default", key: CARD_KEY },
          },
        ],
      },
    },
  };

  it("SJK-5 the card of a doubted photo is read through the service client and sent beside the second judge's material only; an object that cannot be read is a failed try with no call", async () => {
    NEXT["first"] = "second";
    state.objects.set(CARD_KEY, new Blob([new Uint8Array([7, 7])], { type: "image/webp" }));
    state.claims.push([PHOTO_JOB]);
    const result = await run();
    expect(result).toMatchObject({ outcome: "ok", asked: 1, clean: 1, unavailable: 0 });
    // the first judge is called with no image; the second with the one card, and its label in the material
    expect(state.ai.map((call) => call.task)).toEqual([
      "screening_first",
      "screening_first",
      "screening_second",
    ]);
    for (const reading of state.ai.slice(0, 2)) {
      expect(reading.images).toBeUndefined();
      expect(reading.material).not.toHaveProperty("photos");
    }
    expect(state.ai[2]?.images).toEqual([{ bytes: new Uint8Array([7, 7]), mime: "image/webp" }]);
    expect(state.ai[2]?.material["photos"]).toEqual(["photo 2"]);
    // only the doubted photo's card was asked of storage, once
    expect(state.downloads).toEqual([CARD_KEY]);
    const second = state.rpc.filter((call) => call.name === "screening_record")[2];
    expect(second?.args["p_pass"]).toBe("second");
    expect(second?.args["p_answer"]).toMatchObject({ fit: { category: "yes", photos: "yes" } });

    // the object is gone: the second judge is never called and the pass is a failed try
    state.rpc.length = 0;
    state.ai.length = 0;
    state.downloads.length = 0;
    state.objects.clear();
    state.claims.push([PHOTO_JOB]);
    const missing = await run();
    expect(missing).toMatchObject({ asked: 1, clean: 0, unavailable: 1 });
    expect(state.ai.map((call) => call.task)).toEqual(["screening_first", "screening_first"]);
    expect(state.downloads).toEqual([CARD_KEY]);
    expect(
      state.rpc.filter((call) => call.name === "screening_record").at(-1)?.args["p_answer"],
    ).toEqual({ failed: "unavailable" });
    expect(names()).not.toContain("screening_apply");
    expect(state.logs.join("\n")).toContain("doubted photo 1 not read: unavailable");
    expect(state.logs.join("\n")).not.toContain(CARD_KEY);
  });
});

/**
 * Cursor stage 3 b2 (contract 3) — a message's job: the judge at once the send route calls, and the minute
 * run that takes what it leaves. Both read the message by the message tasks; only the judge at once aims its
 * claim at the job, shortens the first call to three seconds and stops after the first pass.
 */
const MESSAGE_JOB_ID = "00000000-0000-4000-8000-0000000000a1";
const MESSAGE_JOB = {
  job: MESSAGE_JOB_ID,
  kind: "message",
  claim: CLAIM_TOKEN,
  stage: "first",
  fingerprint: "fp",
  rules_version: "v+p",
  material: {
    judge: {
      category: [],
      answers: {},
      title: "A red sofa",
      description: "Is it still there?",
      price: {},
      place: null,
      photos: [],
    },
  },
};

describe("the judge at once of a message (MJW-7 to MJW-10)", () => {
  it("MJW-7 a message's job is claimed by its own id, judged by the message task under a three-second limit, and applied; no lease is taken and no run is written", async () => {
    state.claims.push([MESSAGE_JOB]);
    await expect(screenMessageNow(admin as never, MESSAGE_JOB_ID)).resolves.toBeUndefined();
    expect(names()).toEqual(["screening_claim", "screening_record", "screening_apply"]);
    expect(state.rpc[0]?.args).toMatchObject({ p_job: MESSAGE_JOB_ID, p_limit: 1 });
    expect(state.rpc[0]?.args).not.toHaveProperty("p_item");
    expect(state.ai.map((call) => call.task)).toEqual(["screening_message_first"]);
    expect(state.ai[0]?.options).toEqual({
      actorId: null,
      path: "/api/public/jobs/screening-run",
      timeoutMs: 3_000,
    });
    expect(state.ai[0]?.images).toBeUndefined();
    expect(state.rpc[1]?.args).toMatchObject({
      p_job: MESSAGE_JOB_ID,
      p_pass: "first",
      p_answer: {
        model: "model-of-screening_message_first",
        model_version: "screening_message_first:1",
      },
    });
  });

  it("MJW-8 a message the first pass sends on to the second judge is left: no second call, no record, no apply", async () => {
    NEXT["first"] = "second";
    state.claims.push([MESSAGE_JOB]);
    await screenMessageNow(admin as never, MESSAGE_JOB_ID);
    expect(state.ai.map((call) => call.task)).toEqual(["screening_message_first"]);
    expect(names()).toEqual(["screening_claim", "screening_record"]);
    expect(state.logs.join("\n")).not.toContain("left for the minute run");
  });

  it("MJW-9 the judge at once never throws: a door that fails is a line, and a switch that is off claims nothing", async () => {
    const broken = {
      rpc: async () => {
        throw new Error("the database is down");
      },
    };
    await expect(screenMessageNow(broken as never, MESSAGE_JOB_ID)).resolves.toBeUndefined();
    expect(state.logs.join("\n")).toContain("the database is down");
    state.logs.length = 0;
    state.gates = { on: false, reason: "staff" };
    await expect(screenMessageNow(admin as never, MESSAGE_JOB_ID)).resolves.toBeUndefined();
    expect(names()).toEqual([]);
    expect(state.ai).toEqual([]);
  });

  it("MJW-10 the minute run reads a message by the message task with no limit of its own, and an ad in the same claim by the ad's", async () => {
    state.claims.push([MESSAGE_JOB, { ...CLEAN_JOB, stage: "first" }]);
    NEXT["first"] = "apply";
    const result = await run();
    expect(result).toMatchObject({ outcome: "ok", asked: 2, clean: 2, unavailable: 0 });
    // the ad is read twice, the message once
    expect(state.ai.map((call) => call.task).sort()).toEqual([
      "screening_first",
      "screening_first",
      "screening_message_first",
    ]);
    const options = (task: string) => state.ai.find((call) => call.task === task)?.options;
    expect(options("screening_message_first")).toEqual({
      actorId: null,
      path: "/api/public/jobs/screening-run",
    });
    expect(options("screening_first")).toEqual({
      actorId: null,
      path: "/api/public/jobs/screening-run",
    });
  });
});

/**
 * Cursor stage 3 x1 (contracts 4, 6 and 8) — THE MESSAGES' MINUTE WORK under the screening run's lease,
 * MMW-1 to MMW-3. The review of reports is a counted step here (report-review.test.ts judges it).
 */
describe("the messages' minute work (MMW-1 to MMW-4)", () => {
  it("MMW-4 the cases' and the age rule's work runs once, after the reply speeds, still inside the lease; a step that failed before it stops it", async () => {
    state.cases.length = 0;
    state.claims.push([CLEAN_JOB]);
    await run();
    expect(state.cases).toHaveLength(1);
    expect(state.cases[0]?.at(-1)).toBe("reply_speed_run");
    expect(state.cases[0]).not.toContain("job_lease_release");

    state.cases.length = 0;
    state.minute.fails = "speed";
    state.claims.push([CLEAN_JOB]);
    expect(await run()).toMatchObject({ outcome: "failed" });
    expect(state.cases).toEqual([]);
  });

  it("MMW-1 after the pipeline's own work, inside the lease: the review (judges open), the reminders, the reply speeds", async () => {
    state.claims.push([CLEAN_JOB]);
    const result = await run();
    expect(result).toMatchObject({ outcome: "ok", asked: 1, clean: 1 });
    const order = names().filter((name) => name !== "screening_record");
    expect(order).toEqual([
      "job_lease_take",
      "screening_unread_enqueue",
      "screening_claim",
      "screening_apply",
      "reviewReports",
      "message_remind_run",
      "reply_speed_run",
      "job_lease_release",
      "job_run_finish",
    ]);
    expect(state.rpc.find((call) => call.name === "reviewReports")?.args).toEqual({
      judgeOpen: true,
    });
  });

  it("MMW-2 a judge switched off or spent still gets the reminders and reply speeds, and the review is told the judges are shut; a run that failed does none of it", async () => {
    for (const reason of ["staff", "budget"] as const) {
      state.rpc.length = 0;
      state.gates = { on: false, reason };
      const result = await run();
      expect(result.outcome).toBe(reason === "staff" ? "switch_off" : "budget_spent");
      expect(state.rpc.find((call) => call.name === "reviewReports")?.args).toEqual({
        judgeOpen: false,
      });
      expect(names()).toEqual(expect.arrayContaining(["message_remind_run", "reply_speed_run"]));
    }
    // a claim refused fails the run, and the minute work waits for the next one
    state.rpc.length = 0;
    state.gates = { on: true };
    const refused = {
      rpc: async (name: string, args: Record<string, unknown> = {}) => {
        state.rpc.push({ name, args });
        if (name === "job_lease_take") return { data: true, error: null };
        if (name === "screening_unread_enqueue") return { data: 0, error: null };
        if (name === "screening_claim")
          return { data: { ok: false, refusals: [{ reason: "badValue" }] }, error: null };
        return { data: true, error: null };
      },
    };
    const failed = await runScreeningJob(refused as never, "run-2", { holder: "h" });
    expect(failed).toMatchObject({ outcome: "failed", reason: "claim_refused" });
    expect(names()).not.toContain("reviewReports");
    expect(names()).not.toContain("message_remind_run");
  });

  it("MMW-3 a step that fails fails the run loudly, keeps the figures counted before it, stops the steps after it, and still releases the lease and writes the heartbeat", async () => {
    const reached = ["reviewReports", "message_remind_run", "reply_speed_run"];
    const stops = { review: 1, remind: 2, speed: 3 } as const;
    for (const step of ["review", "remind", "speed"] as const) {
      state.rpc.length = 0;
      state.minute.fails = step;
      state.claims.push([CLEAN_JOB]);
      const result = await run();
      expect(result, step).toMatchObject({
        outcome: "failed",
        reason: "server_error",
        asked: 1,
        clean: 1,
      });
      // the steps run in order and stop at the one that failed
      expect(
        names().filter((name) => reached.includes(name)),
        step,
      ).toEqual(reached.slice(0, stops[step]));
      expect(names().slice(-2), step).toEqual(["job_lease_release", "job_run_finish"]);
      expect(finish()[0]?.args, step).toMatchObject({
        p_outcome: "failed",
        p_asked: 1,
        p_clean: 1,
      });
    }
    // an answer that is not a whole number is the same failure, never a count of zero
    state.rpc.length = 0;
    state.minute.fails = null;
    state.minute.reminded = -1;
    expect(await run()).toMatchObject({ outcome: "failed", reason: "server_error" });
    expect(names()).not.toContain("reply_speed_run");
  });
});

describe("no ad is left behind (cursor-s2f1, contract 8)", () => {
  it("S2F1-U7 the minute run queues the ads with no job for every market before it claims, even while a judge is switched off", async () => {
    state.unread = 7;
    for (const gates of [{ on: true } as const, { on: false, reason: "staff" } as const]) {
      state.rpc.length = 0;
      state.gates = gates;
      await run();
      expect(names().slice(0, 2)).toEqual(["job_lease_take", "screening_unread_enqueue"]);
      // no market is named: the door takes every market and tells staff what it found
      expect(state.rpc[1]?.args).toEqual({});
    }
  });

  it("S2F1-U8 an answer that is no count is kept: the claim and the minute's work run, and the run ends failed with it", async () => {
    for (const bad of [true, -1, 1.5, null]) {
      state.rpc.length = 0;
      state.logs.length = 0;
      state.unread = bad;
      state.claims.push([CLEAN_JOB]);
      expect(await run(), String(bad)).toMatchObject({
        outcome: "failed",
        reason: "server_error",
        asked: 1,
        clean: 1,
      });
      expect(names(), String(bad)).toContain("screening_claim");
      expect(names(), String(bad)).toContain("reviewReports");
      expect(finish()[0]?.args, String(bad)).toMatchObject({ p_outcome: "failed", p_asked: 1 });
      expect(state.logs, String(bad)).toEqual(["screening_unread_enqueue: answer out of shape"]);
    }
  });
});
