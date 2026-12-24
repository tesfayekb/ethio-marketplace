import { useEffect, useRef, useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { KINDS } from "@/components/shell/failure-reason";
import { LoadingState } from "@/components/ui/loading-state";
import { readRates, type Rates } from "@/features/feed/find-reads";
import { useI18n } from "@/i18n";
import { formatDate, moneyText } from "@/lib/format";

import { approxAmount } from "./approx-amount";

/**
 * L5A2 (ruling 4) — THE APPROXIMATE PRICE of an ad priced in a currency that is not the viewing
 * market's: the amount in the viewing market's currency, with the day of the rates it was worked
 * out from. It arrives on demand, at the press of the button the ad's detail draws under its
 * price (listing-detail.tsx), and reads the rates through the feed's one rates reader
 * (find-reads.ts), which holds them for the page's life.
 *
 * Both currencies are data: the ad's own and the viewing market's (ruling 1, decision 4: the
 * market's currency alone; no currency is named in the browser's code). The amount is drawn by
 * the one money formatter, the day by the one date formatter.
 *
 *  - the read fails: `price.approx.failed` in the one failure notice, with Retry;
 *  - the rates are old, have no day, or hold no rate for either currency: nothing is worked out;
 *    the button is told (`onUnavailable`) and turns disabled, described by this part's one line,
 *    the failure notice's own words for what could not be done.
 */
export interface ApproxPriceProps {
  /** The ad's fixed price and its currency. */
  amount: number;
  currency: string;
  /** The viewing market's currency. */
  market: string;
  /** The id of the line that describes the button once nothing can be worked out. */
  describes: string;
  /** Said once when the rates cannot work this amount out. */
  onUnavailable: () => void;
}

type Read =
  | { state: "loading" }
  | { state: "failed"; error: unknown }
  | { state: "ready"; rates: Rates };

export function ApproxPrice({
  amount,
  currency,
  market,
  describes,
  onUnavailable,
}: ApproxPriceProps) {
  const { t, tv, language } = useI18n();
  const [read, setRead] = useState<Read>({ state: "loading" });
  const [again, setAgain] = useState(0);
  useEffect(() => {
    let left = false;
    setRead({ state: "loading" });
    readRates().then(
      (rates) => {
        if (!left) setRead({ state: "ready", rates });
      },
      (error: unknown) => {
        if (!left) setRead({ state: "failed", error });
      },
    );
    return () => {
      left = true;
    };
  }, [again]);

  const approx = read.state === "ready" ? approxAmount(read.rates, amount, currency, market) : null;
  const unavailable = read.state === "ready" && approx === null;
  const tell = useRef(onUnavailable);
  useEffect(() => {
    tell.current = onUnavailable;
  });
  useEffect(() => {
    if (unavailable) tell.current();
  }, [unavailable]);

  if (read.state === "loading") {
    return (
      <LoadingState testid="approx-price-loading" label={t("common.loading")} className="w-24" />
    );
  }
  if (read.state === "failed") {
    return (
      <FailureNotice
        error={read.error}
        testid="approx-price-failed"
        size="line"
        subject={t("price.approx.failed")}
        onRetry={() => setAgain((n) => n + 1)}
      />
    );
  }
  if (approx === null) {
    return (
      <p id={describes} data-testid="approx-price-unavailable" className="min-w-0">
        {t(KINDS.refused.words)}
      </p>
    );
  }
  const day = read.rates.day;
  return (
    <p data-testid="approx-price" className="min-w-0">
      <span data-testid="approx-price-amount" className="font-medium text-foreground">
        {tv("price.approx.amount", { amount: moneyText(approx, market, language) })}
      </span>
      {day === null ? null : (
        <>
          {" "}
          <span data-testid="approx-price-rate">
            {tv("price.approx.rate", { date: formatDate("day", day, language) })}
          </span>
        </>
      )}
    </p>
  );
}
