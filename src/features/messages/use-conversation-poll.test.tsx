import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readFailed } from "@/lib/reader-failure";

const service = vi.hoisted(() => ({ readMessages: vi.fn(), markConversationSeen: vi.fn() }));
vi.mock("./messages-service", async (original) => ({
  ...(await original<typeof import("./messages-service")>()),
  readMessages: service.readMessages,
  markConversationSeen: service.markConversationSeen,
}));

import { CONVERSATION_A } from "./message-fixture";
import type { ConversationMessage, ConversationRead } from "./messages-service";
import { POLL_STEPS_MS, QUIET_READS_PER_STEP } from "./poll-pace";
import { POLL_MS, useConversationPoll } from "./use-conversation-poll";

const theirs = (seq: number): ConversationMessage => ({
  seq,
  mine: false,
  body: `their ${seq}`,
  state: "delivered",
  at: "2026-12-20T08:00:00+00:00",
});
const mine = (seq: number, state: ConversationMessage["state"]): ConversationMessage => ({
  seq,
  mine: true,
  body: `mine ${seq}`,
  state,
  at: "2026-12-20T08:00:00+00:00",
});
const read = (messages: ConversationMessage[], more: Partial<ConversationRead> = {}) => ({
  messages,
  open: true,
  blockedByMe: false,
  seenSeq: null,
  ...more,
});

function show(visible: boolean) {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => (visible ? "visible" : "hidden"),
  });
  document.dispatchEvent(new Event("visibilitychange"));
}
const settle = () => act(async () => void (await vi.advanceTimersByTimeAsync(0)));
const tick = () => act(async () => void (await vi.advanceTimersByTimeAsync(POLL_MS)));
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

beforeEach(() => {
  vi.useFakeTimers();
  service.readMessages.mockReset();
  service.markConversationSeen.mockReset().mockResolvedValue(undefined);
  show(true);
});
afterEach(() => {
  vi.useRealTimers();
});

