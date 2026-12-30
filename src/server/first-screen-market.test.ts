import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Lane LWM — THE FIRST PAGE'S CATEGORIES ARE ITS OWN MARKET'S (FSP-12, FSP-13). The routes and the
 * edge's guess are stubbed as in first-screen.test.ts, which owns everything else of this module.
 */
const state = vi.hoisted(() => ({
  country: null as string | null,
  asked: [] as string[],
  /** The market whose tree does not hold the category. */
  hiddenIn: null as string | null,
}));
const ET = "11111111-1111-4111-8111-111111111111";
const ADAMA = "33333333-3333-4333-8333-333333333333";
const LEAF = "44444444-4444-4444-8444-444444444444";

const answer = (request: Request, body: unknown): Response => {
  const url = new URL(request.url);
  state.asked.push(`${url.pathname}${url.search}`);
  return Response.json(body);
};
type Ask = { request: Request };

vi.mock("@/server/geo/guess", () => ({
  geoGuess: () => ({
    country: state.country,
    regionCode: null,
    city: null,
    lat: null,
    lng: null,
    source: "none",
  }),
}));
vi.mock("@/routes/api/locations", () => ({
  openMarketsGet: async ({ request }: Ask) =>
    answer(request, { countries: [{ code: "ET", name_en: "Ethiopia", display_order: 0 }] }),
}));
vi.mock("@/routes/api/locations.$country", () => ({
  countryTreeGet: async ({ request }: Ask) =>
    answer(request, {
      nodes: [
        { id: ET, parent_id: null, level: "country", slug: "et", name_en: "Ethiopia" },
        { id: ADAMA, parent_id: ET, level: "city", slug: "adama", name_en: "Adama" },
      ],
    }),
}));
vi.mock("@/routes/api/categories.tree", () => ({
  categoryTreeGet: async ({ request }: Ask) => {
    const market = new URL(request.url).searchParams.get("market");
    const phones = {
      id: LEAF,
      name_en: "Phones",
      name_am: null,
      slug: "phones",
      icon: null,
      allow_listings: true,
      is_catchall: false,
      image_url: null,
      image_thumb_url: null,
      display_order: 0,
    };
    const root = { child_id: LEAF, parent_id: null, display_order: 0, is_primary: true };
    const hidden = market !== null && market === state.hiddenIn;
    return answer(request, {
      version: "v1",
      nodes: hidden ? [] : [phones],
      pointers: hidden ? [] : [root],
    });
  },
}));
vi.mock("@/routes/api/feed", () => ({
  feedGet: async ({ request }: Ask) =>
    answer(request, { cards: [], ladder: [], steps: [], next: null, coverLinks: {} }),
}));

import { readFirstCategoryTree, readFirstFeedPage } from "./first-screen";

const at = (path: string) => new Request(`https://ethio.example${path}`);
const SAVED = `ET:${ADAMA}:1761400000000`;
const trees = () => state.asked.filter((path) => path.startsWith("/api/categories/tree"));

beforeEach(() => Object.assign(state, { country: null, asked: [], hiddenIn: null }));

describe("the first page's market (LWM)", () => {
  it("FSP-12 the page's one tree is its own market's: the saved area's, an open guess's, else every market's", async () => {
    expect(await readFirstCategoryTree(at("/"), SAVED)).not.toBeNull();
    expect(state.asked).toEqual(["/api/categories/tree?market=ET"]);
    state.country = "ET";
    state.asked = [];
    const request = at("/c/phones");
    const [seed] = await Promise.all([
      readFirstCategoryTree(request, null),
      readFirstFeedPage(request, null),
    ]);
    expect(seed).not.toBeNull();
    expect(trees()).toEqual(["/api/categories/tree?market=ET"]);
    expect(state.asked.filter((path) => path === "/api/locations")).toHaveLength(1);
    for (const [country, cookie] of [
      ["SE", null],
      ["ET", "everywhere:1761400000000"],
      [null, null],
    ] as const) {
      state.country = country;
      state.asked = [];
      expect(await readFirstCategoryTree(at("/"), cookie)).not.toBeNull();
      expect(trees()).toEqual(["/api/categories/tree"]);
    }
  });

  it("FSP-14 a category the market does not offer is not in the first menu the page draws", async () => {
    state.hiddenIn = "ET";
    const seed = await readFirstCategoryTree(at("/"), SAVED);
    expect(seed?.payload.nodes ?? []).toEqual([]);
    const all = await readFirstCategoryTree(at("/"), null);
    expect(all?.payload.nodes.map((node) => node.slug)).toEqual(["phones"]);
  });

  it("FSP-13 the page of a category the market does not offer still reads its ads", async () => {
    state.hiddenIn = "ET";
    await readFirstFeedPage(at("/c/phones"), SAVED);
    expect(trees()).toEqual(["/api/categories/tree?market=ET", "/api/categories/tree"]);
    expect(state.asked.filter((path) => path.startsWith("/api/feed"))).toHaveLength(1);
    state.asked = [];
    await readFirstFeedPage(at("/c/no-such-slug"), SAVED);
    expect(state.asked.some((path) => path.startsWith("/api/feed"))).toBe(false);
  });
});
