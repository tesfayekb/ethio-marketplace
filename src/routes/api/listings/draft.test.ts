import { beforeEach, describe, expect, it, vi } from "vitest";

import { PROVIDER_ERRORS } from "@/test/provider-errors";

/**
 * Foundations turn 3 (DEC-237) — THE DRAFT ROUTE ON defineRoute (C1), on the
 * publish.test.ts pattern: user-client.ts mocked whole, the rpc counted, so a
 * refused body is proven to never reach the door (G27/G38).
 */

const state = {
  rpcCalls: [] as { name: string; args: unknown }[],
  adminCalls: [] as { name: string; args: unknown }[],
  rpcAnswer: {
    data: { ok: true, listing_id: "l-1" } as unknown,
    error: null as unknown,
    status: 200,
  },
  rates: 0,
  logs: [] as string[],
  country: "XX" as string | null,
  signals: [] as AbortSignal[],
  adminAnswer: { data: null, error: null as { message: string } | null, status: 204 },
  adminFailure: null as unknown,
};

vi.mock("@/server/supabase/user-client", () => {
  const routeJson = (body: unknown, status: number) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  return {
    routeJson,
    logRouteError: (path: string, message: unknown) => {
      state.logs.push(`${path} ${String(message)}`);
    },
    userClientFromRequest: async () => ({
      supabase: {
        rpc: async (name: string, args: unknown) => {
          state.rpcCalls.push({ name, args });
          return state.rpcAnswer;
        },
      },
      userId: "seller-1",
      reason: null,
      message: "",
    }),
    refuseUserClient: () => null,
    anonymousClient: () => null,
    consumeRate: async () => {
      state.rates += 1;
      return { allowed: true, resetsAt: null, remaining: 9 };
    },
    envDial: (_name: string, fallback: number) => fallback,
    upstreamFailed: (error: { message?: string } | null, status: number) =>
      error !== null && (status === 0 || status >= 502),
    upstreamUnavailable: (path: string, what: string, status: number) => {
      state.logs.push(`${path} ${what}: upstream unavailable (${status})`);
      return routeJson({ error: "upstream unavailable" }, 503);
    },
    doorAnswer: (data: unknown) => data,
  };
});
vi.mock("@/server/visitor-key", () => ({
  addressKey: () => "hashed:203.0.113.9",
  visitorKey: () => ({ key: "hashed:203.0.113.9", pass: false }),
  subjectKey: (text: string) => `hashed:${text}`,
}));
vi.mock("@/server/geo/guess", () => ({ geoGuess: () => ({ country: state.country }) }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    // The residency write is a builder that takes its deadline (`abortSignal`), as the client's is.
    rpc: (name: string, args: unknown) => {
      state.adminCalls.push({ name, args });
      return {
        abortSignal: async (signal: AbortSignal) => {
          state.signals.push(signal);
          if (state.adminFailure !== null) throw state.adminFailure;
          return state.adminAnswer;
        },
      };
    },
  },
}));

const { Route, translate, RESIDENCY_DEADLINE_MS } = await import("@/routes/api/listings/draft");

async function post(body: unknown): Promise<Response> {
  const handlers = (
    Route.options as unknown as {
      server: {
        handlers: { POST: (ctx: { request: Request; params: unknown }) => Promise<Response> };
      };
    }
  ).server.handlers;
  return handlers.POST({
    request: new Request("http://local/api/listings/draft", {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: "Bearer t" },
      body: JSON.stringify(body),
    }),
    params: {},
  });
}

beforeEach(() => {
  state.rpcCalls = [];
  state.adminCalls = [];
  state.rpcAnswer = { data: { ok: true, listing_id: "l-1" }, error: null, status: 200 };
  state.rates = 0;
  state.logs = [];
  state.country = "XX";
  state.signals = [];
  state.adminAnswer = { data: null, error: null, status: 204 };
  state.adminFailure = null;
});

