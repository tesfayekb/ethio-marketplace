// @vitest-environment jsdom
import { act, cleanup, render, waitFor } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { createElement } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import {
  activeCount,
  asks,
  addressWithFind,
  holdsFind,
  mergeFind,
  narrows,
  useFindAddress,
  withoutFilters,
  withoutLastFilter,
  type FindAddress,
} from "./find-address";
import { EMPTY_FIND, FIND_NAMES, findSearch, type FindSpec } from "./find-spec";

/**
 * L5A2 (ruling 2, step 7) — the find's address on a list page, read and written through a real
 * router over a memory history: nothing here stands in for the router. The currency codes are ISO
 * 4217's test codes; the foreign parameters are scratch names.
 */
const FULL: FindSpec = {
  sort: "new",
  here: true,
  photos: true,
  price: { min: 100, max: 5000, currency: "XTS", period: "month" },
  filters: [
    { key: "fuel", kind: "is", value: "diesel" },
    { key: "year", kind: "range", min: 2012 },
  ],
};

async function mount(entry: string) {
  const seen: { address: FindAddress | null; renders: FindSpec[] } = { address: null, renders: [] };
  function Page() {
    const address = useFindAddress();
    seen.address = address;
    seen.renders.push(address.find);
    return null;
  }
  const history = createMemoryHistory({ initialEntries: [entry] });
  const router = createRouter({ routeTree: createRootRoute({ component: Page }), history });
  render(createElement(RouterProvider, { router }));
  await waitFor(() => expect(seen.address).not.toBeNull());
  const address = (): FindAddress => {
    if (seen.address === null) throw new Error("the page has not drawn");
    return seen.address;
  };
  return { address, history, router, renders: seen.renders };
}

// jsdom has no scrolling; the router's scroll to the top of a new entry has nothing to do here.
beforeAll(() => {
  window.scrollTo = () => {};
});
afterEach(cleanup);

