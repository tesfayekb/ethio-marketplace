import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const mySaved = vi.hoisted(() => vi.fn());
const units = vi.hoisted(() => ({ asked: [] as boolean[] }));
const download = vi.hoisted(() => ({ fails: false }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(language.value === "am" ? am : en, key),
      language.value,
    ),
    language: language.value,
    entities: { map: {}, lang: language.value },
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    children,
    ...rest
  }: {
    to: string;
    params?: { slug?: string };
    children: ReactNode;
  }) => (
    <a href={params?.slug === undefined ? to : to.replace("$slug", params.slug)} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/ad-page/save", () => ({ mySaved }));
// The read's code is fetched on demand: the real loader, whose download fails when a test says so.
vi.mock("@/lib/load-once", async (original) => {
  const real = await original<typeof import("@/lib/load-once")>();
  return {
    ...real,
    loadOnce: <T,>(fetchModule: () => Promise<T>) =>
      real.loadOnce(() =>
        download.fails ? Promise.reject(new Error("chunk 404")) : fetchModule(),
      ),
  };
});

vi.mock("@/features/posting/use-price-unit-labels", () => ({
  usePriceUnitLabels: (enabled: boolean) => {
    units.asked.push(enabled);
    return enabled ? { bag: { en: "Per Bag", am: "በከረጢት" } } : null;
  },
}));

import { canonicalSegment } from "@/features/ad-page/address";
import { NEWEST_SAVED, SavedNewest } from "./saved-newest";

const ad = (id: string, title: string, over: Record<string, unknown> = {}) => ({
  id,
  publicId: `pub${id}abcdefg`,
  title,
  coverPhotoId: null,
  priceMode: "fixed",
  priceAmount: 567,
  priceCurrency: "USD",
  pricePeriod: null,
  priceBp: null,
  priceUnit: null,
  priceUnitText: null,
  savedPrice: null,
  note: null,
  savedAt: "2027-01-01T10:00:00Z",
  available: true,
  ...over,
});
const gone = { id: "gone", publicId: null, savedAt: "2026-12-30T10:00:00Z", available: false };

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SavedNewest />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  language.value = "en";
  mySaved.mockReset();
  units.asked = [];
  download.fails = false;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("the Account overview's Saved card", () => {
  it("AOS-1 the card draws loading, its failed read, and Retry reads again to the empty words uf:S11.18", async () => {
    mySaved
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValueOnce({ cards: [], next: null });
    draw();
    expect(screen.getByRole("status")).toHaveTextContent(en["common.loading"]);
    const failure = await screen.findByTestId("account-saved-failed");
    expect(failure).toHaveTextContent(en["account.saved.failed"]);
    await waitFor(() => expect(failure).toHaveAttribute("data-failure-class", "server 503"));
    expect(screen.queryByTestId("account-saved-empty")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("account-saved-empty")).toHaveTextContent(
      en["account.overview.nothingSaved"],
    );
    expect(mySaved).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("account-saved-newest")).toBeNull();
  });

  it("AOS-2 a person with saved ads sees the newest three, each name opening its ad, and never the empty words uf:S11.19", async () => {
    mySaved.mockResolvedValue({
      cards: [ad("a", "Audi A4 2026"), ad("b", "Apple iPad Air"), ad("c", "Canon DSLR Camera")],
      next: "more",
    });
    draw();
    await waitFor(() => expect(screen.getAllByTestId("account-saved-item")).toHaveLength(3));
    expect(NEWEST_SAVED).toBe(3);
    expect(mySaved).toHaveBeenCalledWith(null, NEWEST_SAVED);
    const links = screen.getAllByTestId("account-saved-link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Audi A4 2026",
      "Apple iPad Air",
      "Canon DSLR Camera",
    ]);
    expect(links[0]).toHaveAttribute(
      "href",
      `/l/${canonicalSegment("Audi A4 2026", "pubaabcdefg")}`,
    );
    expect(screen.queryByTestId("account-saved-empty")).toBeNull();
    expect(document.body.textContent).not.toContain(en["account.overview.nothingSaved"]);
  });

  it("AOS-3 each ad's price is the one price line's: its amount and currency, its unit, and the words of a price on request uf:S11.19", async () => {
    mySaved.mockResolvedValue({
      cards: [
        ad("a", "Audi A4 2026"),
        ad("b", "Poultry Layers Feed", {
          priceAmount: 54,
          priceCurrency: "ETB",
          priceUnit: "bag",
        }),
        ad("c", "Driver Hire Service", { priceMode: "contact", priceAmount: null }),
      ],
      next: null,
    });
    draw();
    await waitFor(() => expect(screen.getAllByTestId("account-saved-price")).toHaveLength(3));
    const prices = screen.getAllByTestId("account-saved-price").map((price) => price.textContent);
    expect(prices[0]).toContain("567");
    expect(prices[0]).toContain("USD");
    expect(prices[1]).toContain("54");
    expect(prices[1]).toContain("Bag");
    expect(prices[2]).toBe(en["price.contact"]);
    // The unit words are asked for only by the ad that holds a unit.
    expect(units.asked.filter(Boolean)).not.toHaveLength(0);
    expect(units.asked.filter((asked) => !asked)).not.toHaveLength(0);
  });

  it("AOS-4 a saved ad that is no longer available says so, with no link uf:S11.19", async () => {
    mySaved.mockResolvedValue({ cards: [ad("a", "Audi A4 2026"), gone], next: null });
    draw();
    expect(await screen.findByTestId("account-saved-unavailable")).toHaveTextContent(
      en["account.saved.unavailable"],
    );
    const items = screen.getAllByTestId("account-saved-item");
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveAttribute("data-available", "false");
    expect(screen.getAllByTestId("account-saved-link")).toHaveLength(1);
  });

  it("AOS-5 the way to Saved is there in every state: loading, failed, empty and with ads uf:S11.20", async () => {
    mySaved.mockRejectedValueOnce(readFailed("route 503", 503));
    const first = draw();
    expect(screen.getByTestId("account-open-saved")).toHaveAttribute("href", "/account/saved");
    await screen.findByTestId("account-saved-failed");
    expect(screen.getByTestId("account-open-saved")).toHaveTextContent(en["nav.saved"]);
    first.unmount();
    mySaved.mockResolvedValueOnce({ cards: [], next: null });
    const second = draw();
    await screen.findByTestId("account-saved-empty");
    expect(screen.getByTestId("account-open-saved")).toHaveAttribute("href", "/account/saved");
    second.unmount();
    mySaved.mockResolvedValueOnce({ cards: [ad("a", "Audi A4 2026")], next: null });
    draw();
    await screen.findByTestId("account-saved-item");
    expect(screen.getByTestId("account-open-saved")).toHaveAttribute("href", "/account/saved");
  });

  it("AOS-7 when the read's code cannot be downloaded the card says so with Refresh, asks nothing, and keeps the way to Saved uf:S11.22", async () => {
    download.fails = true;
    // A fresh copy of the card, whose loader has fetched nothing yet.
    vi.resetModules();
    const { SavedNewest: Fresh } = await import("./saved-newest");
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <Fresh />
      </QueryClientProvider>,
    );
    const failed = await screen.findByTestId("account-saved-no-code");
    expect(failed).toHaveTextContent(en["common.loadFailed"]);
    expect(screen.getByTestId("account-saved-refresh")).toBeInTheDocument();
    expect(mySaved).not.toHaveBeenCalled();
    expect(screen.queryByTestId("account-saved-empty")).toBeNull();
    expect(screen.queryByTestId("account-saved-failed")).toBeNull();
    expect(screen.getByTestId("account-open-saved")).toHaveAttribute("href", "/account/saved");
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining(
        "[client-error] the saved ads of the account overview failed to load",
      ),
    );
  });

  it("AOS-6 the card's own words are the Amharic catalogue's uf:S11.21", async () => {
    language.value = "am";
    mySaved.mockRejectedValueOnce(readFailed("route 503", 503));
    const first = draw();
    expect(await screen.findByTestId("account-saved-failed")).toHaveTextContent(
      am["account.saved.failed"],
    );
    for (const key of ["account.saved.failed", "common.retry", "nav.saved"] as const) {
      expect(document.body.textContent).toContain(am[key]);
      if (am[key] !== en[key]) expect(document.body.textContent).not.toContain(en[key]);
    }
    first.unmount();
    mySaved.mockResolvedValueOnce({ cards: [gone], next: null });
    const second = draw();
    expect(await screen.findByTestId("account-saved-unavailable")).toHaveTextContent(
      am["account.saved.unavailable"],
    );
    second.unmount();
    mySaved.mockResolvedValueOnce({ cards: [], next: null });
    draw();
    expect(await screen.findByTestId("account-saved-empty")).toHaveTextContent(
      am["account.overview.nothingSaved"],
    );
  });
});
