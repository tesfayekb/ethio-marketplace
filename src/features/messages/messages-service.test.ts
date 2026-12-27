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

import {
  CONVERSATION_A,
  CONVERSATION_B,
  rawSellerTools,
  rawStanding,
  REPLY_A,
  REPLY_B,
  STRIKE_AD,
  STRIKE_MESSAGE,
  STRIKE_SEVERE,
} from "./message-fixture";
import {
  answerQuestion,
  appealStrike,
  archiveConversation,
  askQuestion,
  blockConversation,
  deleteReply,
  endAway,
  endConversation,
  markConversationSeen,
  newClientId,
  readConversations,
  readMessages,
  readMyQuestions,
  readSellerTools,
  readStanding,
  REPORT_REASONS,
  reportMessage,
  saveReply,
  sendFirstMessage,
  sendMessage,
  setAway,
  STARTERS,
} from "./messages-service";
import { STARTER_KEYS } from "@/lib/schemas/messages";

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

const QUESTION_A = "00000000-0000-4000-8000-0000000000a1";
const QUESTION_B = "00000000-0000-4000-8000-0000000000a2";
/** A row key by key as `my_listing_questions` builds it (20261223230700_1fb8a3e7). */
const rawQuestion = (question: string, at: string) => ({
  question,
  listing: "ab12cd34",
  title: "Toyota Vitz 2008",
  text: "Does it have papers?",
  asker_name: "Hana T.",
  asked_at: at,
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

/** A refusal a write door returns: `door_refused`'s own shape. */
const returned = (reason: string, detail?: string) =>
  ok({
    ok: false,
    code: "P0D01",
    message: detail === undefined ? reason : `${reason}:${detail}`,
    refusals: [detail === undefined ? { reason } : { reason, detail }],
  });

describe("the safety doors and the seller's tools (LX1 part 3)", () => {
  beforeEach(() => {
    state.rpc.mockReset();
  });

  it("MSGS-9 archive, block and end each send their own door with the conversation, and a refusal the door returns is thrown with its code", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true, archived: true }));
    await expect(archiveConversation(CONVERSATION_A, true)).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenLastCalledWith("conversation_archive", {
      p_conversation: CONVERSATION_A,
      p_archived: true,
    });
    await archiveConversation(CONVERSATION_A, false);
    expect(state.rpc).toHaveBeenLastCalledWith("conversation_archive", {
      p_conversation: CONVERSATION_A,
      p_archived: false,
    });
    state.rpc.mockResolvedValue(ok({ ok: true, blocked: true }));
    await expect(blockConversation(CONVERSATION_A)).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenLastCalledWith("conversation_block", {
      p_conversation: CONVERSATION_A,
    });
    state.rpc.mockResolvedValue(ok({ ok: true, ended: true }));
    await expect(endConversation(CONVERSATION_B)).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenLastCalledWith("conversation_end", {
      p_conversation: CONVERSATION_B,
    });
    for (const call of [
      () => archiveConversation(CONVERSATION_A, true),
      () => blockConversation(CONVERSATION_A),
      () => endConversation(CONVERSATION_A),
    ]) {
      state.rpc.mockResolvedValue(returned("nothingChanged"));
      expect(refusalCode(await call().catch((error: unknown) => error))).toBe("nothingChanged");
      state.rpc.mockResolvedValue(refused("conversationNotFound"));
      expect(refusalCode(await call().catch((error: unknown) => error))).toBe(
        "conversationNotFound",
      );
      // An answer that is neither done nor a refusal is never taken for done.
      state.rpc.mockResolvedValue(ok({}));
      await expect(call()).rejects.toMatchObject({ failure: { class: "malformed" } });
    }
  });

  it("MSGS-10 reportMessage sends the message's number and a reason code; the five reasons are the door's own codes; a note goes with other alone", async () => {
    expect(REPORT_REASONS).toEqual(["scam", "harassment", "spam", "minor", "other"]);
    state.rpc.mockResolvedValue(ok({ ok: true, case: "88888888-8888-4888-8888-888888888888" }));
    await reportMessage(CONVERSATION_A, 3, "other", "  He asked my age  ");
    expect(state.rpc).toHaveBeenLastCalledWith("conversation_report", {
      p_conversation: CONVERSATION_A,
      p_seq: 3,
      p_reason: "other",
      p_note: "He asked my age",
    });
    // a blank note is no note, and no other reason carries one
    await reportMessage(CONVERSATION_A, 3, "other", "   ");
    expect(state.rpc).toHaveBeenLastCalledWith("conversation_report", {
      p_conversation: CONVERSATION_A,
      p_seq: 3,
      p_reason: "other",
    });
    for (const reason of ["scam", "harassment", "spam", "minor"] as const) {
      await reportMessage(CONVERSATION_A, 3, reason, "words");
      expect(state.rpc).toHaveBeenLastCalledWith("conversation_report", {
        p_conversation: CONVERSATION_A,
        p_seq: 3,
        p_reason: reason,
      });
    }
    state.rpc.mockReset();
    state.rpc.mockResolvedValue(ok({ ok: true, case: "88888888-8888-4888-8888-888888888888" }));
    await expect(reportMessage(CONVERSATION_A, 3, "scam")).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenCalledWith("conversation_report", {
      p_conversation: CONVERSATION_A,
      p_seq: 3,
      p_reason: "scam",
    });
    state.rpc.mockResolvedValue(returned("badValue", "seq"));
    expect(
      refusalCode(await reportMessage(CONVERSATION_A, 9, "spam").catch((error: unknown) => error)),
    ).toBe("badValue");
    state.rpc.mockResolvedValue(returned("rateLimited", "message_report"));
    expect(
      refusalCode(await reportMessage(CONVERSATION_A, 3, "spam").catch((error: unknown) => error)),
    ).toBe("rateLimited");
  });

  it("MSGS-11 readStanding reads each track's strikes and limit, the freeze and the strikes; an answer out of shape is a malformed failure", async () => {
    state.rpc.mockResolvedValue(ok(rawStanding));
    const standing = await readStanding();
    expect(state.rpc).toHaveBeenCalledWith("my_standing", undefined);
    expect(standing).toEqual({
      posting: { strikes: 1, limitEnds: null },
      messaging: { strikes: 2, limitEnds: "2027-01-03T00:00:00+00:00" },
      frozen: false,
      list: [
        {
          id: STRIKE_AD,
          track: "posting",
          code: "weapons",
          severe: false,
          at: "2026-12-10T08:00:00+00:00",
        },
        {
          id: STRIKE_MESSAGE,
          track: "messaging",
          code: "scam",
          severe: false,
          at: "2026-12-18T09:00:00+00:00",
        },
        {
          id: STRIKE_SEVERE,
          track: "messaging",
          code: "child_safety",
          severe: true,
          at: "2026-12-12T09:00:00+00:00",
        },
      ],
      minor: null,
    });
    for (const broken of [
      { ...rawStanding, list: null },
      { ...rawStanding, frozen: "no" },
      { ...rawStanding, messaging: undefined },
      { ...rawStanding, list: [{ ...rawStanding.list[0], track: "shop" }] },
    ]) {
      state.rpc.mockResolvedValue(ok(broken));
      await expect(readStanding()).rejects.toMatchObject({ failure: { class: "malformed" } });
    }
    state.rpc.mockResolvedValue(refused("notSignedIn"));
    await expect(readStanding()).rejects.toBeInstanceOf(ReaderError);
  });

  it("MSGS-12 appealStrike sends the strike and the sentence, and each refusal the door returns is thrown with its code", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true, level: 1 }));
    await expect(appealStrike(STRIKE_MESSAGE, "It was a joke.")).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenCalledWith("appeal_strike", {
      p_strike: STRIKE_MESSAGE,
      p_sentence: "It was a joke.",
    });
    for (const code of [
      "alreadyAppealed",
      "appealWindowClosed",
      "severeNoAppeal",
      "notRefused",
      "personDecided",
      "badValue",
    ]) {
      state.rpc.mockResolvedValue(returned(code));
      expect(
        refusalCode(await appealStrike(STRIKE_MESSAGE, "x").catch((error: unknown) => error)),
      ).toBe(code);
    }
  });

  it("MSGS-13 readSellerTools reads the saved replies oldest first; saveReply adds with a null id and changes with the reply's own; deleteReply sends the reply; the limit is the door's refusal", async () => {
    state.rpc.mockResolvedValue(ok(rawSellerTools));
    await expect(readSellerTools()).resolves.toEqual({
      replies: [
        { reply: REPLY_A, text: "Yes, it is still available." },
        { reply: REPLY_B, text: "You can see it any day after 5 pm." },
      ],
      away: { on: false, until: null, text: null, hide: false },
    });
    expect(state.rpc).toHaveBeenCalledWith("my_seller_tools", undefined);
    state.rpc.mockResolvedValue(ok({ away: {}, replies: "none" }));
    await expect(readSellerTools()).rejects.toMatchObject({ failure: { class: "malformed" } });

    state.rpc.mockResolvedValue(ok({ ok: true, reply: REPLY_A }));
    await expect(saveReply(null, "Still available.")).resolves.toBe(REPLY_A);
    expect(state.rpc).toHaveBeenLastCalledWith("saved_reply_set", {
      p_reply: null,
      p_text: "Still available.",
    });
    await saveReply(REPLY_A, "Sold, sorry.");
    expect(state.rpc).toHaveBeenLastCalledWith("saved_reply_set", {
      p_reply: REPLY_A,
      p_text: "Sold, sorry.",
    });
    state.rpc.mockResolvedValue(returned("savedReplyLimit"));
    expect(refusalCode(await saveReply(null, "x").catch((error: unknown) => error))).toBe(
      "savedReplyLimit",
    );
    state.rpc.mockResolvedValue(ok({ ok: true }));
    await expect(deleteReply(REPLY_B)).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenLastCalledWith("saved_reply_delete", { p_reply: REPLY_B });
    state.rpc.mockResolvedValue(returned("nothingChanged"));
    expect(refusalCode(await deleteReply(REPLY_B).catch((error: unknown) => error))).toBe(
      "nothingChanged",
    );
  });

  it("MSGS-14 readMessages carries the warning only on the other person's delivered message", async () => {
    state.rpc.mockResolvedValue(
      ok({
        messages: [
          {
            seq: 1,
            mine: false,
            body: "Pay first.",
            state: "delivered",
            at: "2026-12-19T10:00:00+00:00",
            warn: true,
          },
          {
            seq: 2,
            mine: false,
            body: "Hello.",
            state: "delivered",
            at: "2026-12-19T10:01:00+00:00",
            warn: false,
          },
          {
            seq: 3,
            mine: true,
            body: "No.",
            state: "delivered",
            at: "2026-12-19T10:02:00+00:00",
            warn: true,
          },
        ],
        open: true,
        blocked_by_me: false,
        seen_seq: null,
      }),
    );
    const read = await readMessages(CONVERSATION_A, 0);
    expect(read.messages.map((message) => message.warn)).toEqual([true, undefined, undefined]);
  });

  it("MSGS-15 readMessages reads the door's own head and, while closed, the code that closes it; an open conversation carries no code", async () => {
    const raw = {
      messages: [],
      open: false,
      blocked_by_me: false,
      seen_seq: null,
      head: { listing: "ab12cd34", title: "Toyota Vitz 2008", other_name: "Abebe Motors" },
      closed: "conversationEnded",
    };
    state.rpc.mockResolvedValue(ok(raw));
    expect(await readMessages(CONVERSATION_A, 0)).toEqual({
      messages: [],
      open: false,
      blockedByMe: false,
      seenSeq: null,
      head: { listing: "ab12cd34", title: "Toyota Vitz 2008", otherName: "Abebe Motors" },
      closed: "conversationEnded",
    });
    state.rpc.mockResolvedValue(
      ok({ ...raw, open: true, head: { ...raw.head, other_name: null } }),
    );
    const open = await readMessages(CONVERSATION_A, 0);
    expect(open.closed).toBeUndefined();
    expect(open.head?.otherName).toBeNull();
    state.rpc.mockResolvedValue(ok({ ...raw, head: { title: "No id" } }));
    await expect(readMessages(CONVERSATION_A, 0)).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
  });

  it("MSGS-16 a row either person ended reads ended; any other row carries no mark", async () => {
    state.rpc.mockResolvedValue(
      ok({
        rows: [
          { ...rawRow(CONVERSATION_A, "2026-12-21T00:00:00+00:00"), ended: true },
          { ...rawRow(CONVERSATION_B, "2026-12-20T00:00:00+00:00"), ended: false },
        ],
        more: false,
      }),
    );
    const page = await readConversations("seller", false);
    expect(page.items.map((row) => row.ended)).toEqual([true, undefined]);
  });

  it("MSGS-17 sendFirstMessage posts the ad's public id, with the starter only when one is given; a hidden message carries its code; the starters are the route's own", async () => {
    expect(STARTERS).toEqual(STARTER_KEYS);
    const stored = {
      ok: true,
      conversation: CONVERSATION_A,
      message: "m-1",
      seq: 1,
      replay: false,
    };
    state.callRoute.mockResolvedValue(answered(200, { ...stored, state: "pending" }));
    const sent = await sendFirstMessage(
      "ab12cd34ef",
      "client-1",
      "Is it still available?",
      "still_available",
    );
    expect(state.callRoute).toHaveBeenLastCalledWith("/api/messages/send", {
      method: "POST",
      json: {
        listing: "ab12cd34ef",
        client_id: "client-1",
        text: "Is it still available?",
        starter: "still_available",
      },
    });
    expect(sent).toEqual({ conversation: CONVERSATION_A, seq: 1, state: "pending", replay: false });
    state.callRoute.mockResolvedValue(answered(200, { ...stored, state: "hidden", code: "scam" }));
    const hidden = await sendFirstMessage("ab12cd34ef", "client-2", "My own words", null);
    expect(state.callRoute).toHaveBeenLastCalledWith("/api/messages/send", {
      method: "POST",
      json: { listing: "ab12cd34ef", client_id: "client-2", text: "My own words" },
    });
    expect(hidden.code).toBe("scam");
    state.callRoute.mockResolvedValue(answered(422, { error: "listingNotAvailable" }));
    const gone = await sendFirstMessage("ab12cd34ef", "c", "x", null).catch(
      (error: unknown) => error,
    );
    expect(refusalCode(gone)).toBe("listingNotAvailable");
  });

  it("MSGS-18 readStanding reads a strike's appeal state when the door gives one", async () => {
    state.rpc.mockResolvedValue(
      ok({
        ...rawStanding,
        list: rawStanding.list.map((strike, index) => ({
          ...strike,
          kind: strike.track === "posting" ? "listing" : "message",
          listing: strike.track === "posting" ? "ab12cd34ef" : null,
          appeal: index === 0 ? "upheld" : index === 1 ? "open" : null,
        })),
      }),
    );
    const standing = await readStanding();
    expect(standing.list.map((strike) => strike.appeal)).toEqual(["upheld", "open", undefined]);
  });

  it("MSGS-23 readStanding reads the under-18 rule's pause as `minor_state` builds it, null for a person who is not paused, and a pause out of shape is malformed", async () => {
    const minor = {
      code: "minor",
      quote: "Scratch words",
      by: "ai",
      at: "2026-12-20T08:00:00+00:00",
      appeal: null,
      can_appeal: true,
      last_day: "2027-01-03T08:00:00+00:00",
    };
    state.rpc.mockResolvedValue(ok({ ...rawStanding, minor }));
    expect((await readStanding()).minor).toEqual({
      quote: "Scratch words",
      by: "ai",
      at: "2026-12-20T08:00:00+00:00",
      appeal: null,
      canAppeal: true,
      lastDay: "2027-01-03T08:00:00+00:00",
    });
    state.rpc.mockResolvedValue(
      ok({ ...rawStanding, minor: { ...minor, by: "person", appeal: "kept", can_appeal: false } }),
    );
    expect((await readStanding()).minor).toMatchObject({
      by: "person",
      appeal: "kept",
      canAppeal: false,
    });
    state.rpc.mockResolvedValue(ok({ ...rawStanding, minor: null }));
    expect((await readStanding()).minor).toBeNull();
    for (const broken of [
      { ...minor, quote: 5 },
      { ...minor, can_appeal: "yes" },
      { ...minor, last_day: null },
    ]) {
      state.rpc.mockResolvedValue(ok({ ...rawStanding, minor: broken }));
      await expect(readStanding()).rejects.toMatchObject({ failure: { class: "malformed" } });
    }
  });

  it("MSGS-19 Away: the tools read it; setAway sends the end, the answer and the choice and reads the door's answer; endAway sends no end; a refusal is its code", async () => {
    const until = "2027-01-05T20:59:59.999Z";
    state.rpc.mockResolvedValue(
      ok({ ...rawSellerTools, away: { on: true, until, text: "Back soon.", hide: true } }),
    );
    expect((await readSellerTools()).away).toEqual({
      on: true,
      until,
      text: "Back soon.",
      hide: true,
    });
    state.rpc.mockResolvedValue(ok({ ok: true, away: true, until, hide: false }));
    await expect(setAway(until, "Back soon.", false)).resolves.toEqual({
      away: true,
      until,
      hide: false,
    });
    expect(state.rpc).toHaveBeenLastCalledWith("seller_away_set", {
      p_until: until,
      p_text: "Back soon.",
      p_hide: false,
    });
    state.rpc.mockResolvedValue(ok({ ok: true, away: false }));
    await expect(endAway()).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenLastCalledWith("seller_away_set", { p_until: null, p_text: null });
    // an answer that does not say what was asked is never taken for done
    await expect(setAway(until, "x", true)).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
    for (const code of ["badValue", "nothingChanged"]) {
      state.rpc.mockResolvedValue(returned(code));
      expect(refusalCode(await endAway().catch((error: unknown) => error))).toBe(code);
    }
    state.rpc.mockResolvedValue(refused("acceptanceRequired"));
    expect(refusalCode(await setAway(until, "x", true).catch((error: unknown) => error))).toBe(
      "acceptanceRequired",
    );
  });
  it("MSGS-20 askQuestion asks listing_question_ask by the ad's public id with the words alone; a returned and a raised refusal are typed failures, and an answer without its question is malformed uf:S2.42", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true, question: QUESTION_A, state: "pending" }));
    await expect(askQuestion("ab12cd34", "Does it have papers?")).resolves.toBeUndefined();
    expect(state.rpc).toHaveBeenLastCalledWith("listing_question_ask", {
      p_listing: "ab12cd34",
      p_text: "Does it have papers?",
    });
    for (const code of ["ownListing", "noPublicName", "blocked", "shopClosed"]) {
      state.rpc.mockResolvedValue(returned(code));
      expect(refusalCode(await askQuestion("ab12cd34", "x").catch((e: unknown) => e))).toBe(code);
    }
    state.rpc.mockResolvedValue(refused("acceptanceRequired"));
    expect(refusalCode(await askQuestion("ab12cd34", "x").catch((e: unknown) => e))).toBe(
      "acceptanceRequired",
    );
    state.rpc.mockResolvedValue(ok({ ok: true }));
    await expect(askQuestion("ab12cd34", "x")).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
  });

  it("MSGS-21 readMyQuestions asks my_listing_questions for 20, and for the page after the last row's time and id; a row with no asker's name reads null; an answer out of shape is malformed uf:S25.6", async () => {
    const at = "2026-12-20T09:30:00+00:00";
    state.rpc.mockResolvedValue(
      ok({
        rows: [rawQuestion(QUESTION_A, "2026-12-21T00:00:00+00:00"), rawQuestion(QUESTION_B, at)],
        more: true,
      }),
    );
    const page = await readMyQuestions();
    expect(state.rpc).toHaveBeenLastCalledWith("my_listing_questions", {
      p_before: null,
      p_before_id: null,
      p_limit: 20,
    });
    expect(page.items[0]).toEqual({
      question: QUESTION_A,
      listing: "ab12cd34",
      title: "Toyota Vitz 2008",
      askerName: "Hana T.",
      text: "Does it have papers?",
      askedAt: "2026-12-21T00:00:00+00:00",
    });
    expect(page.next).toBe(`${at}|${QUESTION_B}`);
    state.rpc.mockResolvedValue(
      ok({ rows: [{ ...rawQuestion(QUESTION_A, at), asker_name: null }], more: false }),
    );
    const further = await readMyQuestions(page.next);
    expect(state.rpc).toHaveBeenLastCalledWith("my_listing_questions", {
      p_before: at,
      p_before_id: QUESTION_B,
      p_limit: 20,
    });
    expect(further.items[0]?.askerName).toBeNull();
    expect(further.next).toBeNull();
    for (const data of [
      null,
      { rows: "none", more: false },
      { rows: [], more: "no" },
      { rows: [{ ...rawQuestion(QUESTION_A, at), text: "" }], more: false },
      { rows: [{ ...rawQuestion(QUESTION_A, at), asker_name: 7 }], more: false },
    ]) {
      state.rpc.mockResolvedValue(ok(data));
      const failure = await readMyQuestions().catch((error: unknown) => error);
      expect(failure).toBeInstanceOf(ReaderError);
      expect(readerFailure(failure).class).toBe("malformed");
    }
  });

  it("MSGS-22 answerQuestion: a public answer names no conversation; a private one names the conversation it went to, and one that names none is malformed (the private line follows `conversation`, never `state` alone); each refusal is a typed failure uf:S25.7", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true, question: QUESTION_A, state: "pending" }));
    await expect(answerQuestion(QUESTION_A, "Yes.", true)).resolves.toEqual({
      conversation: null,
    });
    expect(state.rpc).toHaveBeenLastCalledWith("listing_question_answer", {
      p_question: QUESTION_A,
      p_text: "Yes.",
      p_public: true,
    });
    state.rpc.mockResolvedValue(
      ok({
        ok: true,
        question: QUESTION_A,
        conversation: CONVERSATION_A,
        message: 3,
        state: "delivered",
      }),
    );
    await expect(answerQuestion(QUESTION_A, "Yes.", false)).resolves.toEqual({
      conversation: CONVERSATION_A,
    });
    expect(state.rpc).toHaveBeenLastCalledWith("listing_question_answer", {
      p_question: QUESTION_A,
      p_text: "Yes.",
      p_public: false,
    });
    state.rpc.mockResolvedValue(ok({ ok: true, question: QUESTION_A, state: "delivered" }));
    await expect(answerQuestion(QUESTION_A, "Yes.", false)).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
    for (const code of ["nothingChanged", "notYourListing", "badValue"]) {
      state.rpc.mockResolvedValue(returned(code));
      expect(
        refusalCode(await answerQuestion(QUESTION_A, "x", true).catch((e: unknown) => e)),
      ).toBe(code);
    }
  });
});

