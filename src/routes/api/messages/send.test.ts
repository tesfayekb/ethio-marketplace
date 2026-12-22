import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";
import { SEND_MESSAGE_BYTES } from "@/lib/schemas/messages";

/**
 * Stage 3 b1 (contract 8) — THE SEND ROUTE, MSS-1 to MSS-10. The session, the service client and
 * the store are counted: every refusal before the store is proven to have called nothing (no
 * database call, so no dial), and every mapping of the store's answer is proven by its status and
 * envelope. Every id is made at run time.
 */
const SENDER = randomUUID();
const OTHER = randomUUID();
const LISTING = "2345678923";
const TEXT = "Is the chair still available? I can collect it tomorrow.";

const state = {
  caller: null as { supabase: object | null; userId: string | null; reason: string | null } | null,
  calls: [] as Array<{ name: string; args: Record<string, unknown> }>,
  answer: null as unknown,
  failure: null as { message: string } | null,
  /** The ladder's reader's answer for every person (contract 2): no live strike unless a test sets one. */
  standing: { posting: { strikes: 0 }, messaging: { strikes: 0 }, strikes: 0 } as unknown,
  routeErrors: [] as string[],
  /** The stored message as the core reads it back after the judge at once (b2): still waiting. */
  row: { state: "pending", hidden_code: null } as { state: string; hidden_code: string | null },
  /** The starters the send core asked to have answered (contract 3), and whether that fails. */
  starters: [] as unknown[],
  starterFailure: null as Error | null,
};

const signedIn = () => ({ supabase: {}, userId: SENDER, reason: null });
const signedOut = () => ({ supabase: null, userId: null, reason: "missingBearer" });

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  userClientFromRequest: async () => ({ ...state.caller, message: "" }),
  logRouteError: (_path: string, error: unknown) => {
    state.routeErrors.push(errorText(error));
  },
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: (name: string, args: Record<string, unknown>) => {
      state.calls.push({ name, args });
      // the fallback (b2) answers the state it leaves: this file's stored messages keep waiting
      const data =
        name === "message_fallback"
          ? "pending"
          : name === "standing_state"
            ? state.standing
            : state.answer;
      return Promise.resolve({ data, error: state.failure });
    },
    from: (table: string) => ({
      select: () => ({
        eq: (_column: string, id: string) => ({
          maybeSingle: () => {
            state.calls.push({ name: `from ${table}`, args: { id } });
            return Promise.resolve({ data: state.row, error: null });
          },
        }),
      }),
    }),
  },
}));
// the judge at once (b2) is proven in send-judge.test.ts; here it runs nothing
vi.mock("@/server/jobs/screening-run", () => ({ screenMessageNow: async () => undefined }));
// the answer's own words are proven in auto-answer.test.ts; here only the send core's asking is
vi.mock("@/server/messages/starter", () => ({
  answerStarter: async (_admin: unknown, call: unknown) => {
    state.starters.push(call);
    if (state.starterFailure !== null) throw state.starterFailure;
  },
}));

const { Route } = await import("@/routes/api/messages/send");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const POST = (Route.options as { server: { handlers: { POST: Handler } } }).server.handlers.POST;

const stored = (over: Record<string, unknown> = {}) => ({
  ok: true,
  conversation: randomUUID(),
  message: randomUUID(),
  seq: 1,
  state: "pending",
  replay: false,
  job: randomUUID(),
  ...over,
});

function send(body: unknown, init: { raw?: string; type?: string } = {}): Promise<Response> {
  return POST({
    request: new Request("http://local/api/messages/send", {
      method: "POST",
      headers: { "content-type": init.type ?? "application/json", Authorization: "Bearer t" },
      body: init.raw ?? JSON.stringify(body),
    }),
    params: {},
  });
}

const goodBody = (over: Record<string, unknown> = {}) => ({
  listing: LISTING,
  client_id: randomUUID(),
  text: TEXT,
  ...over,
});

/** The calls that reached the store (a failure report is the route's own, never a store call). */
const storeCalls = () => state.calls.filter((call) => call.name === "message_store");

const lines: string[] = [];

