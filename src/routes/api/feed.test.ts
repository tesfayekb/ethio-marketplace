import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * DEC-195 (bundle 19 turn 27) — FD-4: THE FEED'S COVER LINKS. The covers' card
 * and thumb links ride inside the answer, signed through the shared
 * reader-and-signer; a failed or empty signing never fails the feed.
 */

const CARD = (id: string) => `https://staging.example/signed/${id}/card.webp?token=t`;
const THUMB = (id: string) => `https://staging.example/signed/${id}/thumb.webp?token=t`;

const CARD_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const CARD_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const CARD_C = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

const state = {
  rpcCalls: 0,
  rpcData: null as unknown,
  rpcError: null as { message: string; code?: string } | null,
  calls: [] as Array<{ client: "anon" | "service"; fn: string; args: unknown }>,
  spent: [] as Array<{ action: string; key: string }>,
  allowed: true,
  links: {} as Record<string, Record<string, string>>,
  signThrows: false,
  signedWith: null as { ids: readonly string[]; variants: readonly string[] } | null,
  signer: null as unknown,
};

const clients = vi.hoisted(() => ({ anon: null as unknown }));

const answer = (client: "anon" | "service", fn: string, args: unknown) => {
  state.rpcCalls += 1;
  state.calls.push({ client, fn, args });
  return { data: state.rpcData, error: state.rpcError, status: state.rpcError ? 500 : 200 };
};

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => {
    const client = { rpc: async (fn: string, args: unknown) => answer("anon", fn, args) };
    clients.anon = client;
    return client;
  },
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: async (fn: string, args: unknown) => answer("service", fn, args) },
}));

vi.mock("@/server/dials", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/server/dials")>();
  return {
    ...original,
    spend: async (dial: { action: string }, key: string) => {
      state.spent.push({ action: dial.action, key });
      return { allowed: state.allowed, remaining: 0, resetsAt: "2026-12-22T22:00:00Z" };
    },
  };
});

vi.mock("@/server/media/links", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/server/media/links")>();
  return {
    ...original,
    readAndSignPhotoLinks: async (
      reader: unknown,
      ids: readonly string[],
      variants: readonly string[],
    ) => {
      state.signer = reader;
      state.signedWith = { ids, variants };
      if (state.signThrows) throw new Error("signing failed");
      return state.links;
    },
  };
});

import { feedGet } from "./feed";

function card(id: string, coverPhotoId: string | null) {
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
    coverPhotoId,
    soldWord: null,
    reserved: false,
    priceWas: null,
    publishedAt: "2026-10-17T00:00:00Z",
    categoryId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    locationId: null,
    locationNameEn: null,
    locationNameAm: null,
    step: 1,
  };
}

async function get(query = ""): Promise<Response> {
  return feedGet({
    request: new Request(`https://preview.example/api/feed${query}`),
    params: {},
  });
}

beforeEach(() => {
  state.rpcCalls = 0;
  state.rpcError = null;
  state.calls = [];
  state.spent = [];
  state.allowed = true;
  state.links = {};
  state.signThrows = false;
  state.signedWith = null;
  state.signer = null;
  state.rpcData = { cards: [], levels: [], ladder: ["step"], steps: [1], next: null };
  process.env.SUPABASE_URL = "https://staging.example";
  process.env.SUPABASE_PUBLISHABLE_KEY = "publishable-key";
});

