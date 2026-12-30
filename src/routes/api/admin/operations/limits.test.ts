import { beforeEach, describe, expect, it, vi } from "vitest";

const ROW = {
  action: "find:address",
  limit: 240,
  window: 3600,
  keys: 12,
  reached: 2,
  over: 1,
  busiest: 300,
};

const state = vi.hoisted(() => ({
  staff: true,
  signedIn: true,
  data: [] as unknown,
  error: null as { message: string; code: string } | null,
  rpc: [] as Array<{ name: string; args: { p_limits: Record<string, unknown>; p_hours: number } }>,
}));

vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options }));
vi.mock("@/server/supabase/user-client", () => ({
  routeJson: (body: unknown, status: number) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    }),
  userClientFromRequest: async () =>
    state.signedIn ? { userId: "staff-1", supabase: {} } : { userId: null, supabase: null },
  refuseUserClient: (_path: string, caller: { userId: string | null }) =>
    caller.userId === null
      ? new Response(JSON.stringify({ error: "notSignedIn" }), { status: 401 })
      : null,
  callerHasPermission: async (_client: unknown, permission: string) =>
    state.staff && permission === "operations:view" ? "allowed" : "denied",
  logRouteError: () => undefined,
  envDial: (_name: string, fallback: number) => fallback,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: { p_limits: Record<string, unknown>; p_hours: number }) => {
      state.rpc.push({ name, args });
      return { data: state.data, error: state.error, status: state.error ? 500 : 200 };
    },
  },
}));

const { Route } = await import("./limits");
type Handler = (ctx: { request: Request }) => Promise<Response>;
const route: unknown = Route;
const GET = (route as { server: { handlers: { GET: Handler } } }).server.handlers.GET;

async function get(search = ""): Promise<[number, unknown]> {
  const response = await GET({
    request: new Request(`http://local/api/admin/operations/limits${search}`),
  });
  return [response.status, await response.json()];
}

beforeEach(() => {
  state.staff = true;
  state.signedIn = true;
  state.data = [ROW];
  state.error = null;
  state.rpc = [];
});

describe("GET /api/admin/operations/limits (lane R5D)", () => {
  it("OPL-1 staff read a day by default: the rows as the database counted them, asked once with the registry", async () => {
    expect(await get()).toEqual([200, { hours: 24, limits: [ROW] }]);
    expect(state.rpc).toHaveLength(1);
    expect(state.rpc[0]?.name).toBe("limits_reached_read");
    expect(state.rpc[0]?.args.p_hours).toBe(24);
    expect(state.rpc[0]?.args.p_limits["find:address"]).toEqual({ limit: 240, window: 3600 });
  });

  it("OPL-2 the hours asked for are read; a number out of range, a word and a parameter it does not know are 400 and nothing is read", async () => {
    expect(await get("?hours=72")).toEqual([200, { hours: 72, limits: [ROW] }]);
    expect(state.rpc.map((call) => call.args.p_hours)).toEqual([72]);
    expect(await get("?hours=744")).toMatchObject([200, { hours: 744 }]);
    state.rpc = [];
    for (const bad of ["?hours=0", "?hours=745", "?hours=24h", "?hours=-1", "?hours=", "?key=1"])
      expect(await get(bad), bad).toEqual([400, { error: "badShape" }]);
    expect(state.rpc).toEqual([]);
  });

  it("OPL-3 a caller without operations:view is refused before any read, and so is a visitor", async () => {
    state.staff = false;
    expect(await get()).toEqual([403, { error: "forbidden" }]);
    state.signedIn = false;
    expect((await get())[0]).toBe(401);
    expect(state.rpc).toEqual([]);
  });

  it("OPL-4 a failed read is a server error, never an empty list", async () => {
    state.error = { message: "badValue", code: "P0001" };
    state.data = null;
    const [status, body] = await get();
    expect(status).toBe(500);
    expect(body).not.toHaveProperty("limits");
  });

  it("OPL-5 the answer is not stored by a browser or a cache", async () => {
    const response = await GET({
      request: new Request("http://local/api/admin/operations/limits"),
    });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
