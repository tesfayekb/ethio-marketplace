import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError, readerFailure } from "@/lib/reader-failure";
import { rateUntilOf, refusalCode } from "@/lib/refusal";

const state = vi.hoisted(() => ({ rpc: vi.fn(), callRoute: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
  currentSession: vi.fn(),
}));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: (path: string, init: unknown) => state.callRoute(path, init),
}));

import { CONVERSATION_A, CONVERSATION_B } from "./message-fixture";
import {
  markConversationSeen,
  newClientId,
  readConversations,
  readMessages,
  sendMessage,
} from "./messages-service";

const ok = (data: unknown) => ({ data, error: null });
const refused = (reason: string) => ({
  data: null,
  error: { message: reason, code: "P0D01", details: null, hint: null },
});
const answered = (status: number, payload: Record<string, unknown>) => ({
  kind: "answered" as const,
  status,
  ok: status >= 200 && status < 300,
  payload,
  error: typeof payload["error"] === "string" ? payload["error"] : null,
  detail: null,
  headers: new Headers(),
  bytes: null,
});

/** The doors' raw rows, key by key as their SQL builds them (COMPOSED: see message-fixture.ts). */
const rawRow = (conversation: string, at: string | null) => ({
  conversation,
  listing: "ab12cd34",
  title: "Toyota Vitz 2008",
  other_name: "Abebe Motors",
  last_message_at: at,
  unread: 2,
  archived: false,
});

beforeEach(() => {
  state.rpc.mockReset();
  state.callRoute.mockReset();
});

