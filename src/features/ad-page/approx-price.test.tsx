import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { loadFailureReader } from "@/components/shell/failure-reason";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { formatDate, moneyText } from "@/lib/format";
import { routeFailure, type RouteAnswer } from "@/lib/route-client";
import type { RatesAnswer } from "@/lib/schemas/find-reads";
import { failureReasonOf } from "@/test/failure-reason";

/**
 * L5A2 (ruling 4) — APX-2…APX-5: the approximate price's on-demand part (approx-price.tsx). The
 * rates' reader is stood in; the words are the real catalogues. The currencies are ISO 4217's
 * test codes: no currency is the rule here. APX-1 and APX-6 (the button under the ad's price)
 * are the detail's, in src/features/posting/preview/listing-detail-approx.test.tsx.
 */
const site = vi.hoisted(() => ({ language: "en" }));
const reads = vi.hoisted(() => ({ rates: vi.fn() }));
vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useI18n: () => ({ ...i18nStandIn(site.language === "am" ? AM : EN, site.language) }),
  };
});
vi.mock("@/features/feed/find-reads", async (original) => ({
  ...(await original<typeof import("@/features/feed/find-reads")>()),
  readRates: reads.rates,
}));

const { ApproxPrice } = await import("./approx-price");
const { approxAmount } = await import("./approx-amount");

const DAY_MS = 86_400_000;
const day = (ago: number) => new Date(Date.now() - ago * DAY_MS).toISOString().slice(0, 10);
/** One reference unit is 2 XTS and 115 XXA: 1 XTS is 57.5 XXA. */
const FRESH: RatesAnswer = { day: day(1), rates: { XTS: 2, XXA: 115 } };
const unavailable = vi.fn();

function Part({ amount = 100, currency = "XTS", market = "XXA" }) {
  return (
    <ApproxPrice
      amount={amount}
      currency={currency}
      market={market}
      describes="scratch-describes"
      onUnavailable={unavailable}
    />
  );
}
const settle = async () => {
  await act(async () => {
    await new Promise((done) => setTimeout(done, 0));
  });
};
function answered(status: number): RouteAnswer {
  return {
    kind: "answered",
    status,
    ok: false,
    payload: null,
    error: "scratch",
    detail: null,
    headers: new Headers(),
    bytes: null,
  };
}

beforeAll(async () => {
  await loadFailureReader();
});
beforeEach(() => {
  site.language = "en";
  unavailable.mockReset();
  reads.rates.mockReset().mockResolvedValue(FRESH);
});

describe("the approximate price (L5A2, ruling 4)", () => {
  it("APX-2 the amount is drawn in the viewing market's currency by the one money formatter, with the rates' day by the one date formatter, in both languages; while the rates are read its line waits uf:S2.34", async () => {
    const view = render(<Part />);
    expect(screen.getByTestId("approx-price-loading")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByTestId("approx-price")).toBeNull();
    await settle();
    expect(reads.rates).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("approx-price-amount").textContent).toBe(
      `≈ ${moneyText(5750, "XXA", "en")}`,
    );
    expect(screen.getByTestId("approx-price-rate").textContent).toBe(
      `rate of ${formatDate("day", FRESH.day ?? "", "en")}`,
    );
    expect(unavailable).not.toHaveBeenCalled();
    view.unmount();
    site.language = "am";
    render(<Part amount={3} />);
    await settle();
    expect(screen.getByTestId("approx-price-amount").textContent).toBe(
      am["price.approx.amount"].replace("{amount}", moneyText(172.5, "XXA", "am")),
    );
    expect(screen.getByTestId("approx-price-rate").textContent).toBe(
      am["price.approx.rate"].replace("{date}", formatDate("day", FRESH.day ?? "", "am")),
    );
  });

  it("APX-3 the conversion goes through the rates' reference by both currencies' rates, to the hundredth, and says nothing when the rates are old, have no day or hold no rate for either currency", () => {
    const now = Date.now();
    expect(approxAmount(FRESH, 100, "XTS", "XXA", now)).toBe(5750);
    expect(approxAmount(FRESH, 5750, "XXA", "XTS", now)).toBe(100);
    expect(approxAmount(FRESH, 1, "XXA", "XTS", now)).toBe(0.02);
    expect(approxAmount({ ...FRESH, day: day(9) }, 100, "XTS", "XXA", now)).toBeNull();
    expect(approxAmount({ ...FRESH, day: null }, 100, "XTS", "XXA", now)).toBeNull();
    expect(approxAmount({ day: day(1), rates: { XTS: 2 } }, 100, "XTS", "XXA", now)).toBeNull();
    expect(approxAmount({ day: day(1), rates: { XXA: 115 } }, 100, "XTS", "XXA", now)).toBeNull();
    expect(approxAmount({ day: null, rates: {} }, 100, "XTS", "XXA", now)).toBeNull();
  });

  it("APX-4 rates that are old, have no day, or hold no rate for the ad's currency, the market's or any: no amount is drawn, the button is told once, and the one line that describes it says the failure notice's words for what could not be done, in both languages uf:S2.36", async () => {
    const cases: RatesAnswer[] = [
      { day: day(9), rates: { XTS: 2, XXA: 115 } },
      { day: null, rates: { XTS: 2, XXA: 115 } },
      { day: day(1), rates: { XXA: 115 } },
      { day: day(1), rates: { XTS: 2 } },
      { day: null, rates: {} },
    ];
    for (const rates of cases) {
      unavailable.mockReset();
      site.language = "en";
      reads.rates.mockResolvedValue(rates);
      const view = render(<Part />);
      await settle();
      expect(screen.queryByTestId("approx-price")).toBeNull();
      expect(screen.queryByRole("alert")).toBeNull();
      const line = screen.getByTestId("approx-price-unavailable");
      expect(line).toHaveAttribute("id", "scratch-describes");
      expect(line.textContent).toBe(en["failure.refused"]);
      expect(unavailable).toHaveBeenCalledTimes(1);
      view.unmount();
      site.language = "am";
      const amharic = render(<Part />);
      await settle();
      expect(screen.getByTestId("approx-price-unavailable").textContent).toBe(
        am["failure.refused"],
      );
      amharic.unmount();
    }
  });

  it("APX-5 a failed read says We couldn't load the rates in the one failure notice, with the reason's own words and Retry; Retry reads again and draws the amount uf:S2.35", async () => {
    reads.rates.mockRejectedValueOnce(await routeFailure(answered(500)));
    render(<Part />);
    await settle();
    const notice = await screen.findByTestId("approx-price-failed");
    expect(notice).toHaveAttribute("role", "alert");
    expect(await failureReasonOf(notice)).toBe("server");
    expect(notice).toHaveTextContent(en["price.approx.failed"]);
    expect(notice).toHaveTextContent(en["failure.server"]);
    expect(unavailable).not.toHaveBeenCalled();
    expect(screen.queryByTestId("approx-price")).toBeNull();
    fireEvent.click(within(notice).getByRole("button", { name: en["common.retry"] }));
    await settle();
    expect(reads.rates).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("approx-price-failed")).toBeNull();
    expect(screen.getByTestId("approx-price-amount").textContent).toBe(
      `≈ ${moneyText(5750, "XXA", "en")}`,
    );
  });
});
