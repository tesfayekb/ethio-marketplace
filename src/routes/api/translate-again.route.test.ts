import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";
import type { TranslationReviewCode } from "@/server/ai/tasks";
import type { Standing, StandingAnswer, StandingResult } from "@/server/translation-standing";

/**
 * Lane CTA (DEC-978, DEC-979) — a "translate again" press on the real route, boundary, pipeline and
 * comparison. The caller's client, the gateway's model call, the reading of what stands and the
 * verdict's client are fakes that record every call, so each case also proves what did NOT happen: no
 * write over a text that stays, no spend for a press with nothing to take.
 */
type Call = { name: string; args: Record<string, unknown> };
type Ask = { task: string; material: Record<string, unknown> };

const state = vi.hoisted(() => ({
  calls: [] as Call[],
  asks: [] as Ask[],
  presses: [] as string[],
  verdicts: [] as Call[],
  logs: [] as string[],
  /** The answers to the two readings of what stands, in the order asked. */
  standings: [] as unknown[],
  readings: 0,
  verdictAnswers: [] as (string | null)[],
  reviewWord: "ok",
  /** The texts the comparison prefers; every other pair is `same`. */
  better: new Set<string>(),
  comparisonFails: false,
}));

vi.mock("@/server/supabase/user-client", async (original) => {
  const actual = await original<typeof import("@/server/supabase/user-client")>();
  const client = {
    rpc: async (name: string, args: Record<string, unknown>) => {
      state.calls.push({ name, args });
      if (name === "translation_scope_ok_read") return { data: true, error: null, status: 200 };
      if (name === "admin_translation_pipeline_kit") {
        const data = { name_en: "Swahili", name_native: "Kiswahili", guide: "", terms: [] };
        return { data: { ...data, keep: [], examples: [] }, error: null, status: 200 };
      }
      return { data: { ok: true, flagged: false }, error: null, status: 200 };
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
    callerHasPermission: async () => "allowed",
    logRouteError: (_path: string, error: unknown) => {
      state.logs.push(errorText(error));
    },
  };
});
vi.mock("@/server/translation-standing", () => ({
  readStanding: async (input: { items: { key: string }[] }) => {
    const answer = state.standings[
      Math.min(state.readings, state.standings.length - 1)
    ] as StandingResult;
    state.readings += 1;
    if (!answer.ok) return answer;
    // The rows of the items asked: a key's number is its place in the planned answer.
    const rows = input.items.flatMap(
      (item) => answer.value.items[Number(item.key.split(".").pop())] ?? [],
    );
    return { ok: true, value: { ...answer.value, items: rows } };
  },
}));
vi.mock("@/server/ai/gateway", () => ({
  taskStamp: (task: string) => ({
    task,
    version: 1,
    model: task === "site_translation" ? "model-a" : "model-b",
  }),
  aiCall: async (task: string, material: Record<string, unknown>) => {
    state.asks.push({ task, material });
    const list = (key: string) => (material[key] ?? []) as string[];
    if (task === "site_translation") {
      const items = list("texts").map((text, index) => ({ n: index + 1, text: `neno ${text}` }));
      return { ok: true, value: { items } };
    }
    if (task === "translation_review") {
      const items = list("candidates").map((_, index) => ({
        n: index + 1,
        code: state.reviewWord,
      }));
      return { ok: true, value: { items } };
    }
    if (state.comparisonFails) return { ok: false, reason: "timeout" };
    const second = list("second");
    const items = list("first").map((text, index) => ({
      n: index + 1,
      code: state.better.has(text)
        ? "first"
        : state.better.has(second[index] ?? "")
          ? "second"
          : "same",
    }));
    return { ok: true, value: { items } };
  },
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: Record<string, unknown>) => {
      const answer = state.verdictAnswers[state.verdicts.length] ?? "approved";
      state.verdicts.push({ name, args });
      return answer === "error"
        ? { data: null, error: { message: "permissionDenied" } }
        : { data: answer, error: null };
    },
  },
}));
vi.mock("@/server/dials", () => ({
  spend: async (dial: { action: string }) => {
    state.presses.push(dial.action);
    return { allowed: true, resetsAt: null, remaining: 0 };
  },
}));

const { Route } = await import("./translate");
type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const POST = (Route.options as { server: { handlers: { POST: Handler } } }).server.handlers.POST;

