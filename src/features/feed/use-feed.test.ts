// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, Suspense, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { feedPath, parseFeedPage, type FeedPage, type FirstFeedPage } from "./feed-page";
import { EMPTY_FIND, type FindSpec } from "./find-spec";
import { HeldFirstPage } from "./held-first-page";
import { useFeed, useHeldFirstPage, type HeldFirstPageOptions } from "./use-feed";

/**
 * D234 speed turns S5 and S6 — UFS-1…UFS-7. The feed's first read takes the
 * page the server answered inside the page when it is the very address that
 * read asks, once per page load; anything else reads as before (the route
 * client is mocked; RCL-* own the transport's contract). Until that read lands,
 * the page load's first feed draws the server's page (useHeldFirstPage).
 */
const { callRoute } = vi.hoisted(() => ({ callRoute: vi.fn() }));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute,
}));

const PLACE = "11111111-1111-4111-8111-111111111111";

function card(id: string) {
  return {
    id,
    publicId: `pub-${id}`,
    title: `Ad ${id}`,
    tier: "regular",
    priceAmount: null,
    priceCurrency: null,
    priceMode: "contact",
    priceBp: null,
    priceNegotiable: false,
    pricePeriod: "once",
    priceUnit: null,
    priceUnitText: null,
    photosSoon: false,
    coverPhotoId: null,
    soldWord: null,
    reserved: false,
    priceWas: null,
    publishedAt: "2026-10-17T00:00:00Z",
    categoryId: "c-leaf",
    locationId: PLACE,
    locationNameEn: "Place",
    locationNameAm: null,
    step: 1,
  };
}

/** The page as the server hands it over: the route's answer read by parseFeedPage. */
function served(ids: string[]): FeedPage {
  const page = parseFeedPage({ cards: ids.map(card), ladder: [PLACE], steps: [1], next: null });
  if (page === null) throw new Error("UFS: the fixture page does not parse");
  return page;
}

function answered(ids: string[]) {
  return {
    kind: "answered",
    status: 200,
    ok: true,
    payload: { cards: ids.map(card), ladder: [PLACE], steps: [1], next: null },
    error: null,
    detail: null,
    headers: new Headers(),
    bytes: null,
  };
}

afterEach(() => {
  callRoute.mockReset();
});

