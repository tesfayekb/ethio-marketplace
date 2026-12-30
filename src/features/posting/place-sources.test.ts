import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ place: 0, last: 0, geo: 0, fail: false }));
vi.mock("./posting-service", () => ({
  readSellerPlace: async () => {
    state.place += 1;
    if (state.fail) throw new TypeError("Failed to fetch");
    return null;
  },
  sellerPlaceAsLast: async () => null,
  readLastListingPlaces: async () => {
    state.last += 1;
    return { country: "KE", itemId: "p", placeIds: ["p"], pin: null };
  },
}));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: async () => {
    state.geo += 1;
    return state.fail
      ? { kind: "unreachable", reason: "network" }
      : { kind: "answered", ok: true, status: 200, payload: { country: "KE", lat: "1.5" } };
  },
}));

import { createPlaceSources } from "./place-sources";

beforeEach(() => {
  Object.assign(state, { place: 0, last: 0, geo: 0, fail: false });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("the seller's places and the guess are read once for the whole form (LWM)", () => {
  it("PLS-1 the place step takes the answer the form's market asked for; a later visit reads afresh", async () => {
    const sources = createPlaceSources(null);
    const asked = await sources.places.ask();
    expect(await sources.places.take()).toBe(asked);
    expect([state.place, state.last]).toEqual([1, 1]);
    await sources.places.take();
    expect(state.place).toBe(2);
    await sources.guess.ask();
    expect(await sources.guess.take()).toMatchObject({ country: "KE", lat: null });
    expect(state.geo).toBe(1);
  });

  it("PLS-2 a failed read is told, still tries the last ad, and is never handed over", async () => {
    state.fail = true;
    const sources = createPlaceSources(null);
    const first = await sources.places.ask();
    expect(first.failure).toBeInstanceOf(TypeError);
    expect(first.last?.country).toBe("KE");
    await expect(sources.guess.ask()).rejects.toMatchObject({ failure: { class: "network" } });
    state.fail = false;
    expect((await sources.places.ask()).failure).toBeNull();
    expect((await sources.guess.take()).country).toBe("KE");
  });
});
