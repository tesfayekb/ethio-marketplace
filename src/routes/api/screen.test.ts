import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Stage 2 B3, Part A (SST-4) — THE SCREEN ROUTE: a body without `listingId` is refused before the dial
 * is spent, a spent dial is the 429 `rateLimited`, and the answer `{ ok: true }` comes at once, whether or
 * not the start (a fake that never resolves) has ended. Built on publish.test.ts's mocks.
 */

const LISTING = "11111111-1111-4111-8111-111111111111";

const state = {
  allowed: true,
  spends: [] as { action: string; key: string; limit: number; window: string }[],
  starts: [] as string[],
  startWork: (): Promise<void> => Promise.resolve(),
};

vi.mock("@/server/supabase/user-client", () => {
  const routeJson = (body: unknown, status: number) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  return {
    routeJson,
    logRouteError: () => undefined,
    userClientFromRequest: async () => ({
      supabase: {},
      userId: "seller-1",
      reason: null,
      message: "",
    }),
    refuseUserClient: () => null,
    anonymousClient: () => null,
    consumeRate: async (action: string, key: string, limit: number, window: string) => {
      state.spends.push({ action, key, limit, window });
      return {
        allowed: state.allowed,
        resetsAt: state.allowed ? null : "2026-12-07T13:00:00Z",
        remaining: 0,
      };
    },
    envDial: (_name: string, fallback: number) => fallback,
    upstreamFailed: () => false,
    upstreamUnavailable: () => routeJson({ error: "upstream unavailable" }, 503),
    doorAnswer: (data: unknown) => data,
  };
});
vi.mock("@/server/visitor-key", () => ({
  addressKey: () => "hashed:203.0.113.9",
  visitorKey: () => ({ key: "hashed:203.0.113.9", pass: false }),
  subjectKey: (text: string) => `hashed:${text}`,
}));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
vi.mock("@/server/jobs/screening-run", () => ({
  startScreening: (_admin: unknown, item: string) => {
    state.starts.push(item);
    return state.startWork();
  },
}));

const { Route } = await import("@/routes/api/listings/screen");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;

/** The route's POST handler, found by shape: a function or the test fails. */
function postHandler(): Handler {
  const server: unknown = Reflect.get(Route.options, "server");
  const handlers: unknown =
    typeof server === "object" && server !== null ? Reflect.get(server, "handlers") : null;
  const found: unknown =
    typeof handlers === "object" && handlers !== null ? Reflect.get(handlers, "POST") : null;
  if (typeof found !== "function") throw new Error("the route has no POST handler");
  return (ctx) => Reflect.apply(found, undefined, [ctx]);
}

async function post(body: unknown): Promise<Response> {
  return postHandler()({
    request: new Request("http://local/api/listings/screen", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    params: {},
  });
}

beforeEach(() => {
  state.allowed = true;
  state.spends = [];
  state.starts = [];
  state.startWork = () => Promise.resolve();
});

describe("POST /api/listings/screen (SST-4)", () => {
  it("SST-4 a body without listingId or with an extra key is refused before the dial is spent and nothing starts", async () => {
    for (const body of [{}, { listingId: "not-a-uuid" }, { listingId: LISTING, extra: 1 }]) {
      const response = await post(body);
      expect(response.status).toBe(200);
      const payload = (await response.json()) as { ok: boolean; refusals: unknown[] };
      expect(payload.ok).toBe(false);
      expect(payload.refusals[0]).toMatchObject({ reason: "badShape" });
    }
    expect(state.spends).toEqual([]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(state.starts).toEqual([]);
  });

  it("SST-9 a spent dial is the 429 rateLimited and nothing starts", async () => {
    state.allowed = false;
    const response = await post({ listingId: LISTING });
    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({ error: "rateLimited" });
    expect(state.spends).toEqual([
      { action: "screen-start", key: "seller-1", limit: 30, window: "3600 seconds" },
    ]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(state.starts).toEqual([]);
  });

  it("SST-10 the answer is { ok: true } at once, and the start is asked for the listing, though it never ends", async () => {
    state.startWork = () => new Promise<void>(() => undefined);
    const response = await post({ listingId: LISTING });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(state.starts).toEqual([LISTING]);
  });
});
