import { describe, expect, it, vi } from "vitest";

import {
  addToAgainTally,
  emptyAgainTally,
  leftOf,
  runAgain,
  sleepUntil,
  type AgainDeps,
  type AgainPage,
} from "./again-run";
import { AgainWaits, type AiAgainResult } from "./translations-service";

/** Lane LRT, item 2 — the run of "translate again". */
type Item = { key: string };
type Page = AgainPage<Item, string>;

const answer = (over: Partial<AiAgainResult> = {}): AiAgainResult => ({
  done: 0,
  flagged: 0,
  failed: [],
  outcomes: [],
  unshaped: 0,
  left: [],
  ...over,
});
const page = (keys: string[], more: boolean): Page => ({
  items: keys.map((key) => ({ key })),
  read: keys.length,
  last: keys[keys.length - 1] ?? null,
  more,
});
const START = { after: null, asked: 0 };

function deps(pages: Page[], over: Partial<AgainDeps<Item, string>> = {}) {
  const queue = [...pages];
  return {
    readPage: vi.fn(async (_after: string | null) => queue.shift() ?? page([], false)),
    press: vi.fn(async (items: Item[]) => answer({ done: items.length })),
    onWait: vi.fn(),
    onResult: vi.fn(),
    onPlace: vi.fn(),
    sleep: vi.fn(async () => {}),
    signal: new AbortController().signal,
    ...over,
  };
}