describe("/api/feed — the cover links (DEC-195)", () => {
  it("FD-4 a page with three covers answers coverLinks for the three, at card and thumb sizes", async () => {
    state.rpcData = {
      cards: [card(CARD_A, "p1"), card(CARD_B, "p2"), card(CARD_C, "p3")],
      levels: [],
      ladder: ["step"],
      steps: [1],
      next: null,
    };
    state.links = {
      p1: { card: CARD("p1"), thumb: THUMB("p1") },
      p2: { card: CARD("p2"), thumb: THUMB("p2") },
      p3: { card: CARD("p3"), thumb: THUMB("p3") },
    };
    const response = await get();
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.coverLinks).toEqual(state.links);
    expect(body.linksExpireIn).toBe(3600);
    expect(state.signedWith?.ids).toEqual(["p1", "p2", "p3"]);
    expect(state.signedWith?.variants).toEqual(["card", "thumb"]);
  });

  it("FD-4b a page whose signing throws answers 200 with its cards and no coverLinks", async () => {
    state.rpcData = {
      cards: [card(CARD_A, "p1")],
      levels: [],
      ladder: ["step"],
      steps: [1],
      next: null,
    };
    state.signThrows = true;
    const response = await get();
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(Array.isArray(body.cards)).toBe(true);
    expect((body.cards as unknown[]).length).toBe(1);
    expect("coverLinks" in body).toBe(false);
  });

  it("FD-4c a page with no covers answers no coverLinks and makes no signing call", async () => {
    state.rpcData = {
      cards: [card(CARD_A, null)],
      levels: [],
      ladder: ["step"],
      steps: [1],
      next: null,
    };
    const response = await get();
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect("coverLinks" in body).toBe(false);
    expect(state.signedWith).toBeNull();
  });

  it("INC-804 a database failure replies 'internal error' and no detail", async () => {
    state.rpcError = { message: "feed_page: marker-text-that-must-not-travel" };
    const response = await get();
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(JSON.parse(text)).toEqual({
      error: "server error",
      incident: expect.stringMatching(/^[0-9a-f-]{36}$/),
    });
    expect(text).not.toContain("marker-text-that-must-not-travel");
  });

  it("FDR-1 invalid sizes answer badSize with no-store before rpc", async () => {
    for (const size of ["0", "51", "x"]) {
      const response = await get(`?size=${size}`);
      expect(response.status).toBe(400);
      expect(response.headers.get("Cache-Control")).toBe("no-store");
      expect(await response.json()).toEqual({ error: "badSize" });
    }
    expect(state.rpcCalls).toBe(0);
  });
  it("FDR-2 garbage cursor is refused before rpc", async () => {
    const response = await get("?after=garbage");
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "badCursor" });
    expect(state.rpcCalls).toBe(0);
  });
  it("FDR-3 unknown query keys pass", async () => {
    const response = await get("?unknown=value");
    expect(response.status).toBe(200);
    expect(state.rpcCalls).toBe(1);
  });

  it("FD-5 the answer's level dictionary rides the body as it came; an answer without one is a server error (P-2 (c) c2a)", async () => {
    const levels = [
      { key: "lvl-base", sort: 0, name_en: "Base", name_am: null, is_baseline: true },
    ];
    state.rpcData = { cards: [], levels, ladder: ["step"], steps: [1], next: null };
    const response = await get();
    expect(response.status).toBe(200);
    expect(((await response.json()) as Record<string, unknown>).levels).toEqual(levels);
    state.rpcData = { cards: [], ladder: ["step"], steps: [1], next: null };
    expect((await get()).status).toBe(500);
  });

  it("INC-804 a known refusal keeps its code", async () => {
    const response = await get("?size=0");
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "badSize" });
  });

  it("FD-6 INC-1224 (Cursor bundle C2a) — feed_page's refusal is the door's `code[:detail]`, read by its code: not found 404, bad 400; a failure that is no refusal is a server error", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      for (const [message, status, code] of [
        ["unknownCategory", 404, "unknownCategory"],
        ["unknownPlace", 404, "unknownPlace"],
        ["badCursor", 400, "badCursor"],
        ["badSize", 400, "badSize"],
        ["badSize:51", 400, "badSize"],
      ] as const) {
        state.rpcError = { message, code: "P0D01" };
        const response = await get();
        expect(response.status, message).toBe(status);
        expect(await response.json()).toEqual({ error: code });
      }
      // The old `<function>: <code>` text is no refusal now, and neither is a failure with no code-shaped head.
      for (const message of ["feed_page: unknownCategory", "Failed to fetch", "unknownSeller"]) {
        state.rpcError = { message };
        expect((await get()).status, message).toBe(500);
      }
    } finally {
      state.rpcError = null;
      logged.mockRestore();
    }
  });
});

const CATEGORY = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const PLAIN_CACHE = "public, max-age=60, stale-while-revalidate=300";

