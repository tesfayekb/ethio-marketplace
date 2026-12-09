import { beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — SJK: THE SCREENING RUN's core. The service client
 * is a counted fake and the gateway is a fake that answers by the test: the core is judged on what
 * it asks of the three doors, how it reads their answers, what it hands the judges, and the
 * figures it writes once. The orchestrator itself is judged on fakes in worker.test.ts.
 */

type Call = { name: string; args: Record<string, unknown> };

const state = vi.hoisted(() => ({
  rpc: [] as Call[],
  ai: [] as { task: string; material: Record<string, unknown>; options: unknown }[],
  leaseFree: true,
  claims: [] as unknown[],
  judge: { kind: "answer" } as
    | { kind: "answer" }
    | { kind: "blocked" }
    | { kind: "failed"; reason: string; gate: boolean },
  gates: { on: true } as { on: true } | { on: false; reason: "staff" | "budget" | "unavailable" },
  logs: [] as string[],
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
  aiCall: async (task: string, material: Record<string, unknown>, options: unknown) => {
    state.ai.push({ task, material, options });
    const judge = state.judge;
    if (judge.kind === "answer")
      return {
        ok: true,
        value: { codes: [], risk: 0.2, language: "en", fit: { category: "yes" } },
        fake: false,
        latencyMs: 1,
      };
    if (judge.kind === "blocked") return { ok: false, reason: "providerBlocked", code: "x" };
    return { ok: false, reason: judge.reason, gate: judge.gate };
  },
}));

const CLAIM_TOKEN = "00000000-0000-4000-8000-0000000000c1";

const CLEAN_JOB = {
  job: "00000000-0000-4000-8000-000000000001",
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
  rpc: async (name: string, args: Record<string, unknown> = {}) => {
    state.rpc.push({ name, args });
    if (name === "job_lease_take") return { data: state.leaseFree, error: null };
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
    return { data: true, error: null };
  },
};

const { runScreeningJob } = await import("@/server/jobs/screening-run");
const run = () => runScreeningJob(admin as never, "run-1", { holder: "holder-1" });
const names = () => state.rpc.map((call) => call.name);
const finish = () => state.rpc.filter((call) => call.name === "job_run_finish");

beforeEach(() => {
  state.rpc.length = 0;
  state.ai.length = 0;
  state.claims.length = 0;
  state.logs.length = 0;
  state.leaseFree = true;
  state.judge = { kind: "answer" };
  state.gates = { on: true };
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
      (call) => call.name.startsWith("screening_") && call.name !== "screening_claim",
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
    expect(state.ai).toHaveLength(1);
    expect(state.ai[0]?.task).toBe("screening_first");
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
