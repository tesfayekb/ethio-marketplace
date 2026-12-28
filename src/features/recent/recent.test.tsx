import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { i18nStandIn } from "@/test/i18n-stand-in";

import { RecentPlace } from "./recent-place";
import { forgetAds, recentAds, rememberAd } from "./recent-store";

/** Stage 5 (L5C) — RCA-1 to RCA-5: the ads a device opened, their row and its Clear. */

const read = vi.hoisted(() => ({ route: vi.fn() }));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: read.route,
}));
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));
vi.mock("@/lib/use-near-viewport", () => ({ useNearViewport: () => true }));
vi.mock("@/features/feed/use-card-photos", () => ({ useCardPhotos: () => () => null }));
vi.mock("@/features/feed/feed-page", async (original) => ({
  ...(await original<typeof import("@/features/feed/feed-page")>()),
  levelsOf: () => [],
  parseCard: (card: unknown) => card,
}));
vi.mock("@/components/marketplace/listing-card", () => ({
  ListingCard: ({ listing }: { listing: { id: string } }) => (
    <div data-testid="listing-card">{listing.id}</div>
  ),
}));

const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const ids = Array.from({ length: 31 }, (_, at) =>
  `recentad${"xy"[at % 2]}${LETTERS[at]}`.replace("i", "j").replace("l", "m"),
);
const [one, two, three] = ids as [string, string, string];
const cards = (...found: string[]) => ({
  kind: "answered",
  ok: true,
  payload: { cards: found.map((id) => ({ id })), levels: [] },
});
const shown = () => screen.queryAllByTestId("listing-card").map((card) => card.textContent);

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
});

describe("Recently viewed (lane L5C)", () => {
  it("RCA-1 the newest comes first, an ad stands once, thirty are kept, and what is no id is dropped", () => {
    for (const id of ids) rememberAd(id);
    rememberAd(three);
    expect(recentAds()).toHaveLength(30);
    expect(recentAds().slice(0, 2)).toEqual([three, ids[30]]);
    expect(recentAds()).not.toContain(one);
    rememberAd("not an id");
    expect(recentAds()[0]).toBe(three);
    for (const odd of ["{", '{"a":1}', `[4,null,"<b>","${two}"]`]) {
      window.localStorage.setItem("ethio.recent", odd);
      expect(recentAds()).toEqual(odd.includes(two) ? [two] : []);
    }
    forgetAds();
    expect(recentAds()).toEqual([]);
  });

  it("RCA-2 a device that remembers nothing asks nothing and draws nothing", async () => {
    render(<RecentPlace />);
    await new Promise((done) => setTimeout(done, 20));
    expect(read.route).not.toHaveBeenCalled();
    expect(screen.queryByTestId("recent-anchor")).toBeNull();
  });

  it("RCA-3 an open ad is remembered and left out of its own row; the ids alone are sent", async () => {
    rememberAd(one);
    rememberAd(two);
    read.route.mockResolvedValue(cards(two, one));
    render(<RecentPlace seen={three} />);
    await waitFor(() => expect(shown()).toEqual([two, one]));
    expect(read.route.mock.calls).toEqual([
      [`/api/feed/cards?ids=${two},${one}`, { auth: "none" }],
    ]);
    expect(recentAds()).toEqual([three, two, one]);
  });

  it("RCA-4 Clear empties the row and the device's list", async () => {
    rememberAd(one);
    read.route.mockResolvedValue(cards(one));
    render(<RecentPlace />);
    fireEvent.click(await screen.findByTestId("recent-clear"));
    expect(screen.queryByTestId("recent-ads")).toBeNull();
    expect(recentAds()).toEqual([]);
  });

  it("RCA-5 a read that fails draws nothing and says one console line; storage that refuses breaks nothing", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    rememberAd(one);
    read.route.mockResolvedValue({ kind: "answered", ok: true, payload: { cards: "x" } });
    render(<RecentPlace />);
    await waitFor(() => expect(said).toHaveBeenCalledWith("[recent-ads] cards", expect.anything()));
    expect(screen.queryByTestId("recent-ads")).toBeNull();
    const held = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(recentAds()).toEqual([]);
    expect(() => rememberAd(two)).not.toThrow();
    held.mockRestore();
    said.mockRestore();
  });
});
