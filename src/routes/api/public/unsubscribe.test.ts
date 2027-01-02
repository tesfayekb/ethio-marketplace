import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";
import { linkExpiry, makeLinkToken } from "@/server/mail/link-token";

/**
 * Stage 3 a2 (contract 12, MSD-7) — THE OFF LINK'S ROUTE. The service client and the dial are
 * counted: a GET and every refusal are proven to have called nothing, and the dial is proven spent
 * BEFORE the token is read. Every secret, id and token is made at run time.
 */
const state = {
  rpc: [] as Array<{ name: string; args: Record<string, unknown> }>,
  rpcAnswer: { done: true } as unknown,
  rpcError: null as { message: string } | null,
  dials: [] as Array<{ action: string; key: string; limit: number; window: string }>,
  dialAllowed: true,
  routeErrors: [] as string[],
};

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    state.routeErrors.push(errorText(error));
  },
  consumeRate: async (action: string, key: string, limit: number, window: string) => {
    state.dials.push({ action, key, limit, window });
    return { allowed: state.dialAllowed, resetsAt: "2026-12-17T12:00:00Z", remaining: 0 };
  },
}));
vi.mock("@/server/visitor-key", () => ({
  addressKey: () => "hashed:203.0.113.9",
  visitorKey: () => ({ key: "hashed:203.0.113.9", pass: false }),
  subjectKey: (text: string) => `hashed:${text}`,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: Record<string, unknown>) => {
      state.rpc.push({ name, args });
      return { data: state.rpcAnswer, error: state.rpcError };
    },
  },
}));

const { Route } = await import("@/routes/api/public/unsubscribe");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const handlers = (Route.options as { server: { handlers: { GET: Handler; POST: Handler } } }).server
  .handlers;

const SECRET = randomBytes(32).toString("hex");
const nowSeconds = () => Math.floor(Date.now() / 1000);
const USER = "00000000-0000-4000-8000-0000000000a1";
const CLAIMS = { user: USER, event: "listing.held", channel: "email" };
const goodToken = (secret = SECRET, expires = linkExpiry(nowSeconds())) =>
  makeLinkToken(CLAIMS, expires, secret);

const url = (query: string) => `http://local/api/public/unsubscribe${query}`;
const get = (query: string): Promise<Response> =>
  handlers.GET({ request: new Request(url(query)), params: {} });
function post(query: string, init: RequestInit = {}): Promise<Response> {
  return handlers.POST({
    request: new Request(url(query), { method: "POST", ...init }),
    params: {},
  });
}
const withToken = (token: string) => `?t=${encodeURIComponent(token)}`;

const lines: string[] = [];

async function expectBadLink(response: Response): Promise<void> {
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: "badLink" });
  expect(state.rpc).toEqual([]);
}

