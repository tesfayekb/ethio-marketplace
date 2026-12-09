import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";

/**
 * Stage 2, part 4 (DEC-582) — POST /api/translate-test on defineRoute. The route, the boundary and the
 * kit's reader are real; the caller's database client (the start door), the hand, the step and the
 * meter are fakes that record every call in order, so each refusal proves what did NOT happen: no
 * spend before the door has answered, no chunk read or kit read before the dial, no model call, no record.
 */

const RUN = "0f0e0d0c-0b0a-4090-8000-0000000000aa";
const MANAGER = "e2e-manager";

type Gate = "featureOff" | "budget" | "unavailable";
type Chunk =
  | { state: "gone" }
  | {
      state: "running" | "passed" | "failed" | "abandoned";
      lang: string;
      done: number;
      total: number;
      counts: Record<string, unknown> | null;
      chunk:
        | {
            n: number;
            key: string;
            source: string;
            context: string | null;
            person: string | null;
          }[]
        | null;
    };

const ITEMS = [
  { n: 1, key: "post.title", source: "Post a listing", context: null, person: null },
  { n: 2, key: "post.save", source: "Save", context: "A button", person: "Hifadhi" },
];
const RUNNING: Chunk = {
  state: "running",
  lang: "sw",
  done: 0,
  total: 50,
  counts: null,
  chunk: ITEMS,
};

const KIT = {
  name_en: "Swahili",
  name_native: "Kiswahili",
  guide: "Be plain.",
  terms: [],
  keep: [],
  examples: [],
};

const state = vi.hoisted(() => ({
  permissions: new Set<string>(),
  order: [] as string[],
  doors: [] as { name: string; args: Record<string, unknown> }[],
  /** The start door's own answer. */
  start: {
    data: null as unknown,
    error: null as null | { message: string; code?: string; status?: number },
  },
  chunkReads: [] as { run: string; actor: string }[],
  chunk: null as unknown,
  chunkFails: null as string | null,
  kitReads: [] as { lang: string; keys: readonly string[] }[],
  kit: null as unknown,
  kitFails: null as string | null,
  presses: [] as string[],
  pressAllowed: true,
  pressThrows: false,
  steps: [] as Record<string, unknown>[],
  step: null as unknown,
  records: [] as Record<string, unknown>[],
  record: null as unknown,
  logs: [] as string[],
}));

vi.mock("@/server/supabase/user-client", async (original) => {
  const actual = await original<typeof import("@/server/supabase/user-client")>();
  const client = {
    rpc: async (name: string, args: Record<string, unknown>) => {
      state.order.push(name);
      state.doors.push({ name, args });
      return state.start;
    },
  };
  return {
    ...actual,
    userClientFromRequest: async () => ({
      supabase: client,
      userId: "e2e-manager",
      reason: null,
      message: "",
    }),
    callerHasPermission: async (_client: unknown, permission: string) =>
      state.permissions.has(permission) ? "allowed" : "denied",
    logRouteError: (_path: string, error: unknown) => {
      state.logs.push(errorText(error));
    },
  };
});
vi.mock("@/server/translation-test-hand", () => ({
  readTestChunk: async (input: { run: string; actor: string }) => {
    state.order.push("chunk");
    state.chunkReads.push(input);
    return state.chunkFails === null
      ? { ok: true, value: state.chunk }
      : { ok: false, message: state.chunkFails };
  },
  readTestKit: async (input: { lang: string; keys: readonly string[] }) => {
    state.order.push("kit");
    state.kitReads.push(input);
    return state.kitFails === null
      ? { ok: true, value: state.kit }
      : { ok: false, message: state.kitFails };
  },
  recordTestChunk: async (input: Record<string, unknown>) => {
    state.order.push("record");
    state.records.push(input);
    return state.record;
  },
}));
vi.mock("@/server/translation-test-step", () => ({
  runTestStep: async (input: Record<string, unknown>) => {
    state.order.push("step");
    state.steps.push(input);
    return state.step;
  },
}));
vi.mock("@/server/dials", () => ({
  spend: async (dial: { action: string }, key: string) => {
    state.order.push("press");
    state.presses.push(`${dial.action} ${key}`);
    if (state.pressThrows) throw new Error("meter unreachable");
    return { allowed: state.pressAllowed, resetsAt: null, remaining: 0 };
  },
}));