describe("the messages' service (LX1 part 1, INC-1689)", () => {
  it("MSGS-1 readConversations asks my_conversations for a role's page, and for the page after the last row's time and id", async () => {
    const at = "2026-12-20T09:30:00+00:00";
    state.rpc.mockResolvedValue(
      ok({
        rows: [rawRow(CONVERSATION_A, "2026-12-21T00:00:00+00:00"), rawRow(CONVERSATION_B, at)],
        more: true,
      }),
    );
    const page = await readConversations("buyer", false);
    expect(state.rpc).toHaveBeenLastCalledWith("my_conversations", {
      p_role: "buyer",
      p_archived: false,
      p_before: null,
      p_before_id: null,
      p_limit: 20,
    });
    expect(page.items.map((row) => row.conversation)).toEqual([CONVERSATION_A, CONVERSATION_B]);
    expect(page.items[0]).toEqual({
      conversation: CONVERSATION_A,
      listing: "ab12cd34",
      title: "Toyota Vitz 2008",
      otherName: "Abebe Motors",
      lastMessageAt: "2026-12-21T00:00:00+00:00",
      unread: 2,
      archived: false,
    });
    expect(page.next).toBe(`${at}|${CONVERSATION_B}`);
    state.rpc.mockResolvedValue(ok({ rows: [], more: false }));
    const further = await readConversations("seller", true, page.next);
    expect(state.rpc).toHaveBeenLastCalledWith("my_conversations", {
      p_role: "seller",
      p_archived: true,
      p_before: at,
      p_before_id: CONVERSATION_B,
      p_limit: 20,
    });
    expect(further).toEqual({ items: [], next: null });
  });

  it("MSGS-2 a row with no public name reads null, and an answer out of shape is a malformed ReaderError, never a half-read row", async () => {
    state.rpc.mockResolvedValue(
      ok({ rows: [{ ...rawRow(CONVERSATION_A, null), other_name: null }], more: false }),
    );
    expect((await readConversations("buyer", false)).items[0]?.otherName).toBeNull();
    for (const data of [
      null,
      { rows: "none", more: false },
      { rows: [], more: "no" },
      { rows: [{ ...rawRow(CONVERSATION_A, null), unread: -1 }], more: false },
      { rows: [{ ...rawRow(CONVERSATION_A, null), conversation: "" }], more: false },
    ]) {
      state.rpc.mockResolvedValue(ok(data));
      const failure = await readConversations("buyer", false).catch((error: unknown) => error);
      expect(failure).toBeInstanceOf(ReaderError);
      expect(readerFailure(failure).class).toBe("malformed");
    }
  });

  it("MSGS-3 readMessages reads mine in every state, the other person's delivered, and their hidden one as a stub", async () => {
    state.rpc.mockResolvedValue(
      ok({
        messages: [
          {
            seq: 1,
            mine: false,
            body: "Hello",
            state: "delivered",
            at: "2026-12-19T10:00:00+00:00",
            warn: null,
          },
          { seq: 2, mine: true, body: "Hi", state: "pending", at: "2026-12-19T10:05:00+00:00" },
          { seq: 3, state: "hidden" },
        ],
        open: true,
        blocked_by_me: false,
        seen_seq: null,
      }),
    );
    const read = await readMessages(CONVERSATION_A, 0);
    expect(state.rpc).toHaveBeenCalledWith("conversation_messages", {
      p_conversation: CONVERSATION_A,
      p_after_seq: 0,
      p_limit: 100,
    });
    expect(read).toEqual({
      messages: [
        { seq: 1, mine: false, body: "Hello", state: "delivered", at: "2026-12-19T10:00:00+00:00" },
        { seq: 2, mine: true, body: "Hi", state: "pending", at: "2026-12-19T10:05:00+00:00" },
        { seq: 3, mine: false, body: null, state: "hidden", at: null },
      ],
      open: true,
      blockedByMe: false,
      seenSeq: null,
    });
    state.rpc.mockResolvedValue(
      ok({ messages: [], open: false, blocked_by_me: true, seen_seq: 4 }),
    );
    expect(await readMessages(CONVERSATION_A, 3)).toEqual({
      messages: [],
      open: false,
      blockedByMe: true,
      seenSeq: 4,
    });
  });

  it("MSGS-4 a state outside the table's three words, and a refused read, are typed failures", async () => {
    state.rpc.mockResolvedValue(
      ok({
        messages: [{ seq: 1, state: "deleted" }],
        open: true,
        blocked_by_me: false,
        seen_seq: null,
      }),
    );
    const shape = await readMessages(CONVERSATION_A, 0).catch((error: unknown) => error);
    expect(readerFailure(shape).class).toBe("malformed");
    state.rpc.mockResolvedValue(refused("conversationNotFound"));
    const gone = await readMessages(CONVERSATION_A, 0).catch((error: unknown) => error);
    expect(refusalCode(gone)).toBe("conversationNotFound");
  });

  it("MSGS-5 markConversationSeen sends the number, and a refusal the door returns is thrown, never taken for a mark", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true, last_seen_seq: 7 }));
    await expect(markConversationSeen(CONVERSATION_A, 7)).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenCalledWith("conversation_seen", {
      p_conversation: CONVERSATION_A,
      p_seq: 7,
    });
    // A refusal the door returns: `door_refused`'s own shape (as the notices' seen mark reads it).
    state.rpc.mockResolvedValue(
      ok({
        ok: false,
        code: "P0D01",
        message: "rateLimited:conversation_mark",
        refusals: [{ reason: "rateLimited", detail: "conversation_mark" }],
      }),
    );
    const failure = await markConversationSeen(CONVERSATION_A, 7).catch((error: unknown) => error);
    expect(refusalCode(failure)).toBe("rateLimited");
  });

  it("MSGS-6 sendMessage posts the conversation, the message's own client id and the words as typed, and reads the stored message", async () => {
    state.callRoute.mockResolvedValue(
      answered(200, {
        ok: true,
        conversation: CONVERSATION_A,
        message: "m-1",
        seq: 8,
        state: "delivered",
        replay: false,
      }),
    );
    const sent = await sendMessage(CONVERSATION_A, "client-1", "  Hello there ");
    expect(state.callRoute).toHaveBeenCalledWith("/api/messages/send", {
      method: "POST",
      json: { conversation: CONVERSATION_A, client_id: "client-1", text: "  Hello there " },
    });
    expect(sent).toEqual({
      conversation: CONVERSATION_A,
      seq: 8,
      state: "delivered",
      replay: false,
    });
  });

  it("MSGS-7 a refused send is its code, the dial's answer carries its reset instant, an unreachable call is the network's, and a success out of shape is malformed", async () => {
    state.callRoute.mockResolvedValue(answered(422, { error: "messagingClosed" }));
    const closed = await sendMessage(CONVERSATION_A, "c", "x").catch((error: unknown) => error);
    expect(refusalCode(closed)).toBe("messagingClosed");

    const resetsAt = "2026-12-21T10:00:00.000Z";
    state.callRoute.mockResolvedValue(answered(429, { error: "rateLimited", resetsAt }));
    const limited = await sendMessage(CONVERSATION_A, "c", "x").catch((error: unknown) => error);
    expect(refusalCode(limited)).toBe("rateLimited");
    expect(rateUntilOf(limited)).toBe(resetsAt);

    state.callRoute.mockResolvedValue({ kind: "unreachable", reason: "network" });
    const offline = await sendMessage(CONVERSATION_A, "c", "x").catch((error: unknown) => error);
    expect(readerFailure(offline).class).toBe("network");

    state.callRoute.mockResolvedValue(answered(200, { ok: true, conversation: CONVERSATION_A }));
    const shape = await sendMessage(CONVERSATION_A, "c", "x").catch((error: unknown) => error);
    expect(readerFailure(shape).class).toBe("malformed");
  });

  it("MSGS-8 a message's client id is a new uuid each time", () => {
    const first = newClientId();
    expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(newClientId()).not.toBe(first);
  });
});
