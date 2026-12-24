import { rateOf, ratesState, type Rates } from "@/features/feed/find-reads";

/**
 * L5A2 (ruling 4) — AN AMOUNT IN ANOTHER CURRENCY, BY THE RATES. Each rate is a currency's units
 * for one reference unit, so an amount goes through the reference by both currencies' rates.
 * Both currencies are data; none is named here. The answer is approximate by its nature and is
 * rounded to the hundredth.
 */

/**
 * The amount in the market's currency, or null when the rates cannot say: they are old or have
 * no day (`ratesState`), or hold no rate for either currency.
 */
export function approxAmount(
  rates: Rates,
  amount: number,
  currency: string,
  market: string,
  now: number = Date.now(),
): number | null {
  if (ratesState(rates, now) !== "fresh") return null;
  const from = rateOf(rates, currency);
  const to = rateOf(rates, market);
  if (from === null || to === null) return null;
  return Math.round(((amount * to) / from) * 100) / 100;
}
