import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * C2b (Part A) — the registry's partition for an ad's market (`market_partition`, service-only):
 * a market answers its partition, a country that is not one answers a typed absence (never a
 * default), a failed read throws, and one read serves a market for the entry's window.
 */

const state = {
  calls: [] as unknown[],
  answer: { data: null as unknown, error: null as { message: string } | null, status: 200 },
};

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: unknown) => {
      state.calls.push([name, args]);
      return state.answer;
    },
  },
}));

const { marketPartitionFor } = await import("./market-partition");

beforeEach(() => {
  state.calls = [];
  state.answer = { data: null, error: null, status: 200 };
});

describe("the market's storage partition (C2b, Part A)", () => {
  it("MP-1 a market answers its partition, read by market_partition(country), and one read serves its window", async () => {
    state.answer = { data: "test-region", error: null, status: 200 };
    expect(await marketPartitionFor("XA")).toBe("test-region");
    expect(await marketPartitionFor("XA")).toBe("test-region");
    expect(state.calls).toEqual([["market_partition", { p_country: "XA" }]]);
  });

  it("MP-2 a country that is not a market is a typed absence, and it is not cached as an answer", async () => {
    state.answer = { data: null, error: { message: "badValue:country" }, status: 400 };
    expect(await marketPartitionFor("XB")).toBeNull();
    expect(await marketPartitionFor("XB")).toBeNull();
    expect(state.calls).toHaveLength(2);
  });

  it("MP-3 a failed read, an upstream failure and an answer outside the registry's shape each throw", async () => {
    state.answer = { data: null, error: { message: "Internal Server Error" }, status: 500 };
    await expect(marketPartitionFor("XC")).rejects.toThrow(
      "market_partition: Internal Server Error",
    );
    state.answer = { data: null, error: { message: "Database connection error." }, status: 503 };
    await expect(marketPartitionFor("XD")).rejects.toThrow("market_partition:");
    state.answer = { data: "Bad Region", error: null, status: 200 };
    await expect(marketPartitionFor("XE")).rejects.toThrow("an answer outside the shape");
    state.answer = { data: null, error: null, status: 200 };
    await expect(marketPartitionFor("XF")).rejects.toThrow("an answer outside the shape");
  });
});
