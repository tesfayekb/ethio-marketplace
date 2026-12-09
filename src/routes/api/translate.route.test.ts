import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";

/**
 * Foundations turn 19, brought to Stage 2 part 3's ten steps — POST and GET /api/translate on
 * defineRoute. The route, the boundary and the pipeline are real; the caller's database client, the
 * kit's door, the meter, the gateway's model call and the verdict's client are fakes that record
 * every call, so each refusal proves what did NOT happen: no kit read, no model call, no spend,
 * no write, no verdict.
 */

type Call = { name: string; args: Record<string, unknown> };
type Ask = { task: string; material: Record<string, unknown>; ctx: unknown };
type Gate = { on: true } | { on: false; reason: "featureOff" | "budget" | "unavailable" };

const KIT = {
  name_en: "Amharic",
  name_native: "Native",
  guide: "Be plain.",
  terms: [{ source: "Cars", target: "Vehicles", note: "" }],
  keep: [{ source: "ethio.com", note: "" }],
  examples: [{ source: "Save", target: "Keep" }],
};

const state = vi.hoisted(() => ({
  permissions: new Set<string>(),
  scopeOk: true as boolean,
  /** The scope door's own failure text, when it fails. */
  scopeError: null as string | null,
  /** The kit door's refusal or failure text, when it fails; its answer otherwise. */
  kitError: null as string | null,
  kitData: null as unknown,
  calls: [] as Call[],
  /** The writer's refusal text by key (UI) or entity id. */
  writerErrors: new Map<string, string>(),
  flaggedKeys: [] as string[],
  /** The UI writes whose answer carries no flag (INC-1561: typed absence, INC-885). */
  writerNoFlag: new Set<string>(),
  logs: [] as string[],
  pressAllowed: true,
  presses: [] as string[],
  /** Every model call the pipeline asked, in the order asked. */
  asks: [] as Ask[],
  inFlight: 0,
  mostInFlight: 0,
  /** The gate's answer to every translator call, as the real gateway gives it; none when open. */
  gate: null as Gate | null,
  failTranslator: new Map<number, "providerError" | "unusableAnswer">(),
  reviewFails: false,
  /** The review word a candidate gets when it is exactly this text. */
  reviewWords: new Map<string, string>(),
  /** The two stamps' models. */
  models: { site_translation: "model-a", translation_review: "model-b" } as Record<string, string>,
  verdicts: [] as Call[],
  /** Every step in the order it happened: the doors, the press, the model calls, the verdicts. */
  order: [] as string[],
  verdictError: null as string | null,
}));

