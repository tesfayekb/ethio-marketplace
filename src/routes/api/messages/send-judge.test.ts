import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";
import { AT_ONCE_ROUTE_MS } from "@/server/messages/judge";

/**
 * Cursor stage 3 b2 (contracts 3, 4 and 7) — THE SEND ROUTE'S JUDGE AT ONCE AND FALLBACK, MJA-1 to MJA-10.
 * The store, the pipeline's run, the message read-back and the fallback are the test's own: the run
 * changes the stored row the way the apply door would, and every answer is read by its status and
 * envelope. Every id is made at run time.
 */
const SENDER = randomUUID();
const LISTING = "2345678923";
const TEXT = "Is the chair still available? I can collect it tomorrow.";

type Row = { state: string; hidden_code: string | null };

const world = {
  /** Every door the core touched, in order: `rpc <name>`, `from <table>`, `run <job>`. */
  order: [] as string[],
  args: [] as Array<{ name: string; args: Record<string, unknown> }>,
  /** The columns each read-back asked for. */
  read: [] as string[],
  stored: null as unknown,
  row: { state: "pending", hidden_code: null } as Row | null,
  rowFailure: null as { message: string } | null,
  fallback: "pending" as unknown,
  fallbackFailure: null as { message: string } | null,
  /** What the pipeline's run does to the message (the apply door's writes), when it is asked. */
  run: (() => undefined) as (job: string) => Promise<void> | void,
};

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  userClientFromRequest: async () => ({ supabase: {}, userId: SENDER, reason: null, message: "" }),
  logRouteError: (_path: string, error: unknown) => {
    void errorText(error);
  },
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: (name: string, args: Record<string, unknown>) => {
      world.order.push(`rpc ${name}`);
      world.args.push({ name, args });
      if (name === "message_fallback")
        return Promise.resolve({ data: world.fallback, error: world.fallbackFailure });
      return Promise.resolve({ data: world.stored, error: null });
    },
    from: (table: string) => ({
      select: (columns: string) => ({
        eq: () => ({
          maybeSingle: () => {
            world.order.push(`from ${table}`);
            world.read.push(columns);
            return Promise.resolve({ data: world.row, error: world.rowFailure });
          },
        }),
      }),
    }),
  },
}));
vi.mock("@/server/jobs/screening-run", () => ({
  screenMessageNow: async (_admin: unknown, job: string) => {
    world.order.push(`run ${job}`);
    await world.run(job);
  },
}));

const { Route } = await import("@/routes/api/messages/send");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const POST = (Route.options as { server: { handlers: { POST: Handler } } }).server.handlers.POST;

const JOB = randomUUID();
const stored = (over: Record<string, unknown> = {}) => ({
  ok: true,
  conversation: randomUUID(),
  message: randomUUID(),
  seq: 1,
  state: "pending",
  replay: false,
  job: JOB,
  ...over,
});

const send = () =>
  POST({
    request: new Request("http://local/api/messages/send", {
      method: "POST",
      headers: { "content-type": "application/json", Authorization: "Bearer t" },
      body: JSON.stringify({ listing: LISTING, client_id: randomUUID(), text: TEXT }),
    }),
    params: {},
  });

/** The judge's apply, as the test's run does it: the stored message becomes this. */
const applies = (row: Row) => () => {
  world.row = row;
};

const DELIVERED: Row = { state: "delivered", hidden_code: null };
const KEYS = ["conversation", "message", "ok", "replay", "seq", "state"];

