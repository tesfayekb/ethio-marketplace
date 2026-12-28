import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Cursor stage 5 (C5A, contract 11) — FNDR-5 and FNDR-6: the find engine's other readers, their
 * dials and their cache lines.
 */

const state = {
  data: null as unknown,
  calls: [] as Array<{ client: "anon" | "service"; fn: string; args: unknown }>,
  spent: [] as string[],
};

const answer = (client: "anon" | "service", fn: string, args: unknown) => {
  state.calls.push({ client, fn, args });
  return { data: state.data, error: null, status: 200 };
};

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    rpc: async (fn: string, args: unknown) => answer("anon", fn, args),
  }),
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: async (fn: string, args: unknown) => answer("service", fn, args) },
}));

vi.mock("@/server/dials", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/server/dials")>();
  return {
    ...original,
    spend: async (dial: { action: string }) => {
      state.spent.push(dial.action);
      return { allowed: true, remaining: 1, resetsAt: null };
    },
  };
});

import { cardsGet } from "./feed.cards";
import { countGet } from "./feed.count";
import { filtersGet } from "./feed.filters";
import { ratesGet } from "./rates";

const request = (path: string, headers?: Record<string, string>) => ({
  request: new Request(`https://preview.example${path}`, { headers }),
  params: {},
});

beforeEach(() => {
  state.data = null;
  state.calls = [];
  state.spent = [];
  process.env.SUPABASE_URL = "https://staging.example";
  process.env.SUPABASE_PUBLISHABLE_KEY = "publishable-key";
});

describe("the find engine's readers (cursor-s5-a contract 11)", () => {
  it("FNDR-5 /api/feed/count spends findCountAddress once and answers with its cache header", async () => {
    state.data = { count: 3, capped: false, place: null };
    const response = await countGet(request("/api/feed/count?f=colour:red"));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=30");
    expect(await response.json()).toEqual({ count: 3, capped: false, place: null });
    expect(state.spent).toEqual(["find-count:address"]);
    expect(state.calls).toEqual([
      {
        client: "service",
        fn: "find_count",
        args: {
          p_category_id: null,
          p_location_id: null,
          p_find: { f: [{ k: "colour", v: "red" }] },
        },
      },
    ]);
    const bad = await countGet(request("/api/feed/count?place=x"));
    expect(await bad.json()).toEqual({ error: "badPlace" });
    expect(state.spent).toEqual(["find-count:address"]);
  });

  it("FNDR-6 /api/feed/filters and /api/rates spend no dial and answer with their cache headers", async () => {
    state.data = { filters: [], price: { enabled: true }, version: "v1" };
    const panel = await filtersGet(request("/api/feed/filters"));
    expect(panel.status).toBe(200);
    expect(panel.headers.get("Cache-Control")).toBe("public, max-age=300");
    expect(panel.headers.get("ETag")).toBe('"v1"');
    const unchanged = await filtersGet(request("/api/feed/filters", { "If-None-Match": '"v1"' }));
    expect(unchanged.status).toBe(304);
    // the currency the rates are counted in stands beside them, and the answer holds it at 1 (INC-2029)
    state.data = { day: "2026-12-22", reference: "XTS", rates: { ETB: 160 } };
    const rates = await ratesGet(request("/api/rates"));
    expect(rates.status).toBe(200);
    expect(rates.headers.get("Cache-Control")).toBe("public, max-age=3600");
    expect(await rates.json()).toEqual({ day: "2026-12-22", rates: { ETB: 160, XTS: 1 } });
    expect(state.calls.map(({ client, fn }) => `${client} ${fn}`)).toEqual([
      "anon find_filters",
      "anon find_filters",
      "anon fx_table",
    ]);
    expect(state.spent).toEqual([]);
  });

  it("FNDR-7 /api/feed/cards spends findCardsAddress once, asks for the ids in their order and refuses what is no list of ids", async () => {
    state.data = { cards: [{ publicId: "2345678abc" }], levels: [] };
    const response = await cardsGet(request("/api/feed/cards?ids=2345678abc,2345678abd"));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=60");
    expect(await response.json()).toEqual(state.data);
    expect(state.calls).toEqual([
      { client: "service", fn: "find_cards", args: { p_public_ids: ["2345678abc", "2345678abd"] } },
    ]);
    for (const ids of ["", "x", `2345678abc,`, Array(31).fill("2345678abc").join(",")]) {
      const bad = await cardsGet(request(`/api/feed/cards?ids=${ids}`));
      expect([bad.status, await bad.json()], ids).toEqual([400, { error: "badIds" }]);
    }
    expect(state.spent, "a refused shape spends nothing").toEqual(["find-cards:address"]);
    // an answer without its cards is ours to report, never an empty list
    state.data = { cards: null, levels: [] };
    expect((await cardsGet(request("/api/feed/cards?ids=2345678abc"))).status).toBe(500);
  });
});
