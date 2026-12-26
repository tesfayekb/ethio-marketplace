import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  staff: true,
  target: null as { service: string; name: string } | null,
  answer: { kind: "ok", chatId: -100 } as Record<string, unknown>,
  rpc: [] as Array<{ name: string; args: Record<string, unknown> }>,
  asked: [] as string[],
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
      return {
        data: name === "site_channel_target" ? state.target : true,
        error: null,
        status: 200,
      };
    },
  },
}));
vi.mock("@/server/telegram/bot", () => ({
  checkChannel: async (name: string) => {
    state.asked.push(name);
    return state.answer;
  },
}));

const { Route } = await import("./check");
type Handler = (ctx: { request: Request }) => Promise<Response>;
const route: unknown = Route;
const POST = (route as { server: { handlers: { POST: Handler } } }).server.handlers.POST;

const CHANNEL = "11111111-1111-4111-8111-111111111111";
const NAME = "e2e_scratch_channel";

async function post(body: unknown = { id: CHANNEL }): Promise<[number, unknown]> {
  const response = await POST({
    request: new Request("http://local/api/admin/site-channels/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  return [response.status, await response.json()];
}

const stored = () => state.rpc.filter((call) => call.name === "site_channel_checked");

beforeEach(() => {
  state.staff = true;
  state.target = { service: "telegram", name: NAME };
  state.answer = { kind: "ok", chatId: -100 };
  state.rpc = [];
  state.asked = [];
});

describe("POST /api/admin/site-channels/check (cursor-stage3-x3, contract 4)", () => {
  it("SCHK-1 a good check asks the channel's name and stores its id there", async () => {
    expect(await post()).toEqual([200, { checked: true }]);
    expect(state.asked).toEqual([NAME]);
    expect(stored()).toEqual([
      {
        name: "site_channel_checked",
        args: { p_channel: CHANNEL, p_name: NAME, p_chat: -100, p_code: null },
      },
    ]);
  });

  it("SCHK-2 a refusal is stored and answered with its code; no channel is 404 and nothing is asked", async () => {
    state.answer = { kind: "refused", code: "cannotDelete" };
    expect(await post()).toEqual([200, { checked: false, code: "cannotDelete" }]);
    expect(stored()).toMatchObject([{ args: { p_chat: null, p_code: "cannotDelete" } }]);

    state.rpc = [];
    state.asked = [];
    state.target = null;
    expect(await post()).toEqual([404, { error: "channelNotFound" }]);
    expect(state.asked).toEqual([]);
    expect(stored()).toEqual([]);
  });

  it("SCHK-3 no answer about the channel is 503 and stores nothing; a caller without services:manage is refused before any read", async () => {
    state.answer = { kind: "retry", why: "timeout", waitSeconds: null };
    expect(await post()).toEqual([503, { error: "providerUnavailable" }]);
    expect(stored()).toEqual([]);

    state.rpc = [];
    state.staff = false;
    expect(await post()).toEqual([403, { error: "forbidden" }]);
    expect(state.rpc).toEqual([]);
    expect(await post({ id: "x" })).toEqual([403, { error: "forbidden" }]);
  });
});