beforeEach(() => {
  world.order = [];
  world.args = [];
  world.read = [];
  world.stored = stored();
  world.row = { state: "pending", hidden_code: null };
  world.rowFailure = null;
  world.fallback = "pending";
  world.fallbackFailure = null;
  world.run = () => undefined;
  for (const level of ["info", "warn", "error"] as const)
    vi.spyOn(console, level).mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("POST /api/messages/send — the judge at once and the fallback (contracts 3, 4, 7)", () => {
  it("MJA-1 a message the judge passed is answered delivered: one run on the store's job, then one read, and no fallback", async () => {
    world.run = applies(DELIVERED);
    const response = await send();
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.state).toBe("delivered");
    expect(body.replay).toBe(false);
    expect(Object.keys(body).sort()).toEqual(KEYS);
    expect(world.order).toEqual(["rpc message_store", `run ${JOB}`, "from messages"]);
  });

  it("MJA-2 a delivered message with the receiver's warning is answered delivered, with no warning and no code for the sender", async () => {
    // the apply door writes `warn` on the row for the receiver: the sender's read never asks for it
    world.run = applies(DELIVERED);
    const response = await send();
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.state).toBe("delivered");
    expect(Object.keys(body).sort()).toEqual(KEYS);
    expect(world.read).toEqual(["state, hidden_code"]);
    expect(world.order).not.toContain("rpc message_fallback");
  });

  it("MJA-3 a hidden message is answered hidden with its code, and no fallback is asked", async () => {
    world.run = applies({ state: "hidden", hidden_code: "scam_planted" });
    const response = await send();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      conversation: (world.stored as { conversation: string }).conversation,
      message: (world.stored as { message: string }).message,
      seq: 1,
      state: "hidden",
      replay: false,
      code: "scam_planted",
    });
    expect(world.order).toEqual(["rpc message_store", `run ${JOB}`, "from messages"]);
  });

  it("MJA-4 a severe code hides the message with its code, and the sender's next message is refused at the gate", async () => {
    world.run = applies({ state: "hidden", hidden_code: "severe_planted" });
    const hidden = await send();
    expect(((await hidden.json()) as Record<string, unknown>).code).toBe("severe_planted");
    // the gate's own word for a stopped sender: the store answers it, so no run and no read follow
    world.order = [];
    world.stored = { ok: false, code: "frozen" };
    const next = await send();
    expect(next.status).toBe(422);
    expect(await next.json()).toEqual({ error: "frozen" });
    expect(world.order).toEqual(["rpc message_store"]);
  });

  it("MJA-5 the limit passed: the run ends with the message waiting and the fallback delivers it; a run that never ends is left at the route's own deadline", async () => {
    // the first judge's three seconds passed in the worker: the job is left, the run returns, the message waits
    world.fallback = "delivered";
    const late = await send();
    expect(late.status).toBe(200);
    expect(((await late.json()) as Record<string, unknown>).state).toBe("delivered");
    expect(world.order).toEqual([
      "rpc message_store",
      `run ${JOB}`,
      "from messages",
      "rpc message_fallback",
    ]);
    const asked = world.args.filter((call) => call.name === "message_fallback");
    expect(asked).toEqual([
      {
        name: "message_fallback",
        args: { p_message: (world.stored as { message: string }).message },
      },
    ]);

    // a run that never returns: the route stops waiting at its deadline and asks the fallback
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    world.order = [];
    world.run = () => new Promise<void>(() => undefined);
    const answered = send();
    for (let turn = 0; turn < 100 && !world.order.includes(`run ${JOB}`); turn += 1)
      await vi.advanceTimersByTimeAsync(1);
    expect(world.order).toEqual(["rpc message_store", `run ${JOB}`]);
    await vi.advanceTimersByTimeAsync(AT_ONCE_ROUTE_MS);
    const response = await answered;
    expect(response.status).toBe(200);
    expect(((await response.json()) as Record<string, unknown>).state).toBe("delivered");
    expect(world.order.slice(2)).toEqual(["from messages", "rpc message_fallback"]);
  });

  it("MJA-6 the limit passed and the sender HELD (the fallback leaves the message waiting): the answer is pending, with no code", async () => {
    world.fallback = "pending";
    const response = await send();
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.state).toBe("pending");
    expect(Object.keys(body).sort()).toEqual(KEYS);
    expect(world.order).toEqual([
      "rpc message_store",
      `run ${JOB}`,
      "from messages",
      "rpc message_fallback",
    ]);
  });

  it("MJA-7 a stale run (the message was already judged under it): the answer is the state it holds, with no fallback", async () => {
    // the job closed stale because another run applied first: the row is read, not the run's outcome
    world.run = applies({ state: "hidden", hidden_code: "land_planted" });
    const response = await send();
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.state).toBe("hidden");
    expect(body.code).toBe("land_planted");
    expect(world.order).not.toContain("rpc message_fallback");
  });

  it("MJA-8 the gateway switched off (the run claims nothing): the message is stored, the answer is a 200 from the fallback, never an error", async () => {
    // no judge is asked: the run returns at once and the row has not moved
    world.fallback = "delivered";
    const open = await send();
    expect(open.status).toBe(200);
    expect(((await open.json()) as Record<string, unknown>).state).toBe("delivered");
    world.fallback = "pending";
    const held = await send();
    expect(held.status).toBe(200);
    expect(((await held.json()) as Record<string, unknown>).state).toBe("pending");
  });

  it("MJA-9 a replay runs no judge and asks no fallback: the stored state is answered, and a hidden message's code is read back", async () => {
    for (const state of ["pending", "delivered"] as const) {
      world.order = [];
      world.stored = stored({ replay: true, state, job: undefined });
      const response = await send();
      expect(response.status).toBe(200);
      const body = (await response.json()) as Record<string, unknown>;
      expect(body.state).toBe(state);
      expect(body.replay).toBe(true);
      expect(Object.keys(body).sort()).toEqual(KEYS);
      expect(world.order).toEqual(["rpc message_store"]);
    }
    world.order = [];
    world.stored = stored({ replay: true, state: "hidden", job: undefined });
    world.row = { state: "hidden", hidden_code: "scam_planted" };
    const hidden = await send();
    expect(((await hidden.json()) as Record<string, unknown>).code).toBe("scam_planted");
    expect(world.order).toEqual(["rpc message_store", "from messages"]);
  });

  it("MJA-10 the answer's shapes: state is one of three, code only for a hidden message that has one; anything out of shape is a server error, never a success", async () => {
    // a hidden message with no code names none
    world.run = applies({ state: "hidden", hidden_code: null });
    const bare = await send();
    expect(bare.status).toBe(200);
    const bareBody = (await bare.json()) as Record<string, unknown>;
    expect(bareBody.state).toBe("hidden");
    expect(Object.keys(bareBody).sort()).toEqual(KEYS);
    // a code on a message that is not hidden is never carried
    world.run = applies({ state: "delivered", hidden_code: "scam_planted" });
    const odd = await send();
    expect(Object.keys((await odd.json()) as Record<string, unknown>).sort()).toEqual(KEYS);

    const failures: Array<[string, () => void]> = [
      ["a fresh message with no job", () => (world.stored = stored({ job: undefined }))],
      ["a job that is not a uuid", () => (world.stored = stored({ job: "not-a-job" }))],
      ["a state outside the three", () => (world.row = { state: "sent", hidden_code: null })],
      ["no row", () => (world.row = null)],
      [
        "a hidden code outside the shape",
        () => (world.row = { state: "hidden", hidden_code: "Scam Planted!" }),
      ],
      [
        "a failed read",
        () => (world.rowFailure = { message: "connection refused to db.internal" }),
      ],
      ["a fallback that hid", () => (world.fallback = "hidden")],
      ["a fallback with no answer", () => (world.fallback = null)],
      [
        "a failed fallback",
        () => (world.fallbackFailure = { message: "relation messages: 42P01" }),
      ],
    ];
    for (const [name, plant] of failures) {
      world.stored = stored();
      world.row = { state: "pending", hidden_code: null };
      world.rowFailure = null;
      world.fallback = "pending";
      world.fallbackFailure = null;
      world.run = () => undefined;
      plant();
      const response = await send();
      expect(response.status, name).toBe(500);
      const text = await response.text();
      expect(text, name).not.toContain("connection refused");
      expect(text, name).not.toContain("42P01");
    }
  });
});
