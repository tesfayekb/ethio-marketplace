import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Cursor stage 5 (C5B, contract 4) — SRQ-1 to SRQ-5: the search route's shape, its one dial, its refusals,
 * and the words of a search in the panel's count.
 */

const state = {
  data: null as unknown,
  error: null as unknown,
  allowed: true,
  noteFails: false,
  calls: [] as Array<{ client: "anon" | "service"; fn: string; args: unknown }>,
  spent: [] as string[],
  lines: [] as unknown[][],
};

const answer = (client: "anon" | "service", fn: string, args: unknown) => {
  state.calls.push({ client, fn, args });
  if (fn === "search_miss_note" && state.noteFails)
    return {
      data: null,
      error: { message: "TypeError: Failed to fetch" },
      status: 500,
    };
  return state.error === null
    ? { data: state.data, error: null, status: 200 }
    : { data: null, error: state.error, status: 400 };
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
      return { allowed: state.allowed, remaining: 1, resetsAt: null };
    },
  };
});

vi.mock("@/server/log", () => {
  const line = (...parts: unknown[]) => void state.lines.push(parts);
  return { log: { error: line, warn: line, info: line } };
});

import { countGet } from "./feed.count";
import { searchGet } from "./search";

const WORDS = "ያገለገለ toyota";
const ask = (query: Record<string, string>) =>
  searchGet({
    request: new Request(`https://preview.example/api/search?${new URLSearchParams(query)}`),
    params: {},
  });
const page = {
  cards: [],
  levels: [],
  ladder: ["00000000-0000-0000-0000-000000000000"],
  steps: [],
  next: null,
  find: { sort: "best", here: false, f: [] },
  words: [{ typed: "toyota", kind: "exact" }],
  corrected: null,
  usedQuery: WORDS,
  relaxed: false,
};

beforeEach(() => {
  state.data = page;
  state.error = null;
  state.allowed = true;
  state.noteFails = false;
  state.calls = [];
  state.spent = [];
  state.lines = [];
  process.env.SUPABASE_URL = "https://staging.example";
  process.env.SUPABASE_PUBLISHABLE_KEY = "publishable-key";
});

describe("the search route (cursor-s5-b contract 4)", () => {
  it("SRQ-1 the words and the find parameters reach search_page raw, by the service client, after one dial", async () => {
    const response = await ask({ q: `  ${WORDS} `, sort: "new", cur: "ETB", f: "colour:red" });
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe(
      "public, max-age=60, stale-while-revalidate=300",
    );
    expect(state.spent).toEqual(["search:address"]);
    expect(state.calls).toEqual([
      {
        client: "service",
        fn: "search_page",
        args: {
          p_q: WORDS,
          p_category_id: null,
          p_location_id: null,
          p_find: { sort: "new", price: { cur: "ETB" }, f: [{ k: "colour", v: "red" }] },
          p_after: null,
          p_size: 20,
        },
      },
    ]);
    expect(await response.json()).toEqual(page);
  });

  it("SRQ-7 a word nothing holds is counted by an address's mark, from a search pressed for, on its first page alone, and never from an e-mail address; a count that fails changes nothing", async () => {
    state.data = {
      ...page,
      words: [
        { typed: "toyota", kind: "exact" },
        { typed: "scratchword", kind: "none" },
      ],
    };
    const after = Buffer.from(JSON.stringify({ at: 1 })).toString("base64url");
    await ask({ q: WORDS, for: "typing" });
    await ask({ q: WORDS, after });
    await ask({ q: "scratchword@example.test" });
    expect(state.calls.map((call) => call.fn)).toEqual([
      "search_page",
      "search_page",
      "search_page",
    ]);
    state.calls = [];
    expect((await ask({ q: WORDS })).status).toBe(200);
    expect(state.calls.map((call) => call.fn)).toEqual(["search_page", "search_miss_note"]);
    const { p_words, p_who } = state.calls[1]?.args as { p_words: unknown; p_who: string };
    expect(p_words).toEqual(["scratchword"]);
    expect(p_who).toMatch(/^[0-9a-f]{64}$/);
    state.noteFails = true;
    expect((await ask({ q: WORDS })).status).toBe(200);
    expect(state.lines).toEqual([["[search-miss]", expect.any(String)]]);
    expect(JSON.stringify(state.lines)).not.toContain("scratchword");
  });

  it("SRQ-2 each bad shape is refused by its code before the dial and the database", async () => {
    const bad: [Record<string, string>, string][] = [
      [{}, "badQuery"],
      [{ q: "   " }, "badQuery"],
      [{ q: "a".repeat(81) }, "badQuery"],
      [{ q: "a", size: "51" }, "badSize"],
      [{ q: "a", after: "%%" }, "badCursor"],
      [{ q: "a", category: "x" }, "badCategory"],
      [{ q: "a", place: "x" }, "badPlace"],
      [{ q: "a", sort: "best" }, "badFind"],
    ];
    for (const [query, code] of bad) {
      const response = await ask(query);
      expect([response.status, await response.json()]).toEqual([400, { error: code }]);
    }
    expect([state.spent, state.calls]).toEqual([[], []]);
  });

  it("SRQ-3 past the dial the answer is rateLimited and nothing is read", async () => {
    state.allowed = false;
    const response = await ask({ q: WORDS });
    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({ error: "rateLimited" });
    expect(state.calls).toEqual([]);
  });

  it("SRQ-4 a refusal keeps its status, an answer that is no search is a server error, and no log line holds the words", async () => {
    state.error = { code: "badCursor", message: "badCursor" };
    expect((await ask({ q: WORDS })).status).toBe(400);
    state.error = null;
    state.data = { ...page, words: undefined };
    expect((await ask({ q: WORDS })).status).toBe(500);
    state.data = { ...page, find: null };
    expect((await ask({ q: WORDS })).status).toBe(500);
    expect(state.lines.length).toBeGreaterThan(0);
    expect(JSON.stringify(state.lines)).not.toContain("toyota");
  });

  it("SRQ-6 a read while a buyer types is counted by its own dial and never by the search's, and answers an everyday word's kind", async () => {
    state.data = { ...page, words: [{ typed: "dentist", kind: "category" }] };
    const typed = await ask({ q: WORDS, for: "typing" });
    expect([typed.status, state.spent]).toEqual([200, ["suggest:address"]]);
    expect(await typed.json()).toMatchObject({ words: [{ typed: "dentist", kind: "category" }] });
    expect(state.calls.map((call) => Object.keys(call.args as object))).toEqual([
      ["p_q", "p_category_id", "p_location_id", "p_find", "p_after", "p_size"],
    ]);
    const other = await ask({ q: WORDS, for: "all" });
    expect([other.status, state.spent.length]).toEqual([400, 1]);
  });

  it("SRQ-5 the count of a search asks find_count with the words beside the filters", async () => {
    state.data = { count: 3, capped: false, place: null };
    const response = await countGet({
      request: new Request(
        `https://preview.example/api/feed/count?${new URLSearchParams({ q: WORDS, photos: "1", per: "month" })}`,
      ),
      params: {},
    });
    expect(response.status).toBe(200);
    expect(state.calls.map((call) => call.args)).toEqual([
      {
        p_category_id: null,
        p_location_id: null,
        p_find: { photos: true, price: { per: "month" }, q: WORDS },
      },
    ]);
  });
});
