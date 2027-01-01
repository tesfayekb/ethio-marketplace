import { beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";
import { PROVIDER_ERRORS } from "@/test/provider-errors";

/**
 * Stage 2 B7 — STJ: THE SCREENING TEST RUN's core. The service client is a counted fake and the gateway
 * a fake that answers by the test: the core is judged on which doors it asks (the three TEST doors and
 * the photos function, never a live door), which tasks it calls (the judges' twins, never a live task),
 * which gates it reads, whose model a record names, and how it reads a test item's photos. The
 * orchestrator is judged in worker.test.ts and the one job core in screening-run.test.ts.
 */

type Call = { name: string; args: Record<string, unknown> };

const state = vi.hoisted(() => ({
  rpc: [] as Call[],
  ai: [] as { task: string; path: unknown; images: readonly unknown[] | undefined }[],
  gates: [] as string[],
  gate: { on: true } as { on: true } | { on: false; reason: "staff" | "budget" | "unavailable" },
  claims: [] as unknown[],
  photos: null as unknown,
  logs: [] as string[],
}));

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    state.logs.push(errorText(error));
  },
}));

vi.mock("@/server/ai/meter", () => ({
  aiGate: async (feature: string) => {
    state.gates.push(feature);
    return state.gate;
  },
}));

vi.mock("@/server/ai/gateway", () => ({
  taskStamp: (id: string) => ({ task: id, version: 7, model: `model-of-${id}` }),
  aiCall: async (
    task: string,
    _material: Record<string, unknown>,
    options: { path?: unknown },
    images?: readonly unknown[],
  ) => {
    state.ai.push({ task, path: options.path, images });
    return {
      ok: true,
      value: {
        codes: [],
        risk: 0.2,
        language: "en",
        fit: images === undefined ? { category: "yes" } : { category: "yes", photos: "yes" },
      },
      fake: false,
      latencyMs: 1,
    };
  },
}));

const CLAIM_TOKEN = "00000000-0000-4000-8000-0000000000c1";
const ITEM = "00000000-0000-4000-8000-000000000001";

function item(stage: string, photos: unknown[] = []) {
  return {
    job: ITEM,
    claim: CLAIM_TOKEN,
    kind: "test",
    item: ITEM,
    stage,
    fingerprint: "fp",
    rules_version: "v+p",
    material: {
      judge: {
        category: ["Home"],
        answers: [],
        title: "A red sofa",
        description: "Three seats.",
        price: {
          mode: "fixed",
          amount: "100",
          currency: "USD",
          period: "",
          unit: "",
          unitText: "",
        },
        place: { name: "Springfield", country: "XZ" },
        photos,
      },
    },
  };
}

const doubted = (order: number) => ({
  check: "doubt",
  order,
  doubted: true,
  card: { partition: "screening-test", key: `photo-${order}` },
});

const NEXT: Record<string, string> = { rules: "first", first: "second", second: "apply" };

const admin = {
  rpc: async (name: string, args: Record<string, unknown> = {}) => {
    state.rpc.push({ name, args });
    if (name === "job_lease_take") return { data: true, error: null };
    if (name === "screening_test_claim") {
      return {
        data: {
          ok: true,
          jobs: state.claims.shift() ?? [],
          policies: { "v+p": [{ code: "child_safety", refuses: "unsafe", allows: "" }] },
          words: { "v+p": [] },
        },
        error: null,
      };
    }
    if (name === "screening_test_record") {
      const answer = args["p_answer"];
      const failed = typeof answer === "object" && answer !== null && "failed" in answer;
      return {
        data: { ok: true, next: failed ? "retry" : (NEXT[String(args["p_pass"])] ?? "apply") },
        error: null,
      };
    }
    if (name === "screening_test_apply")
      return { data: { ok: true, applied: false, reason: "shadow" }, error: null };
    if (name === "screening_test_photos") return { data: state.photos, error: null };
    return { data: true, error: null };
  },
};

const { JOB, runScreeningTestJob } = await import("@/server/jobs/screening-test-run");
const { testPhotos } = await import("@/server/screening/test-photos");
const run = () => runScreeningTestJob(admin as never, "run-1", { holder: "holder-1" });
const names = () => state.rpc.map((call) => call.name);
const recorded = (pass: string) =>
  state.rpc.find((call) => call.name === "screening_test_record" && call.args["p_pass"] === pass)
    ?.args["p_answer"];

beforeEach(() => {
  state.rpc.length = 0;
  state.ai.length = 0;
  state.gates.length = 0;
  state.claims.length = 0;
  state.logs.length = 0;
  state.photos = null;
  state.gate = { on: true };
});

