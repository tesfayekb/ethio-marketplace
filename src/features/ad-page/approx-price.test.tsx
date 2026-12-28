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
 * L5A2 (rulings 4 and 5) — APX-2…APX-5 and APX-7: the approximate price's part (approx-price.tsx),
 * its button and its line. The rates' reader is stood in, as are the shell's context (the viewing
 * market's currency) and the on-demand loader's download; the words are the real catalogues. The
 * currencies are ISO 4217's test codes: no currency is the rule here. APX-1 and APX-6 (the part
 * under the ad's price) are the detail's, in
 * src/features/posting/preview/listing-detail-approx.test.tsx.
 */
const site = vi.hoisted(() => ({ language: "en", download: "ok" as "ok" | "fails" }));
const shell = vi.hoisted(() => ({ value: { marketCurrency: "XXA" as string | null } }));
const reads = vi.hoisted(() => ({ rates: vi.fn() }));
const told = vi.hoisted(() => ({ report: vi.fn() }));
vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useI18n: () => ({ ...i18nStandIn(site.language === "am" ? AM : EN, site.language) }),
  };
});
vi.mock("@/components/shell-context", () => ({ useShell: () => shell.value }));
vi.mock("@/features/feed/find-reads", async (original) => ({
  ...(await original<typeof import("@/features/feed/find-reads")>()),
  readRates: reads.rates,
}));
// The reader's download: the real one, or one that fails as a module the browser cannot fetch.
vi.mock("@/lib/load-once", async (original) => {
  const real = await original<typeof import("@/lib/load-once")>();
  return {
    ...real,
    loadOnce: <T,>(fetchModule: () => Promise<T>) => {
      const once = real.loadOnce(fetchModule);
      return {
        ready: once.ready,
        load: () =>
          site.download === "fails" ? Promise.reject(new Error("scratch")) : once.load(),
      };
    },
  };
});
vi.mock("@/lib/on-demand-failure", async (original) => ({
  ...(await original<typeof import("@/lib/on-demand-failure")>()),
  reportOnDemandFailure: told.report,
}));

const { ApproxPrice } = await import("./approx-price");
const { approxAmount } = await import("./approx-amount");
const { rateOf, ratesState, RATES_STALE_DAYS } = await import("@/features/feed/find-reads");
const READERS = { rateOf, ratesState };

const DAY_MS = 86_400_000;
const day = (ago: number) => new Date(Date.now() - ago * DAY_MS).toISOString().slice(0, 10);
/** One reference unit is 2 XTS and 115 XXA: 1 XTS is 57.5 XXA. */
const FRESH: RatesAnswer = { day: day(1), rates: { XTS: 2, XXA: 115 } };
const OLD = day(RATES_STALE_DAYS + 2);

function Part({ amount = 100, currency = "XTS" }) {
  return <ApproxPrice amount={amount} currency={currency} />;
}
const settle = async () => {
  await act(async () => {
    await new Promise((done) => setTimeout(done, 0));
  });
  await act(async () => {});
};
const button = () => screen.getByTestId("listing-detail-approx-button");
const line = () => screen.getByTestId("approx-price-line");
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
  site.download = "ok";
  shell.value.marketCurrency = "XXA";
  told.report.mockReset();
  reads.rates.mockReset().mockResolvedValue(FRESH);
});