it("SHP-M1 the shop inbox reads the same rows, assignee null, and keyset cursor", async () => {
  const { readShopConversations } = await import("./messages-service");
  state.rpc.mockResolvedValue(
    ok({
      rows: [{ ...rawRow(CONVERSATION_A, "2026-12-25T12:00:00Z"), assignee: null }],
      more: true,
    }),
  );
  expect(await readShopConversations("s", "nobody", "2026-12-25T13:00:00Z|b")).toEqual({
    items: [
      {
        conversation: CONVERSATION_A,
        listing: "ab12cd34",
        title: "Toyota Vitz 2008",
        otherName: "Abebe Motors",
        lastMessageAt: "2026-12-25T12:00:00Z",
        unread: 2,
        archived: false,
        assignee: null,
      },
    ],
    next: `2026-12-25T12:00:00Z|${CONVERSATION_A}`,
  });
  expect(state.rpc).toHaveBeenCalledWith("shop_conversations", {
    p_shop: "s",
    p_filter: "unassigned",
    p_before: "2026-12-25T13:00:00Z",
    p_before_id: "b",
    p_limit: 20,
  });
});
it("SHP-M2 the reader's own conversation is the door's fact in every scope, never guessed from a first name or the filter uf:S25.16", async () => {
  const { readShopConversations } = await import("./messages-service");
  state.rpc.mockResolvedValue(
    ok({
      rows: [
        { ...rawRow(CONVERSATION_A, null), assignee: "Hanna", assignee_me: true },
        { ...rawRow(CONVERSATION_A, null), assignee: "Hanna", assignee_me: false },
        { ...rawRow(CONVERSATION_A, null), assignee: "Hanna" },
      ],
      more: false,
    }),
  );
  for (const who of [undefined, "mine", "nobody"] as const)
    expect((await readShopConversations("s", who)).items.map((row) => row.assignedToMe)).toEqual([
      true,
      undefined,
      undefined,
    ]);
});
it("SHP-M3 same-side member and automatic answers survive the one message reader", async () => {
  state.rpc.mockResolvedValue(
    ok({
      messages: [
        {
          seq: 1,
          mine: false,
          ours: true,
          member: "Hanna",
          body: "Hello",
          state: "delivered",
          at: "2026-12-25T12:00:00Z",
        },
        {
          seq: 2,
          mine: false,
          ours: true,
          member: null,
          body: "Away",
          state: "delivered",
          at: "2026-12-25T12:00:00Z",
        },
      ],
      open: true,
      blocked_by_me: false,
      seen_seq: null,
    }),
  );
  expect((await readMessages(CONVERSATION_A, 0)).messages).toEqual([
    expect.objectContaining({ ours: true, member: "Hanna" }),
    expect.objectContaining({ ours: true, member: null }),
  ]);
});
it("SHP-M4 assignment accepts null and rejects malformed and refused answers", async () => {
  const { assignConversation } = await import("./messages-service");
  state.rpc.mockResolvedValue(ok({ ok: true, assignee: null }));
  expect(await assignConversation(CONVERSATION_A, null)).toBeNull();
  state.rpc.mockResolvedValue(ok({ ok: true, assignee: 7 }));
  await expect(assignConversation(CONVERSATION_A, "m")).rejects.toBeInstanceOf(ReaderError);
  state.rpc.mockResolvedValue(ok({ ok: false, message: "memberNotFound", code: "P0D01" }));
  await expect(assignConversation(CONVERSATION_A, "m")).rejects.toBeInstanceOf(ReaderError);
});
it("SHP-M5 a hidden same-side stub keeps its side and member without inventing words", async () => {
  state.rpc.mockResolvedValue(
    ok({
      messages: [{ seq: 1, state: "hidden", ours: true, member: "Hanna" }],
      open: true,
      blocked_by_me: false,
      seen_seq: null,
    }),
  );
  expect((await readMessages(CONVERSATION_A, 0)).messages).toEqual([
    { seq: 1, mine: false, ours: true, member: "Hanna", body: null, state: "hidden", at: null },
  ]);
});