describe("the screening test run's core (STJ-1 to STJ-5)", () => {
  it("STJ-1 a test item goes through the three TEST doors under the test job's own lease; no live door and no live task is asked", async () => {
    state.claims.push([item("rules")]);
    expect(await run()).toEqual({
      outcome: "ok",
      reason: null,
      asked: 1,
      clean: 1,
      imitates: 0,
      unavailable: 0,
    });
    expect(names()).toEqual([
      "job_lease_take",
      "screening_test_claim",
      "screening_test_record",
      "screening_test_record",
      "screening_test_record",
      "screening_test_apply",
      "job_lease_release",
      "job_run_finish",
    ]);
    expect(state.rpc[0]?.args).toEqual({ p_job: JOB, p_holder: "holder-1", p_seconds: 120 });
    expect(JOB).toBe("screening-test-run");
    // the claim carries the limit and the code's half alone: the test claim has no aim
    expect(Object.keys(state.rpc[1]?.args ?? {}).sort()).toEqual(["p_limit", "p_rules_version"]);
    // the judges' twins, under the test job's own path, with no acting person's task among them; the first
    // reads the item twice, as the live judge reads an ad (INC-1959)
    expect(state.ai.map((call) => call.task)).toEqual([
      "screening_test_first",
      "screening_test_first",
      "screening_test_second",
    ]);
    expect(new Set(state.ai.map((call) => call.path))).toEqual(
      new Set(["/api/public/jobs/screening-test-run"]),
    );
    // a shadow close is a closed item: the run counted it clean
  });

  it("STJ-2 the gates read are the two test features', and a closed one claims nothing", async () => {
    state.gate = { on: false, reason: "staff" };
    state.claims.push([item("rules")]);
    const result = await run();
    expect(result.outcome).toBe("switch_off");
    expect(result.reason).toBe("screening_first");
    expect(state.gates).toEqual(["screening_test_first", "screening_test_second"]);
    expect(names()).not.toContain("screening_test_claim");
    expect(state.ai).toEqual([]);
  });

  it("STJ-3 a record names the LIVE task's model and version: what a run measured is the live judge", async () => {
    state.claims.push([item("first")]);
    await run();
    expect(recorded("first")).toMatchObject({
      model: "model-of-screening_first",
      model_version: "screening_first:7",
    });
    expect(recorded("second")).toMatchObject({
      model: "model-of-screening_second",
      model_version: "screening_second:7",
    });
  });

  it("STJ-4 a test item's doubted photos are read from the database under the item's claim and sent to the second judge only", async () => {
    // "AQI=" is the two bytes 1 and 2
    state.photos = {
      ok: true,
      photos: [
        { order: 2, mime: "image/png", data: "AQI=" },
        { order: 5, mime: "image/webp", data: "AQI=" },
      ],
    };
    state.claims.push([item("first", [doubted(2), doubted(5)])]);
    await run();
    const asked = state.rpc.filter((call) => call.name === "screening_test_photos");
    expect(asked.map((call) => call.args)).toEqual([{ p_job: ITEM, p_claim: CLAIM_TOKEN }]);
    expect(state.ai.map((call) => [call.task, call.images?.length])).toEqual([
      ["screening_test_first", undefined],
      ["screening_test_first", undefined],
      ["screening_test_second", 2],
    ]);
    expect(state.ai[2]?.images).toEqual([
      { bytes: Uint8Array.from([1, 2]), mime: "image/png" },
      { bytes: Uint8Array.from([1, 2]), mime: "image/webp" },
    ]);
  });

  it("STJ-5 photos that are not the claim's own (a refusal, one missing, another order, a type outside the three, an empty or unreadable image) fail the read, with a line that holds no byte", async () => {
    const job = {
      job: ITEM,
      kind: "test" as const,
      claim: CLAIM_TOKEN,
      stage: "second" as const,
      fingerprint: "fp",
      rulesVersion: "v+p",
      appeal: null,
      judge: {
        category: ["Home"],
        answers: [],
        title: "t",
        description: "d",
        price: { mode: "", amount: "", currency: "", period: "", unit: "", unitText: "" },
        place: null,
        photos: [doubted(2), doubted(5)],
      },
    };
    const good = { order: 2, mime: "image/png", data: "AQI=" };
    const cases: [string, unknown, string][] = [
      ["a refusal", { ok: false, refusals: [{ reason: "staleJob" }] }, "answer"],
      ["one missing", { ok: true, photos: [good] }, "answer"],
      [
        "another order",
        {
          ok: true,
          photos: [
            { ...good, order: 5 },
            { ...good, order: 2 },
          ],
        },
        "shape",
      ],
      [
        "a type outside the three",
        { ok: true, photos: [good, { order: 5, mime: "image/gif", data: "AQI=" }] },
        "shape",
      ],
      [
        "an empty image",
        { ok: true, photos: [good, { order: 5, mime: "image/png", data: "" }] },
        "shape",
      ],
      [
        "data that is no base64",
        { ok: true, photos: [good, { order: 5, mime: "image/png", data: "***" }] },
        "shape",
      ],
    ];
    for (const [name, answer, word] of cases) {
      const logs: string[] = [];
      const read = await testPhotos(
        async () => ({ data: answer, error: null }),
        (line) => logs.push(line),
      )(job);
      expect(read, name).toEqual({ ok: false });
      expect(logs.length, name).toBe(1);
      expect(logs[0], name).toContain(word);
      expect(logs[0], name).not.toContain("AQI");
    }
    // a transport error is a failed read too
    const failed = await testPhotos(
      async () => ({ data: null, error: { message: PROVIDER_ERRORS.TypeError.message } }),
      () => undefined,
    )(job);
    expect(failed).toEqual({ ok: false });
    // an item with no doubted photo asks nothing
    let asked = 0;
    const none = await testPhotos(
      async () => {
        asked += 1;
        return { data: null, error: null };
      },
      () => undefined,
    )({ ...job, judge: { ...job.judge, photos: [] } });
    expect(none).toEqual({ ok: true, images: [] });
    expect(asked).toBe(0);
  });
});
