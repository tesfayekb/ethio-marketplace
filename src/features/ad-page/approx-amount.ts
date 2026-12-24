import type { Rates } from "@/features/feed/find-reads";

/**
 * L5A2 (ruling 4) — AN AMOUNT IN ANOTHER CURRENCY, BY THE RATES. Each rate is a currency's units
 * for one reference unit, so an amount goes through the reference by both currencies' rates.
 * Both currencies are data; none is named here. The answer is approximate by its nature and is
 * rounded to the hundredth.
 *
 * Ruling 5 — the rates' own readers (how old they may be, a currency's rate) are handed in: they
 * live with the rates read (src/features/feed/find-reads.ts), which the ad page fetches only at
 * the button's press, so this module names its types alone.
 */
export interface RateReaders {
  ratesState(rates: Rates, now?: number): "fresh" | "stale" | "none";
  rateOf(rates: Rates, currency: string): number | null;
}

/**
 * The amount in the market's currency, or null when the rates cannot say: they are older than
 * the reads' own limit or have no day (`ratesState`), or hold no rate for either currency.
 */
export function approxAmount(
  reads: RateReaders,
  rates: Rates,
  amount: number,
  currency: string,
  market: string,
  now: number = Date.now(),
): number | null {
  if (reads.ratesState(rates, now) !== "fresh") return null;
  const from = reads.rateOf(rates, currency);
  const to = reads.rateOf(rates, market);
  if (from === null || to === null) return null;
  return Math.round(((amount * to) / from) * 100) / 100;
}
