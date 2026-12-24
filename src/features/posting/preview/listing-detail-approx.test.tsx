import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { moneyText } from "@/lib/format";
import type { RatesAnswer } from "@/lib/schemas/find-reads";

import { ListingDetail, type ListingDetailView } from "./listing-detail";

/**
 * L5A2 (ruling 4) — APX-1 and APX-6: the button under an ad's price, as the ad's detail draws it
 * on every mount. The detail and the on-demand part are the real ones; the seams are the shell's
 * context (the viewing market's currency) and the rates' reader. The currencies are ISO 4217's
 * test codes: no currency, market or language is the rule here.
 */
const site = vi.hoisted(() => ({ language: "en" }));
const shell = vi.hoisted(() => ({ value: { marketCurrency: "XXA" as string | null } }));
const reads = vi.hoisted(() => ({ rates: vi.fn() }));
const part = vi.hoisted(() => ({ asked: 0 }));

vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useI18n: () => ({
      ...i18nStandIn(site.language === "am" ? AM : EN, site.language),
      entities: { map: {}, lang: site.language },
    }),
  };
});
vi.mock("@/components/shell-context", () => ({ useShell: () => shell.value }));
vi.mock("@/components/shell/location-data", async (original) => ({
  ...(await original<typeof import("@/components/shell/location-data")>()),
  useCountryTree: vi.fn(() => ({ loadedCountry: null, nodes: [] })),
}));
vi.mock("../catalog-scope", () => ({
  useCatalogScope: () => ({ country: "country", categoryPath: () => null, moveTo: null }),
}));
vi.mock("../use-photo-links", () => ({ usePhotoLinks: () => ({}) }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: Record<string, unknown>) => (
    <a href={String(to)} {...rest}>
      {children as never}
    </a>
  ),
}));
vi.mock("../map/map-preview", () => ({ MapPreview: () => null }));
vi.mock("../map/map-large", () => ({ MapLarge: () => null }));
vi.mock("@/features/feed/find-reads", async (original) => ({
  ...(await original<typeof import("@/features/feed/find-reads")>()),
  readRates: reads.rates,
}));
// The on-demand part itself, counted when its module is first asked for.
vi.mock("@/features/ad-page/approx-price", async (original) => {
  part.asked += 1;
  return await original<typeof import("@/features/ad-page/approx-price")>();
});

const DAY_MS = 86_400_000;
const day = (ago: number) => new Date(Date.now() - ago * DAY_MS).toISOString().slice(0, 10);
const FRESH: RatesAnswer = { day: day(1), rates: { XTS: 2, XXA: 115 } };

const AD: ListingDetailView = {
  tier: null,
  look: null,
  actor: "buyer",
  title: "Scratch ad",
  description: "",
  priceMode: "fixed",
  priceAmount: 100,
  priceCurrency: "XTS",
  pricePeriod: null,
  attributes: {},
  definitions: [],
  attributeOptions: {},
  photos: [],
  illustrationUrl: null,
  coverage: [],
  country: null,
  contactPref: {},
  sellerAlias: null,
  sellerBusinessName: null,
};
const settle = async () => {
  await act(async () => {
    await new Promise((done) => setTimeout(done, 0));
  });
  await act(async () => {});
};
const button = () => screen.queryByTestId("listing-detail-approx-button");

beforeEach(() => {
  site.language = "en";
  shell.value.marketCurrency = "XXA";
  reads.rates.mockReset().mockResolvedValue(FRESH);
});

describe("the approximate price's button under an ad's price (L5A2, ruling 4)", () => {
  it("APX-6 no button for an ad priced in the viewing market's own currency (in any letter case), with no market chosen, or with no fixed amount: free, on request, a commission, an amount or a currency missing uf:S2.33", () => {
    const none = (view: Partial<ListingDetailView>, market: string | null = "XXA") => {
      shell.value.marketCurrency = market;
      const drawn = render(<ListingDetail {...AD} {...view} />);
      expect(screen.getByTestId("listing-detail-price")).toBeInTheDocument();
      expect(button()).toBeNull();
      expect(screen.queryByTestId("listing-detail-approx")).toBeNull();
      drawn.unmount();
    };
    none({ priceCurrency: "XXA" });
    none({ priceCurrency: "xxa" });
    none({}, null);
    none({ priceMode: "free", priceAmount: null, priceCurrency: null });
    none({ priceMode: "contact", priceAmount: null, priceCurrency: null });
    none({ priceMode: "commission", priceAmount: null, priceCurrency: null, priceBp: 250 });
    none({ priceAmount: null });
    none({ priceCurrency: null });
    expect(reads.rates).not.toHaveBeenCalled();
  });

  it("APX-1 an ad priced in another currency draws the button alone under its price, in both languages, for every actor, and asks for nothing; a press brings the part, reads the rates once and draws the amount in the market's currency; a second press takes it away uf:S2.33 uf:S2.34", async () => {
    for (const actor of ["owner", "staff"] as const) {
      const other = render(<ListingDetail {...AD} actor={actor} />);
      expect(button()).toHaveTextContent(en["price.approx.button"]);
      other.unmount();
    }
    site.language = "am";
    const amharic = render(<ListingDetail {...AD} />);
    expect(button()).toHaveTextContent(am["price.approx.button"]);
    amharic.unmount();
    site.language = "en";

    render(<ListingDetail {...AD} />);
    const row = screen.getByTestId("listing-detail-approx");
    const press = screen.getByRole("button", { name: "≈ other currencies" });
    // Under the price, in a row of its own, and nothing but the button in it.
    expect(
      screen.getByTestId("listing-detail-price").compareDocumentPosition(row) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(row.children).toHaveLength(1);
    expect(press).toHaveAttribute("aria-expanded", "false");
    expect(press).toBeEnabled();
    await settle();
    expect(part.asked).toBe(0);
    expect(reads.rates).not.toHaveBeenCalled();

    press.focus();
    fireEvent.click(press);
    expect(press).toHaveAttribute("aria-expanded", "true");
    // The line's place is held, empty, while the part is on its way.
    expect(screen.getByTestId("held-line")).toBeEmptyDOMElement();
    await waitFor(() => expect(reads.rates).toHaveBeenCalledTimes(1));
    await settle();
    expect(part.asked).toBe(1);
    expect(screen.queryByTestId("held-line")).toBeNull();
    expect(screen.getByTestId("approx-price-amount").textContent).toBe(
      `≈ ${moneyText(5750, "XXA", "en")}`,
    );
    expect(row).toContainElement(screen.getByTestId("approx-price"));
    expect(screen.getByTestId("listing-detail-approx-button")).toBe(press);

    fireEvent.click(press);
    expect(press).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("approx-price")).toBeNull();
  });

  it("APX-4b when the rates cannot work the amount out the button turns disabled and is described by the part's one line uf:S2.36", async () => {
    reads.rates.mockResolvedValue({ day: day(1), rates: { XXA: 115 } });
    render(<ListingDetail {...AD} />);
    const press = screen.getByRole("button", { name: en["price.approx.button"] });
    fireEvent.click(press);
    await waitFor(() => expect(press).toBeDisabled());
    const line = screen.getByTestId("approx-price-unavailable");
    expect(line.textContent).toBe(en["failure.refused"]);
    expect(press).toHaveAttribute("aria-describedby", line.id);
    expect(screen.queryByTestId("approx-price")).toBeNull();
  });
});
