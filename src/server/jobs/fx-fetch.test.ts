import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RatesAnswer } from "@/server/rates/fetch";

import { runFxFetch } from "./fx-fetch";

/** Stage 5 (DEC-857) — RTJ: the daily rates job over a counted service client and a held answer of the service. */
const state = vi.hoisted(() => ({
  read: vi.fn<() => Promise<RatesAnswer>>(),
  calls: [] as { name: string; args: Record<string, unknown> }[],
  store: { data: null as unknown, error: null as { message: string } | null },
  free: true,
}));
vi.mock("@/server/rates/fetch", () => ({ fetchRates: state.read }));

const admin = {
  rpc: async (name: string, args: Record<string, unknown>) => {
    state.calls.push({ name, args });
    if (name === "job_lease_take") return { data: state.free, error: null };
    if (name === "fx_store") return state.store;
    return { data: true, error: null };
  },
};
const names = () => state.calls.map((call) => call.name);

beforeEach(() => {
  state.calls = [];
  state.free = true;
  state.store = { data: { stored: 2, suspect: [] }, error: null };
  state.read.mockReset();
  state.read.mockResolvedValue({
    kind: "rates",
    day: "2026-12-26",
    rates: { KES: 129.5, NGN: 1450 },
  });
});

describe("the daily rates job (DEC-857)", () => {
  it("RTJ-1 the service's day and rates are stored as they came, and the figures are the store's", async () => {
    expect(await runFxFetch(admin as never, "run")).toEqual({
      outcome: "ok",
      reason: null,
      asked: 2,
      clean: 2,
      imitates: 0,
      unavailable: 0,
    });
    expect(state.calls.find((call) => call.name === "fx_store")?.args).toEqual({
      p_day: "2026-12-26",
      p_rates: { KES: 129.5, NGN: 1450 },
    });
    expect(names().slice(-2)).toEqual(["job_lease_release", "job_run_finish"]);
  });

  it("RTJ-2 a rate held back is counted and named by the reason; none kept is a failed run", async () => {
    state.store.data = { stored: 1, suspect: ["NGN"] };
    expect(await runFxFetch(admin as never, "run")).toMatchObject({
      outcome: "ok",
      reason: "held_back",
      clean: 1,
      unavailable: 1,
    });
    state.store.data = { stored: 0, suspect: ["KES", "NGN"] };
    expect(await runFxFetch(admin as never, "run")).toMatchObject({
      outcome: "failed",
      reason: "nothing_stored",
    });
  });

  it("RTJ-3 no key and a failed read fail the run by their reason, and nothing is stored", async () => {
    state.read.mockResolvedValueOnce({ kind: "not_configured" });
    expect(await runFxFetch(admin as never, "run")).toMatchObject({
      outcome: "failed",
      reason: "not_configured",
    });
    state.read.mockResolvedValueOnce({ kind: "failed", why: "timeout" });
    expect(await runFxFetch(admin as never, "run")).toMatchObject({
      outcome: "failed",
      reason: "timeout",
    });
    expect(names()).not.toContain("fx_store");
  });

  it("RTJ-4 a held lease asks the service nothing; a store that errors or answers out of shape fails the run", async () => {
    state.free = false;
    expect(await runFxFetch(admin as never, "run")).toMatchObject({ outcome: "busy" });
    expect(state.read).not.toHaveBeenCalled();
    state.free = true;
    state.store = {
      data: null,
      error: { message: "TypeError: Failed to fetch" },
    };
    expect(await runFxFetch(admin as never, "run")).toMatchObject({ reason: "store_failed" });
    state.store = { data: 2, error: null };
    expect(await runFxFetch(admin as never, "run")).toMatchObject({ reason: "store_failed" });
  });
});