describe("/api/feed — a find request (cursor-s5-a contract 11)", () => {
  it("FNDR-1 each new query parameter's bad shape is refused at 400 with its code, before any read or dial", async () => {
    for (const [query, code] of [
      ["sort=best", "badFind"],
      ["here=true", "badFind"],
      ["photos=0", "badFind"],
      ["pmin=-1", "badFind"],
      ["pmin=1.234", "badFind"],
      ["pmax=1234567890123", "badFind"],
      ["cur=usd", "unknownCurrency"],
      ["per=fortnight", "badFind"],
      ["pany=yes", "badFind"],
      ["f=nocolon", "badFind"],
      ["f=a:1;a:2", "badFind"],
      [`f=a:${"1".repeat(600)}`, "badFind"],
    ] as const) {
      const response = await get(`?${query}`);
      expect(response.status, query).toBe(400);
      expect(await response.json(), query).toEqual({ error: code });
    }
    expect(state.calls).toEqual([]);
    expect(state.spent).toEqual([]);
  });

  it("FNDR-2 a plain request calls feed_page with today's arguments, never find_page, with no dial and today's cache header", async () => {
    const response = await get(`?category=${CATEGORY}&size=2&unknown=1`);
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe(PLAIN_CACHE);
    expect(Object.keys((await response.json()) as Record<string, unknown>).sort()).toEqual([
      "cards",
      "ladder",
      "levels",
      "next",
      "steps",
    ]);
    expect(state.calls).toEqual([
      {
        client: "anon",
        fn: "feed_page",
        args: {
          p_category_id: CATEGORY,
          p_location_id: undefined,
          p_after: undefined,
          p_size: 2,
        },
      },
    ]);
    expect(state.spent).toEqual([]);
  });

  it("FNDR-3 a find request calls find_page through the service client with the raw description, spends findAddress once, and signs covers with the anon client", async () => {
    state.rpcData = {
      cards: [card(CARD_A, "p1")],
      levels: [],
      ladder: ["step"],
      steps: [1],
      next: null,
      find: { sort: "price_asc", here: true, f: [] },
    };
    state.links = { p1: { card: CARD("p1"), thumb: THUMB("p1") } };
    const response = await get(
      "?sort=price_asc&here=1&photos=1&pmin=5&pmax=10.5&cur=ETB&per=month&f=colour:red;size:..3",
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.find).toEqual({ sort: "price_asc", here: true, f: [] });
    expect(body.coverLinks).toEqual(state.links);
    expect(state.calls).toEqual([
      {
        client: "service",
        fn: "find_page",
        args: {
          p_category_id: null,
          p_location_id: null,
          p_find: {
            sort: "price_asc",
            here: true,
            photos: true,
            price: { min: 5, max: 10.5, cur: "ETB", per: "month" },
            f: [
              { k: "colour", v: "red" },
              { k: "size", max: 3 },
            ],
          },
          p_after: null,
          p_size: 20,
        },
      },
    ]);
    expect(state.spent.map((spent) => spent.action)).toEqual(["find:address"]);
    expect(state.signer).toBe(clients.anon);
  });

  it("FNDR-8 pany asks the amounts, read in the named currency, of every ad (INC-2030); a period of an ad's six is taken", async () => {
    state.rpcData = { cards: [], levels: [], ladder: [], steps: [], next: null, find: { f: [] } };
    expect((await get("?pmax=100&cur=XTS&pany=1&per=week")).status).toBe(200);
    expect(state.calls.map((call) => (call.args as { p_find: unknown }).p_find)).toEqual([
      { price: { max: 100, cur: "XTS", any: true, per: "week" } },
    ]);
  });

  it("FNDR-4 each refusal keeps its code and status, a spent dial answers 429 and reads nothing", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      for (const [message, status, code] of [
        ["unknownCategory", 404, "unknownCategory"],
        ["unknownPlace", 404, "unknownPlace"],
        ["badCursor", 400, "badCursor"],
        ["badSize", 400, "badSize"],
        ["badFind", 400, "badFind"],
        ["unknownFilter:colour", 400, "unknownFilter"],
        ["badFilterValue:$price", 400, "badFilterValue"],
        ["tooManyFilters", 400, "tooManyFilters"],
        ["unknownCurrency", 400, "unknownCurrency"],
        ["noRate:ETB", 409, "noRate"],
      ] as const) {
        state.rpcError = { message, code: "P0D01" };
        const response = await get("?photos=1");
        expect(response.status, message).toBe(status);
        expect(await response.json()).toEqual({ error: code });
      }
      state.rpcError = { message: "marker-text" };
      expect((await get("?photos=1")).status).toBe(500);
      state.rpcError = null;
      state.calls = [];
      state.allowed = false;
      const refused = await get("?photos=1");
      expect(refused.status).toBe(429);
      expect(await refused.json()).toEqual({
        error: "rateLimited",
        resetsAt: "2026-12-22T22:00:00Z",
      });
      expect(state.calls).toEqual([]);
    } finally {
      state.rpcError = null;
      logged.mockRestore();
    }
  });
});