describe("POST /api/listings/draft on defineRoute (C1)", () => {
  it("DRT-1 a bad body answers the verdict with field step, and no rpc", async () => {
    const response = await post({ listingId: null, step: "x" });
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { ok: boolean; refusals: unknown[] };
    expect(payload.ok).toBe(false);
    expect(payload.refusals[0]).toMatchObject({ field: "step", reason: "badShape" });
    expect(state.rpcCalls).toEqual([]);
    expect(state.adminCalls).toEqual([]);
    expect(state.rates).toBe(0);
  });

  it("DRT-2 an unknown key is refused (strict), and no rpc", async () => {
    const response = await post({ listingId: null, step: 1, sellerId: "someone-else" });
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { ok: boolean; refusals: unknown[] };
    expect(payload.ok).toBe(false);
    expect(payload.refusals[0]).toMatchObject({ reason: "badShape", detail: "unrecognized_keys" });
    expect(state.rpcCalls).toEqual([]);
    expect(state.adminCalls).toEqual([]);
  });

  it("DRT-3 listings_price_bp_check answers the commission-range refusal", async () => {
    state.rpcAnswer = {
      data: null,
      error: { message: 'new row violates check constraint "listings_price_bp_check"' },
      status: 400,
    };
    const response = await post({ listingId: "l-1", step: 5, priceMode: "commission", priceBp: 9 });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "price_bp", reason: "commissionRange" }],
    });
  });

  it("DRT-4 success answers the door's answer, after the residency fact for the verified caller", async () => {
    const response = await post({ listingId: null, step: 1, categoryId: "cars", title: "  " });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, listing_id: "l-1" });
    expect(state.adminCalls).toEqual([
      { name: "residency_country_for", args: { p_user_id: "seller-1", p_request_country: "XX" } },
    ]);
    expect(state.rpcCalls).toHaveLength(1);
    expect(state.rpcCalls[0]).toMatchObject({
      name: "submit_listing",
      args: { p_listing_id: null, p_step: 1, p_category_id: "cars", p_title: null },
    });
  });

  it("DRT-5 translate answers null for every message it does not map; the door's code reaches the client as its reason", async () => {
    expect(translate("listings_price_bp_check")).toEqual({
      field: "price_bp",
      reason: "commissionRange",
    });
    expect(translate("listings_price_mode_check")).toEqual({
      field: "price_mode",
      reason: "badValue",
    });
    for (const message of [
      "rateLimited",
      "notYourListing",
      "accountDeactivated",
      "notSignedIn",
      "badValue:step",
      'duplicate key value violates unique constraint "listings_x_key"',
      "a sentence",
      "",
    ])
      expect(translate(message), message).toBeNull();

    // F1-5a — the shell's refusals reach the wizard as their codes, never as `doorError`.
    for (const [message, status] of [
      ["rateLimited", 429],
      ["notYourListing", 404],
      ["accountDeactivated", 403],
      ["notSignedIn", 401],
      ["badValue:step", 400],
    ] as const) {
      state.rpcAnswer = { data: null, error: { message }, status };
      const response = await post({ listingId: "l-1", step: 2 });
      expect(response.status).toBe(200);
      // `doorRefusal` keeps `code[:detail]` whole as the reason; the reader splits it.
      expect(await response.json(), message).toEqual({
        ok: false,
        refusals: [{ field: "door", reason: message }],
      });
    }

    // A sentence is a `doorError`, carrying the constraint's name when it names one (INC-447).
    state.rpcAnswer = {
      data: null,
      error: { message: 'duplicate key value violates unique constraint "listings_x_key"' },
      status: 409,
    };
    expect(await (await post({ listingId: "l-1", step: 2 })).json()).toEqual({
      ok: false,
      refusals: [{ field: "door", reason: "doorError", detail: "listings_x_key" }],
    });
  });

  it("DRT-6 a country the edge cannot name reaches the residency door as null, and the draft still goes to its door", async () => {
    state.country = null;
    const response = await post({ listingId: null, step: 1 });
    expect(await response.json()).toEqual({ ok: true, listing_id: "l-1" });
    expect(state.adminCalls).toEqual([
      { name: "residency_country_for", args: { p_user_id: "seller-1", p_request_country: null } },
    ]);
    expect(state.rpcCalls.map((call) => call.name)).toEqual(["submit_listing"]);
  });

  it("DRT-7 the residency write carries its 3-second deadline; one that fails or runs out is logged and the door still decides", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    expect(RESIDENCY_DEADLINE_MS).toBe(3000);
    const response = await post({ listingId: null, step: 1 });
    expect(await response.json()).toEqual({ ok: true, listing_id: "l-1" });
    expect(timeout).toHaveBeenCalledWith(RESIDENCY_DEADLINE_MS);
    expect(state.signals).toHaveLength(1);
    expect(state.signals[0]).toBeInstanceOf(AbortSignal);

    // the write answers an error: logged, and the draft goes on to its door
    state.adminAnswer = {
      data: null,
      error: { message: PROVIDER_ERRORS.TypeError.message },
      status: 500,
    };
    expect(await (await post({ listingId: null, step: 1 })).json()).toEqual({
      ok: true,
      listing_id: "l-1",
    });
    // the write is cut at its deadline: logged the same way, the draft goes on
    state.adminFailure = new DOMException("The operation timed out", "TimeoutError");
    expect(await (await post({ listingId: null, step: 1 })).json()).toEqual({
      ok: true,
      listing_id: "l-1",
    });
    expect(state.rpcCalls.map((call) => call.name)).toEqual([
      "submit_listing",
      "submit_listing",
      "submit_listing",
    ]);
    expect(state.logs.filter((line) => line.includes("residency:"))).toHaveLength(2);
    expect(state.logs.some((line) => line.includes(PROVIDER_ERRORS.TypeError.message))).toBe(true);
  });

  it("DRT-8 a failed residency write and the door's residencyUnknown answer 503 upstream unavailable; the same verdict after a write that held stays the door's", async () => {
    const unknown = {
      data: { ok: false, refusals: [{ field: "residency", reason: "residencyUnknown" }] },
      error: null,
      status: 200,
    };
    state.rpcAnswer = unknown;
    state.adminAnswer = {
      data: null,
      error: { message: PROVIDER_ERRORS.TypeError.message },
      status: 500,
    };
    const failed = await post({ listingId: null, step: 1 });
    expect(failed.status).toBe(503);
    expect(await failed.json()).toEqual({ error: "upstream unavailable" });

    state.adminAnswer = { data: null, error: null, status: 204 };
    state.adminFailure = new DOMException("The operation timed out", "TimeoutError");
    expect((await post({ listingId: null, step: 1 })).status).toBe(503);

    // the write held: the door's verdict reaches the person untouched
    state.adminFailure = null;
    const held = await post({ listingId: null, step: 1 });
    expect(held.status).toBe(200);
    expect(await held.json()).toEqual(unknown.data);

    // a failed write and any other refusal: the door's verdict, as before
    state.adminAnswer = {
      data: null,
      error: { message: PROVIDER_ERRORS.TypeError.message },
      status: 500,
    };
    state.rpcAnswer = {
      data: { ok: false, refusals: [{ field: "title", reason: "required" }] },
      error: null,
      status: 200,
    };
    const other = await post({ listingId: null, step: 1 });
    expect(other.status).toBe(200);
    expect(await other.json()).toEqual({
      ok: false,
      refusals: [{ field: "title", reason: "required" }],
    });
  });
});
