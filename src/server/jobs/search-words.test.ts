import { beforeEach, describe, expect, it, vi } from "vitest";

import { runLeasedJob } from "./job-core";
import { runSearchWords } from "./search-words";

/** Stage 5 (C5W2, DEC-861) — SWJ: the nightly job over a counted service client and a held answer of the AI. */
const state = vi.hoisted(() => ({
  ai: vi.fn(),
  calls: [] as { name: string; args: Record<string, unknown> }[],
  categories: { data: [] as unknown, error: null as { message: string } | null },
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
        order: () => ({
          limit: async () => state.categories,
        }),
      }),
    }),
  }),
};
const names = () => state.calls.map((call) => call.name);

beforeEach(() => {
  state.calls = [];
  state.categories = {
    data: [{ slug: "scratch-chairs", name_en: "Scratch chairs" }],
    error: null,
  };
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
        { word: "scratchone", slug: "scratch-chairs", language: "en" },
        { word: "scratchtwo", slug: null, language: "en" },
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

  it("SWJ-3 each way a call fails ends the run by a reason its heartbeat holds; only a failure the words can cause is a try of theirs", async () => {
    for (const [reason, outcome, held, tried] of [
      ["featureOff", "switch_off", null, false],
      ["budget", "budget_spent", null, false],
      ["reserved", "failed", "reserved", false],
      ["unavailable", "failed", "unavailable", false],
      ["timeout", "failed", "timeout", false],
      ["providerError", "failed", "provider_error", false],
      ["providerBlocked", "failed", "provider_blocked", true],
      ["unusableAnswer", "failed", "unusable_answer", true],
    ] as const) {
      state.calls = [];
      state.kept = { data: { filed: 0, none: 2 }, error: null };
      state.ai.mockResolvedValueOnce({ ok: false, reason });
      const result = await runSearchWords(admin as never, "run");
      expect(result, reason).toMatchObject({ outcome, reason: held, unavailable: tried ? 2 : 0 });
      const finish = state.calls.find((call) => call.name === "job_run_finish")?.args;
      expect(finish, reason).toMatchObject({ p_outcome: outcome, p_reason: held });
      if (held !== null) expect(held).toMatch(/^[a-z][a-z0-9_]{0,47}$/);
      expect(
        state.calls.filter((call) => call.name === "search_miss_record").map((call) => call.args),
        reason,
      ).toEqual(
        tried
          ? [
              {
                p_rows: [
                  { word: "scratchone", unread: true },
                  { word: "scratchtwo", unread: true },
                ],
              },
            ]
          : [],
      );
    }
  });

  it("SWJ-5 a word the answer leaves out is recorded as unread beside the words it read", async () => {
    state.ai.mockResolvedValueOnce({
      ok: true,
      value: { rows: [{ n: 2, category: "scratch-chairs", language: "en" }] },
    });
    expect(await runSearchWords(admin as never, "run")).toMatchObject({ outcome: "ok" });
    expect(state.calls.find((call) => call.name === "search_miss_record")?.args).toEqual({
      p_rows: [
        { word: "scratchone", unread: true },
        { word: "scratchtwo", slug: "scratch-chairs", language: "en" },
      ],
    });
  });

  it("SWJ-6 a reason is written in the form its heartbeat holds, for every job of the core", async () => {
    for (const [reason, held] of [
      ["noSender", "no_sender"],
      ["time_cap", "time_cap"],
      ["not a word", "reason_unlisted"],
      ["x".repeat(49), "reason_unlisted"],
    ] as const) {
      state.calls = [];
      const work = async () => ({ outcome: "failed" as const, reason });
      expect(
        await runLeasedJob({ job: "scratch", path: "/scratch", work }, admin as never, "run"),
      ).toMatchObject({ outcome: "failed", reason: held });
      expect(state.calls.find((call) => call.name === "job_run_finish")?.args).toMatchObject({
        p_reason: held,
      });
    }
  });

  it("SWJ-4 a read or a record that fails is a failed run", async () => {
    state.words = { data: null, error: { message: "TypeError: Failed to fetch" } };
    expect(await runSearchWords(admin as never, "run")).toMatchObject({
      outcome: "failed",
      reason: "read_failed",
    });
    state.words = { data: [{ word: "scratchone", asks: 2 }], error: null };
    state.categories = { data: null, error: { message: "TypeError: Failed to fetch" } };
    expect(await runSearchWords(admin as never, "run")).toMatchObject({
      outcome: "failed",
      reason: "read_failed",
    });
    state.categories = { data: [], error: null };
    state.kept = { data: null, error: { message: "TypeError: Failed to fetch" } };
    expect(await runSearchWords(admin as never, "run")).toMatchObject({
      outcome: "failed",
      reason: "store_failed",
    });
  });
});