describe("the approximate price (L5A2, rulings 4 and 5)", () => {
  it("APX-2 a press reads the rates once and draws the amount in the viewing market's currency by the one money formatter, with the rates' day by the one date formatter, in both languages; while the rates are read the button is busy and its line's place stays empty uf:S2.34", async () => {
    const view = render(<Part />);
    expect(line()).toBeEmptyDOMElement();
    expect(reads.rates).not.toHaveBeenCalled();
    fireEvent.click(button());
    expect(button()).toHaveAttribute("aria-busy", "true");
    expect(button()).toHaveAttribute("aria-expanded", "true");
    expect(line()).toBeEmptyDOMElement();
    await settle();
    expect(reads.rates).toHaveBeenCalledTimes(1);
    expect(button()).not.toHaveAttribute("aria-busy");
    expect(screen.getByTestId("approx-price-amount").textContent).toBe(
      `≈ ${moneyText(5750, "XXA", "en")}`,
    );
    expect(screen.getByTestId("approx-price-rate").textContent).toBe(
      `official rate, ${formatDate("day", FRESH.day ?? "", "en")}`,
    );
    expect(line()).toContainElement(screen.getByTestId("approx-price"));
    expect(button()).toBeEnabled();
    view.unmount();
    site.language = "am";
    render(<Part amount={3} />);
    fireEvent.click(button());
    await settle();
    expect(screen.getByTestId("approx-price-amount").textContent).toBe(
      am["price.approx.amount"].replace("{amount}", moneyText(172.5, "XXA", "am")),
    );
    expect(screen.getByTestId("approx-price-rate").textContent).toBe(
      am["price.approx.rate"].replace("{date}", formatDate("day", FRESH.day ?? "", "am")),
    );
  });

  it("APX-3 the conversion goes through the rates' reference by both currencies' rates, to the hundredth, and says nothing when the rates are older than the reads' own limit, have no day or hold no rate for either currency", () => {
    const now = Date.now();
    expect(approxAmount(READERS, FRESH, 100, "XTS", "XXA", now)).toBe(5750);
    expect(approxAmount(READERS, FRESH, 5750, "XXA", "XTS", now)).toBe(100);
    expect(approxAmount(READERS, FRESH, 1, "XXA", "XTS", now)).toBe(0.02);
    expect(approxAmount(READERS, { ...FRESH, day: OLD }, 100, "XTS", "XXA", now)).toBeNull();
    expect(approxAmount(READERS, { ...FRESH, day: null }, 100, "XTS", "XXA", now)).toBeNull();
    expect(
      approxAmount(READERS, { day: day(1), rates: { XTS: 2 } }, 100, "XTS", "XXA", now),
    ).toBeNull();
    expect(
      approxAmount(READERS, { day: day(1), rates: { XXA: 115 } }, 100, "XTS", "XXA", now),
    ).toBeNull();
    expect(approxAmount(READERS, { day: null, rates: {} }, 100, "XTS", "XXA", now)).toBeNull();
  });

  it("APX-4 rates older than the reads' own limit, with no day, or with no rate for the ad's currency, the market's or any: no amount is drawn, the button turns disabled and the line that describes it says No rate for this currency today, never the general refusal, in both languages uf:S2.36", async () => {
    const cases: RatesAnswer[] = [
      { day: OLD, rates: { XTS: 2, XXA: 115 } },
      { day: null, rates: { XTS: 2, XXA: 115 } },
      { day: day(1), rates: { XXA: 115 } },
      { day: day(1), rates: { XTS: 2 } },
      { day: null, rates: {} },
    ];
    expect(en["price.approx.none"]).toBe("No rate for this currency today.");
    for (const rates of cases) {
      for (const [language, words] of [
        ["en", en],
        ["am", am],
      ] as const) {
        site.language = language;
        reads.rates.mockResolvedValue(rates);
        const view = render(<Part />);
        fireEvent.click(button());
        await settle();
        expect(screen.queryByTestId("approx-price")).toBeNull();
        expect(screen.queryByRole("alert")).toBeNull();
        const said = screen.getByTestId("approx-price-unavailable");
        expect(said.textContent).toBe(words["price.approx.none"]);
        expect(said.textContent).not.toBe(words["failure.refused"]);
        expect(line()).toContainElement(said);
        expect(button()).toBeDisabled();
        expect(button()).toHaveAttribute("aria-describedby", said.id);
        view.unmount();
      }
    }
  });

  it("APX-5 a failed read says We couldn't load the rates in the one failure notice, with the reason's own words and Retry; Retry reads again and draws the amount uf:S2.35", async () => {
    reads.rates.mockRejectedValueOnce(await routeFailure(answered(500)));
    render(<Part />);
    fireEvent.click(button());
    await settle();
    const notice = await screen.findByTestId("approx-price-failed");
    expect(notice).toHaveAttribute("role", "alert");
    expect(await failureReasonOf(notice)).toBe("server");
    expect(notice).toHaveTextContent(en["price.approx.failed"]);
    expect(notice).toHaveTextContent(en["failure.server"]);
    expect(button()).toBeEnabled();
    expect(screen.queryByTestId("approx-price")).toBeNull();
    fireEvent.click(within(notice).getByRole("button", { name: en["common.retry"] }));
    await settle();
    expect(reads.rates).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("approx-price-failed")).toBeNull();
    expect(screen.getByTestId("approx-price-amount").textContent).toBe(
      `≈ ${moneyText(5750, "XXA", "en")}`,
    );
  });

  it("APX-7 a rates reader that cannot be fetched is told to the shell's one notice, once; the line closes and the button stays, and nothing is read; an answer that lands after the line was closed is not drawn uf:S2.35", async () => {
    site.download = "fails";
    render(<Part />);
    fireEvent.click(button());
    await settle();
    expect(told.report).toHaveBeenCalledTimes(1);
    expect(told.report.mock.calls[0]?.[1]).toBeInstanceOf(Error);
    expect(reads.rates).not.toHaveBeenCalled();
    expect(line()).toBeEmptyDOMElement();
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(button()).toBeEnabled();

    site.download = "ok";
    let land: (rates: RatesAnswer) => void = () => undefined;
    reads.rates.mockReturnValueOnce(
      new Promise<RatesAnswer>((done) => {
        land = done;
      }),
    );
    fireEvent.click(button());
    await settle();
    fireEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
    land(FRESH);
    await settle();
    expect(line()).toBeEmptyDOMElement();
    expect(told.report).toHaveBeenCalledTimes(1);
  });
});
