import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CategoryMarketContext } from "@/features/categories/category-tree";

const state = vi.hoisted(() => ({
  open: ["ET", "KE", "US"],
  loading: false,
  area: null as string | null,
  invite: null as string | null,
  home: null as { homeCountryCode: string | null; homeCountryConfirmed: boolean } | null,
  asked: [] as string[],
}));
vi.mock("@/components/shell/location-data", () => ({
  readAreaCookie: () => (state.area === null ? null : { country: state.area, id: "x", at: null }),
  useOpenMarkets: () => ({
    markets: state.open.map((code) => ({ code, nameEn: code, anchorId: null })),
    isLoading: state.loading,
  }),
}));
vi.mock("./posting-service", () => ({
  readPlaceFacts: async (ids: string[]) => {
    state.asked.push("invite");
    return ids.map((id) => ({ id, country: state.invite, active: true }));
  },
  readSellerIdentity: async () => {
    state.asked.push("home");
    return state.home;
  },
}));

import { keptMarket, postingMarket, useFormMarket, type PostingMarketSources } from "./form-market";
import type { PlaceSources } from "./place-sources";

const none: PostingMarketSources = {
  place: null,
  chosen: null,
  invite: null,
  last: null,
  area: null,
  guess: null,
  home: null,
};
const OPEN = ["ET", "KE", "US"];

describe("postingMarket: the first source that names a country decides", () => {
  it("FMK-1 the order: the ad's place, the choice, the invite, the last ad, the area, the guess, the home", () => {
    const order = ["place", "chosen", "invite", "last", "area", "guess", "home"] as const;
    for (const [index, first] of order.entries()) {
      const sources = { ...none };
      for (const later of order.slice(index)) sources[later] = later === first ? "KE" : "ET";
      expect(postingMarket(sources, OPEN), first).toEqual({ country: "KE", market: "KE" });
    }
  });

  it("FMK-2 a source whose market is not open is passed over; the ad's own place never is", () => {
    expect(postingMarket({ ...none, last: "SO", guess: "KE" }, OPEN).market).toBe("KE");
    expect(postingMarket({ ...none, place: "SO", area: "KE" }, OPEN)).toEqual({
      country: "SO",
      market: "SO",
    });
    expect(postingMarket({ ...none, area: "SO" }, OPEN)).toEqual({ country: "SO", market: null });
    expect(postingMarket(none, OPEN)).toEqual({ country: null, market: null });
  });
});

