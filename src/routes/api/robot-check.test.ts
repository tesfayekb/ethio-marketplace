import { randomBytes } from "node:crypto";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { readPassValue } from "@/server/visitor-pass";

/**
 * Stage 5 (R5T, DEC-880) — THE ROBOT CHECK'S ROUTE. The verifier and the dial are counted: a body
 * out of shape and a spent dial are proven to have asked nobody, and a pass is proven to be set on
 * a passed check alone.
 */
const state = vi.hoisted(() => ({
  dials: [] as { action: string; key: string }[],
  dialAllowed: true,
  check: { siteKey: "site-key" } as { siteKey: string } | null,
  asked: [] as string[],
  verdict: "passed" as "passed" | "failed" | "off" | "throws",
  secret: null as string | null,
  logs: [] as string[],
}));

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  consumeRate: async (action: string, key: string) => {
    state.dials.push({ action, key });
    return { allowed: state.dialAllowed, resetsAt: "2026-12-31T12:00:00Z", remaining: 0 };
  },
  upstreamUnavailable: (path: string, what: string) => {
    state.logs.push(`${path} ${what}`);
    return new Response(JSON.stringify({ error: "upstream unavailable" }), { status: 503 });
  },
}));
vi.mock("@/server/visitor-key", () => ({
  addressKey: () => "hashed:203.0.113.9",
  visitorKey: () => ({ key: "hashed:203.0.113.9", pass: false }),
  subjectKey: (text: string) => `hashed:${text}`,
}));
vi.mock("@/server/robot-check.server", () => ({
  ROBOT_TOKEN_MAX_CHARS: 2048,
  robotCheck: () => state.check,
  drawsRobotCheck: () => false,
  verifyRobotToken: async (token: string) => {
    state.asked.push(token);
    if (state.verdict === "throws") throw new Error("turnstile siteverify 502");
    return state.verdict;
  },
}));
vi.mock("@/server/visitor-pass", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/visitor-pass")>()),
  passSecret: () => state.secret,
}));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));

const { Route } = await import("@/routes/api/robot-check");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const handlers = (Route.options as { server: { handlers: { GET: Handler; POST: Handler } } }).server
  .handlers;
/** Rule 50: a secret of a test is random, never a literal shaped like one. */
const PASS_SECRET = randomBytes(32).toString("hex");
const URL_ = "http://local/api/robot-check";
const get = () => handlers.GET({ request: new Request(URL_), params: {} });
const post = (body: unknown) =>
  handlers.POST({
    request: new Request(URL_, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    params: {},
  });

beforeEach(() => {
  state.dials = [];
  state.dialAllowed = true;
  state.check = { siteKey: "site-key" };
  state.asked = [];
  state.verdict = "passed";
  state.secret = PASS_SECRET;
  state.logs = [];
});

describe("/api/robot-check (Stage 5 R5T, DEC-880)", () => {
  it("RCR-1 GET answers the site key when the check is on and null when it is off, for a shared cache of five minutes", async () => {
    const on = await get();
    expect(on.status).toBe(200);
    expect(await on.json()).toEqual({ siteKey: "site-key" });
    expect(on.headers.get("cache-control")).toBe("public, max-age=300");
    state.check = null;
    expect(await (await get()).json()).toEqual({ siteKey: null });
    expect(state.dials).toEqual([]);
  });

  it("RCR-2 a passed token answers ok and sets one pass, on an answer nothing may store", async () => {
    const answer = await post({ token: "good" });
    expect(answer.status).toBe(200);
    expect(await answer.json()).toEqual({ ok: true });
    expect(answer.headers.get("cache-control")).toBe("no-store");
    const cookie = answer.headers.get("set-cookie") ?? "";
    expect(cookie).toMatch(
      /^__Host-pass=[^;]+; Max-Age=86400; Path=\/; HttpOnly; Secure; SameSite=Lax$/,
    );
    const value = cookie.slice("__Host-pass=".length, cookie.indexOf(";"));
    expect(readPassValue(value, Date.now() / 1000, PASS_SECRET)).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(state.asked).toEqual(["good"]);
    expect(state.dials).toEqual([{ action: "robot-check:address", key: "hashed:203.0.113.9" }]);
  });

  it("RCR-3 a refused token answers 403 robotCheckFailed and sets nothing", async () => {
    state.verdict = "failed";
    const answer = await post({ token: "bad" });
    expect(answer.status).toBe(403);
    expect(await answer.json()).toEqual({ error: "robotCheckFailed" });
    expect(answer.headers.get("set-cookie")).toBeNull();
  });

  it("RCR-4 with the check off, or the pass's secret missing, the answer is 503 robotCheckOff and nothing is set", async () => {
    state.verdict = "off";
    const off = await post({ token: "any" });
    expect(off.status).toBe(503);
    expect(await off.json()).toEqual({ error: "robotCheckOff" });
    expect(off.headers.get("set-cookie")).toBeNull();
    state.verdict = "passed";
    state.secret = null;
    const noSecret = await post({ token: "any" });
    expect(noSecret.status).toBe(503);
    expect(noSecret.headers.get("set-cookie")).toBeNull();
  });

  it("RCR-5 a check that cannot be asked answers 503 with one log line and no provider words", async () => {
    state.verdict = "throws";
    const answer = await post({ token: "any" });
    expect(answer.status).toBe(503);
    expect(await answer.text()).not.toContain("turnstile");
    expect(answer.headers.get("set-cookie")).toBeNull();
    expect(state.logs).toEqual(["/api/robot-check turnstile siteverify"]);
  });

  it("RCR-6 a body out of shape answers 400 badShape and asks nobody; the dial was spent before it was read", async () => {
    for (const body of [{}, { token: "" }, { token: "x".repeat(2049) }, { token: "t", more: 1 }]) {
      state.asked = [];
      state.dials = [];
      const answer = await post(body);
      expect(answer.status, JSON.stringify(body).slice(0, 40)).toBe(400);
      expect(await answer.json()).toEqual({ error: "badShape" });
      expect(state.asked).toEqual([]);
      expect(state.dials).toHaveLength(1);
    }
  });

  it("RCR-7 past the dial the answer is 429 rateLimited and nobody is asked", async () => {
    state.dialAllowed = false;
    const answer = await post({ token: "good" });
    expect(answer.status).toBe(429);
    expect(await answer.json()).toEqual({ error: "rateLimited", resetsAt: "2026-12-31T12:00:00Z" });
    expect(state.asked).toEqual([]);
    expect(answer.headers.get("set-cookie")).toBeNull();
  });
});
