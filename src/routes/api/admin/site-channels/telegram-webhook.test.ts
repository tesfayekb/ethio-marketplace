import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  staff: true,
  rpc: [] as Array<{ name: string; args: Record<string, unknown> }>,
}));

vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options }));
vi.mock("@/server/supabase/user-client", () => ({
  routeJson: (body: unknown, status: number) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    }),
  userClientFromRequest: async () => ({ userId: "staff-1", supabase: {} }),
  refuseUserClient: () => null,
  callerHasPermission: async (_client: unknown, permission: string) =>
    state.staff && permission === "services:manage" ? "allowed" : "denied",
  logRouteError: () => undefined,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: Record<string, unknown>) => {
      state.rpc.push({ name, args });
      return { data: null, error: null, status: 204 };
    },
  },
}));

const { Route } = await import("./telegram-webhook");
const { CANONICAL_ORIGIN } = await import("@/server/site-origin");
type Handler = (ctx: { request: Request }) => Promise<Response>;
const route: unknown = Route;
const { GET, POST } = (route as { server: { handlers: { GET: Handler; POST: Handler } } }).server
  .handlers;

// a host the site does not hold: nothing of the request may reach the registered address
const AT = "http://elsewhere.example/api/admin/site-channels/telegram-webhook";
const HELD = new URL("/api/public/telegram", CANONICAL_ORIGIN).href;

async function post(body: string = "{}"): Promise<[number, unknown]> {
  const response = await POST({
    request: new Request(AT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
  });
  return [response.status, await response.json()];
}

async function get(): Promise<[number, unknown]> {
  const response = await GET({ request: new Request(AT) });
  return [response.status, await response.json()];
}

const audited = () => state.rpc.map((call) => [call.name, call.args]);

let lines: string[] = [];

beforeEach(() => {
  state.staff = true;
  state.rpc = [];
  lines = [];
  vi.stubEnv("E2E_FAKE_TELEGRAM", "1");
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "");
  vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", "");
  for (const level of ["info", "warn", "error"] as const) {
    vi.spyOn(console, level).mockImplementation((...parts: unknown[]) => {
      lines.push(parts.map((part) => String(part)).join(" "));
    });
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the bot's connection route (cursor-stage3-set1, contract 4)", () => {
  it("SET1-3 POST registers the site's own address with the stand-in, audits the outcome, and GET then says connected", async () => {
    expect(await get()).toEqual([200, { connected: false }]);
    expect(state.rpc).toEqual([]);
    expect(await post()).toEqual([200, { connected: true }]);
    expect(audited()).toEqual([["site_bot_audit", { p_actor: "staff-1", p_code: null }]]);
    // the stand-in holds what it was given: the comparison is with the published origin
    expect(await get()).toEqual([200, { connected: true }]);
  });

  it("SET1-4 each failure answers its code and is audited with it; nothing answered, logged or audited holds the token, the secret or the provider's text", async () => {
    vi.stubEnv("E2E_FAKE_TELEGRAM", "");
    const token = `${1}:${randomBytes(24).toString("base64url")}`;
    const secret = randomBytes(24).toString("hex");
    const words = "Bad Request: words of the provider";
    let status = 400;
    const asked: Array<Record<string, unknown>> = [];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      asked.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ ok: false, error_code: status, description: words }), {
        status,
      });
    });

    const answers: unknown[] = [await post()];
    vi.stubEnv("TELEGRAM_BOT_TOKEN", token);
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", secret);
    answers.push(await post());
    status = 502;
    answers.push(await post());
    expect(answers).toEqual([
      [200, { connected: false, code: "notConfigured" }],
      [200, { connected: false, code: "providerRefused" }],
      [200, { connected: false, code: "providerUnavailable" }],
    ]);
    expect(audited().map((entry) => entry[1])).toEqual(
      ["notConfigured", "providerRefused", "providerUnavailable"].map((code) => ({
        p_actor: "staff-1",
        p_code: code,
      })),
    );
    expect(asked.map((body) => body["url"])).toEqual([HELD, HELD]);
    expect(await get()).toEqual([503, { error: "providerUnavailable" }]);
    status = 401;
    expect(await get()).toEqual([200, { connected: false }]);

    const said = JSON.stringify([answers, state.rpc, lines]);
    expect(said).not.toContain(token);
    expect(said).not.toContain(secret);
    expect(said).not.toContain(words);
    expect(lines.some((line) => line.includes("telegram-webhook providerRefused"))).toBe(true);
  });

  it("SET1-5 a caller without services:manage is refused on both methods before any call; a body over its ceiling or with a key is refused", async () => {
    let calls = 0;
    vi.stubEnv("E2E_FAKE_TELEGRAM", "");
    vi.stubGlobal("fetch", async () => {
      calls += 1;
      return new Response("{}", { status: 200 });
    });
    state.staff = false;
    expect(await post()).toEqual([403, { error: "forbidden" }]);
    expect(await get()).toEqual([403, { error: "forbidden" }]);
    state.staff = true;
    expect(await post(JSON.stringify({ origin: "https://elsewhere.example" }))).toEqual([
      400,
      { error: "badShape" },
    ]);
    expect(await post(`{"pad":"${"x".repeat(300)}"}`)).toEqual([413, { error: "payloadTooLarge" }]);
    expect(calls).toBe(0);
    expect(state.rpc).toEqual([]);
  });
});
