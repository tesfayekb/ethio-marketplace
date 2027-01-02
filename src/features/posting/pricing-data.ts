import { answeredRows } from "@/lib/answered-rows";
import { useCallback, useEffect, useState } from "react";

import { isCountryCode, isCurrencyCode } from "@/lib/locale";
import { callRoute } from "@/lib/route-client";
import { currentSession } from "@/lib/supabase-door";
import { supabase } from "@/integrations/supabase/client";
import { readFailed, readerFailure } from "@/lib/reader-failure";

/**
 * U6-C2a — THE PRICING STEP'S REFERENCE DATA (D13).
 *
 * TWO PUBLIC READS, BOTH THROUGH RLS, NEITHER A ROUTE:
 *
 *   `currencies`  — reference data with a public SELECT policy (A2-M1), so the
 *                   browser client reads it directly. 156 rows, read once per
 *                   visit and held in a module cache: a currency picker must not
 *                   cost a round trip every time it opens.
 *   `profiles`    — the seller's OWN row (`auth.uid()`), for the home country
 *                   whose currency is the picker's default. The DOOR decides the
 *                   real default when the field is left empty (it falls back to
 *                   the home country's currency itself), so this read only makes
 *                   the screen agree with the door in advance.
 *
 * A FAILED READ IS SAID IN WORDS (F4): `failed` comes back true and the caller
 * renders its caption; the list is never silently empty and the default is never
 * invented.
 */

export interface CurrencyRow {
  code: string;
  nameEn: string;
  /** D62-2 (DEC-081) — the sign a buyer reads ("Br", "$"); null when none is curated. */
  symbol: string | null;
  /** The curated order (USD 1, ETB 2, …); 900 for every uncurated code. */
  displayOrder: number;
}

/**
 * D62-2 — THE ONE CURRENCY ORDER: the seller's home currency first, then the
 * curated display order, then the code. Used for the short list and the full list.
 */
export function orderCurrencies(
  rows: readonly CurrencyRow[],
  homeCurrency: string | null,
): CurrencyRow[] {
  return [...rows].sort((a, b) => {
    const homeA = homeCurrency !== null && a.code === homeCurrency ? 0 : 1;
    const homeB = homeCurrency !== null && b.code === homeCurrency ? 0 : 1;
    if (homeA !== homeB) return homeA - homeB;
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    return a.code < b.code ? -1 : a.code > b.code ? 1 : 0;
  });
}

/** "CODE · symbol — Name"; the symbol is left out when none is curated. */
export function currencyText(row: CurrencyRow): string {
  const head = row.symbol === null || row.symbol === "" ? row.code : `${row.code} · ${row.symbol}`;
  return `${head} — ${row.nameEn}`;
}

let currencyCache: CurrencyRow[] | null = null;
let currencyPromise: Promise<CurrencyRow[]> | null = null;

async function fetchCurrencies(): Promise<CurrencyRow[]> {
  const { data, error } = await supabase
    .from("currencies")
    .select("code,name_en,symbol,display_order")
    .order("code", { ascending: true });
  if (error) throw readFailed(error);
  const rows = answeredRows(data, "currencies").map((row) => ({
    code: row.code,
    nameEn: row.name_en,
    symbol: typeof row.symbol === "string" && row.symbol !== "" ? row.symbol : null,
    displayOrder: row.display_order,
  }));
  currencyCache = rows;
  return rows;
}

function currenciesOnce(): Promise<CurrencyRow[]> {
  if (currencyCache !== null) return Promise.resolve(currencyCache);
  if (currencyPromise === null) {
    currencyPromise = fetchCurrencies().catch((error: unknown) => {
      // A failure is NOT cached: the next open is a real retry.
      currencyPromise = null;
      throw error;
    });
  }
  return currencyPromise;
}

