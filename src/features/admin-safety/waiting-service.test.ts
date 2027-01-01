import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";

/**
 * lovable-lset3 (INC-1793, INC-1794) — what waits for a person: the list's read key by key, the
 * decision's arguments and answer, and the words of every code after which the list is read again.
 */
const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { SAFETY_EXCEPTIONS_KEY, safetyExceptionsKey } from "./safety-service";
import {
  decideWaiting,
  fetchWaitingItems,
  waitingItemsOf,
  WAITING_GONE,
  WAITING_REFUSALS,
} from "./waiting-service";

beforeEach(() => state.rpc.mockReset());

describe("what waits for a person: its service (lovable-lset3)", () => {
  it("WSVC-1 what waits is read key by key: a message with its conversation and place and no word, a question with its ad and the part that waits; a kind this reader does not know, or a missing key, is malformed", async () => {
    const message = {
      kind: "message",
      id: "m",
      country: "ZZ",
      since: "2026-12-06T00:00:00Z",
      why: "stopped",
      codes: [{ code: "child_safety", box: "body" }],
      conversation: "c",
      seq: 4,
    };
    const question = {
      kind: "question",
      id: "q",
      country: "ZZ",
      since: "2026-12-06T01:00:00Z",
      why: "failed",
      codes: [],
      listing_id: "ad",
      title: "Scratch ad",
      text: "the part that waits",
    };
    expect(waitingItemsOf({ total: 7, rows: [message, question] })).toEqual({
      total: 7,
      rows: [
        {
          kind: "message",
          id: "m",
          country: "ZZ",
          since: "2026-12-06T00:00:00Z",
          why: "stopped",
          codes: [{ code: "child_safety", box: "body", evidence: null }],
          conversation: "c",
          seq: 4,
          listingId: null,
          title: null,
          text: null,
        },
        {
          kind: "question",
          id: "q",
          country: "ZZ",
          since: "2026-12-06T01:00:00Z",
          why: "failed",
          codes: [],
          conversation: null,
          seq: null,
          listingId: "ad",
          title: "Scratch ad",
          text: "the part that waits",
        },
      ],
    });
    for (const bad of [
      { total: 1, rows: [{ ...message, kind: "later_kind" }] },
      { total: 1, rows: [{ ...message, id: undefined }] },
      { total: 1, rows: [{ ...message, seq: "4" }] },
      { total: "1", rows: [] },
      { rows: [] },
    ])
      expect(() => waitingItemsOf(bad)).toThrow(ReaderError);
    state.rpc.mockResolvedValue({ data: { total: 0, rows: [] }, error: null });
    await expect(fetchWaitingItems(25)).resolves.toEqual({ total: 0, rows: [] });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_exceptions", {
      p_kind: "waiting",
      p_offset: 25,
    });
    expect(safetyExceptionsKey("waiting", 25)).toEqual([...SAFETY_EXCEPTIONS_KEY, "waiting", 25]);
  });
  it("WSVC-2 the waiting decision sends its four arguments and answers the state the door left; a refused write and an answer without its state are failures; every code after which the list is read again has its words", async () => {
    state.rpc.mockResolvedValue({ data: { ok: true, state: "releasedUndelivered" }, error: null });
    await expect(
      decideWaiting({ kind: "message", item: "m", decision: "release", reason: "because" }),
    ).resolves.toBe("releasedUndelivered");
    expect(state.rpc).toHaveBeenLastCalledWith("admin_decide_waiting", {
      p_kind: "message",
      p_item: "m",
      p_decision: "release",
      p_reason: "because",
    });
    state.rpc.mockResolvedValue({ data: { ok: true }, error: null });
    await expect(
      decideWaiting({ kind: "question", item: "q", decision: "refuse", reason: "because" }),
    ).rejects.toBeInstanceOf(ReaderError);
    state.rpc.mockResolvedValue({ data: null, error: { message: "notWaiting" } });
    await expect(
      decideWaiting({ kind: "question", item: "q", decision: "refuse", reason: "because" }),
    ).rejects.toBeInstanceOf(ReaderError);
    const words: Record<string, string> = WAITING_REFUSALS.words;
    for (const code of WAITING_GONE) expect(words[code], code).toBeDefined();
  });
});