beforeEach(() => {
  state.caller = signedIn();
  state.calls = [];
  state.answer = stored();
  state.failure = null;
  state.standing = { posting: { strikes: 0 }, messaging: { strikes: 0 }, strikes: 0 };
  state.routeErrors = [];
  state.starters = [];
  state.starterFailure = null;
  lines.length = 0;
  for (const level of ["info", "warn", "error"] as const)
    vi.spyOn(console, level).mockImplementation((...parts: unknown[]) => {
      lines.push(parts.map(String).join(" "));
    });
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/messages/send (contract 8)", () => {
  it("MSS-1 a signed-out call is 401, before the body is judged, and calls nothing", async () => {
    state.caller = signedOut();
    const good = await send(goodBody());
    expect(good.status).toBe(401);
    expect(await good.json()).toEqual({ error: "missing bearer token" });
    // the session answers first: a bad body from a signed-out caller is 401 too, never 422
    const bad = await send({ nonsense: true });
    expect(bad.status).toBe(401);
    expect(state.calls).toEqual([]);
  });

  it("MSS-2 a body over the byte ceiling is 413 and calls nothing", async () => {
    const big = JSON.stringify(goodBody({ text: "a".repeat(SEND_MESSAGE_BYTES) }));
    expect(big.length).toBeGreaterThan(SEND_MESSAGE_BYTES);
    const response = await send(undefined, { raw: big });
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "payloadTooLarge" });
    expect(state.calls).toEqual([]);
  });

  it("MSS-3 a body outside the schema is 422 badValue and calls nothing", async () => {
    const id = randomUUID();
    const bad: unknown[] = [
      null,
      [],
      "text",
      42,
      {},
      { listing: LISTING, text: TEXT },
      { listing: LISTING, client_id: id },
      { client_id: id, text: TEXT },
      { listing: LISTING, conversation: randomUUID(), client_id: id, text: TEXT },
      goodBody({ client_id: "not-a-uuid" }),
      goodBody({ client_id: id.toUpperCase().replace(/-/g, "") }),
      goodBody({ listing: "short" }),
      goodBody({ listing: "0123456789" }),
      { conversation: "not-a-uuid", client_id: id, text: TEXT },
      goodBody({ text: 42 }),
      goodBody({ text: null }),
      goodBody({ text: ["a"] }),
      goodBody({ text: "a".repeat(4_001) }),
      goodBody({ client_id: null }),
      goodBody({ listing: null }),
      goodBody({ listing: undefined, conversation: null }),
    ];
    for (const body of bad) {
      const response = await send(body);
      expect(response.status, JSON.stringify(body)).toBe(422);
      expect(await response.json(), JSON.stringify(body)).toEqual({ error: "badValue" });
    }
    // not JSON at all
    const notJson = await send(undefined, { raw: "{ not json" });
    expect(notJson.status).toBe(422);
    expect(await notJson.json()).toEqual({ error: "badValue" });
    // not declared as JSON
    const wrongType = await send(goodBody(), { type: "text/plain" });
    expect(wrongType.status).toBe(415);
    expect(await wrongType.json()).toEqual({ error: "unsupportedMediaType" });
    // not UTF-8
    const latin1 = await POST({
      request: new Request("http://local/api/messages/send", {
        method: "POST",
        headers: { "content-type": "application/json", Authorization: "Bearer t" },
        body: new Uint8Array([0x7b, 0x22, 0xff, 0x22, 0x3a, 0x31, 0x7d]),
      }),
      params: {},
    });
    expect(latin1.status).toBe(400);
    expect(await latin1.json()).toEqual({ error: "invalidEncoding" });
    expect(state.calls).toEqual([]);
  });

  it("MSS-4 a text that breaks a rule is 422 with the rule's code and writes nothing", async () => {
    const refusals: Array<[string, string]> = [
      ["linkNotAllowed", "have a look at https://example.org/offer first"],
      ["linkNotAllowed", "have a look at example.com first"],
      ["cardNumber", "pay with 4111 1111 1111 1111 please"],
      ["bankAccount", "send it to GB82 WEST 1234 5698 7654 32"],
      ["secretCode", "my password is 482913"],
      ["badValue", ""],
      ["badValue", "   \n\t  "],
      ["badValue", "a".repeat(1_001)],
      ["badValue", "a\u0000b"],
    ];
    for (const [code, text] of refusals) {
      for (const way of [{ listing: LISTING }, { conversation: randomUUID() }]) {
        const response = await send({ ...way, client_id: randomUUID(), text });
        expect(response.status, text).toBe(422);
        expect(await response.json(), text).toEqual({ error: code });
      }
    }
    // no database call of any kind was made: no store, so no dial spent
    expect(state.calls).toEqual([]);
    // and a link to one of our own pages is not a refusal
    const ours = await send(goodBody({ text: "is this the one? https://ethio.com/ad/2345678923" }));
    expect(ours.status).toBe(200);
    expect(storeCalls()).toHaveLength(1);
  });

  it("MSS-5 the first message about an ad is stored for the session's own user", async () => {
    const conversation = randomUUID();
    const message = randomUUID();
    state.answer = stored({ conversation, message, seq: 1, state: "pending", replay: false });
    const clientId = randomUUID();
    const response = await send(
      goodBody({ client_id: clientId, text: "  Hello there \r\n second line  " }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      conversation,
      message,
      seq: 1,
      state: "pending",
      replay: false,
    });
    expect(storeCalls()).toEqual([
      {
        name: "message_store",
        args: {
          p_sender: SENDER,
          p_listing_public_id: LISTING,
          p_conversation: null,
          p_client_id: clientId,
          p_body: "Hello there \n second line",
        },
      },
    ]);
  });

  it("MSS-6 a message into a conversation, and a retry of it, answer the stored message", async () => {
    const conversation = randomUUID();
    const message = randomUUID();
    const clientId = randomUUID();
    // a retry is answered with the stored message and no job (the store writes no second one)
    state.answer = stored({
      conversation,
      message,
      seq: 7,
      state: "delivered",
      replay: true,
      job: undefined,
    });
    const response = await send({ conversation, client_id: clientId, text: TEXT });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      conversation,
      message,
      seq: 7,
      state: "delivered",
      replay: true,
    });
    expect(storeCalls()).toEqual([
      {
        name: "message_store",
        args: {
          p_sender: SENDER,
          p_listing_public_id: null,
          p_conversation: conversation,
          p_client_id: clientId,
          p_body: TEXT,
        },
      },
    ]);
  });

  it("MSS-7 a spent dial is 429 rateLimited, with the dial's reset time when it gives one", async () => {
    state.answer = { ok: false, code: "rateLimited", resets_at: "2026-12-18T12:00:00+00:00" };
    const limited = await send(goodBody());
    expect(limited.status).toBe(429);
    expect(await limited.json()).toEqual({
      error: "rateLimited",
      resetsAt: "2026-12-18T12:00:00+00:00",
    });
    for (const resets of [null, undefined]) {
      state.answer = { ok: false, code: "rateLimited", resets_at: resets };
      const bare = await send(goodBody());
      expect(bare.status).toBe(429);
      expect(await bare.json()).toEqual({ error: "rateLimited" });
    }
  });

  it("MSS-8 conversationNotFound is 404; every other code is 422 with the code", async () => {
    state.answer = { ok: false, code: "conversationNotFound" };
    const missing = await send({ conversation: randomUUID(), client_id: randomUUID(), text: TEXT });
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: "conversationNotFound" });
    const codes = [
      "accountDeactivated",
      "acceptanceRequired",
      "noPublicName",
      "listingNotAvailable",
      "messagingClosed",
      "paused",
      "ownListing",
      "badValue",
    ];
    for (const code of codes) {
      state.answer = { ok: false, code };
      const response = await send(goodBody());
      expect(response.status, code).toBe(422);
      expect(await response.json(), code).toEqual({ error: code });
    }
  });

  it("MSS-9 a sender in the body is refused whole, and the store only ever hears the session", async () => {
    for (const key of ["sender", "sender_id", "user_id", "userId", "p_sender", "author"]) {
      const response = await send(goodBody({ [key]: OTHER }));
      expect(response.status, key).toBe(422);
      expect(await response.json(), key).toEqual({ error: "badValue" });
    }
    expect(state.calls).toEqual([]);
    // a good call names the session's user and no one else
    const ok = await send(goodBody());
    expect(ok.status).toBe(200);
    expect(storeCalls().map((call) => call.args.p_sender)).toEqual([SENDER]);
    expect(JSON.stringify(state.calls)).not.toContain(OTHER);
  });

  it("MSS-10 a failed store or an answer out of shape is a server error, never a success", async () => {
    state.failure = { message: "connection refused to db.internal" };
    const failed = await send(goodBody());
    expect(failed.status).toBe(500);
    expect(await failed.text()).not.toContain("connection refused");
    state.failure = null;
    const shapes: unknown[] = [
      null,
      {},
      { ok: "yes" },
      { ok: true },
      { ok: true, conversation: "x", message: "y", seq: 1, state: "pending", replay: false },
      stored({ seq: 0 }),
      stored({ state: "sent" }),
      stored({ replay: "no" }),
      { ok: false },
      { ok: false, code: "" },
      { ok: false, code: "relation messages does not exist: 42P01" },
    ];
    for (const answer of shapes) {
      state.answer = answer;
      const response = await send(goodBody());
      expect(response.status, JSON.stringify(answer)).toBe(500);
    }
    // nothing a person wrote, or who they are, reaches a log line
    const logged = [...lines, ...state.routeErrors].join("\n");
    expect(logged).not.toContain(TEXT);
    expect(logged).not.toContain(SENDER);
  });

  it("MSS-11 a starter on a first message asks for its answer once, after the message is stored", async () => {
    const conversation = randomUUID();
    state.answer = stored({ conversation });
    const response = await send(goodBody({ starter: "still_available" }));
    expect(response.status).toBe(200);
    expect(state.starters).toEqual([
      { conversation, listing: LISTING, starter: "still_available" },
    ]);
    expect(storeCalls()).toHaveLength(1);
    // no starter, no answer asked
    state.starters = [];
    expect((await send(goodBody())).status).toBe(200);
    expect(state.starters).toEqual([]);
  });

  it("MSS-12 a starter on a later message is refused, and a retry or a later number asks nothing", async () => {
    // into a conversation that exists: refused whole, before the store
    const later = await send({
      conversation: randomUUID(),
      client_id: randomUUID(),
      text: TEXT,
      starter: "is_negotiable",
    });
    expect(later.status).toBe(422);
    expect(await later.json()).toEqual({ error: "badValue" });
    const unknown = await send(goodBody({ starter: "can_you_deliver" }));
    expect(unknown.status).toBe(422);
    expect(state.calls).toEqual([]);
    // about an ad the buyer already asked about, or the same message sent again
    for (const over of [{ seq: 3 }, { replay: true }]) {
      state.answer = stored(over);
      expect((await send(goodBody({ starter: "where_is_it" }))).status).toBe(200);
    }
    expect(state.starters).toEqual([]);
  });

  it("MSS-13 an answer that fails is logged and leaves the send whole", async () => {
    const conversation = randomUUID();
    const message = randomUUID();
    state.answer = stored({ conversation, message });
    state.starterFailure = new Error("the ad's read did not answer");
    const response = await send(goodBody({ starter: "where_is_it" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      conversation,
      message,
      seq: 1,
      state: "pending",
      replay: false,
    });
    expect(state.starters).toHaveLength(1);
    const logged = lines.join("\n");
    expect(logged).toContain("[ssr-error] /api/messages/send starter:");
    expect(logged).not.toContain(TEXT);
  });

  it("STA-8 a struck sender's phone number reaches the store as its mark; a message with none reads no standing; an unreadable standing is a server error and the store is not asked", async () => {
    const phone = ["+1", "555", "010", "0199"].join(" ");
    state.standing = { posting: { strikes: 0 }, messaging: { strikes: 1 }, strikes: 1 };
    const hidden = await send(goodBody({ text: `Call me on ${phone}` }));
    expect(hidden.status).toBe(200);
    expect(storeCalls().map((call) => call.args.p_body)).toEqual(["Call me on [phone]"]);
    expect(state.calls.filter((call) => call.name === "standing_state")).toEqual([
      { name: "standing_state", args: { p_person: SENDER } },
    ]);
    // no contact detail in the text: the ladder is not read at all, struck or not
    state.calls = [];
    const plain = await send(goodBody());
    expect(plain.status).toBe(200);
    expect(storeCalls()).toHaveLength(1);
    expect(state.calls.map((call) => call.name)).not.toContain("standing_state");
    // a standing out of shape: a server error, and the store never heard the message
    state.calls = [];
    state.standing = { posting: { strikes: 0 }, messaging: { strikes: "one" }, strikes: 1 };
    const broken = await send(goodBody({ text: `Call me on ${phone}` }));
    expect(broken.status).toBe(500);
    expect(storeCalls()).toEqual([]);
  });
});