export function useCurrencies(): {
  currencies: CurrencyRow[];
  isLoading: boolean;
  failed: boolean;
  /** DEC-464 — the failed read's own error; null otherwise. */
  failure: unknown;
  /** DEC-464 — asks for the currencies again. */
  retry: () => void;
} {
  const [currencies, setCurrencies] = useState<CurrencyRow[]>(currencyCache ?? []);
  const [isLoading, setIsLoading] = useState(currencyCache === null);
  const [failed, setFailed] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    currenciesOnce()
      .then((rows) => {
        if (cancelled) return;
        setCurrencies(rows);
        setFailed(false);
        setFailure(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setFailure(error);
        setFailed(true);
        setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { currencies, isLoading, failed, failure, retry };
}

export interface SellerHome {
  /** The seller's declared home country, `null` when they have not set one. */
  countryCode: string | null;
  /** That country's currency, which is the pricing step's default. */
  currencyCode: string | null;
}

/**
 * The seller's home market and its currency — their own profile row plus the
 * public `countries` read. Used as the PREFILL for pricing (D13) and as the
 * market prefill's last resort in step 6.
 */
/**
 * INC-330 — THE SIGNED-IN SELLER'S OWN ID, read from the local session (no
 * network) through the door (turn 34c-5, INC-933): a read that failed is no
 * prefill, as every failure here is — the door has logged it. Every "the
 * seller's own row" read below filters by it: RLS alone is not a filter.
 * `listings_public_read` shows EVERY active listing to a seller, so an
 * unfiltered "last listing" read returned another seller's currency; and an
 * unfiltered `profiles` read made the policy judge every row (slow enough on a
 * large table to leave the price step with no currency — PW-10), and returns
 * several rows to an admin, which `maybeSingle` refuses.
 */
async function signedInId(): Promise<string | null> {
  const read = await currentSession();
  if (read.failed) throw readFailed(read.error);
  return read.session?.user.id ?? null;
}

export async function readSellerHome(): Promise<SellerHome> {
  const userId = await signedInId();
  if (userId === null) return { countryCode: null, currencyCode: null };
  const { data, error } = await supabase
    .from("profiles")
    .select("home_country_code")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw readFailed(error);
  if (data === null) return { countryCode: null, currencyCode: null };
  const countryCode = data.home_country_code ?? null;
  if (countryCode === null) return { countryCode: null, currencyCode: null };

  const country = await supabase
    .from("countries")
    .select("currency_code")
    .eq("code", countryCode)
    .maybeSingle();
  if (country.error) throw readFailed(country.error);
  return {
    countryCode,
    currencyCode: country.data?.currency_code ?? null,
  };
}

export function useSellerHome(): { home: SellerHome | null } {
  const [home, setHome] = useState<SellerHome | null>(null);
  useEffect(() => {
    let cancelled = false;
    void readSellerHome().then(
      (found) => {
        if (!cancelled) setHome(found);
      },
      (error: unknown) => {
        // INC-1263 — a failed home read is no hint: one line, and the home stays unknown.
        console.error("[client-error] seller home", readerFailure(error).class);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);
  return { home };
}

/**
 * U6-C1-R1 — THE CURRENCY PRESELECT, IN ORDER (D13).
 *
 * The price step must open on the currency the seller is most likely to mean:
 *
 *   1 the currency already saved on this draft (the caller checks that first),
 *   2 the GUESS MARKET's currency — the edge's `cf-ipcountry`, echoed by
 *     `/api/geo` (DEC-068), resolved to `countries.currency_code` through the
 *     anon client,
 *   3 `ETB`, the home market, as the last resort.
 *
 * A failed guess is not an error: it simply falls through to (3). Nothing here
 * decides anything — `submit_listing` still judges the currency it is sent (F3).
 */
export const FALLBACK_CURRENCY = "ETB";

export async function readGuessCurrency(): Promise<string> {
  try {
    const answer = await callRoute("/api/geo", { auth: "none" });
    if (answer.kind !== "answered" || !answer.ok) return FALLBACK_CURRENCY;
    const payload = (answer.payload ?? {}) as { country?: string | null };
    const country = typeof payload.country === "string" ? payload.country.toUpperCase() : null;
    if (country === null) return FALLBACK_CURRENCY;
    const { data } = await supabase
      .from("countries")
      .select("currency_code")
      .eq("code", country)
      .maybeSingle();
    return data?.currency_code ?? FALLBACK_CURRENCY;
  } catch {
    return FALLBACK_CURRENCY;
  }
}

/* --------------------- U6-C1-R3a-2 — the currency law --------------------- */

/**
 * THE MONEY THE SELLER LAST USED. A seller who priced their last listing in ETB
 * means ETB again, wherever the edge thinks they are today — so their OWN last
 * listing outranks the guess market. Filtered by `seller_id` (INC-330): RLS
 * also shows every ACTIVE listing, so the filter — not the policy — is what
 * keeps another seller's currency out. "Nothing found" is `null`; a failed read throws the typed
 * failure (`readFailed`, INC-1257) and the caller treats it as no hint, with one logged line.
 */
export async function readLastListingCurrency(): Promise<string | null> {
  const userId = await signedInId();
  if (userId === null) return null;
  const { data, error } = await supabase
    .from("listings")
    .select("price_currency,created_at")
    .eq("seller_id", userId)
    .not("price_currency", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw readFailed(error);
  if (data === null) return null;
  const code = data.price_currency;
  return typeof code === "string" && code.length === 3 ? code.toUpperCase() : null;
}

export interface MarketCurrency {
  /** The market's country code, so the seller's own market can go first. */
  country: string;
  currencyCode: string;
  displayOrder: number;
}

/**
 * THE SHORT LIST IS THE OPEN MARKETS' MONEY. Fifteen markets is the ceiling the
 * rail already lives with, so the picker opens on the currencies a seller here
 * could plausibly want — the full ISO list stays one row away ("More
 * currencies…"). Read from the same public `/api/locations` document the rail
 * uses, so no second source of market truth is invented.
 */
export async function readMarketCurrencies(): Promise<MarketCurrency[]> {
  try {
    const answer = await callRoute("/api/locations", { auth: "none" });
    if (answer.kind !== "answered" || !answer.ok) return [];
    const payload = (answer.payload ?? {}) as {
      countries?: Array<{ code?: unknown; currency_code?: unknown; display_order?: unknown }>;
    };
    return (payload.countries ?? [])
      .map((row) => ({
        country: String(row.code ?? "")
          .trim()
          .toUpperCase(),
        currencyCode: String(row.currency_code ?? "")
          .trim()
          .toUpperCase(),
        displayOrder: Number(row.display_order ?? 0),
      }))
      .filter((row) => isCountryCode(row.country) && isCurrencyCode(row.currencyCode))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch {
    return [];
  }
}

/**
 * D62-2 — THE SHORT LIST: every open market's money plus the curated codes
 * (display order < 900), in `orderCurrencies` order — home first, then USD, ETB,
 * EUR … An open market's currency is never cut; curated extras fill up to `max`.
 */
export function shortlistCurrencies(
  markets: MarketCurrency[],
  rows: readonly CurrencyRow[],
  homeCurrency: string | null,
  max = 15,
): string[] {
  const marketCodes = new Set(markets.map((row) => row.currencyCode));
  const pool = rows.filter(
    (row) => marketCodes.has(row.code) || row.displayOrder < 900 || row.code === homeCurrency,
  );
  const ordered = orderCurrencies(pool, homeCurrency);
  const must = (code: string) => marketCodes.has(code) || code === homeCurrency;
  const mustCount = ordered.filter((row) => must(row.code)).length;
  let extras = Math.max(max - mustCount, 0);
  const out: string[] = [];
  for (const row of ordered) {
    if (must(row.code)) out.push(row.code);
    else if (extras > 0) {
      out.push(row.code);
      extras -= 1;
    }
  }
  return out;
}

export function useMarketCurrencies(): { markets: MarketCurrency[] } {
  const [markets, setMarkets] = useState<MarketCurrency[]>([]);
  useEffect(() => {
    let cancelled = false;
    void readMarketCurrencies().then((rows) => {
      if (!cancelled) setMarkets(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return { markets };
}