describe("useFormMarket: what the wizard follows", () => {
  let lastCountry: string | null = null;
  let guessCountry: string | null = null;
  let lastFails: Error | null = null;
  const sources = (): PlaceSources => ({
    places: {
      ask: async () => {
        state.asked.push("last");
        return {
          place: null,
          failure: lastFails,
          last:
            lastCountry === null
              ? null
              : { country: lastCountry, itemId: "p", placeIds: ["p"], pin: null },
        };
      },
      take: async () => ({ place: null, last: null, failure: null }),
    },
    guess: {
      ask: async () => {
        state.asked.push("guess");
        return { country: guessCountry, regionCode: null, city: null, lat: null, lng: null };
      },
      take: async () => ({ country: null, regionCode: null, city: null, lat: null, lng: null }),
    },
  });
  type Input = Parameters<typeof useFormMarket>[0];
  function form(over: Partial<Input> = {}, ...shown: [page?: string | null]) {
    // Said outright, `undefined` is a page whose market is not known yet.
    const page = shown.length === 0 ? "ET" : shown[0];
    const input: Input = {
      ready: true,
      place: null,
      listingId: null,
      invitePlaceId: null,
      fresh: true,
      sources: sources(),
      ...over,
    };
    return renderHook((props: Partial<Input>) => useFormMarket({ ...input, ...props }), {
      initialProps: {},
      wrapper: ({ children }: { children?: ReactNode }) => (
        <CategoryMarketContext.Provider value={page}>{children}</CategoryMarketContext.Provider>
      ),
    });
  }

  beforeEach(() => {
    Object.assign(state, { loading: false, area: "ET", invite: null, home: null, asked: [] });
    lastCountry = null;
    guessCountry = null;
    lastFails = null;
    window.localStorage.clear();
  });
  afterEach(() => cleanup());

  it("FMK-3 an ad with a place follows it and reads nothing", async () => {
    const hook = form({ place: "KE" });
    expect(hook.result.current).toMatchObject({ market: "KE", settled: true, fixed: true });
    await act(async () => undefined);
    expect(state.asked).toEqual([]);
  });

  it("FMK-4 a new ad shows the page's own market's lists at once and moves to the last ad's country", async () => {
    lastCountry = "KE";
    const hook = form();
    expect(hook.result.current).toMatchObject({ market: "ET", settled: false });
    await waitFor(() => expect(hook.result.current.settled).toBe(true));
    expect(hook.result.current).toMatchObject({ market: "KE", country: "KE", fixed: false });
    expect(state.asked).toEqual(["last"]);
  });

  it("FMK-5 an invite's place outranks the last ad, which is then not read; an edited ad reads neither", async () => {
    state.invite = "US";
    lastCountry = "KE";
    const hook = form({ invitePlaceId: "p1" });
    await waitFor(() => expect(hook.result.current.settled).toBe(true));
    expect(hook.result.current.market).toBe("US");
    expect(state.asked).toEqual(["invite"]);
    state.asked = [];
    const edit = form({ fresh: false, invitePlaceId: "p1" });
    expect(edit.result.current).toMatchObject({ market: "ET", settled: true });
    expect(state.asked).toEqual([]);
  });

  it("FMK-6 the country chosen on the step outranks the rest, is kept with its draft alone, and yields to a place", async () => {
    lastCountry = "KE";
    const hook = form();
    act(() => hook.result.current.choose("US"));
    expect(hook.result.current).toMatchObject({ market: "US", settled: true, chosen: "US" });
    const id = "11111111-1111-4111-8111-111111111111";
    hook.rerender({ listingId: id });
    await waitFor(() => expect(keptMarket(id)).toBe("US"));
    expect(keptMarket("22222222-2222-4222-8222-222222222222")).toBeNull();
    const again = form({ listingId: id });
    expect(again.result.current).toMatchObject({ market: "US", settled: true });
    again.rerender({ listingId: id, place: "ET" });
    expect(again.result.current).toMatchObject({ market: "ET", fixed: true });
  });

  it("FMK-7 with no area and no page market: the connection's guess, then the confirmed home, last", async () => {
    state.area = null;
    guessCountry = "KE";
    const guessed = form({}, null);
    await waitFor(() => expect(guessed.result.current.settled).toBe(true));
    expect(guessed.result.current.market).toBe("KE");
    expect(state.asked).toEqual(["last", "guess"]);
    state.asked = [];
    guessCountry = "SE";
    state.home = { homeCountryCode: "US", homeCountryConfirmed: true };
    const home = form({}, null);
    await waitFor(() => expect(home.result.current.settled).toBe(true));
    expect(home.result.current).toMatchObject({ market: "US", country: "US" });
    expect(state.asked).toEqual(["last", "guess", "home"]);
    state.home = { homeCountryCode: "US", homeCountryConfirmed: false };
    const unconfirmed = form({}, null);
    await waitFor(() => expect(unconfirmed.result.current.settled).toBe(true));
    expect(unconfirmed.result.current).toMatchObject({ market: null, country: null });
  });

  it("FMK-8 nothing is read before the draft and the markets have answered", async () => {
    state.loading = true;
    const hook = form({}, undefined);
    await act(async () => undefined);
    expect(hook.result.current).toMatchObject({ market: undefined, settled: false });
    const early = form({ ready: false });
    await act(async () => undefined);
    expect(early.result.current).toMatchObject({ market: "ET", settled: false });
    expect(state.asked).toEqual([]);
  });

  it("FMK-9 a last ad that cannot be read names no country, is said, and Retry reads it again", async () => {
    lastFails = new TypeError("Failed to fetch");
    const hook = form();
    await waitFor(() => expect(hook.result.current.settled).toBe(true));
    expect(hook.result.current).toMatchObject({ market: "ET", failure: lastFails });
    lastFails = null;
    lastCountry = "KE";
    act(() => hook.result.current.retry());
    await waitFor(() => expect(hook.result.current.market).toBe("KE"));
    expect(hook.result.current.failure).toBeNull();
    expect(state.asked).toEqual(["last", "last"]);
  });
});
