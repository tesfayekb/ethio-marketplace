// @vitest-environment jsdom
/**
 * D30 / D33 — THE ORDER OF A LEVEL.
 *
 * A host's own children come first, a surfaced (secondary) category follows them
 * in its pointer's order, and any `other-` row is last wherever it sits. The
 * breadcrumb's home is the FIRST pointer — the primary one.
 */
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildTree,
  childrenOf,
  feedRouteOf,
  forgetCategoryTree,
  isPostable,
  parseCategoryTree,
  pathOf,
  rootsOf,
  useCategoryTree,
  CategoryMarketContext,
  type CategoryNode,
} from "./category-tree";

function node(slug: string, displayOrder: number): CategoryNode {
  return {
    id: slug,
    nameEn: slug,
    nameAm: null,
    slug,
    icon: null,
    allowListings: true,
    isCatchall: slug.startsWith("other-"),
    imageUrl: null,
    imageThumbUrl: null,
    displayOrder,
  };
}

const rows = [
  node("babies-kids", 1),
  node("food-drink", 2),
  node("baby-gear", 1),
  node("other-babies", 99),
  node("baby-food", 5),
  node("drinks", 1),
];

// baby-food's PRIMARY home is food-drink (its first pointer); it is surfaced
// under babies-kids, where it must follow baby-gear and precede other-babies.
const pointers = [
  { child_id: "baby-gear", parent_id: "babies-kids", display_order: 1 },
  { child_id: "baby-food", parent_id: "food-drink", display_order: 1 },
  { child_id: "drinks", parent_id: "food-drink", display_order: 2 },
  { child_id: "other-babies", parent_id: "babies-kids", display_order: 2 },
  { child_id: "baby-food", parent_id: "babies-kids", display_order: 3 },
];

const tree = buildTree(rows, pointers);

it("CTREE-C1 a node carries the catalogue's Compare switch only where the route laid it (DEC-878)", () => {
  const row = (id: string, more: { compare?: true } = {}) => ({
    id,
    name_en: id,
    name_am: null,
    slug: id,
    icon: null,
    allow_listings: true,
    is_catchall: false,
    image_url: null,
    image_thumb_url: null,
    display_order: 1,
    ...more,
  });
  const read = parseCategoryTree({
    version: "1",
    nodes: [row("cars", { compare: true }), row("art")],
    pointers: [],
  });
  expect(read?.tree.byId.get("cars")?.compare).toBe(true);
  expect(read?.tree.byId.get("art")).not.toHaveProperty("compare");
});