async function press(body: Record<string, unknown>) {
  const response = await POST({
    request: new Request("https://staging.example/api/translate", {
      method: "POST",
      headers: { Authorization: "Bearer test-only-session", "Content-Type": "application/json" },
      body: JSON.stringify({ target_lang: "sw", ...body }),
    }),
    params: {},
  });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

const PAIR = [
  { task: "site_translation", version: 1, model: "model-a" },
  { task: "translation_review", version: 1, model: "model-b" },
];
const row = (place: number, over: Partial<Standing> = {}): Standing => ({
  source: `Text number ${place}`,
  value: `maandishi ya zamani ${place}`,
  status: "approved",
  person: false,
  updatedAt: "2026-12-01T00:00:00Z",
  ...over,
});
const answer = (rows: Standing[], over: Partial<StandingAnswer> = {}): StandingResult => ({
  ok: true,
  value: { approval: PAIR, catalogueLanguage: false, items: rows, ...over },
});
const items = (count: number) =>
  Array.from({ length: count }, (_, place) => ({
    key: `e2e.tar.${place}`,
    source: `Text number ${place}`,
  }));
const fresh = (place: number) => `neno Text number ${place}`;
const written = () =>
  state.calls
    .filter((call) => call.name.startsWith("admin_machine_"))
    .map((call) => call.args.p_key ?? call.args.p_id);
const asked = (task: string) => state.asks.filter((ask) => ask.task === task);
const left = (body: Record<string, unknown>) =>
  (body.left as { key: string; why: string }[]).map((entry) => `${entry.key} ${entry.why}`);

beforeEach(() => {
  Object.assign(state, {
    calls: [],
    asks: [],
    presses: [],
    verdicts: [],
    logs: [],
    standings: [],
    readings: 0,
    verdictAnswers: [],
    reviewWord: "ok" satisfies TranslationReviewCode,
    better: new Set<string>(),
    comparisonFails: false,
  });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/translate, translate again (lane CTA)", () => {
  it("TAR-1 a text that stands is replaced only by a better one: the better new text is written and its verdict asked, the other stays and no writer is called for it", async () => {
    state.standings = [answer([row(0), row(1), row(2)])];
    state.better = new Set([fresh(0), fresh(1)]);
    const done = await press({ items: items(3), again: { person: false } });
    expect(done.status).toBe(200);
    expect(written()).toEqual(["e2e.tar.0", "e2e.tar.1"]);
    expect(done.body).toMatchObject({ done: 2, failed: [] });
    expect(left(done.body)).toEqual(["e2e.tar.2 kept"]);
    expect(state.verdicts.map((call) => call.args.p_value)).toEqual([fresh(0), fresh(1)]);
    expect(state.presses).toEqual(["machine-translate:again"]);
  });

  it("TAR-2 the comparison is blind: the new text's place alternates, and the translator is shown neither the standing text nor an example", async () => {
    state.standings = [answer([row(0), row(1)])];
    await press({ items: items(2), again: { person: false } });
    const [versus] = asked("translation_versus");
    expect(versus?.material.first).toEqual([fresh(0), "maandishi ya zamani 1"]);
    expect(versus?.material.second).toEqual(["maandishi ya zamani 0", fresh(1)]);
    expect(JSON.stringify(asked("site_translation"))).not.toContain("zamani");
    const kit = state.calls.find((call) => call.name === "admin_translation_pipeline_kit");
    expect(kit?.args.p_keys).toEqual([]);
  });

  it("TAR-3 while the language's AI approval is off, or stands for other models, an approved text is not taken, a waiting one is, and a press with nothing to take spends nothing and asks no model", async () => {
    const other = [{ task: "site_translation", version: 1, model: "model-old" }];
    for (const approval of [null, other]) {
      state.standings = [answer([row(0)], { approval })];
      state.readings = 0;
      const none = await press({ items: items(1), again: { person: false } });
      expect(none.body).toMatchObject({ done: 0, failed: [], outcomes: [] });
      expect(left(none.body)).toEqual(["e2e.tar.0 approvalOff"]);
    }
    expect(state.presses).toEqual([]);
    expect(state.asks).toEqual([]);
    expect(written()).toEqual([]);

    state.standings = [answer([row(0), row(1, { status: "machine" })], { approval: null })];
    state.readings = 0;
    state.better = new Set([fresh(1)]);
    state.verdictAnswers = ["passed"];
    const some = await press({ items: items(2), again: { person: false } });
    expect(written()).toEqual(["e2e.tar.1"]);
    expect(left(some.body)).toEqual(["e2e.tar.0 approvalOff"]);
  });

  it("TAR-4 a person's text is taken only when the press says so, and the catalogue's own language's names never", async () => {
    state.standings = [answer([row(0, { person: true })])];
    const without = await press({ items: items(1), again: { person: false } });
    expect(left(without.body)).toEqual(["e2e.tar.0 person"]);
    state.readings = 0;
    state.better = new Set([fresh(0)]);
    await press({ items: items(1), again: { person: true } });
    expect(written()).toEqual(["e2e.tar.0"]);

    state.calls = [];
    state.readings = 0;
    state.standings = [answer([row(0)], { catalogueLanguage: true })];
    const name = {
      ...items(1)[0],
      type: "category",
      id: "0f0e0d0c-0b0a-4090-8000-000000000001",
      field: "name",
    };
    const names = await press({ scope: "entity", items: [name], again: { person: true } });
    expect(left(names.body)).toEqual(["e2e.tar.0 catalogue"]);
    expect(written()).toEqual([]);
  });

  it("TAR-5 a new text the review holds never replaces one that stands, and is written where nothing stands", async () => {
    state.standings = [
      answer([row(0), row(1, { value: null, status: "untranslated", updatedAt: null })]),
    ];
    state.reviewWord = "meaning";
    state.verdictAnswers = ["held"];
    const done = await press({ items: items(2), again: { person: false } });
    expect(written()).toEqual(["e2e.tar.1"]);
    expect(asked("translation_versus")).toEqual([]);
    expect(done.body.left).toEqual([
      { key: "e2e.tar.0", why: "held", codes: [], review: "meaning" },
    ]);
  });

  it("TAR-6 what stands is read again before the first write: a text, or its English, that moved while the models ran is left; a second reading that fails writes nothing", async () => {
    state.better = new Set([fresh(0), fresh(1), fresh(2)]);
    state.standings = [
      answer([row(0), row(1), row(2)]),
      answer([row(0, { value: "mtu aliandika" }), row(1, { source: "Another text" }), row(2)]),
    ];
    const done = await press({ items: items(3), again: { person: false } });
    expect(written()).toEqual(["e2e.tar.2"]);
    expect(left(done.body)).toEqual(["e2e.tar.0 changed", "e2e.tar.1 changed"]);

    state.calls = [];
    state.readings = 0;
    state.standings = [answer([row(0)]), { ok: false, message: "timeout" }];
    expect((await press({ items: items(1), again: { person: false } })).status).toBe(500);
    expect(written()).toEqual([]);
    expect(state.logs.some((line) => line.includes("read again: timeout"))).toBe(true);
  });

  it("TAR-7 an English text the database does not hold is left before any model call", async () => {
    state.standings = [answer([row(0, { source: "The English of today" })])];
    const done = await press({ items: items(1), again: { person: false } });
    expect(left(done.body)).toEqual(["e2e.tar.0 changed"]);
    expect(state.asks).toEqual([]);
  });

  it("TAR-8 a comparison that does not answer leaves the text and fails the item; nothing is written", async () => {
    state.standings = [answer([row(0)])];
    state.comparisonFails = true;
    const done = await press({ items: items(1), again: { person: false } });
    expect(done.body).toMatchObject({
      done: 0,
      failed: [{ key: "e2e.tar.0", reason: "providerUnavailable" }],
      left: [],
    });
    expect(written()).toEqual([]);
  });

  it("TAR-9 a write over an approved text that is not approved again stops the press's writes over approved texts and no others; a verdict that did not arrive is asked once more", async () => {
    state.standings = [answer([row(0), row(1), row(2, { status: "machine" })])];
    state.better = new Set([fresh(0), fresh(1), fresh(2)]);
    state.verdictAnswers = ["passed", "passed"];
    const done = await press({ items: items(3), again: { person: false } });
    expect(written()).toEqual(["e2e.tar.0", "e2e.tar.2"]);
    expect(left(done.body)).toEqual(["e2e.tar.1 approvalOff"]);

    Object.assign(state, { calls: [], verdicts: [], readings: 0 });
    state.standings = [answer([row(0), row(1)])];
    state.verdictAnswers = ["error", "approved", "approved"];
    const again = await press({ items: items(2), again: { person: false } });
    expect(state.verdicts.length).toBe(3);
    expect(written()).toEqual(["e2e.tar.0", "e2e.tar.1"]);
    expect(left(again.body)).toEqual([]);
  });

  it("TAR-10 a press takes at most a hundred texts, its shape is strict, and a body without `again` answers as before, with no reading of what stands", async () => {
    expect(await press({ items: items(101), again: { person: false } })).toEqual({
      status: 413,
      body: { error: "tooManyItems" },
    });
    for (const again of [true, {}, { person: "yes" }, { person: false, more: 1 }]) {
      expect(await press({ items: items(1), again })).toEqual({
        status: 400,
        body: { error: "badShape" },
      });
    }
    expect(state.calls).toEqual([]);
    const plain = await press({ items: items(2) });
    expect(plain.status).toBe(200);
    expect("left" in plain.body).toBe(false);
    expect(state.readings).toBe(0);
    expect(asked("translation_versus")).toEqual([]);
    expect(state.presses).toEqual(["machine-translate:press"]);
  });
});
