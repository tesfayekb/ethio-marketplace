import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import { act, cleanup, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { ReaderError } from "@/lib/reader-failure";
import { StepPricing, type PricingValues } from "./step-pricing";
import type { CategoryFacts } from "./types";

/** INC-1257 — the hints the price step's currency chain reads, and the failure of the first. */
const hints = vi.hoisted(() => ({
  last: null as string | null,
  lastFailure: null as Error | null,
  home: null as string | null,
  homeFailure: new Error("unset") as Error,
  currencies: {
    currencies: [],
    isLoading: false,
    failed: false,
    failure: null,
    retry: () => {},
  } as {
    currencies: never[];
    isLoading: boolean;
    failed: boolean;
    failure: unknown;
    retry: () => void;
  },
}));

const words = vi.hoisted(() => ({ real: false, amharic: false }));
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => (words.real ? (ownValue(words.amharic ? am : en, key) ?? key) : key),
      words.amharic ? "am" : "en",
    ),
    language: words.amharic ? "am" : "en",
    entities: {},
  }),
}));
vi.mock("./pricing-data", async (original) => ({
  ...(await original<typeof import("./pricing-data")>()),
  useCurrencies: () => hints.currencies,
  useSellerHome: () => ({ home: null }),
  useMarketCurrencies: () => ({ markets: [] }),
  readGuessCurrency: async () => "ETB",
  readSellerHome: async () => {
    throw hints.homeFailure;
  },
  readLastListingCurrency: async () => {
    if (hints.lastFailure !== null) throw hints.lastFailure;
    return hints.last;
  },
}));

const FACTS: CategoryFacts = {
  id: "c-1",
  slug: "e2e-c-1",
  nameEn: "c-1",
  priceEnabled: true,
  defaultPricePeriod: "once",
  pricePeriodLocked: false,
  expiryDays: null,
  capabilities: [],
  deal: { basis: [], size: [], quantity: [], terms: [] },
};

const VALUES: PricingValues = {
  priceMode: "fixed",
  priceAmount: null,
  priceCurrency: null,
  pricePeriod: "once",
  priceBp: null,
  priceNegotiable: false,
  posterExpiresAt: "",
};

/** INC-1263 — a failed home read is no hint: one line, and the chain goes on to the guess. */
describe("StepPricing — a failed home read is no hint (INC-1263)", () => {
  it("HSR-3 the failed home read writes one line and the currency comes from the guess", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    hints.homeFailure = new ReaderError({ class: "server", status: 503, message: "Unavailable" });
    const onChange = vi.fn();
    try {
      await act(async () => {
        render(<StepPricing facts={FACTS} values={VALUES} refusals={[]} onChange={onChange} />);
      });
      await vi.waitFor(() =>
        expect(onChange).toHaveBeenCalledWith({ priceCurrency: "ETB" }, false),
      );
      expect(
        logged.mock.calls.filter(([line]) => String(line).startsWith("[client-error]")),
      ).toEqual([["[client-error] seller home", "server"]]);
    } finally {
      logged.mockRestore();
      cleanup();
    }
  });
});