vi.mock("@/server/supabase/user-client", async (original) => {
  const actual = await original<typeof import("@/server/supabase/user-client")>();
  const client = {
    rpc: async (name: string, args: Record<string, unknown>) => {
      state.calls.push({ name, args });
      state.order.push(name);
      if (name === "translation_scope_ok_read") {
        return state.scopeError === null
          ? { data: state.scopeOk, error: null, status: 200 }
          : { data: null, error: { message: state.scopeError }, status: 500 };
      }
      if (name === "admin_translation_pipeline_kit") {
        return state.kitError === null
          ? { data: state.kitData ?? KIT, error: null, status: 200 }
          : { data: null, error: { message: state.kitError }, status: 400 };
      }
      if (name === "admin_machine_translation" || name === "admin_machine_entity_translation") {
        const id = String(name === "admin_machine_translation" ? args.p_key : args.p_id);
        const message = state.writerErrors.get(id);
        if (message !== undefined) return { data: null, error: { message }, status: 200 };
        // INC-1561: a UI write answers its own row's flag; the entity writer answers ok alone.
        if (name === "admin_machine_entity_translation" || state.writerNoFlag.has(id))
          return { data: { ok: true }, error: null, status: 200 };
        return {
          data: { ok: true, flagged: state.flaggedKeys.includes(id) },
          error: null,
          status: 200,
        };
      }
      return { data: null, error: { message: `unexpected rpc ${name}` }, status: 400 };
    },
  };
  return {
    ...actual,
    userClientFromRequest: async () => ({
      supabase: client,
      userId: "e2e-translator",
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
vi.mock("@/server/ai/gateway", () => ({
  taskStamp: (task: string) => ({ task, version: 1, model: state.models[task] ?? "model-x" }),
  aiCall: async (task: string, material: Record<string, unknown>, ctx: unknown) => {
    state.asks.push({ task, material, ctx });
    state.order.push(task);
    // The call's number among its task's, read as it starts: the calls run together.
    const number = state.asks.filter((ask) => ask.task === task).length;
    state.inFlight += 1;
    state.mostInFlight = Math.max(state.mostInFlight, state.inFlight);
    // A tick, so the calls that run together are counted together.
    await new Promise((resolve) => setTimeout(resolve, 1));
    state.inFlight -= 1;
    const texts = (material.texts ?? []) as string[];
    if (task === "site_translation") {
      const gate = state.gate;
      if (gate !== null && !gate.on) {
        return { ok: false, reason: gate.reason, gate: true };
      }
      const failure = state.failTranslator.get(number);
      if (failure !== undefined) return { ok: false, reason: failure, status: 503 };
      return {
        ok: true,
        fake: false,
        latencyMs: 1,
        value: { items: texts.map((text, index) => ({ n: index + 1, text: `\u1200${text}` })) },
      };
    }
    if (state.reviewFails) return { ok: false, reason: "timeout" };
    const candidates = (material.candidates ?? []) as string[];
    return {
      ok: true,
      fake: false,
      latencyMs: 1,
      value: {
        items: candidates.map((candidate, index) => ({
          n: index + 1,
          code: state.reviewWords.get(candidate) ?? "ok",
        })),
      },
    };
  },
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: Record<string, unknown>) => {
      state.verdicts.push({ name, args });
      state.order.push(name);
      return state.verdictError === null
        ? { data: "passed", error: null }
        : { data: null, error: { message: state.verdictError } };
    },
  },
}));
vi.mock("@/server/dials", () => ({
  spend: async (dial: { action: string }, key: string) => {
    state.presses.push(`${dial.action} ${key}`);
    state.order.push("press");
    return { allowed: state.pressAllowed, resetsAt: null, remaining: 0 };
  },
}));

const { Route } = await import("./translate");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const handlers = (Route.options as unknown as { server: { handlers: Record<string, Handler> } })
  .server.handlers;

async function post(body: unknown, init?: { contentType?: string; raw?: string }) {
  const response = await handlers.POST({
    request: new Request("https://staging.example/api/translate", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-only-session",
        "Content-Type": init?.contentType ?? "application/json",
      },
      body: init?.raw ?? JSON.stringify(body),
    }),
    params: {},
  });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

async function get() {
  const response = await handlers.GET({
    request: new Request("https://staging.example/api/translate", {
      headers: { Authorization: "Bearer test-only-session" },
    }),
    params: {},
  });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

const items = (count: number, prefix = "e2e.trr") =>
  Array.from({ length: count }, (_, index) => ({
    key: `${prefix}.${index}`,
    source: `Text ${index}`,
  }));

const writes = () =>
  state.calls.filter(
    (call) =>
      call.name === "admin_machine_translation" || call.name === "admin_machine_entity_translation",
  );

const asked = (task: string) => state.asks.filter((ask) => ask.task === task);

beforeEach(() => {
  state.permissions = new Set(["translations:machine", "translations:manage"]);
  state.scopeOk = true;
  state.scopeError = null;
  state.kitError = null;
  state.kitData = null;
  state.calls = [];
  state.writerErrors = new Map();
  state.flaggedKeys = [];
  state.writerNoFlag = new Set();
  state.logs = [];
  state.pressAllowed = true;
  state.presses = [];
  state.asks = [];
  state.inFlight = 0;
  state.mostInFlight = 0;
  state.gate = null;
  state.failTranslator = new Map();
  state.reviewFails = false;
  state.reviewWords = new Map();
  state.models = { site_translation: "model-a", translation_review: "model-b" };
  state.verdicts = [];
  state.order = [];
  state.verdictError = null;
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/translate on defineRoute and aiCall (Foundations turn 19)", () => {
  it("TRR-1 a caller without translations:machine gets defineRoute's 403 and no scope read, kit read, model call, spend or write", async () => {
    state.permissions = new Set(["translations:manage"]);
    expect(await post({ target_lang: "am", items: items(2) })).toEqual({
      status: 403,
      body: { error: "forbidden" },
    });
    expect(state.calls).toEqual([]);
    expect(state.asks).toEqual([]);
    expect(state.presses).toEqual([]);
    expect(state.verdicts).toEqual([]);
  });

  it("TRR-2 a translator outside the language gets 403 languageNotAssigned with no kit read, model call or spend", async () => {
    state.permissions = new Set(["translations:machine"]);
    state.scopeOk = false;
    expect(await post({ target_lang: "om", items: items(1) })).toEqual({
      status: 403,
      body: { error: "languageNotAssigned" },
    });
    expect(state.calls).toEqual([{ name: "translation_scope_ok_read", args: { p_lang: "om" } }]);
    expect(state.asks).toEqual([]);
    expect(state.presses).toEqual([]);
    // A scope read that fails answers the one read-failure shape (Foundations turn A1,
    // readFailure: a 500 with its incident), its text in the log only.
    state.scopeError = "canceling statement due to statement timeout";
    const failed = await post({ target_lang: "om", items: items(1) });
    expect(failed).toEqual({
      status: 500,
      body: { error: "server error", incident: expect.stringMatching(/^[0-9a-f-]{36}$/) },
    });
    expect(state.logs.some((line) => line.includes(state.scopeError ?? "-"))).toBe(true);
    expect(state.asks).toEqual([]);
    expect(state.presses).toEqual([]);
  });

  it("TRR-3 switched off is 409 and an unreadable switch 503, with nothing written, recorded or asked beyond the first call", async () => {
    for (const [gate, status, body] of [
      [{ on: false, reason: "featureOff" }, 409, { error: "featureOff", why: "staff" }],
      [{ on: false, reason: "budget" }, 409, { error: "featureOff", why: "budget" }],
      [
        { on: false, reason: "unavailable" },
        503,
        { error: "providerUnavailable", why: "unavailable" },
      ],
    ] as const) {
      state.gate = gate;
      state.asks = [];
      expect(await post({ target_lang: "am", items: items(150) })).toEqual({ status, body });
      // The gate refused every chunk: no review was asked.
      expect(asked("translation_review")).toEqual([]);
    }
    expect(writes()).toEqual([]);
    expect(state.verdicts).toEqual([]);
  });

  it("TRR-10 a spent press dial refuses the whole request (429) before any model call, write or verdict; one press spends once", async () => {
    state.pressAllowed = false;
    expect(await post({ target_lang: "am", items: items(150) })).toEqual({
      status: 429,
      body: { error: "rateLimited" },
    });
    expect(state.presses).toEqual(["machine-translate:press e2e-translator"]);
    expect(state.asks).toEqual([]);
    expect(writes()).toEqual([]);
    expect(state.verdicts).toEqual([]);

    state.pressAllowed = true;
    state.presses = [];
    const done = await post({ target_lang: "am", items: items(150) });
    expect(done.status).toBe(200);
    expect(state.presses).toEqual(["machine-translate:press e2e-translator"]);
    expect(writes().length).toBe(150);
  });

  it("TRR-5 a failed chunk marks only its keys providerUnavailable, writes nothing for them and writes the other chunks", async () => {
    state.failTranslator.set(2, "providerError");
    const sent = items(60);
    const answer = await post({ target_lang: "am", items: sent });
    expect(answer.status).toBe(200);
    expect(answer.body).toMatchObject({
      done: 35,
      flagged: 0,
      failed: sent.slice(25, 50).map((item) => ({ key: item.key, reason: "providerUnavailable" })),
    });
    expect(writes().map((call) => call.args.p_key)).toEqual(
      [...sent.slice(0, 25), ...sent.slice(50)].map((item) => item.key),
    );
  });

  it("TRR-6 each writer refusal maps to its code, the text stays in the log and no reply carries it", async () => {
    const table: [string, string][] = [
      ["permissionDenied", "permission"],
      ["step-up required", "stepUp"],
      ["step-up required: no verified factor", "stepUp"],
      ["step-up required: verification expired", "stepUp"],
      ["permissionDenied:language", "scope"],
      ["baseLocked", "baseLocked"],
      ["unknownKey", "unknownTarget"],
      ["unknownEntity", "unknownTarget"],
      ["badValue:field", "unknownTarget"],
      ["required:value", "emptyValue"],
      ["rateLimited", "writerFailed"],
      ["permission denied", "writerFailed"],
      ["duplicate key value violates unique constraint", "writerFailed"],
    ];
    const sent = items(table.length);
    table.forEach(([message], index) => state.writerErrors.set(`e2e.trr.${index}`, message));
    const answer = await post({ target_lang: "am", items: sent });
    expect(answer).toEqual({
      status: 200,
      body: {
        done: 0,
        flagged: 0,
        failed: table.map(([, code], index) => ({ key: `e2e.trr.${index}`, reason: code })),
        outcomes: [],
      },
    });
    const reply = JSON.stringify(answer.body);
    for (const [message, code] of table) {
      if (message !== code) expect(reply).not.toContain(message);
      expect(state.logs.some((line) => line.includes(message))).toBe(true);
    }
    // The entity writer's refusals take the same table.
    const entity = [
      "0f0e0d0c-0b0a-4090-8000-000000000001",
      "0f0e0d0c-0b0a-4090-8000-000000000002",
      "0f0e0d0c-0b0a-4090-8000-000000000003",
    ];
    state.writerErrors.set(entity[0] ?? "", "badValue:field");
    state.writerErrors.set(entity[1] ?? "", "required:value");
    const entityAnswer = await post({
      scope: "entity",
      target_lang: "am",
      items: entity.map((id) => ({
        key: `category:${id}`,
        source: "Cars",
        type: "category",
        id,
        field: "name",
      })),
    });
    expect(entityAnswer).toEqual({
      status: 200,
      body: {
        done: 1,
        flagged: 0,
        failed: [
          { key: `category:${entity[0]}`, reason: "unknownTarget" },
          { key: `category:${entity[1]}`, reason: "emptyValue" },
        ],
        outcomes: [
          { key: `category:${entity[2]}`, outcome: "passed", codes: ["termMissing"], review: null },
        ],
      },
    });
  });

  it("TRR-8 the body laws answer one code for every refusal, before any scope read or provider call", async () => {
    const entityItem = {
      key: "category:x",
      source: "Cars",
      type: "category",
      id: "0f0e0d0c-0b0a-4090-8000-000000000001",
      field: "name",
    };
    const cases: [unknown, number, string][] = [
      [{ scope: "x", target_lang: "am", items: items(1) }, 400, "badScope"],
      [{ scope: null, target_lang: "am", items: items(1) }, 400, "badScope"],
      [{ scope: "x", target_lang: "!!", items: [] }, 400, "badScope"],
      [{ target_lang: "EN!", items: items(1) }, 400, "badLanguage"],
      [{ items: items(1) }, 400, "badLanguage"],
      [{ target_lang: 7, items: items(1) }, 400, "badLanguage"],
      [{ target_lang: "am", items: [] }, 400, "noItems"],
      [{ target_lang: "am" }, 400, "noItems"],
      [{ target_lang: "am", items: "x" }, 400, "noItems"],
      [{ target_lang: "am", items: items(601) }, 413, "tooManyItems"],
      // Today's order: the count before any item.
      [{ target_lang: "am", items: [{ key: 5 }, ...items(600)] }, 413, "tooManyItems"],
      // Today's order: item by item — an earlier item's address before a later item's key.
      [
        {
          scope: "entity",
          target_lang: "am",
          items: [
            { key: "category:x", source: "Cars", type: "user", id: "1", field: "name" },
            { key: 5, source: "s", context: 5 },
          ],
        },
        400,
        "badEntityItem",
      ],
      [{ target_lang: "am", items: [{ key: "k", source: "s", context: 5 }] }, 400, "badContext"],
      [{ target_lang: "am", items: [{ key: "k", source: "s", context: null }] }, 400, "badContext"],
      [{ target_lang: "am", items: [{ key: 5, source: "s", context: 5 }] }, 400, "badContext"],
      [
        { target_lang: "am", items: [{ key: "k", source: "s", context: "x".repeat(501) }] },
        400,
        "contextTooLong",
      ],
      [{ target_lang: "am", items: [{ key: 5, source: "s" }] }, 400, "badItem"],
      // Stage 2, part 3 — usedOn is up to 12 names of up to 80 characters; anything else is the item's refusal.
      [{ target_lang: "am", items: [{ key: "k", source: "s", usedOn: "post" }] }, 400, "badItem"],
      [{ target_lang: "am", items: [{ key: "k", source: "s", usedOn: [5] }] }, 400, "badItem"],
      [
        { target_lang: "am", items: [{ key: "k", source: "s", usedOn: Array(13).fill("a") }] },
        400,
        "badItem",
      ],
      [
        { target_lang: "am", items: [{ key: "k", source: "s", usedOn: ["x".repeat(81)] }] },
        400,
        "badItem",
      ],
      [{ target_lang: "am", items: [{ key: "k" }] }, 400, "badItem"],
      [{ target_lang: "am", items: ["k"] }, 400, "badItem"],
      [{ target_lang: "am", items: [null] }, 400, "badItem"],
      [
        { scope: "entity", target_lang: "am", items: [{ ...entityItem, type: "user" }] },
        400,
        "badEntityItem",
      ],
      [
        { scope: "entity", target_lang: "am", items: [{ ...entityItem, id: "1" }] },
        400,
        "badEntityItem",
      ],
      [
        { scope: "entity", target_lang: "am", items: [{ ...entityItem, field: "" }] },
        400,
        "badEntityItem",
      ],
      [
        { scope: "entity", target_lang: "am", items: [{ key: "k", source: "s" }] },
        400,
        "badEntityItem",
      ],
    ];
    for (const [body, status, error] of cases) {
      expect(await post(body), JSON.stringify(body).slice(0, 120)).toEqual({
        status,
        body: { error },
      });
    }
    expect(await post(null, { raw: "{" })).toEqual({
      status: 400,
      body: { error: "badShape" },
    });
    // The shared boundary's laws (turn 18): strict keys, content type, size, UTF-8.
    expect(await post({ target_lang: "am", items: items(1), extra: true })).toEqual({
      status: 400,
      body: { error: "badShape" },
    });
    expect(await post({ target_lang: "am", items: [{ key: "k", source: "s", extra: 1 }] })).toEqual(
      {
        status: 400,
        body: { error: "badItem" },
      },
    );
    expect(
      await post({ target_lang: "am", items: items(1) }, { contentType: "text/plain" }),
    ).toEqual({
      status: 415,
      body: { error: "unsupportedMediaType" },
    });
    expect(
      await post(null, {
        raw: JSON.stringify({
          target_lang: "am",
          items: [{ key: "k", source: "x".repeat(1_048_577) }],
        }),
      }),
    ).toEqual({ status: 413, body: { error: "payloadTooLarge" } });
    expect(state.calls).toEqual([]);
    expect(state.asks).toEqual([]);
    // Today's normalisation still holds, and a UI item's entity fields are ignored.
    const accepted = await post({
      target_lang: " AM ",
      items: [{ key: "k", source: "s", context: "a note", type: "anything" }],
    });
    expect(accepted).toEqual({
      status: 200,
      body: {
        done: 1,
        flagged: 0,
        failed: [],
        outcomes: [{ key: "k", outcome: "passed", codes: [], review: "ok" }],
      },
    });
    expect(state.calls[0]).toEqual({ name: "translation_scope_ok_read", args: { p_lang: "am" } });
  });

  it("TRR-9 a first-chunk translator failure answers 200 with only that chunk's keys providerUnavailable and the other chunks written", async () => {
    state.failTranslator.set(1, "providerError");
    const sent = items(60);
    const answer = await post({ target_lang: "am", items: sent });
    expect(answer.status).toBe(200);
    expect(answer.body).toMatchObject({
      done: 35,
      failed: sent.slice(0, 25).map((item) => ({ key: item.key, reason: "providerUnavailable" })),
    });
    expect(writes().map((call) => call.args.p_key)).toEqual(sent.slice(25).map((item) => item.key));
  });

  it("TRR-6b a flagged write is counted from the writer's own rows, as today", async () => {
    state.flaggedKeys = ["e2e.trr.1", "someone-else"];
    expect(await post({ target_lang: "am", items: items(2) })).toEqual({
      status: 200,
      body: { done: 2, flagged: 1, failed: [], outcomes: expect.any(Array) },
    });
  });

  it("RFL-2 a write whose answer carries no flag answers flagged null with flagRead failed, logged — never 0, the writes reported", async () => {
    state.flaggedKeys = ["e2e.trr.0"];
    state.writerNoFlag = new Set(["e2e.trr.1"]);
    expect(await post({ target_lang: "am", items: items(2) })).toEqual({
      status: 200,
      body: { done: 2, flagged: null, flagRead: "failed", failed: [], outcomes: expect.any(Array) },
    });
    expect(writes()).toHaveLength(2);
    expect(state.logs.some((line) => line.includes("writer answers without a flag"))).toBe(true);
  });

  it("RFL-4 a placeholder mismatch is counted from the writes' own answers, with no read-back door asked (INC-1561)", async () => {
    state.flaggedKeys = ["e2e.trr.1"];
    expect(await post({ target_lang: "am", items: items(2) })).toEqual({
      status: 200,
      body: { done: 2, flagged: 1, failed: [], outcomes: expect.any(Array) },
    });
    expect(state.calls.map((call) => call.name)).not.toContain("admin_list_translations");
  });

  it("RFL-5 a holder of translations:machine alone presses with no server error line (INC-1561)", async () => {
    state.permissions = new Set(["translations:machine"]);
    expect((await post({ target_lang: "am", items: items(2) })).status).toBe(200);
    expect(state.logs).toEqual([]);
  });
});

describe("POST /api/translate — Stage 2 part 3's ten steps", () => {
  it("TRR-12 the order: the scope, the kit, the press dial, the chunks, the writes, the verdicts; a refused target spends no press and asks no model", async () => {
    const answer = await post({ target_lang: "am", items: items(2) });
    expect(answer.status).toBe(200);
    expect(state.order).toEqual([
      "translation_scope_ok_read",
      "admin_translation_pipeline_kit",
      "press",
      "site_translation",
      "translation_review",
      "admin_machine_translation",
      "ui_translation_verdict",
      "admin_machine_translation",
      "ui_translation_verdict",
    ]);
    // A target the kit refuses stops after the kit: no press, no model, no write.
    state.order = [];
    state.kitError = "badLanguage";
    expect((await post({ target_lang: "zz", items: items(2) })).status).toBe(422);
    expect(state.order).toEqual(["translation_scope_ok_read", "admin_translation_pipeline_kit"]);
  });

  it("TRR-13 the kit's refusals: badLanguage is 422 with its code, the language scope is 403 languageNotAssigned, baseLocked fails every item and asks no model, a failed read is the read-failure answer", async () => {
    state.kitError = "badLanguage";
    expect(await post({ target_lang: "zz", items: items(2) })).toEqual({
      status: 422,
      body: { error: "badLanguage" },
    });
    state.kitError = "permissionDenied:language";
    expect(await post({ target_lang: "am", items: items(2) })).toEqual({
      status: 403,
      body: { error: "languageNotAssigned" },
    });
    state.kitError = "baseLocked";
    expect(await post({ target_lang: "en", items: items(2) })).toEqual({
      status: 200,
      body: {
        done: 0,
        flagged: 0,
        failed: [
          { key: "e2e.trr.0", reason: "baseLocked" },
          { key: "e2e.trr.1", reason: "baseLocked" },
        ],
        outcomes: [],
      },
    });
    expect(state.asks).toEqual([]);
    expect(state.presses).toEqual([]);
    state.kitError = "canceling statement due to statement timeout";
    expect(await post({ target_lang: "am", items: items(2) })).toEqual({
      status: 500,
      body: { error: "server error", incident: expect.stringMatching(/^[0-9a-f-]{36}$/) },
    });
    expect(state.logs.some((line) => line.includes("statement timeout"))).toBe(true);
    state.kitError = null;
    state.kitData = { name_en: 7 };
    expect((await post({ target_lang: "am", items: items(2) })).status).toBe(500);
    expect(state.asks).toEqual([]);
    expect(writes()).toEqual([]);
    expect(state.verdicts).toEqual([]);
  });

  it("TRR-13b the kit is read with the request's keys for the interface scope up to a hundred items, and with none otherwise", async () => {
    const kitKeys = () =>
      state.calls
        .filter((call) => call.name === "admin_translation_pipeline_kit")
        .map((call) => call.args);
    await post({ target_lang: "am", items: items(3) });
    expect(kitKeys()).toEqual([{ p_lang: "am", p_keys: ["e2e.trr.0", "e2e.trr.1", "e2e.trr.2"] }]);
    state.calls = [];
    await post({ target_lang: "am", items: items(101) });
    expect(kitKeys()).toEqual([{ p_lang: "am", p_keys: [] }]);
    state.calls = [];
    const id = "0f0e0d0c-0b0a-4090-8000-000000000001";
    await post({
      scope: "entity",
      target_lang: "am",
      items: [{ key: `category:${id}`, source: "Cars", type: "category", id, field: "name" }],
    });
    expect(kitKeys()).toEqual([{ p_lang: "am", p_keys: [] }]);
  });

  it("TRR-14 one hundred items are four translator calls of 25, asked together and never more than four at once; one hundred and one items are five", async () => {
    await post({ target_lang: "am", items: items(100) });
    const first = asked("site_translation");
    expect(first.map((ask) => (ask.material.texts as string[]).length)).toEqual([25, 25, 25, 25]);
    expect(state.mostInFlight).toBe(4);
    state.asks = [];
    state.mostInFlight = 0;
    await post({ target_lang: "am", items: items(101) });
    expect(
      asked("site_translation")
        .map((ask) => (ask.material.texts as string[]).length)
        .sort((a, b) => a - b),
    ).toEqual([1, 25, 25, 25, 25]);
    expect(state.mostInFlight).toBeLessThanOrEqual(4);
  });

  it("TRR-15 the texts are prepared by code: the white space at both ends is put back, the placeholders travel as markers and come back, an item over the ceiling is not sent and fails providerNoText", async () => {
    const long = "x".repeat(5001);
    const answer = await post({
      target_lang: "am",
      items: [
        { key: "a", source: "  Hi {name}, you have {count} items\n" },
        { key: "b", source: long },
      ],
    });
    const [translator] = asked("site_translation");
    expect(translator?.material.texts).toEqual(["Hi ⟦0⟧, you have ⟦1⟧ items"]);
    expect(writes().map((call) => call.args.p_value)).toEqual([
      "  \u1200Hi {name}, you have {count} items\n",
    ]);
    expect(answer.body).toMatchObject({
      done: 1,
      failed: [{ key: "b", reason: "providerNoText" }],
    });
  });

  it("TRR-16 the review is asked once a chunk, only for the items no check holds, and not at all when the two stamps name one model", async () => {
    const sent = items(30);
    sent[0] = { key: "e2e.trr.0", source: "Cars here" };
    const answer = await post({ target_lang: "am", items: sent });
    const reviews = asked("translation_review");
    // Item 0 lacks the kit's word for Cars, so a check holds it and it is not reviewed.
    expect(reviews.map((ask) => (ask.material.sources as string[]).length).sort()).toEqual([24, 5]);
    expect((answer.body.outcomes as { key: string; codes: string[] }[])[0]).toMatchObject({
      key: "e2e.trr.0",
      codes: ["termMissing"],
      review: null,
    });
    state.asks = [];
    state.models = { site_translation: "same", translation_review: "same" };
    const same = await post({ target_lang: "am", items: items(30) });
    expect(asked("translation_review")).toEqual([]);
    const outcomes = same.body.outcomes as { codes: string[]; review: string | null }[];
    expect(outcomes).toHaveLength(30);
    for (const outcome of outcomes) {
      expect(outcome.codes).toEqual(["reviewUnavailable"]);
      expect(outcome.review).toBeNull();
    }
  });

  it("TRR-17 a failed review writes its items with reviewUnavailable; a failed translator chunk writes nothing for its items; the first chunk's gate answer refuses the request and nothing is written", async () => {
    state.reviewFails = true;
    const answer = await post({ target_lang: "am", items: items(30) });
    expect(answer.body).toMatchObject({ done: 30, failed: [] });
    expect(writes()).toHaveLength(30);
    for (const outcome of answer.body.outcomes as { codes: string[]; review: string | null }[]) {
      expect(outcome.codes).toEqual(["reviewUnavailable"]);
      expect(outcome.review).toBeNull();
    }
    state.reviewFails = false;
    state.calls = [];
    state.verdicts = [];
    state.asks = [];
    state.failTranslator.set(1, "unusableAnswer");
    const partly = await post({ target_lang: "am", items: items(30) });
    expect(partly.body).toMatchObject({ done: 5 });
    expect(writes()).toHaveLength(5);
    expect(state.verdicts).toHaveLength(5);
    state.calls = [];
    state.verdicts = [];
    state.gate = { on: false, reason: "budget" };
    expect(await post({ target_lang: "am", items: items(30) })).toEqual({
      status: 409,
      body: { error: "featureOff", why: "budget" },
    });
    expect(writes()).toEqual([]);
    expect(state.verdicts).toEqual([]);
  });

  it("TRR-18 the verdict follows each write with the exact text written, the item's English text as its source, its codes, review, stamps and the caller as actor; a refused write gets no verdict; a failed verdict call answers 200 with the outcome unrecorded", async () => {
    state.writerErrors.set("b", "permissionDenied");
    const answer = await post({
      target_lang: "am",
      items: [
        { key: "a", source: " Save " },
        { key: "b", source: "Cancel" },
      ],
    });
    expect(state.verdicts).toEqual([
      {
        name: "ui_translation_verdict",
        args: {
          p_key: "a",
          p_lang: "am",
          p_value: " \u1200Save ",
          p_source: " Save ",
          p_codes: [],
          p_review: "ok",
          p_tasks: [
            { task: "site_translation", version: 1, model: "model-a" },
            { task: "translation_review", version: 1, model: "model-b" },
          ],
          p_actor: "e2e-translator",
        },
      },
    ]);
    expect(writes()[0]?.args.p_value).toBe(" \u1200Save ");
    expect(answer.body).toMatchObject({ done: 1, failed: [{ key: "b", reason: "permission" }] });
    state.verdicts = [];
    state.verdictError = "verdict door detail";
    const unrecorded = await post({ target_lang: "am", items: [{ key: "c", source: "Save" }] });
    expect(unrecorded).toEqual({
      status: 200,
      body: {
        done: 1,
        flagged: 0,
        failed: [],
        outcomes: [{ key: "c", outcome: "unrecorded", codes: [], review: "ok" }],
      },
    });
    expect(JSON.stringify(unrecorded.body)).not.toContain("verdict door detail");
    expect(state.logs.some((line) => line.includes("verdict c: verdict door detail"))).toBe(true);
  });

  it("TRR-19 the answer keeps done, flagged and failed and gains outcomes, one for every written item", async () => {
    state.writerErrors.set("e2e.trr.1", "baseLocked");
    const answer = await post({ target_lang: "am", items: items(3) });
    expect(answer).toEqual({
      status: 200,
      body: {
        done: 2,
        flagged: 0,
        failed: [{ key: "e2e.trr.1", reason: "baseLocked" }],
        outcomes: [
          { key: "e2e.trr.0", outcome: "passed", codes: [], review: "ok" },
          { key: "e2e.trr.2", outcome: "passed", codes: [], review: "ok" },
        ],
      },
    });
  });

  it("TRR-20 an item's note names its kind, its screens and its context, and a bad usedOn is badItem", async () => {
    const id = "0f0e0d0c-0b0a-4090-8000-000000000001";
    await post({
      target_lang: "am",
      items: [
        { key: "a", source: "Save", usedOn: ["Home", "Search"], context: "Button label" },
        { key: "b", source: "Post" },
        { key: "c", source: "Draft", context: "  " },
      ],
    });
    expect(asked("site_translation")[0]?.material.notes).toEqual([
      "interface text; shows on: Home, Search; note: Button label",
      "interface text",
      "interface text",
    ]);
    state.asks = [];
    await post({
      scope: "entity",
      target_lang: "am",
      items: [
        { key: `category:${id}`, source: "Cars", type: "category", id, field: "name" },
        {
          key: `location:${id}`,
          source: "Addis",
          type: "location",
          id,
          field: "name",
          usedOn: ["Filters"],
        },
      ],
    });
    expect(asked("site_translation")[0]?.material.notes).toEqual([
      "category name (field name)",
      "place name (field name); shows on: Filters",
    ]);
    expect(
      await post({ target_lang: "am", items: [{ key: "k", source: "s", usedOn: [5] }] }),
    ).toEqual({ status: 400, body: { error: "badItem" } });
  });
});

describe("GET /api/translate on defineRoute (Foundations turn 19)", () => {
  it("TRR-11 F1-7d — a writer refusal is read by its code and detail: another detail, or none where one is owed, is writerFailed", async () => {
    const table: [string, string][] = [
      [" permissionDenied:language ", "scope"],
      ["permissionDenied:other", "writerFailed"],
      ["badValue", "writerFailed"],
      ["badValue:other", "writerFailed"],
      ["required", "writerFailed"],
      ["step-up required:", "stepUp"],
      ["a step-up required", "writerFailed"],
    ];
    const sent = items(table.length);
    table.forEach(([message], index) => state.writerErrors.set(`e2e.trr.${index}`, message));
    const answer = await post({ target_lang: "am", items: sent });
    expect(answer.body).toEqual({
      done: 0,
      flagged: 0,
      failed: table.map(([, code], index) => ({ key: `e2e.trr.${index}`, reason: code })),
      outcomes: [],
    });
  });

  it("TXL-2 GET /api/translate answers the list to a holder of translations:manage and reads no provider", async () => {
    state.permissions = new Set(["translations:machine"]);
    expect(await get()).toEqual({ status: 403, body: { error: "forbidden" } });
    state.permissions = new Set(["translations:manage"]);
    const answer = await get();
    expect(answer.status).toBe(200);
    expect(answer.body).toEqual({ languages: expect.any(Array) });
    const languages = answer.body.languages as { code: string; name: string }[];
    expect(languages.find((entry) => entry.code === "sw")).toEqual({
      code: "sw",
      name: "Swahili",
    });
    expect(languages.length).toBeGreaterThan(100);
    // no provider was read, no audit row written, nothing spent
    expect(state.asks).toEqual([]);
    expect(state.presses).toEqual([]);
  });
});
