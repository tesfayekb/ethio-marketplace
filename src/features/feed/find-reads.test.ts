// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CALL_DEADLINES_MS } from "@/lib/call-deadline";

import { EMPTY_FIND, type FindSpec } from "./find-spec";

/**
 * L5A2 — FCNT-1…FCNT-8: the find engine's three readers. The route client is mocked (RCL-* own
 * the transport); the answers are built key for key as the routes answer them
 * (src/routes/api/feed.filters.ts, feed.count.ts, rates.ts). Each test loads the module afresh,
 * so what one test holds another never sees. The currency codes are ISO 4217's test codes.
 */
const { callRoute } = vi.hoisted(() => ({ callRoute: vi.fn() }));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute,
}));

const CATEGORY = "22222222-2222-4222-8222-222222222222";
const OTHER = "33333333-3333-4333-8333-333333333333";
const PLACE = "11111111-1111-4111-8111-111111111111";
const PANEL = {
  filters: [
    { key: "fuel", type: "single_select", name_en: "Fuel", options: [{ value: "diesel" }] },
  ],
  price: { enabled: true, period: "once", periodLocked: true },
  version: "v1",
};
const DIESEL: FindSpec = { ...EMPTY_FIND, filters: [{ key: "fuel", kind: "is", value: "diesel" }] };

function answered(payload: unknown, status = 200) {
  return {
    kind: "answered",
    status,
    ok: status === 200,
    payload,
    error: status === 200 ? null : "rateLimited",
    detail: null,
    headers: new Headers(),
    bytes: null,
  };
}

async function reads() {
  vi.resetModules();
  return import("./find-reads");
}