describe("the run (lane LRT, item 2)", () => {
  it("AGN-1 asks page after page from the last key read, moves its place only after a press answered, and ends", async () => {
    const io = deps([page(["a", "b"], true), page(["c"], false)]);
    const { stop, rest } = await runAgain(START, null, io);
    expect(stop).toEqual({ kind: "done" });
    expect(rest).toBeNull();
    expect(vi.mocked(io.readPage).mock.calls).toEqual([[null], ["b"]]);
    expect(vi.mocked(io.press).mock.calls.map(([items]) => items.map((item) => item.key))).toEqual([
      ["a", "b"],
      ["c"],
    ]);
    expect(vi.mocked(io.onPlace).mock.calls).toEqual([
      [{ after: "b", asked: 2 }],
      [{ after: "c", asked: 3 }],
    ]);
  });

  it("AGN-2 a page with no English text costs no press and is counted", async () => {
    const io = deps([{ items: [], read: 2, last: "b", more: true }, page(["c"], false)]);
    await runAgain(START, null, io);
    expect(io.press).toHaveBeenCalledTimes(1);
    expect(io.onPlace).toHaveBeenLastCalledWith({ after: "c", asked: 3 });
  });

  it("AGN-3 at the hour's limit it waits until the route's instant, then asks the same page", async () => {
    const until = new Date(Date.now() + 60_000).toISOString();
    const press = vi
      .fn<(items: Item[]) => Promise<AiAgainResult>>()
      .mockRejectedValueOnce(new AgainWaits(until))
      .mockResolvedValue(answer({ done: 1 }));
    const sleep = vi.fn(async (_ms: number, _signal: AbortSignal) => {});
    const io = deps([page(["a"], false)], { press, sleep });
    const { stop } = await runAgain(START, null, io);
    expect(stop).toEqual({ kind: "done" });
    expect(vi.mocked(io.onWait).mock.calls).toEqual([[until], [null]]);
    expect(sleep.mock.calls[0]?.[0]).toBeGreaterThan(50_000);
    expect(press).toHaveBeenCalledTimes(2);
    expect(press.mock.calls[1]).toEqual(press.mock.calls[0]);
  });

  it("AGN-4 a text refused for the second sign-in stops the run; going on asks the refused texts alone, then the next page", async () => {
    const refused = answer({ done: 1, failed: [{ key: "b", reason: "stepUp" }] });
    const press = vi
      .fn<(items: Item[]) => Promise<AiAgainResult>>()
      .mockResolvedValueOnce(refused)
      .mockResolvedValue(answer({ done: 1 }));
    const first = deps([page(["a", "b"], true)], { press });
    const stopped = await runAgain(START, null, first);
    expect(stopped.stop).toEqual({ kind: "stepUp" });
    expect(first.onPlace).not.toHaveBeenCalled();
    // The written text is counted now; the refused one is no failure, it is still to be asked.
    expect(first.onResult).toHaveBeenCalledWith({ ...refused, failed: [] });

    const next = deps([page(["c"], false)], { press });
    const { stop } = await runAgain(START, stopped.rest, next);
    expect(stop).toEqual({ kind: "done" });
    expect(press.mock.calls.slice(1)).toEqual([[[{ key: "b" }]], [[{ key: "c" }]]]);
    expect(next.onPlace).toHaveBeenLastCalledWith({ after: "c", asked: 3 });
  });

  it("AGN-5 a press the AI answered for none of stops the run; one failed text among answered ones does not", async () => {
    const none = answer({
      failed: [{ key: "a", reason: "providerUnavailable" }],
      left: [{ key: "b", why: "person" }],
    });
    const io = deps([page(["a", "b"], true)], { press: vi.fn(async () => none) });
    const { stop, rest } = await runAgain(START, null, io);
    expect(stop).toEqual({ kind: "provider" });
    expect(rest?.items).toEqual([{ key: "a" }]);

    const some = answer({ done: 1, failed: [{ key: "a", reason: "providerNoText" }] });
    const on = deps([page(["a", "b"], false)], { press: vi.fn(async () => some) });
    expect((await runAgain(START, null, on)).stop).toEqual({ kind: "done" });
  });

  it("AGN-6 a failed press or a failed read stops the run with its own failure, and the page in hand is kept", async () => {
    const failure = new Error("503");
    const pressed = deps([page(["a"], true)], {
      press: vi.fn(async () => Promise.reject(failure)),
    });
    const one = await runAgain(START, null, pressed);
    expect(one.stop).toEqual({ kind: "failed", error: failure });
    expect(one.rest?.items).toEqual([{ key: "a" }]);
    const unread = deps([], { readPage: vi.fn(async () => Promise.reject(failure)) });
    expect(await runAgain(START, null, unread)).toEqual({
      stop: { kind: "failed", error: failure },
      rest: null,
    });
  });

  it("AGN-7 names the catalogue's own files write end the run after one press", async () => {
    const left = ["a", "b"].map((key) => ({ key, why: "catalogue" as const }));
    const io = deps([page(["a", "b"], true)], { press: vi.fn(async () => answer({ left })) });
    expect((await runAgain(START, null, io)).stop).toEqual({ kind: "catalogue" });
    expect(io.press).toHaveBeenCalledTimes(1);
  });

  it("AGN-8 a person's stop lets the press in flight end and count, then asks no more; a wait ends at once", async () => {
    const controller = new AbortController();
    const press = vi.fn(async () => {
      controller.abort();
      return answer({ done: 1 });
    });
    const io = deps([page(["a"], true), page(["b"], false)], { press, signal: controller.signal });
    expect((await runAgain(START, null, io)).stop).toEqual({ kind: "stopped" });
    expect(press).toHaveBeenCalledTimes(1);
    expect(io.onPlace).toHaveBeenCalledWith({ after: "a", asked: 1 });
    await sleepUntil(60_000, controller.signal);
  });

  it("AGN-9 the tally counts what was written, what failed and why each other text was left, in the list's order", () => {
    const tally = addToAgainTally(
      addToAgainTally(emptyAgainTally(), answer({ done: 2, left: [{ key: "a", why: "person" }] })),
      answer({
        done: 1,
        failed: [{ key: "x", reason: "writerFailed" }],
        outcomes: [{ key: "y", outcome: "approved", codes: [], review: "ok" }],
        left: [
          { key: "b", why: "person" },
          { key: "c", why: "kept" },
        ],
      }),
    );
    expect(tally.written).toBe(3);
    expect(tally.missed).toBe(1);
    expect(tally.outcomes.counts.approved).toBe(1);
    expect(leftOf(tally)).toEqual([
      { why: "kept", count: 1 },
      { why: "person", count: 2 },
    ]);
  });
});