describe("the page's held category tree", () => {
  beforeEach(() => forgetCategoryTree());
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  function answer(version: string, ids: string[]): Response {
    return new Response(
      JSON.stringify({
        version,
        nodes: ids.map((id, index) => ({
          id,
          name_en: id,
          name_am: null,
          slug: id,
          icon: null,
          allow_listings: true,
          is_catchall: false,
          image_url: null,
          image_thumb_url: null,
          display_order: index,
        })),
        pointers: [],
      }),
      // The route client reads the envelope by content type; the stub names it.
      { headers: { "content-type": "application/json" } },
    );
  }

  it("CTR-U1 (DEC-464) a failed read keeps its error, and retry asks for the tree again", async () => {
    const down = new TypeError("Failed to fetch");
    const fetchTree = vi
      .fn()
      .mockRejectedValueOnce(down)
      .mockResolvedValueOnce(answer("v1", ["A"]));
    vi.stubGlobal("fetch", fetchTree);
    const hook = renderHook(() => useCategoryTree());
    await waitFor(() => expect(hook.result.current.error).toBe(true));
    expect(hook.result.current.failure).not.toBeNull();
    hook.result.current.retry();
    await waitFor(() => expect(hook.result.current.error).toBe(false));
    await waitFor(() => expect(hook.result.current.tree.byId.has("A")).toBe(true));
    expect(hook.result.current.failure).toBeNull();
    expect(fetchTree).toHaveBeenCalledTimes(2);
  });

  it("INC-788 — a later mount's newer tree reaches an earlier mount", async () => {
    const fetchTree = vi
      .fn()
      .mockResolvedValueOnce(answer("v1", ["A"]))
      .mockResolvedValueOnce(answer("v2", ["A", "B"]));
    vi.stubGlobal("fetch", fetchTree);
    const first = renderHook(() => useCategoryTree());
    await waitFor(() => expect(first.result.current.isLoading).toBe(false));
    expect(first.result.current.tree.nodes.map((row) => row.id)).toEqual(["A"]);
    const second = renderHook(() => useCategoryTree());
    await waitFor(() => expect(second.result.current.tree.byId.has("B")).toBe(true));
    expect(fetchTree).toHaveBeenCalledTimes(2);
    expect(first.result.current.tree.byId.has("B")).toBe(true);
  });

  it("an unmoved version keeps the same tree object for every reader", async () => {
    const fetchTree = vi
      .fn()
      .mockResolvedValueOnce(answer("v1", ["A"]))
      .mockResolvedValueOnce(answer("v1", ["A"]));
    vi.stubGlobal("fetch", fetchTree);
    const first = renderHook(() => useCategoryTree());
    await waitFor(() => expect(first.result.current.isLoading).toBe(false));
    const held = first.result.current.tree;
    const second = renderHook(() => useCategoryTree());
    await waitFor(() => expect(fetchTree).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(second.result.current.isLoading).toBe(false));
    expect(first.result.current.tree).toBe(held);
    expect(second.result.current.tree).toBe(held);
  });

  /** The tree route by address: each market's ids, "" for every market's. */
  function serve(byMarket: Record<string, string[]>) {
    const asked: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input), "http://x");
        asked.push(`${url.pathname}${url.search}`);
        const market = url.searchParams.get("market") ?? "";
        return answer(`v-${market}`, byMarket[market] ?? []);
      }),
    );
    return asked;
  }
  const inMarket =
    (market: string | null | undefined) =>
    ({ children }: { children?: ReactNode }) =>
      createElement(CategoryMarketContext.Provider, { value: market }, children);

  it("CTR-U2 a menu offers the page's own market's tree and asks for no other", async () => {
    const asked = serve({ "": ["A", "B"], KE: ["A"] });
    const menu = renderHook(() => useCategoryTree(), { wrapper: inMarket("KE") });
    await waitFor(() => expect(menu.result.current.isLoading).toBe(false));
    expect(menu.result.current.tree.nodes.map((row) => row.id)).toEqual(["A"]);
    const name = renderHook(() => useCategoryTree({ named: ["A", null] }), {
      wrapper: inMarket("KE"),
    });
    await waitFor(() => expect(asked).toHaveLength(2));
    expect(name.result.current.tree.byId.has("A")).toBe(true);
    expect(new Set(asked)).toEqual(new Set(["/api/categories/tree?market=KE"]));
  });

  it("CTR-U3 a category the market does not offer is still named, by its id or its slug, from every market's tree", async () => {
    const asked = serve({ "": ["A", "B"], KE: ["A"] });
    const name = renderHook(() => useCategoryTree({ named: ["B"] }), { wrapper: inMarket("KE") });
    await waitFor(() => expect(name.result.current.tree.byId.has("B")).toBe(true));
    expect(name.result.current.isLoading).toBe(false);
    expect(asked).toEqual(["/api/categories/tree?market=KE", "/api/categories/tree"]);
    const menu = renderHook(() => useCategoryTree(), { wrapper: inMarket("KE") });
    expect(menu.result.current.tree.byId.has("B")).toBe(false);
  });

  it("CTR-U4 a staff page takes every market's tree whatever the page's market is", async () => {
    const asked = serve({ "": ["A", "B"], KE: ["A"] });
    const staff = renderHook(() => useCategoryTree({ market: null }), { wrapper: inMarket("KE") });
    await waitFor(() => expect(staff.result.current.tree.byId.has("B")).toBe(true));
    expect(asked).toEqual(["/api/categories/tree"]);
  });

  it("CTR-U5 while the market is not known nothing is asked and the reader waits", async () => {
    const asked = serve({ "": ["A"] });
    const menu = renderHook(() => useCategoryTree(), { wrapper: inMarket(undefined) });
    await Promise.resolve();
    expect(menu.result.current.isLoading).toBe(true);
    expect(asked).toEqual([]);
  });

  it("CTR-U6 a failed read of every market's tree is a failure of the name, not a missing category", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (!String(input).includes("market=")) throw new TypeError("Failed to fetch");
        return answer("v", ["A"]);
      }),
    );
    const name = renderHook(() => useCategoryTree({ named: ["B"] }), { wrapper: inMarket("KE") });
    await waitFor(() => expect(name.result.current.error).toBe(true));
    expect(name.result.current.failure).not.toBeNull();
    expect(name.result.current.tree.byId.has("A")).toBe(true);
  });
});