beforeEach(() => {
  vi.stubEnv("MAIL_LINK_SECRET", SECRET);
  state.rpc = [];
  state.rpcAnswer = { done: true };
  state.rpcError = null;
  state.dials = [];
  state.dialAllowed = true;
  state.routeErrors = [];
  lines.length = 0;
  for (const level of ["info", "warn", "error"] as const)
    vi.spyOn(console, level).mockImplementation((...parts: unknown[]) => {
      lines.push(parts.map(String).join(" "));
    });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("MSD-7 — the off link's route (contract 12)", () => {
  it("MSD-7a a GET answers the 303 to the confirm screen and changes, spends and calls nothing", async () => {
    const token = goodToken();
    const response = await get(withToken(token));
    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toBe(
      `/notifications/off?t=${encodeURIComponent(token)}`,
    );
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(state.rpc).toEqual([]);
    expect(state.dials).toEqual([]);
    // Whatever the token is, a GET only points at the screen; the screen's own POST judges it.
    expect((await get(withToken("anything-at-all"))).status).toBe(303);
    expect(state.rpc).toEqual([]);
  });

  it("MSD-7b a GET with no token or another key is the constant 400", async () => {
    await expectBadLink(await get(""));
    await expectBadLink(await get(`${withToken(goodToken())}&u=1`));
    await expectBadLink(await get("?t="));
    expect(state.dials).toEqual([]);
  });

  it("MSD-7c a POST with a good token calls notice_unsubscribe once for the token's own claims", async () => {
    const response = await post(withToken(goodToken()));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(state.rpc).toEqual([
      {
        name: "notice_unsubscribe",
        args: { p_user: USER, p_event: "listing.held", p_channel: "email" },
      },
    ]);
  });

  it("MSD-7d the dial is spent once by network address, before the token is read", async () => {
    await post(withToken(goodToken()));
    await post(withToken("a-token-that-is-nothing"));
    expect(state.dials).toEqual([
      { action: "mail:unsubscribe", key: "hashed:203.0.113.9", limit: 30, window: "3600 seconds" },
      { action: "mail:unsubscribe", key: "hashed:203.0.113.9", limit: 30, window: "3600 seconds" },
    ]);
    state.dials = [];
    state.rpc = [];
    state.dialAllowed = false;
    const spent = await post(withToken(goodToken()));
    expect(spent.status).toBe(429);
    expect(await spent.json()).toMatchObject({ error: "rateLimited" });
    const spentBad = await post(withToken("nothing"));
    expect(spentBad.status).toBe(429);
    // Before the query is parsed: a call with no token at all is rationed too.
    const spentShapeless = await post("");
    expect(spentShapeless.status).toBe(429);
    expect(state.dials).toHaveLength(3);
    expect(state.rpc).toEqual([]);
  });

  it("MSD-7e the mail client's one-click post and a JSON body are never read: the query's token alone acts", async () => {
    const token = goodToken();
    const oneClick = new Request(url(withToken(token)), {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=One-Click",
    });
    expect((await handlers.POST({ request: oneClick, params: {} })).status).toBe(200);
    expect(oneClick.bodyUsed).toBe(false);
    const json = new Request(url(withToken(token)), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ t: goodToken(SECRET, linkExpiry(nowSeconds() + 5)) }),
    });
    expect((await handlers.POST({ request: json, params: {} })).status).toBe(200);
    expect(json.bodyUsed).toBe(false);
    expect(state.rpc).toHaveLength(2);
    // A body alone, with no token in the query, acts on nothing.
    state.rpc = [];
    await expectBadLink(await post("", { method: "POST", body: JSON.stringify({ t: token }) }));
  });

  it("MSD-7f a bad form, an altered payload or mac, an expired token and another secret's token are the constant 400", async () => {
    const token = goodToken();
    const [payload = "", mac = ""] = token.split(".");
    // The first character holds six data bits; the last holds padding bits a decoder ignores.
    const flipped = (text: string) => `${text.startsWith("A") ? "B" : "A"}${text.slice(1)}`;
    const tokens = [
      "junk",
      `${payload}.`,
      `${flipped(payload)}.${mac}`,
      `${payload}.${flipped(mac)}`,
      `${payload}.${mac}.extra`,
      goodToken(SECRET, nowSeconds() - 1),
      goodToken(randomBytes(32).toString("hex")),
      "x".repeat(601),
    ];
    for (const bad of tokens) await expectBadLink(await post(withToken(bad)));
  });

  it("MSD-7g no secret in the environment is the constant 400 for every call, a good token included", async () => {
    const token = goodToken();
    vi.stubEnv("MAIL_LINK_SECRET", "");
    await expectBadLink(await post(withToken(token)));
    await expectBadLink(await post(withToken("junk")));
  });

  it("MSD-7h a channel the person cannot edit answers 200 with its reason, and a refused value the constant 400", async () => {
    state.rpcAnswer = { done: false, why: "notEditable" };
    const fixed = await post(withToken(goodToken()));
    expect(fixed.status).toBe(200);
    expect(await fixed.json()).toEqual({ ok: false, reason: "notEditable" });
    state.rpcAnswer = { done: false, why: "badValue" };
    const refused = await post(withToken(goodToken()));
    expect(refused.status).toBe(400);
    expect(await refused.json()).toEqual({ error: "badLink" });
    expect(state.rpc).toHaveLength(2);
  });

  it("MSD-7i a failed door or an answer out of shape is a server error, never a success", async () => {
    state.rpcError = { message: "connection refused" };
    const failed = await post(withToken(goodToken()));
    expect(failed.status).toBe(500);
    expect(await failed.text()).not.toContain("connection refused");
    state.rpcError = null;
    for (const answer of [null, {}, { done: "yes" }, { done: false, why: "other" }]) {
      state.rpcAnswer = answer;
      expect((await post(withToken(goodToken()))).status).toBe(500);
    }
  });

  it("MSD-7j no log line holds the token, the secret or the person's id", async () => {
    const token = goodToken();
    await post(withToken(token));
    await post(withToken("junk"));
    state.rpcError = { message: "connection refused" };
    await post(withToken(token));
    const all = [...lines, ...state.routeErrors].join("\n");
    for (const forbidden of [token, SECRET, USER]) expect(all).not.toContain(forbidden);
  });
});
