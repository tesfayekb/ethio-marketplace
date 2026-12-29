import { beforeEach, describe, expect, it, vi } from "vitest";

import { runSearchWords } from "./search-words";

/** Stage 5 (C5W2, DEC-861) — SWJ: the nightly job over a counted service client and a held answer of the AI. */
const state = vi.hoisted(() => ({
  ai: vi.fn(),
  calls: [] as { name: string; args: Record<string, unknown> }[],
  words: { data: [] as unknown, error: null as { message: string } | null },
  kept: { data: { filed: 1, none: 1 } as unknown, error: null as { message: string } | null },
}));
vi.mock("@/server/ai/gateway", () => ({ aiCall: state.ai }));

const admin = {
  rpc: async (name: string, args: Record<string, unknown>) => {
    state.calls.push({ name, args });
    if (name === "search_miss_claim") return state.words;
    if (name === "search_miss_record") return state.kept;
    return { data: true, error: null };
  },
  from: () => ({
    select: () => ({
      eq: () => ({
        order: async () => ({
          data: [{ slug: "scratch-chairs", name_en: "Scratch chairs" }],
          error: null,
        }),
      }),
    }),
  }),
};
const names = () => state.calls.map((call) => call.name);

beforeEach(() => {
  state.calls = [];
  state.words = {
    data: [
      { word: "scratchone", asks: 9 },
      { word: "scratchtwo", asks: 2 },
    ],
    error: null,
  };
  state.kept = { data: { filed: 1, none: 1 }, error: null };
  state.ai.mockReset();
  state.ai.mockResolvedValue({
    ok: true,
    value: {
      rows: [
        { n: 2, category: "none", language: "en" },
        { n: 1, category: "scratch-chairs", language: "en" },
      ],
    },
  });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("the nightly reading of the words a search found nothing by (DEC-861)", () => {
  it("SWJ-1 the words and the categories go to the AI in one call, and what it says is recorded by the word itself", async () => {
    expect(await runSearchWords(admin as never, "run")).toEqual({
      outcome: "ok",
      reason: null,
      asked: 2,
      clean: 1,
      imitates: 0,
      unavailable: 1,
    });
    expect(state.ai).toHaveBeenCalledTimes(1);
    expect(state.ai.mock.calls[0]?.slice(0, 2)).toEqual([
      "search_words",
      { words: ["scratchone", "scratchtwo"], categories: ["scratch-chairs: Scratch chairs"] },
    ]);
    expect(state.calls.find((call) => call.name === "search_miss_record")?.args).toEqual({
      p_rows: [
        { word: "scratchtwo", slug: null, language: "en" },
        { word: "scratchone", slug: "scratch-chairs", language: "en" },
      ],
    });
    expect(names().slice(-2)).toEqual(["job_lease_release", "job_run_finish"]);
  });

  it("SWJ-2 a night with no word asks the AI nothing", async () => {
    state.words.data = [];
    expect(await runSearchWords(admin as never, "run")).toMatchObject({ outcome: "ok", asked: 0 });
    expect(state.ai).not.toHaveBeenCalled();
    expect(names()).not.toContain("search_miss_record");
  });

  it("SWJ-3 a feature switched off, a spent budget and an answer out of shape end the run by their reason, and nothing is recorded", async () => {
    for (const [reason, outcome] of [
      ["featureOff", "switch_off"],
      ["budget", "budget_spent"],
      ["unusableAnswer", "failed"],
    ]) {
      state.ai.mockResolvedValueOnce({ ok: false, reason });
      expect(await runSearchWords(admin as never, "run")).toMatchObject({ outcome });
    }
    expect(names()).not.toContain("search_miss_record");
  });

  it("SWJ-4 a read or a record that fails is a failed run", async () => {
    state.words = { data: null, error: { message: "TypeError: Failed to fetch" } };
    expect(await runSearchWords(admin as never, "run")).toMatchObject({
      outcome: "failed",
      reason: "read_failed",
    });
    state.words = { data: [{ word: "scratchone", asks: 2 }], error: null };
    state.kept = { data: null, error: { message: "TypeError: Failed to fetch" } };
    expect(await runSearchWords(admin as never, "run")).toMatchObject({
      outcome: "failed",
      reason: "store_failed",
    });
  });
});