describe("a level's order", () => {
  it("puts the host's own children first, the guest next and other- last", () => {
    expect(childrenOf(tree, "babies-kids").map((entry) => entry.slug)).toEqual([
      "baby-gear",
      "baby-food",
      "other-babies",
    ]);
  });

  it("orders two guests by their pointer order, not by the category's", () => {
    const withTwoGuests = buildTree(rows, [
      ...pointers,
      { child_id: "drinks", parent_id: "babies-kids", display_order: 2 },
    ]);
    expect(withTwoGuests.childrenOf.get("babies-kids")?.map((entry) => entry.slug)).toEqual([
      "baby-gear",
      "drinks",
      "baby-food",
      "other-babies",
    ]);
  });

  it("keeps every surfacing as a branch", () => {
    // DEC-080 — both are own children here, so their POINTER order decides
    // (baby-food 1, drinks 2), not the rows' display_order.
    expect(childrenOf(tree, "food-drink").map((entry) => entry.slug)).toEqual([
      "baby-food",
      "drinks",
    ]);
  });

  it("DEC-080 (i) orders roots by their root pointers, not by displayOrder", () => {
    const rooted = buildTree(rows, [
      ...pointers,
      { child_id: "babies-kids", parent_id: null, display_order: 2 },
      { child_id: "food-drink", parent_id: null, display_order: 1 },
    ]);
    expect(rootsOf(rooted).map((entry) => entry.slug)).toEqual(["food-drink", "babies-kids"]);
  });

  it("DEC-080 (ii) orders own children by pointer order when it disagrees with displayOrder", () => {
    const own = buildTree(
      [node("root", 1), node("late-row", 1), node("early-row", 9)],
      [
        { child_id: "late-row", parent_id: "root", display_order: 2 },
        { child_id: "early-row", parent_id: "root", display_order: 1 },
      ],
    );
    expect(childrenOf(own, "root").map((entry) => entry.slug)).toEqual(["early-row", "late-row"]);
  });

  it("DEC-080 (iii) the flagged pointer is the home even when a guest pointer sorts first", () => {
    const flagged = buildTree(rows, [
      { child_id: "baby-food", parent_id: "babies-kids", display_order: 0 },
      { child_id: "baby-food", parent_id: "food-drink", display_order: 5, is_primary: true },
      { child_id: "baby-gear", parent_id: "babies-kids", display_order: 1 },
    ]);
    expect(pathOf(flagged, "baby-food").map((entry) => entry.slug)).toEqual([
      "food-drink",
      "baby-food",
    ]);
    // Under babies-kids it is a guest, so it follows the own child despite order 0.
    expect(childrenOf(flagged, "babies-kids").map((entry) => entry.slug)).toEqual([
      "baby-gear",
      "baby-food",
    ]);
  });

  it("DEC-080 (iv) with no flag anywhere the first pointer is the home", () => {
    expect(pointers.some((pointer) => "is_primary" in pointer)).toBe(false);
    expect(pathOf(tree, "baby-food").map((entry) => entry.slug)).toEqual([
      "food-drink",
      "baby-food",
    ]);
  });

  it("shows the PRIMARY home in the breadcrumb", () => {
    expect(pathOf(tree, "baby-food").map((entry) => entry.slug)).toEqual([
      "food-drink",
      "baby-food",
    ]);
  });

  it("sends an other- root to the end of the rail", () => {
    const rail = buildTree([...rows, node("other-everything", 3)], pointers);
    expect(rootsOf(rail).map((entry) => entry.slug)).toEqual([
      "babies-kids",
      "food-drink",
      "other-everything",
    ]);
  });
});

/**
 * D34 — AN "OTHER" LEAF IS A POSTING TARGET. It is last on its level and it is
 * selectable; only a folder (children, or `allow_listings` false) is not.
 */
describe("what a seller may post into", () => {
  it("accepts an other- leaf", () => {
    expect(isPostable(tree, tree.byId.get("other-babies")!)).toBe(true);
  });

  it("still refuses a level with children", () => {
    expect(isPostable(tree, tree.byId.get("food-drink")!)).toBe(false);
  });

  it("still refuses a folder that forbids listings", () => {
    const folder = { ...node("keepsakes", 7), allowListings: false };
    const withFolder = buildTree([...rows, folder], pointers);
    expect(isPostable(withFolder, folder)).toBe(false);
  });
});

describe("feedRouteOf (D234 S5)", () => {
  it("FRO-1 the listings pages are / and /c/<slug>, the slug decoded; any other page is none", () => {
    expect(feedRouteOf("/")).toEqual({ slug: null });
    expect(feedRouteOf("/c/phones")).toEqual({ slug: "phones" });
    expect(feedRouteOf("/c/ph%C3%B6nes/extra")).toEqual({ slug: "phönes" });
    expect(feedRouteOf("/l/an-ad")).toBeNull();
    expect(feedRouteOf("/cars")).toBeNull();
  });
});