describe("useFeed's first page from the server (D234 S5)", () => {
  it("UFS-1 the server's page for the very address is the first page; nothing is asked", async () => {
    const firstPage = new HeldFirstPage(
      Promise.resolve<FirstFeedPage | null>({
        path: feedPath(null, PLACE, null),
        page: served(["a", "b"]),
        covers: [],
        places: [],
      }),
    );
    const { result } = renderHook(() => useFeed({ placeId: PLACE, firstPage }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.cards.map((entry) => entry.id)).toEqual(["a", "b"]);
    expect(callRoute).not.toHaveBeenCalled();
  });

  it("UFS-2 a page for another address, none at all, or a failed hand-over: the read goes out", async () => {
    callRoute.mockResolvedValue(answered(["read"]));
    for (const held of [
      new HeldFirstPage(
        Promise.resolve<FirstFeedPage | null>({
          path: feedPath("other", PLACE, null),
          page: served(["stale"]),
          covers: [],
          places: [],
        }),
      ),
      new HeldFirstPage(Promise.resolve<FirstFeedPage | null>(null)),
    ]) {
      callRoute.mockClear();
      const { result } = renderHook(() => useFeed({ placeId: PLACE, firstPage: held }));
      await waitFor(() => expect(result.current.isLoading).toBe(false));
      expect(result.current.cards.map((entry) => entry.id)).toEqual(["read"]);
      expect(callRoute).toHaveBeenCalledWith(feedPath(null, PLACE, null), { auth: "none" });
    }
  });

  it("UFS-3 the server's page is taken once: a second mount with the same page reads afresh", async () => {
    callRoute.mockResolvedValue(answered(["fresh"]));
    const firstPage = new HeldFirstPage(
      Promise.resolve<FirstFeedPage | null>({
        path: feedPath(null, PLACE, null),
        page: served(["held"]),
        covers: [],
        places: [],
      }),
    );
    const first = renderHook(() => useFeed({ placeId: PLACE, firstPage }));
    await waitFor(() => expect(first.result.current.isLoading).toBe(false));
    expect(first.result.current.cards.map((entry) => entry.id)).toEqual(["held"]);
    first.unmount();
    const second = renderHook(() => useFeed({ placeId: PLACE, firstPage }));
    await waitFor(() => expect(second.result.current.isLoading).toBe(false));
    expect(second.result.current.cards.map((entry) => entry.id)).toEqual(["fresh"]);
  });

  it("UFS-4 Retry reads afresh, never the server's page again", async () => {
    callRoute.mockResolvedValue(answered(["fresh"]));
    const firstPage = new HeldFirstPage(
      Promise.resolve<FirstFeedPage | null>({
        path: feedPath(null, PLACE, null),
        page: served(["held"]),
        covers: [],
        places: [],
      }),
    );
    const { result } = renderHook(() => useFeed({ placeId: PLACE, firstPage }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.cards.map((entry) => entry.id)).toEqual(["fresh"]));
    expect(callRoute).toHaveBeenCalledTimes(1);
  });
});

/** useHeldFirstPage suspends until the page arrives: its caller renders under Suspense. */
function suspended({ children }: { children: ReactNode }) {
  return createElement(Suspense, { fallback: null }, children);
}

/** Rendered inside an awaited act, so the suspension resolves (React 19's act contract). */
async function heldOf(firstPage: HeldFirstPage) {
  return act(async () =>
    renderHook(
      (props: Partial<HeldFirstPageOptions>) =>
        useHeldFirstPage({
          firstPage,
          inputsKnown: false,
          categoryId: null,
          placeId: null,
          firstReadDone: false,
          ...props,
        }),
      { wrapper: suspended, initialProps: {} },
    ),
  );
}

describe("the server's first page drawn until the feed's own read lands (D234 S6)", () => {
  it("UFS-5 the first feed draws it until its read lands; a feed mounted after it never draws it", async () => {
    const firstPage = new HeldFirstPage(
      Promise.resolve<FirstFeedPage | null>({
        path: feedPath(null, PLACE, null),
        page: served(["held"]),
        covers: [],
        places: [],
      }),
    );
    const first = await heldOf(firstPage);
    expect(first.result.current?.page.cards.map((entry) => entry.id)).toEqual(["held"]);
    first.rerender({ firstReadDone: true });
    expect(first.result.current).toBeNull();
    const later = await heldOf(firstPage);
    expect(later.result.current).toBeNull();
  });

  it("UFS-6 once the read's inputs are known, only a page for the very address is drawn", async () => {
    const firstPage = new HeldFirstPage(
      Promise.resolve<FirstFeedPage | null>({
        path: feedPath(null, PLACE, null),
        page: served(["held"]),
        covers: [],
        places: [],
      }),
    );
    const held = await heldOf(firstPage);
    expect(held.result.current).not.toBeNull();
    held.rerender({ inputsKnown: true, placeId: PLACE });
    expect(held.result.current?.path).toBe(feedPath(null, PLACE, null));
    held.rerender({ inputsKnown: true, placeId: "another-place" });
    expect(held.result.current).toBeNull();
    held.rerender({ inputsKnown: true, categoryId: "c-leaf", placeId: PLACE });
    expect(held.result.current).toBeNull();
  });

  it("UFS-7 useFeed's first read landing, a page or a failure, is firstReadDone", async () => {
    callRoute.mockResolvedValueOnce(answered(["read"]));
    const landed = renderHook(() => useFeed({ placeId: PLACE }));
    expect(landed.result.current.firstReadDone).toBe(false);
    await waitFor(() => expect(landed.result.current.firstReadDone).toBe(true));
    expect(landed.result.current.cards.map((entry) => entry.id)).toEqual(["read"]);
    callRoute.mockResolvedValueOnce({ ...answered([]), status: 500, ok: false });
    const failed = renderHook(() => useFeed({ placeId: PLACE }));
    await waitFor(() => expect(failed.result.current.firstReadDone).toBe(true));
    expect(failed.result.current.error).not.toBeNull();
  });
});

/** L5A2 — a find that asks something, and the query text the feed sends for it. */
const DIESEL: FindSpec = {
  ...EMPTY_FIND,
  sort: "new",
  filters: [{ key: "fuel", kind: "is", value: "diesel" }],
};
const DIESEL_QUERY = "sort=new&f=fuel%3Adiesel";

function plainHeld(ids: string[]) {
  return new HeldFirstPage(
    Promise.resolve<FirstFeedPage | null>({
      path: feedPath(null, PLACE, null),
      page: served(ids),
      covers: [],
      places: [],
    }),
  );
}

describe("the feed reads a find (L5A2)", () => {
  it("FWIR-1 a plain find asks the old address and takes the server's first page", async () => {
    const plain = renderHook(() =>
      useFeed({ placeId: PLACE, firstPage: plainHeld(["held"]), find: EMPTY_FIND }),
    );
    await waitFor(() => expect(plain.result.current.isLoading).toBe(false));
    expect(plain.result.current.cards.map((entry) => entry.id)).toEqual(["held"]);
    expect(plain.result.current.reading).toBeNull();
    expect(callRoute).not.toHaveBeenCalled();
    plain.unmount();
    callRoute.mockResolvedValue(answered(["read"]));
    const { result } = renderHook(() => useFeed({ placeId: PLACE, find: EMPTY_FIND }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(callRoute).toHaveBeenCalledTimes(1);
    expect(callRoute).toHaveBeenCalledWith("/api/feed?place=" + PLACE, { auth: "none" });
  });

  it("FWIR-53 a find with words is asked of the search, never of the server's plain page; what the search did with them comes with its first page and goes with the next find", async () => {
    const reading = { corrected: "corolla", usedQuery: "corola", relaxed: false };
    const found = answered(["found"]) as { payload: object };
    callRoute.mockResolvedValueOnce({ ...found, payload: { ...found.payload, ...reading } });
    const { result, rerender } = renderHook(
      ({ find }: { find: FindSpec }) =>
        useFeed({ placeId: PLACE, firstPage: plainHeld(["held"]), find }),
      { initialProps: { find: { ...EMPTY_FIND, q: "corola" } as FindSpec } },
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.cards.map((entry) => entry.id)).toEqual(["found"]);
    expect(result.current.reading).toEqual(reading);
    expect(callRoute).toHaveBeenLastCalledWith(`/api/search?place=${PLACE}&q=corola`, {
      auth: "none",
    });
    callRoute.mockResolvedValueOnce(answered(["plain"]));
    rerender({ find: { ...EMPTY_FIND, sort: "new" } });
    expect(result.current.reading).toBeNull();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.reading).toBeNull();
  });

  it("FWIR-2 any other find adds its query to the feed's address", async () => {
    callRoute.mockResolvedValue(answered(["found"]));
    const { result } = renderHook(() =>
      useFeed({ categoryId: "c-leaf", placeId: PLACE, find: DIESEL }),
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.cards.map((entry) => entry.id)).toEqual(["found"]);
    expect(callRoute).toHaveBeenCalledTimes(1);
    expect(callRoute).toHaveBeenCalledWith(
      `/api/feed?category=c-leaf&place=${PLACE}&${DIESEL_QUERY}`,
      { auth: "none" },
    );
  });

  it("FWIR-3 a find whose address text differs starts over; the same find as a new object starts nothing", async () => {
    callRoute.mockResolvedValueOnce(answered(["first"]));
    const { result, rerender } = renderHook(
      ({ find }: { find: FindSpec }) => useFeed({ placeId: PLACE, find }),
      {
        initialProps: { find: DIESEL },
      },
    );
    await waitFor(() => expect(result.current.cards.map((entry) => entry.id)).toEqual(["first"]));
    // The same find, built again: no new read, the cards stay.
    rerender({ find: { ...DIESEL, filters: [...DIESEL.filters] } });
    expect(callRoute).toHaveBeenCalledTimes(1);
    expect(result.current.isLoading).toBe(false);
    // Another find: the cards are dropped and the list is read from its first page.
    callRoute.mockResolvedValueOnce(answered(["second"]));
    rerender({ find: { ...DIESEL, photos: true } });
    expect(result.current.isLoading).toBe(true);
    expect(result.current.cards).toEqual([]);
    await waitFor(() => expect(result.current.cards.map((entry) => entry.id)).toEqual(["second"]));
    expect(callRoute).toHaveBeenLastCalledWith(
      `/api/feed?place=${PLACE}&sort=new&photos=1&f=fuel%3Adiesel`,
      { auth: "none" },
    );
  });

  it("FWIR-4 the next page keeps the find beside the cursor", async () => {
    callRoute.mockResolvedValueOnce({
      ...answered(["a"]),
      payload: { cards: [card("a")], ladder: [PLACE], steps: [1], next: "cur-1" },
    });
    callRoute.mockResolvedValueOnce(answered(["b"]));
    const { result } = renderHook(() => useFeed({ placeId: PLACE, find: DIESEL }));
    await waitFor(() => expect(result.current.hasMore).toBe(true));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.cards.map((entry) => entry.id)).toEqual(["a", "b"]));
    expect(callRoute).toHaveBeenLastCalledWith(
      `/api/feed?place=${PLACE}&after=cur-1&${DIESEL_QUERY}`,
      { auth: "none" },
    );
  });

  it("FWIR-5 the find's words ride every page of the search and no address of the plain feed (L5B)", async () => {
    callRoute.mockResolvedValue({
      ...answered(["a"]),
      payload: { cards: [card("a")], ladder: [PLACE], steps: [1], next: "cur-1" },
    });
    const { result } = renderHook(() =>
      useFeed({ placeId: PLACE, find: { ...DIESEL, q: "toyota corolla" } }),
    );
    await waitFor(() => expect(result.current.hasMore).toBe(true));
    act(() => result.current.loadMore());
    await waitFor(() => expect(callRoute).toHaveBeenCalledTimes(2));
    for (const [path] of callRoute.mock.calls as [string][]) {
      const asked = new URL(path, "https://ethio.invalid");
      expect(asked.pathname, path).toBe("/api/search");
      expect(asked.searchParams.get("q"), path).toBe("toyota corolla");
      expect(asked.searchParams.get("f"), path).toBe("fuel:diesel");
    }
  });

  it("FWIR-21 a find's address never takes, waits for or draws the plain feed's held first page", async () => {
    callRoute.mockResolvedValue(answered(["found"]));
    // Never arrives: a feed that waited for it would never read.
    const travelling = new HeldFirstPage(new Promise<FirstFeedPage | null>(() => {}));
    const waiting = renderHook(() =>
      useFeed({ placeId: PLACE, firstPage: travelling, find: DIESEL }),
    );
    await waitFor(() => expect(waiting.result.current.isLoading).toBe(false));
    expect(waiting.result.current.cards.map((entry) => entry.id)).toEqual(["found"]);
    expect(callRoute).toHaveBeenCalledWith(`/api/feed?place=${PLACE}&${DIESEL_QUERY}`, {
      auth: "none",
    });
    const drawn = renderHook(() =>
      useHeldFirstPage({
        firstPage: travelling,
        inputsKnown: true,
        categoryId: null,
        placeId: PLACE,
        firstReadDone: false,
        find: DIESEL,
      }),
    );
    expect(drawn.result.current).toBeNull();

    // Arrived, and for this very place: still the plain list's page, never a find's.
    const arrived = plainHeld(["held"]);
    callRoute.mockClear();
    const read = renderHook(() => useFeed({ placeId: PLACE, firstPage: arrived, find: DIESEL }));
    await waitFor(() => expect(read.result.current.isLoading).toBe(false));
    expect(read.result.current.cards.map((entry) => entry.id)).toEqual(["found"]);
    expect(callRoute).toHaveBeenCalledTimes(1);
    // A feed mounted plain draws it; the moment a find is chosen it is hidden.
    const held = await heldOf(arrived);
    expect(held.result.current?.page.cards.map((entry) => entry.id)).toEqual(["held"]);
    held.rerender({ inputsKnown: true, placeId: PLACE, find: DIESEL });
    expect(held.result.current).toBeNull();
    // The find did not spend the page: a later plain read of the same address still takes it.
    callRoute.mockClear();
    const plain = renderHook(() =>
      useFeed({ placeId: PLACE, firstPage: arrived, find: EMPTY_FIND }),
    );
    await waitFor(() => expect(plain.result.current.isLoading).toBe(false));
    expect(plain.result.current.cards.map((entry) => entry.id)).toEqual(["held"]);
    expect(callRoute).not.toHaveBeenCalled();
  });
});
