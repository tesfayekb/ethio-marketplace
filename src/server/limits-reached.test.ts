import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/supabase/user-client", () => ({
  envDial: (name: string, fallback: number) => (name === "RATE_LIMIT_X_PER_HOUR" ? 7 : fallback),
  consumeRate: async () => ({ allowed: true, remaining: 1, resetsAt: "" }),
  peekRate: async () => ({ remaining: 1, resetsAt: "" }),
}));

const { readLimitsReached, registryLimits } = await import("./limits-reached");
const { DIALS } = await import("@/lib/dials");

const ROW = {
  action: "find:address",
  limit: 240,
  window: 3600,
  keys: 12,
  reached: 2,
  over: 1,
  busiest: 300,
};

function admin(answer: { data: unknown; error: unknown; status?: number }) {
  const calls: Array<{ name: string; args: unknown }> = [];
  const client = {
    rpc: async (name: string, args: unknown) => {
      calls.push({ name, args });
      return { status: 200, ...answer };
    },
  };
  return { client: client as never, calls };
}

describe("who reached a limit (lane R5D)", () => {
  it("LRR-1 the registry goes to the reader with the deploy's numbers, a day's window at most", () => {
    const limits = registryLimits({
      plain: { action: "plain", limit: { fallback: 5 }, windowSeconds: 3600 },
      env: {
        action: "env",
        limit: { fallback: 5, env: "RATE_LIMIT_X_PER_HOUR" },
        windowSeconds: 60,
      },
      day: { action: "day", limit: { fallback: 9 }, windowSeconds: 86400 },
      week: { action: "week", limit: { fallback: 9 }, windowSeconds: 604800 },
    });
    expect(limits).toEqual({
      plain: { limit: 5, window: 3600 },
      env: { limit: 7, window: 60 },
      day: { limit: 9, window: 86400 },
    });
  });

  it("LRR-2 every dial of the registry with a window of a day or less is asked for, and no longer one", () => {
    const limits = registryLimits();
    const dials = Object.values(DIALS);
    const short = dials.filter((dial) => dial.windowSeconds <= 86400);
    expect(Object.keys(limits).sort()).toEqual(short.map((dial) => dial.action).sort());
    expect(short.length).toBeGreaterThan(0);
    expect(dials.length).toBeGreaterThan(short.length);
    expect(limits["find:address"]).toEqual({ limit: 240, window: 3600 });
  });

  it("LRR-3 the read asks limits_reached_read once and answers its rows", async () => {
    const { client, calls } = admin({ data: [ROW], error: null });
    expect(await readLimitsReached(client, 48)).toEqual([ROW]);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.name).toBe("limits_reached_read");
    expect(calls[0]?.args).toEqual({ p_limits: registryLimits(), p_hours: 48 });
  });

  it("LRR-4 a failed read and an answer out of shape are thrown, never answered as empty", async () => {
    const failed = admin({
      data: null,
      error: { message: "badValue", code: "P0001" },
      status: 500,
    });
    await expect(readLimitsReached(failed.client, 24)).rejects.toThrow();
    const shapeless = admin({
      data: [{ ...ROW, key: "an address" }, { action: "x" }],
      error: null,
    });
    await expect(readLimitsReached(shapeless.client, 24)).rejects.toThrow();
  });

  it("LRR-5 a field the shape does not name, a key among them, is dropped", async () => {
    const withKey = admin({ data: [{ ...ROW, key: "an address" }], error: null });
    expect(await readLimitsReached(withKey.client, 24)).toEqual([ROW]);
  });
});