const { Route } = await import("./translate-test");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
function handlerOf(value: unknown): Handler {
  if (typeof value !== "object" || value === null || !("server" in value))
    throw new Error("route missing");
  const server = value.server;
  if (typeof server !== "object" || server === null || !("handlers" in server))
    throw new Error("handlers missing");
  const handlers = server.handlers;
  if (typeof handlers !== "object" || handlers === null || !("POST" in handlers))
    throw new Error("POST missing");
  const post = handlers.POST;
  if (typeof post !== "function") throw new Error("POST not callable");
  return async (ctx) => post(ctx);
}
const handler = handlerOf(Route.options);

async function post(body: unknown, init?: { raw?: string }) {
  const response = await handler({
    request: new Request("https://staging.example/api/translate-test", {
      method: "POST",
      headers: { Authorization: "Bearer test-only-session", "Content-Type": "application/json" },
      body: init?.raw ?? JSON.stringify(body),
    }),
    params: {},
  });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

const STAMP = (task: string, model: string) => ({ task, version: 1, model });
const STAMPS = {
  translator: STAMP("site_translation", "model-a"),
  reviewer: STAMP("translation_review", "model-b"),
  tasks: [
    STAMP("site_translation", "model-a"),
    STAMP("translation_review", "model-b"),
    STAMP("translation_back", "model-b"),
    STAMP("translation_same", "model-a"),
    STAMP("translation_versus", "model-b"),
  ],
};
const REPORTED = {
  kind: "reported",
  stamps: STAMPS,
  items: [
    { n: 1, codes: [], review: "ok", same: true, versus: null },
    { n: 2, codes: [], review: "ok", same: true, versus: "aiBetter" },
  ],
};

beforeEach(() => {
  state.permissions = new Set(["translations:manage"]);
  state.order = [];
  state.doors = [];
  state.start = { data: { ok: true, run: RUN }, error: null };
  state.chunkReads = [];
  state.chunk = RUNNING;
  state.chunkFails = null;
  state.kitReads = [];
  state.kit = KIT;
  state.kitFails = null;
  state.presses = [];
  state.pressAllowed = true;
  state.pressThrows = false;
  state.steps = [];
  state.step = REPORTED;
  state.records = [];
  state.record = { ok: true, value: { state: "running", done: 2, total: 50, counts: null } };
  state.logs = [];
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/translate-test on defineRoute (Stage 2, part 4)", () => {
  it("TLR-1 the order: the boundary, the door for a first call and no door for a later one, the dial, the chunk, the kit, the step, the record", async () => {
    const first = await post({ lang: " SW " });
    expect(first).toEqual({
      status: 200,
      body: { run: RUN, state: "running", done: 2, total: 50, counts: null },
    });
    expect(state.order).toEqual([
      "admin_start_translation_test",
      "press",
      "chunk",
      "kit",
      "step",
      "record",
    ]);
    expect(state.doors).toEqual([{ name: "admin_start_translation_test", args: { p_lang: "sw" } }]);
    expect(state.chunkReads).toEqual([{ run: RUN, actor: MANAGER }]);
    expect(state.kitReads).toEqual([{ lang: "sw", keys: ["post.title", "post.save"] }]);
    expect(state.presses).toEqual([`machine-translate:press ${MANAGER}`]);
    expect(state.steps).toEqual([
      {
        target: "sw",
        kit: {
          nameEn: "Swahili",
          nameNative: "Kiswahili",
          guide: "Be plain.",
          terms: [],
          keep: [],
          examples: [],
        },
        actorId: MANAGER,
        path: "/api/translate-test",
        chunk: ITEMS,
      },
    ]);
    expect(state.records).toEqual([{ run: RUN, actor: MANAGER, ...STAMPS, items: REPORTED.items }]);

    // A later call names the run: no door, and the same order from the chunk on.
    state.order = [];
    state.doors = [];
    const later = await post({ lang: "sw", run: RUN });
    expect(later.status).toBe(200);
    expect(state.doors).toEqual([]);
    expect(state.order).toEqual(["press", "chunk", "kit", "step", "record"]);
  });

  it("TLR-2 the door's refusals are answered by their codes and a step-up by the one 428, and no chunk is read", async () => {
    state.start = {
      data: null,
      error: { message: "sampleTooSmall", code: "P0D01", status: 400 },
    };
    expect(await post({ lang: "sw" })).toEqual({
      status: 400,
      body: { error: "sampleTooSmall" },
    });
    state.start = { data: null, error: { message: "stepUpRequired", code: "P0D01", status: 428 } };
    const stepUp = await post({ lang: "sw" });
    expect(stepUp.status).toBe(428);
    // A door that fails outright is the one server error, its text in the log only.
    // raised: supabase/migrations/20261206020200_8f53b1d5-f0ec-400c-a3e6-5b5bda4a1362.sql:57
    const raised = "translation_test_chunk: the service side alone reads a chunk";
    state.start = { data: null, error: { message: raised } };
    const failed = await post({ lang: "sw" });
    expect(failed.status).toBe(500);
    expect(JSON.stringify(failed.body)).not.toContain("service side alone");
    expect(state.logs.some((line) => line.includes("service side alone"))).toBe(true);
    // An answer that is not a run is a server error too.
    state.start = { data: { ok: true }, error: null };
    expect((await post({ lang: "sw" })).status).toBe(500);
    expect(state.order.every((step) => step === "admin_start_translation_test")).toBe(true);
    expect(state.chunkReads).toEqual([]);
    expect(state.presses).toEqual([]);
    expect(state.steps).toEqual([]);
  });

  it("TLR-3 unknownRun for a run that is gone or of another language, runAbandoned, and the final state for a finished run with one dial spent and no model asked", async () => {
    state.chunk = { state: "gone" };
    expect(await post({ lang: "sw", run: RUN })).toEqual({
      status: 404,
      body: { error: "unknownRun", run: RUN },
    });
    state.chunk = { ...RUNNING, lang: "om" };
    expect(await post({ lang: "sw", run: RUN })).toEqual({
      status: 404,
      body: { error: "unknownRun", run: RUN },
    });
    state.chunk = { ...RUNNING, state: "abandoned", chunk: null };
    expect(await post({ lang: "sw", run: RUN })).toEqual({
      status: 409,
      body: { error: "runAbandoned", run: RUN },
    });
    for (const closed of ["passed", "failed"] as const) {
      const spentBefore = state.presses.length;
      state.chunk = {
        state: closed,
        lang: "sw",
        done: 50,
        total: 50,
        counts: { total: 50, clean: 48 },
        chunk: null,
      };
      expect(await post({ lang: "sw", run: RUN })).toEqual({
        status: 200,
        body: { run: RUN, state: closed, done: 50, total: 50, counts: { total: 50, clean: 48 } },
      });
      // INC-1548: the read of a finished run is a call like another: one dial is spent for it
      expect(state.presses.length - spentBefore, "one dial for a finished run").toBe(1);
    }
    expect(state.doors).toEqual([]);
    expect(state.kitReads).toEqual([]);
    expect(state.steps).toEqual([]);
    expect(state.records).toEqual([]);
    // A chunk that cannot be read, and a running run with nothing to ask, are the server's error.
    state.chunkFails = "run is unreadable";
    expect((await post({ lang: "sw", run: RUN })).status).toBe(500);
    state.chunkFails = null;
    state.chunk = { ...RUNNING, chunk: [] };
    expect((await post({ lang: "sw", run: RUN })).status).toBe(500);
    // A kit that cannot be read or is not the shape stops before the step.
    state.chunk = RUNNING;
    state.kitFails = "kit is unreadable";
    expect((await post({ lang: "sw", run: RUN })).status).toBe(500);
    state.kitFails = null;
    state.kit = { name_en: 3 };
    expect((await post({ lang: "sw", run: RUN })).status).toBe(500);
    expect(state.steps).toEqual([]);
    expect(state.records).toEqual([]);
  });

  it("TLR-7 a dial that is refused or cannot be read makes no read with the service key: no chunk, no kit, no step, no record", async () => {
    const same = { lang: "sw", run: RUN };
    state.pressAllowed = false;
    expect(await post(same)).toEqual({ status: 429, body: { error: "rateLimited", run: RUN } });
    // a first call has been through the caller's own door by then, and nothing more
    state.doors = [];
    expect((await post({ lang: "sw" })).status).toBe(429);
    expect(state.doors).toEqual([{ name: "admin_start_translation_test", args: { p_lang: "sw" } }]);
    state.pressAllowed = true;
    state.pressThrows = true;
    expect(await post(same)).toEqual({
      status: 503,
      body: { error: "upstream unavailable", run: RUN },
    });
    expect(state.chunkReads).toEqual([]);
    expect(state.kitReads).toEqual([]);
    expect(state.steps).toEqual([]);
    expect(state.records).toEqual([]);
    // a door's refusal spends no dial at all
    state.pressThrows = false;
    state.presses = [];
    state.start = { data: null, error: { message: "sampleTooSmall", code: "P0D01", status: 400 } };
    expect((await post({ lang: "sw" })).status).toBe(400);
    expect(state.presses).toEqual([]);
  });

  it("TLR-4 a refused or failed step records nothing and its answer carries the run: featureOff with its why, providerUnavailable, reviewUnavailable, rateLimited", async () => {
    const same = { lang: "sw", run: RUN };
    for (const [reason, status, body] of [
      ["featureOff", 409, { error: "featureOff", why: "staff", run: RUN }],
      ["budget", 409, { error: "featureOff", why: "budget", run: RUN }],
      ["unavailable", 503, { error: "providerUnavailable", why: "unavailable", run: RUN }],
    ] as const satisfies readonly (readonly [Gate, number, Record<string, string>])[]) {
      state.step = { kind: "refused", reason };
      expect(await post(same)).toEqual({ status, body });
    }
    state.step = { kind: "unavailable" };
    expect(await post(same)).toEqual({
      status: 503,
      body: { error: "providerUnavailable", run: RUN },
    });
    state.step = { kind: "sameModel" };
    expect(await post(same)).toEqual({
      status: 409,
      body: { error: "reviewUnavailable", run: RUN },
    });
    expect(state.records).toEqual([]);

    // A spent dial refuses before the step, and a meter that fails is the 503.
    state.steps = [];
    state.pressAllowed = false;
    expect(await post(same)).toEqual({ status: 429, body: { error: "rateLimited", run: RUN } });
    state.pressAllowed = true;
    state.pressThrows = true;
    expect(await post(same)).toEqual({
      status: 503,
      body: { error: "upstream unavailable", run: RUN },
    });
    expect(state.steps).toEqual([]);
    expect(state.records).toEqual([]);

    // A record that fails is the server error, its run and the database's words in the log.
    state.pressThrows = false;
    state.step = REPORTED;
    state.record = { ok: false, message: "items are not the run's" };
    const failed = await post(same);
    expect(failed.status).toBe(500);
    expect(JSON.stringify(failed.body)).not.toContain("items are not");
    expect(state.logs.some((line) => line.includes(RUN) && line.includes("items are not"))).toBe(
      true,
    );
  });

  it("TLR-5 the answer carries run, state, done, total and counts as the record answered them", async () => {
    const counts = { total: 50, clean: 49, codes: {} };
    state.record = { ok: true, value: { state: "passed", done: 50, total: 50, counts } };
    expect(await post({ lang: "sw", run: RUN })).toEqual({
      status: 200,
      body: { run: RUN, state: "passed", done: 50, total: 50, counts },
    });
    state.record = { ok: true, value: { state: "abandoned", done: 25, total: 50, counts: null } };
    expect(await post({ lang: "sw", run: RUN })).toEqual({
      status: 200,
      body: { run: RUN, state: "abandoned", done: 25, total: 50, counts: null },
    });
    // A run the database no longer has is unknownRun, not a success.
    state.record = { ok: true, value: { state: "gone" } };
    expect(await post({ lang: "sw", run: RUN })).toEqual({
      status: 404,
      body: { error: "unknownRun", run: RUN },
    });
  });

  it("TLR-6 the body: a bad code, a bad run and an unknown key are refused by the schema, and a caller without translations:manage is refused before any door", async () => {
    for (const body of [
      { lang: "a" },
      { lang: "swahili-is-too-long-code" },
      { lang: "sw", run: "not-a-uuid" },
      { lang: "sw", extra: true },
      { run: RUN },
      {},
    ]) {
      expect(await post(body)).toEqual({ status: 400, body: { error: "badShape" } });
    }
    expect(await post(null, { raw: "{not json" })).toEqual({
      status: 400,
      body: { error: "badShape" },
    });
    state.permissions = new Set();
    expect(await post({ lang: "sw" })).toEqual({ status: 403, body: { error: "forbidden" } });
    expect(state.order).toEqual([]);
  });
});
