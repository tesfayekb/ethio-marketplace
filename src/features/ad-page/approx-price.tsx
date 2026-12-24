import { useId, useRef, useState } from "react";

import { useShell } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { formatDate, moneyText } from "@/lib/format";
import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";

import { approxAmount } from "./approx-amount";

/**
 * L5A2 (rulings 4 and 5) — THE APPROXIMATE PRICE of an ad priced in a currency that is not the
 * viewing market's: one button under the price, "≈ other currencies", and under it the line its
 * press draws: the amount in the viewing market's currency with the day of the rates it was
 * worked out from. The ad's detail draws this part with the page (listing-detail.tsx); its row
 * holds the button and the line's one line from the first paint, so a press moves nothing below.
 *
 * Only the rates read arrives on demand: the feed's one rates reader (find-reads.ts) is fetched at
 * the press, as a function, and holds the rates for the page's life. Nothing of it is in the ad
 * page's first download.
 *
 * Both currencies are data: the ad's own, and the viewing market's from the shell (ruling 1,
 * decision 4: the market's currency alone). The same currency, or no market chosen, draws
 * nothing. The amount is drawn by the one money formatter, the day by the one date formatter.
 *
 *  - a second press takes the line away;
 *  - the read fails: `price.approx.failed` in the one failure notice, with Retry;
 *  - the reader itself cannot be fetched: the shell's one notice says so and offers Refresh;
 *  - the rates are older than the reads' own limit, have no day, or hold no rate for either
 *    currency: the button turns disabled and its line says `price.approx.none`.
 */
const rateReads = loadOnce(() => import("@/features/feed/find-reads"));

type Line =
  | { state: "closed" }
  | { state: "reading" }
  | { state: "failed"; error: unknown }
  | { state: "none" }
  | { state: "ready"; amount: number; day: string | null };

const CLOSED: Line = { state: "closed" };

export function ApproxPrice({ amount, currency }: { amount: number; currency: string }) {
  const { t, tv, language } = useI18n();
  const market = useShell().marketCurrency ?? null;
  const describes = useId();
  const [line, setLine] = useState<Line>(CLOSED);
  // Each press is one run: an answer that lands after a later press is not drawn.
  const run = useRef(0);
  if (market === null || market.toUpperCase() === currency.toUpperCase()) return null;

  const read = () => {
    run.current += 1;
    const mine = run.current;
    const draw = (next: Line) => {
      if (run.current === mine) setLine(next);
    };
    setLine({ state: "reading" });
    rateReads.load().then(
      (reads) =>
        reads.readRates().then(
          (rates) => {
            const worked = approxAmount(reads, rates, amount, currency, market);
            draw(
              worked === null
                ? { state: "none" }
                : { state: "ready", amount: worked, day: rates.day },
            );
          },
          (error: unknown) => draw({ state: "failed", error }),
        ),
      (error: unknown) => {
        reportOnDemandFailure("the rates read", error);
        draw(CLOSED);
      },
    );
  };
  const press = () => {
    if (line.state === "closed") return read();
    run.current += 1;
    setLine(CLOSED);
  };
  const none = line.state === "none";

  return (
    <div
      data-testid="listing-detail-approx"
      className="flex min-w-0 flex-col text-sm text-muted-foreground"
    >
      <Button
        type="button"
        variant="link"
        className="h-11 self-start px-0 text-muted-foreground underline md:pointer-fine:h-9"
        data-testid="listing-detail-approx-button"
        aria-expanded={line.state !== "closed"}
        aria-busy={line.state === "reading" ? true : undefined}
        aria-describedby={none ? describes : undefined}
        disabled={none}
        onClick={press}
      >
        {t("price.approx.button")}
      </Button>
      <div data-testid="approx-price-line" aria-live="polite" className="min-h-[1lh] min-w-0">
        {line.state === "failed" ? (
          <FailureNotice
            error={line.error}
            testid="approx-price-failed"
            size="line"
            subject={t("price.approx.failed")}
            onRetry={read}
          />
        ) : line.state === "none" ? (
          <p id={describes} data-testid="approx-price-unavailable" className="min-w-0">
            {t("price.approx.none")}
          </p>
        ) : line.state === "ready" ? (
          <p data-testid="approx-price" className="min-w-0">
            <span data-testid="approx-price-amount" className="font-medium text-foreground">
              {tv("price.approx.amount", { amount: moneyText(line.amount, market, language) })}
            </span>
            {line.day === null ? null : (
              <>
                {" "}
                <span data-testid="approx-price-rate">
                  {tv("price.approx.rate", { date: formatDate("day", line.day, language) })}
                </span>
              </>
            )}
          </p>
        ) : null}
      </div>
    </div>
  );
}