describe("the find's address (L5A2)", () => {
  it("FWIR-12 an address that holds a find is read back whole, as a reload reads it; a plain address is the plain find", async () => {
    const plain = await mount("/");
    expect(plain.address().find).toEqual(EMPTY_FIND);
    expect(plain.address().dropped).toEqual([]);
    cleanup();
    const query = new URLSearchParams(findSearch(FULL)).toString();
    const held = await mount(`/?${query}`);
    expect(held.address().find).toEqual(FULL);
    expect(held.address().dropped).toEqual([]);
  });

  it("FADR-4 Show writes the find's canonical address as a new history entry, bare and unquoted, and Back returns to the find before", async () => {
    const page = await mount("/?sort=new");
    await act(async () => page.address().show(FULL));
    await waitFor(() => expect(page.address().find).toEqual(FULL));
    const written = new URLSearchParams(page.history.location.search);
    expect(Object.fromEntries(written)).toEqual(findSearch(FULL));
    // No value is written in quotes: a shared link reads the same in any reader.
    expect(page.history.location.search).not.toMatch(/%22|"/);
    await act(async () => page.history.back());
    await waitFor(() => expect(page.address().find).toEqual({ ...EMPTY_FIND, sort: "new" }));
  });

  it("FWIR-19 a parameter that is not a find name survives a Show and a rewrite exactly as it came", async () => {
    const page = await mount("/?lang=qq&sw=3&next=%2Fpost&sort=oldest&photos=1");
    expect(page.address().dropped).toEqual(["sort"]);
    expect(page.address().find).toEqual({ ...EMPTY_FIND, photos: true });
    const before = page.history.length;
    await act(async () => page.address().rewrite());
    await waitFor(() => expect(page.address().dropped).toEqual([]));
    // The rewrite replaced the entry: Back does not return to the dropped address.
    expect(page.history.length).toBe(before);
    const rewritten = Object.fromEntries(new URLSearchParams(page.history.location.search));
    expect(rewritten).toEqual({ lang: "qq", sw: "3", next: "/post", photos: "1" });
    await act(async () => page.address().show({ ...EMPTY_FIND, here: true }));
    await waitFor(() => expect(page.address().find.here).toBe(true));
    expect(page.history.length).toBe(before + 1);
    expect(Object.fromEntries(new URLSearchParams(page.history.location.search))).toEqual({
      lang: "qq",
      sw: "3",
      next: "/post",
      here: "1",
    });
  });

  it("FADR-7 a list still drawn keeps its find while another page opens from it, and Back brings the same find (INC-2000)", async () => {
    let open: () => void = () => {};
    const arrives = new Promise<void>((resolve) => {
      open = resolve;
    });
    const renders: FindSpec[] = [];
    const root = createRootRoute();
    const list = createRoute({
      getParentRoute: () => root,
      path: "/",
      component: function List() {
        renders.push(useFindAddress().find);
        return null;
      },
    });
    const ad = createRoute({
      getParentRoute: () => root,
      path: "/ad",
      beforeLoad: () => arrives,
      component: () => "the ad",
    });
    const query = new URLSearchParams(findSearch(FULL)).toString();
    const history = createMemoryHistory({ initialEntries: [`/?${query}`] });
    const router = createRouter({ routeTree: root.addChildren([list, ad]), history });
    const { container } = render(createElement(RouterProvider, { router }));
    await waitFor(() => expect(renders.at(-1)).toEqual(FULL));
    // The ad is pressed and its page has not arrived: the address is the ad's, the list is still drawn.
    let gone: Promise<void> = Promise.resolve();
    await act(async () => {
      gone = router.navigate({ to: "/ad" as never });
      await Promise.resolve();
    });
    await waitFor(() => expect(router.state.location.pathname).toBe("/ad"));
    expect(container.textContent).toBe("");
    await act(async () => {
      open();
      await gone;
    });
    await waitFor(() => expect(container.textContent).toBe("the ad"));
    await act(async () => history.back());
    await waitFor(() => expect(container.textContent).toBe(""));
    await waitFor(() => expect(renders.at(-1)).toEqual(FULL));
    expect(renders.filter((find) => JSON.stringify(find) !== JSON.stringify(FULL))).toEqual([]);
  });

  it("FWIR-20 the find is the same object for as long as its canonical text is the same", async () => {
    const page = await mount("/?photos=1&lang=qq");
    const first = page.address().find;
    await act(async () => {
      await page.router.navigate({ to: ".", search: { photos: 1, lang: "zz" } as never });
    });
    await waitFor(() => expect(page.history.location.search).toContain("zz"));
    expect(page.address().find).toBe(first);
  });

  it("FADR-1 addressWithFind replaces every find name and nothing else; FIND_NAMES is every name findSearch writes", () => {
    const next = addressWithFind({ lang: "qq", sort: "new", f: "old:1", here: 1, x: [1] }, FULL);
    expect(next).toEqual({
      lang: "qq",
      x: [1],
      sort: "new",
      here: 1,
      photos: 1,
      pmin: 100,
      pmax: 5000,
      cur: "XTS",
      per: "month",
      f: findSearch(FULL)["f"],
    });
    expect(addressWithFind({ lang: "qq", sort: "new" }, EMPTY_FIND)).toEqual({ lang: "qq" });
    const written = Object.keys(
      findSearch({
        ...FULL,
        q: "corolla",
        price: { max: 5, currency: "XTS", any: true, period: "month" },
      }),
    ).concat("pmin");
    expect([...written].sort()).toEqual([...FIND_NAMES].sort());
  });

  it("FADR-2 several changes made against one drawn find add up: Clear all's row-by-row emptying leaves none", () => {
    const withoutFuel: FindSpec = { ...FULL, filters: FULL.filters.slice(1) };
    const withoutYear: FindSpec = { ...FULL, filters: FULL.filters.slice(0, 1) };
    const { price: _price, ...withoutPrice } = FULL;
    const withoutPhotos: FindSpec = { ...FULL, photos: false };
    let merged = FULL;
    for (const next of [withoutFuel, withoutYear, withoutPrice, withoutPhotos])
      merged = mergeFind(FULL, next, merged);
    expect(merged).toEqual({ sort: "new", here: true, photos: false, filters: [] });
    // One change alone is that change; a change of the order keeps everything else.
    expect(mergeFind(FULL, withoutFuel, FULL)).toEqual(withoutFuel);
    expect(mergeFind(FULL, { ...FULL, sort: "best" }, withoutFuel)).toEqual({
      ...withoutFuel,
      sort: "best",
    });
  });

  it("FADR-3 what narrows a list, the find without its filters, and the find without its last filter in the chips' order", () => {
    expect(narrows(EMPTY_FIND)).toBe(false);
    expect(narrows({ ...EMPTY_FIND, sort: "new", here: true, q: "corolla" })).toBe(false);
    // L5B — the words of a search ask a question of the buyer's own, though they are no filter.
    expect(asks({ ...EMPTY_FIND, q: "corolla" })).toBe(true);
    expect(asks({ ...EMPTY_FIND, photos: true })).toBe(true);
    expect(asks({ ...EMPTY_FIND, sort: "new", here: true })).toBe(false);
    expect(narrows({ ...EMPTY_FIND, photos: true })).toBe(true);
    expect(narrows({ ...EMPTY_FIND, price: { max: 5, currency: "XTS" } })).toBe(true);
    expect(narrows({ ...EMPTY_FIND, filters: FULL.filters })).toBe(true);
    // Only here is a filter of the panel (ruling 4): it goes with the others.
    expect(withoutFilters({ ...FULL, q: "corolla" })).toEqual({
      q: "corolla",
      sort: "new",
      here: false,
      photos: false,
      filters: [],
    });
    const first = withoutLastFilter(FULL);
    expect(first).toEqual({ ...FULL, photos: false });
    const second = withoutLastFilter(first);
    expect(second.price).toBeUndefined();
    expect(second.filters).toEqual(FULL.filters);
    const third = withoutLastFilter(second);
    expect(third.filters).toEqual(FULL.filters.slice(0, 1));
    expect(narrows(withoutLastFilter(third))).toBe(false);
  });

  it("FADR-5 the Filters badge's number is the address's own: one for each filter, one for the price, one for photos-only, one for Only here; the words and the order count nothing", () => {
    expect(activeCount(EMPTY_FIND, true)).toBe(0);
    expect(activeCount({ ...EMPTY_FIND, q: "scratch", sort: "new" }, true)).toBe(0);
    expect(activeCount({ ...EMPTY_FIND, here: true }, true)).toBe(1);
    // Ruling 5: with no place chosen, Only here is no filter and counts nothing.
    expect(activeCount({ ...EMPTY_FIND, here: true }, false)).toBe(0);
    expect(activeCount({ ...EMPTY_FIND, here: true, photos: true }, false)).toBe(1);
    expect(activeCount({ ...EMPTY_FIND, photos: true }, true)).toBe(1);
    expect(activeCount({ ...FULL, here: true }, true)).toBe(FULL.filters.length + 3);
    expect(activeCount({ ...FULL, here: true }, false)).toBe(FULL.filters.length + 2);
    expect(activeCount(withoutFilters(FULL), true)).toBe(0);
  });

  it("FADR-6 an address holds a find name when the find kept one — words, an order, Only here, a filter — or dropped one; a plain address holds none", () => {
    expect(holdsFind({ find: EMPTY_FIND, dropped: [] })).toBe(false);
    for (const find of [
      { ...EMPTY_FIND, q: "scratch" },
      { ...EMPTY_FIND, sort: "new" as const },
      { ...EMPTY_FIND, here: true },
      { ...EMPTY_FIND, photos: true },
      FULL,
    ]) {
      expect(holdsFind({ find, dropped: [] })).toBe(true);
    }
    expect(holdsFind({ find: EMPTY_FIND, dropped: ["sort"] })).toBe(true);
  });
});