describe("the conversation's poll (LX1 part 1, INC-1689)", () => {
  it("MPOL-1 the first read draws the messages, and a new message arrives at the next tick, asked after the last number uf:S24.13", async () => {
    service.readMessages
      .mockResolvedValueOnce(read([theirs(1)]))
      .mockResolvedValueOnce(read([theirs(2)], { seenSeq: 1 }));
    const { result } = renderHook(() => useConversationPoll(CONVERSATION_A));
    expect(result.current.status).toBe("loading");
    await settle();
    expect(result.current.status).toBe("ready");
    expect(result.current.messages.map((message) => message.seq)).toEqual([1]);
    expect(service.readMessages).toHaveBeenLastCalledWith(CONVERSATION_A, 0);
    await tick();
    expect(service.readMessages).toHaveBeenLastCalledWith(CONVERSATION_A, 1);
    expect(result.current.messages.map((message) => message.seq)).toEqual([1, 2]);
    expect(result.current.seenSeq).toBe(1);
  });

  it("MPOL-2 my message still waiting for its check is asked again, so its state follows uf:S24.13", async () => {
    service.readMessages
      .mockResolvedValueOnce(read([theirs(1), mine(2, "pending"), theirs(3)]))
      .mockResolvedValueOnce(read([mine(2, "delivered"), theirs(3)]));
    const { result } = renderHook(() => useConversationPoll(CONVERSATION_A));
    await settle();
    await tick();
    expect(service.readMessages).toHaveBeenLastCalledWith(CONVERSATION_A, 1);
    expect(result.current.messages.map((message) => [message.seq, message.state])).toEqual([
      [1, "delivered"],
      [2, "delivered"],
      [3, "delivered"],
    ]);
  });

  it("MPOL-3 nothing is asked while the page is hidden, and one read is made when it shows again uf:S24.13", async () => {
    service.readMessages.mockResolvedValue(read([]));
    renderHook(() => useConversationPoll(CONVERSATION_A));
    await settle();
    expect(service.readMessages).toHaveBeenCalledTimes(1);
    act(() => show(false));
    await tick();
    await tick();
    expect(service.readMessages).toHaveBeenCalledTimes(1);
    act(() => show(true));
    await settle();
    expect(service.readMessages).toHaveBeenCalledTimes(2);
    await tick();
    expect(service.readMessages).toHaveBeenCalledTimes(3);
  });

  it("MPOL-4 a refusal stops the poll until Retry; a read that could not reach the server is said and asked again uf:S24.13", async () => {
    service.readMessages
      .mockResolvedValueOnce(read([theirs(1)]))
      .mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")))
      .mockRejectedValueOnce(readFailed("conversationNotFound", 400))
      .mockResolvedValue(read([]));
    const { result } = renderHook(() => useConversationPoll(CONVERSATION_A));
    await settle();
    await tick();
    expect(result.current.error).toBeDefined();
    expect(result.current.stopped).toBe(false);
    expect(result.current.messages).toHaveLength(1);
    await tick();
    expect(result.current.stopped).toBe(true);
    expect(service.readMessages).toHaveBeenCalledTimes(3);
    await tick();
    await tick();
    expect(service.readMessages).toHaveBeenCalledTimes(3);
    act(() => result.current.retry());
    await settle();
    expect(service.readMessages).toHaveBeenCalledTimes(4);
    expect(result.current.error).toBeUndefined();
    expect(result.current.stopped).toBe(false);
  });

  it("MPOL-5 a first read that fails is the failed state, and Retry reads again", async () => {
    service.readMessages
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValue(read([theirs(1)]));
    const { result } = renderHook(() => useConversationPoll(CONVERSATION_A));
    await settle();
    expect(result.current.status).toBe("failed");
    act(() => result.current.retry());
    await settle();
    expect(result.current.status).toBe("ready");
  });

  it("MPOL-6 the conversation is marked seen once per newest message of the other person, never for mine or a stub, and a refused mark changes nothing uf:S24.13", async () => {
    const onSeen = vi.fn();
    service.markConversationSeen.mockRejectedValueOnce(readFailed("rateLimited", 429));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    service.readMessages
      .mockResolvedValueOnce(read([theirs(1), theirs(2)]))
      .mockResolvedValueOnce(read([]))
      .mockResolvedValueOnce(
        read([
          mine(3, "delivered"),
          { seq: 4, mine: false, body: null, state: "hidden", at: null },
        ]),
      )
      .mockResolvedValueOnce(read([theirs(5)]));
    const { result } = renderHook(() => useConversationPoll(CONVERSATION_A, onSeen));
    await settle();
    expect(service.markConversationSeen).toHaveBeenCalledTimes(1);
    expect(service.markConversationSeen).toHaveBeenLastCalledWith(CONVERSATION_A, 2);
    expect(onSeen).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("conversation_seen"));
    expect(result.current.messages).toHaveLength(2);
    expect(result.current.error).toBeUndefined();
    await tick();
    await tick();
    expect(service.markConversationSeen).toHaveBeenCalledTimes(1);
    await tick();
    expect(service.markConversationSeen).toHaveBeenCalledTimes(2);
    expect(service.markConversationSeen).toHaveBeenLastCalledWith(CONVERSATION_A, 5);
    await settle();
    expect(onSeen).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("MPOL-7 a message that arrives while the page is hidden is marked seen only once the page shows again uf:S24.13", async () => {
    service.readMessages.mockResolvedValue(read([theirs(1)]));
    act(() => show(false));
    renderHook(() => useConversationPoll(CONVERSATION_A));
    await settle();
    expect(service.markConversationSeen).not.toHaveBeenCalled();
    act(() => show(true));
    await settle();
    expect(service.markConversationSeen).toHaveBeenCalledTimes(1);
  });

  it("MPOL-8 a full page of messages is followed at once by the page after it", async () => {
    const full = Array.from({ length: 100 }, (_, index) => mine(index + 1, "delivered"));
    service.readMessages
      .mockResolvedValueOnce(read(full))
      .mockResolvedValueOnce(read([mine(101, "delivered")]));
    const { result } = renderHook(() => useConversationPoll(CONVERSATION_A));
    await settle();
    expect(service.readMessages).toHaveBeenLastCalledWith(CONVERSATION_A, 100);
    expect(result.current.messages).toHaveLength(101);
  });

  it("MPOL-9 a quiet conversation is asked more slowly, step by step, and a new message brings the quick pace back (INC-1790)", async () => {
    service.readMessages.mockResolvedValue(read([]));
    service.readMessages.mockResolvedValueOnce(read([theirs(1)]));
    renderHook(() => useConversationPoll(CONVERSATION_A));
    await settle();
    expect(service.readMessages).toHaveBeenCalledTimes(1);
    // the quick step: one read at each tick while fewer than a step's quiet reads were made
    for (let n = 0; n < QUIET_READS_PER_STEP; n += 1) await tick();
    expect(service.readMessages).toHaveBeenCalledTimes(1 + QUIET_READS_PER_STEP);
    // now the second step: a quick tick asks nothing, the step's own wait asks once
    await tick();
    expect(service.readMessages).toHaveBeenCalledTimes(1 + QUIET_READS_PER_STEP);
    await wait(POLL_STEPS_MS[1] - POLL_MS);
    expect(service.readMessages).toHaveBeenCalledTimes(2 + QUIET_READS_PER_STEP);
    // a message arrives at the next slow read: the pace after it is the quick one again
    service.readMessages.mockResolvedValueOnce(read([theirs(2)]));
    await wait(POLL_STEPS_MS[1]);
    expect(service.readMessages).toHaveBeenCalledTimes(3 + QUIET_READS_PER_STEP);
    await tick();
    expect(service.readMessages).toHaveBeenCalledTimes(4 + QUIET_READS_PER_STEP);
  });

  it("MPOL-10 a key press or a tap at a slowed conversation asks at once; at the quick pace it asks nothing (INC-1790)", async () => {
    service.readMessages.mockResolvedValue(read([]));
    renderHook(() => useConversationPoll(CONVERSATION_A));
    await settle();
    const first = service.readMessages.mock.calls.length;
    act(() => void document.dispatchEvent(new Event("keydown")));
    await settle();
    expect(service.readMessages).toHaveBeenCalledTimes(first);
    for (let n = 0; n < QUIET_READS_PER_STEP; n += 1) await tick();
    const slowed = service.readMessages.mock.calls.length;
    act(() => void document.dispatchEvent(new Event("pointerdown")));
    await settle();
    expect(service.readMessages).toHaveBeenCalledTimes(slowed + 1);
    // the quick pace is back: the next quick tick asks again
    await tick();
    expect(service.readMessages).toHaveBeenCalledTimes(slowed + 2);
    // hidden, a key press asks nothing
    for (let n = 0; n < QUIET_READS_PER_STEP; n += 1) await tick();
    show(false);
    const hidden = service.readMessages.mock.calls.length;
    act(() => void document.dispatchEvent(new Event("keydown")));
    await settle();
    expect(service.readMessages).toHaveBeenCalledTimes(hidden);
  });
});