beforeEach(() => {
  callRoute.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("the find engine's readers (L5A2)", () => {
  it("FCNT-1 a category's filters are read by one function, once, and held by their version; a failed read is forgotten", async () => {
    const { readFindFilters } = await reads();
    callRoute.mockResolvedValue(answered(PANEL));
    const first = await readFindFilters(CATEGORY);
    expect(first).toEqual(PANEL);
    expect(await readFindFilters(CATEGORY)).toBe(first);
    expect(callRoute).toHaveBeenCalledTimes(1);
    expect(callRoute).toHaveBeenCalledWith(`/api/feed/filters?category=${CATEGORY}`, {
      auth: "none",
    });
    // Another category answering the same version shares the one held panel.
    expect(await readFindFilters(OTHER)).toBe(first);
    // Every category's list: the bare address, read once, its own version its own panel.
    callRoute.mockResolvedValue(answered({ ...PANEL, filters: [], version: "v2" }));
    const all = await readFindFilters(null);
    expect(callRoute).toHaveBeenLastCalledWith("/api/feed/filters", { auth: "none" });
    expect(all).not.toBe(first);
    expect(all.filters).toEqual([]);
    await readFindFilters(null);
    expect(callRoute).toHaveBeenCalledTimes(3);

    // A failure is thrown as what it was and is not held: the next call asks again.
    const again = await reads();
    callRoute.mockReset();
    callRoute.mockResolvedValueOnce({ kind: "unreachable", reason: "network" });
    await expect(again.readFindFilters(CATEGORY)).rejects.toMatchObject({
      failure: { class: "network" },
    });
    callRoute.mockResolvedValueOnce(answered(PANEL));
    expect(await again.readFindFilters(CATEGORY)).toEqual(PANEL);
    expect(callRoute).toHaveBeenCalledTimes(2);
  });

  it("FCNT-2 the count is asked only while asked: at once on opening, then 300 ms after the last change, and an earlier find's answer is dropped", async () => {
    vi.useFakeTimers();
    const { useFindCount, FIND_COUNT_WAIT_MS } = await reads();
    expect(FIND_COUNT_WAIT_MS).toBe(300);
    callRoute.mockResolvedValue(answered({ count: 12, capped: false, place: PLACE }));
    const { result, rerender } = renderHook(
      (props: { asked: boolean; find: FindSpec }) =>
        useFindCount({ ...props, categoryId: CATEGORY, placeId: PLACE }),
      { initialProps: { asked: false, find: EMPTY_FIND } },
    );
    // Closed: nothing is asked, however the find changes.
    rerender({ asked: false, find: DIESEL });
    await act(() => vi.advanceTimersByTimeAsync(5_000));
    expect(callRoute).not.toHaveBeenCalled();
    expect(result.current.count).toEqual({ state: "loading" });

    // Opened: asked at once, for the find as it stands, its words among it (L5B).
    rerender({ asked: true, find: { ...DIESEL, q: "corolla" } });
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(callRoute).toHaveBeenCalledTimes(1);
    expect(callRoute.mock.calls[0]?.[0]).toBe(
      `/api/feed/count?category=${CATEGORY}&place=${PLACE}&q=corolla&f=fuel%3Adiesel`,
    );
    expect(result.current.count).toEqual({ state: "ready", count: 12, over: false });

    // Three quick edits: one count, 300 ms after the last of them.
    let late: (value: unknown) => void = () => {};
    callRoute.mockImplementationOnce(() => new Promise((resolve) => (late = resolve)));
    rerender({ asked: true, find: { ...DIESEL, photos: true } });
    expect(result.current.count).toEqual({ state: "loading" });
    await act(() => vi.advanceTimersByTimeAsync(200));
    rerender({ asked: true, find: { ...DIESEL, photos: true, sort: "new" } });
    await act(() => vi.advanceTimersByTimeAsync(200));
    rerender({ asked: true, find: { ...DIESEL, sort: "new" } });
    await act(() => vi.advanceTimersByTimeAsync(299));
    expect(callRoute).toHaveBeenCalledTimes(1);
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(callRoute).toHaveBeenCalledTimes(2);
    expect(callRoute.mock.calls[1]?.[0]).toContain("sort=new&f=fuel%3Adiesel");

    // The find changes while that count travels: its answer, arriving later, is not shown.
    callRoute.mockResolvedValueOnce(answered({ count: 7, capped: true, place: PLACE }));
    rerender({ asked: true, find: DIESEL });
    await act(() => vi.advanceTimersByTimeAsync(300));
    expect(result.current.count).toEqual({ state: "ready", count: 7, over: true });
    await act(async () => late(answered({ count: 999, capped: false, place: PLACE })));
    expect(result.current.count).toEqual({ state: "ready", count: 7, over: true });

    // Closed again: nothing more is asked, and the next opening asks at once.
    rerender({ asked: false, find: EMPTY_FIND });
    await act(() => vi.advanceTimersByTimeAsync(5_000));
    expect(callRoute).toHaveBeenCalledTimes(3);
    rerender({ asked: true, find: EMPTY_FIND });
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(callRoute).toHaveBeenCalledTimes(4);
    expect(callRoute.mock.calls[3]?.[0]).toBe(
      `/api/feed/count?category=${CATEGORY}&place=${PLACE}`,
    );
  });

  it("FCNT-3 a count with no number is its own state, never zero and never a failure; a capped count says over", async () => {
    const { readFindCount } = await reads();
    callRoute.mockResolvedValueOnce(answered({ count: null, capped: false, place: null }));
    expect(await readFindCount(null, null, "")).toEqual({ state: "none" });
    expect(callRoute.mock.calls[0]?.[0]).toBe("/api/feed/count");
    callRoute.mockResolvedValueOnce(answered({ count: 1000, capped: true, place: PLACE }));
    expect(await readFindCount(null, PLACE, "here=1")).toEqual({
      state: "ready",
      count: 1000,
      over: true,
    });
    callRoute.mockResolvedValueOnce(answered({ count: 0, capped: false, place: null }));
    expect(await readFindCount(null, null, "")).toEqual({ state: "ready", count: 0, over: false });
  });

  it("FCNT-9 a count made past the place asked for says so: every place, or a wider one (INC-2012)", async () => {
    const { readFindCount } = await reads();
    const wider = { state: "ready", count: 1, over: false, wider: true };
    callRoute.mockResolvedValueOnce(answered({ count: 1, capped: false, place: null }));
    expect(await readFindCount(null, PLACE, "")).toEqual(wider);
    callRoute.mockResolvedValueOnce(answered({ count: 1, capped: false, place: CATEGORY }));
    expect(await readFindCount(null, PLACE, "")).toEqual(wider);
  });

  it("FCNT-4 a failed count is a state with the read's own error, and Retry asks again at once", async () => {
    vi.useFakeTimers();
    const { useFindCount } = await reads();
    callRoute.mockResolvedValueOnce(answered({ error: "rateLimited" }, 429));
    const { result } = renderHook(() =>
      useFindCount({ asked: true, categoryId: null, placeId: null, find: DIESEL }),
    );
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(result.current.count).toMatchObject({
      state: "failed",
      error: { failure: { status: 429 } },
    });
    callRoute.mockResolvedValueOnce(answered({ count: 4, capped: false, place: null }));
    act(() => result.current.retry());
    expect(result.current.count).toEqual({ state: "loading" });
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(result.current.count).toEqual({ state: "ready", count: 4, over: false });
    expect(callRoute).toHaveBeenCalledTimes(2);
  });

  it("FCNT-5 the rates are read once and held an hour; a failed read is not held", async () => {
    const { readRates, RATES_HELD_MS, rateOf } = await reads();
    expect(RATES_HELD_MS).toBe(3_600_000);
    const table = { day: "2026-12-22", rates: { XXA: 0.5, XTS: 160 } };
    callRoute.mockResolvedValue(answered(table));
    const at = Date.parse("2026-12-23T10:00:00Z");
    const first = await readRates(at);
    expect(first).toEqual(table);
    expect(await readRates(at + RATES_HELD_MS - 1)).toBe(first);
    expect(callRoute).toHaveBeenCalledTimes(1);
    expect(callRoute).toHaveBeenCalledWith("/api/rates", { auth: "none" });
    await readRates(at + RATES_HELD_MS);
    expect(callRoute).toHaveBeenCalledTimes(2);
    expect(rateOf(first, "XTS")).toBe(160);
    expect(rateOf(first, "XBA")).toBeNull();
    expect(rateOf(first, "constructor")).toBeNull();

    const again = await reads();
    callRoute.mockReset();
    callRoute.mockResolvedValueOnce(answered(null, 500));
    await expect(again.readRates(at)).rejects.toMatchObject({ failure: { status: 500 } });
    callRoute.mockResolvedValueOnce(answered(table));
    expect(await again.readRates(at)).toEqual(table);
  });

  it("FCNT-6 no rate at all is a state, and so are rates older than seven days; neither is a failure", async () => {
    const { readRates, ratesState, RATES_STALE_DAYS } = await reads();
    expect(RATES_STALE_DAYS).toBe(7);
    callRoute.mockResolvedValue(answered({ day: null, rates: {} }));
    const none = await readRates();
    expect(none).toEqual({ day: null, rates: {} });
    expect(ratesState(none)).toBe("none");
    const now = Date.parse("2026-12-23T12:00:00Z");
    const on = (day: string | null) => ratesState({ day, rates: { XTS: 160 } }, now);
    expect(on("2026-12-23")).toBe("fresh");
    expect(on("2026-12-16T12:00:00Z")).toBe("fresh");
    expect(on("2026-12-16T11:59:59Z")).toBe("stale");
    expect(on("2026-12-01")).toBe("stale");
    expect(on(null)).toBe("stale");
    expect(on("not a day")).toBe("stale");
    expect(ratesState({ day: "2026-12-23", rates: {} }, now)).toBe("none");
  });

  it("FCNT-7 an answer that does not parse is a failed read of each reader, never a default", async () => {
    const { readFindFilters, readFindCount, readRates } = await reads();
    callRoute.mockResolvedValueOnce(answered({ filters: [], version: "v1" }));
    await expect(readFindFilters(CATEGORY)).rejects.toThrow(
      "malformed answer of /api/feed/filters",
    );
    callRoute.mockResolvedValueOnce(answered({ count: "12", capped: false }));
    await expect(readFindCount(null, null, "")).rejects.toThrow(
      "malformed answer of /api/feed/count",
    );
    callRoute.mockResolvedValueOnce(answered({ day: null, rates: { XTS: -1 } }));
    await expect(readRates()).rejects.toThrow("malformed answer of /api/rates");
    callRoute.mockResolvedValueOnce(answered(null));
    await expect(readRates()).rejects.toThrow("malformed answer of /api/rates");
  });

  it("FCNT-8 the count alone runs under the count's deadline; the filters and the rates keep a read's", async () => {
    const { readFindFilters, readFindCount, readRates } = await reads();
    const leave = new AbortController();
    callRoute.mockResolvedValueOnce(answered({ count: 1, capped: false }));
    await readFindCount(CATEGORY, null, "photos=1", leave.signal);
    expect(callRoute).toHaveBeenLastCalledWith(`/api/feed/count?category=${CATEGORY}&photos=1`, {
      auth: "none",
      timeoutMs: CALL_DEADLINES_MS.count,
      signal: leave.signal,
    });
    expect(CALL_DEADLINES_MS.count).toBe(5_000);
    callRoute.mockResolvedValueOnce(answered(PANEL));
    await readFindFilters(null);
    expect(callRoute).toHaveBeenLastCalledWith("/api/feed/filters", { auth: "none" });
    callRoute.mockResolvedValueOnce(answered({ day: null, rates: {} }));
    await readRates();
    expect(callRoute).toHaveBeenLastCalledWith("/api/rates", { auth: "none" });
    // No reader sends who is asking: every call is made with no session.
    for (const [, init] of callRoute.mock.calls as [string, { auth?: string }][]) {
      expect(init.auth).toBe("none");
    }
  });
});
