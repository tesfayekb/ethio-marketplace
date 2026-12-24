/**
 * INC-1169 (the tests and CI turn, Part A; ruling 1 §2) — THE FEED BENCH'S SCRATCH MARKET.
 *
 * The bench seeds under the free-slot law (`listings_free_slot_guard`, register rows 113 and 114)
 * the way the browser tests do: a market of its own, never a bypass. A country from the
 * user-assigned pool (closed, so no picker shows it), its anchor place opened for `feed_page`,
 * a `market_settings` row whose free number sits above the largest seller's baseline rows, and
 * the rows spread round-robin over scratch sellers so each seller's count stays in the hundreds.
 *
 * Names: the sellers live in the scratch users' namespace (`e2e+bench-…@ethio-e2e.invalid`), so
 * the 24-hour sweep (e2e/global-teardown.ts) reaps a crashed run's sellers and, by cascade, their
 * listings; the country carries the bench's own prefix, outside the country reaper's predicate
 * (e2e/global-setup.ts), and goes at the next run's pre-clean. The pool and the prefixes are read
 * from the pure e2e helpers (`country-slot.ts`, `scratch.ts`); `e2e/helpers/countries.ts` is not
 * imported because it loads Playwright. The sellers' auth calls stay in scripts/feed-bench.ts,
 * the bench's one vendor reach (vendor-seams-allowlist.txt).
 */

import { userAssignedCodes } from "../e2e/helpers/country-slot";
import { chunkByLength } from "../e2e/helpers/chunk-by-length";
import { SCRATCH_PREFIXES, SCRATCH_USER_DOMAIN } from "../e2e/helpers/scratch";
import type { Db } from "./feed-bench";

/** The bench's own prefix: listing titles, category and place slugs, the country's name. */
export const BENCH_PREFIX = "e2e-bench-";
/** The bench's sellers: inside the scratch users' namespace (ruling 1 §2.2). */
export const BENCH_SELLER_PREFIX = `${SCRATCH_PREFIXES.user}bench-`;
/**
 * Scratch sellers per run: 47–49 baseline rows each over the seed, so the free-slot guard counts
 * at most 49 of a seller's rows per insert (INC-1181, DEC-412; 256 sellers held 376–378 each).
 */
export const SELLERS = 2048;
/** Sellers created (and deleted) in parallel per round. */
export const SELLER_BATCH = 16;

export function must<T>(res: { data: T; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
  return res.data;
}

export function benchSellerEmail(run: string, index: number): string {
  return `${runSellerStart(run)}${index}${SCRATCH_USER_DOMAIN}`;
}

/** What every address of one run's sellers starts with. */
export function runSellerStart(run: string): string {
  return `${BENCH_SELLER_PREFIX}${run}-s`;
}

/** A bench seller of any run: today's namespace, or the address used before ruling 1. */
export function isBenchSellerEmail(email: string | undefined): boolean {
  if (email === undefined || !email.endsWith(SCRATCH_USER_DOMAIN)) return false;
  return email.startsWith(BENCH_SELLER_PREFIX) || email.startsWith(BENCH_PREFIX);
}

export function benchCountryName(prefix: string): string {
  return `${prefix}-market`;
}

/** A bench country: the bench's prefix on a user-assigned code, never a real market. */
export function isBenchCountry(code: string, name: string): boolean {
  return userAssignedCodes().includes(code) && name.startsWith(BENCH_PREFIX);
}

export interface SeedPlan {
  /** The seller (0-based) row `g` (1-based) belongs to. */
  sellerOf: (g: number) => number;
  /** Each seller's baseline rows over the whole seed. */
  baselineRows: number[];
  /** The market's free number: one above the largest seller's baseline rows. */
  free: number;
}

/**
 * The seed's plan, a pure function of the row count, the row's level and the seller count:
 * rows go round-robin, and the free number is set above the largest seller's baseline count,
 * so the guard (others ≥ free refuses) never refuses a bench row.
 */
export function seedPlan(
  rows: number,
  sellers: number,
  tierOf: (g: number) => string,
  baseline: string,
): SeedPlan {
  if (sellers < 1) throw new Error("seedPlan: no sellers");
  const sellerOf = (g: number) => (g - 1) % sellers;
  const baselineRows = new Array<number>(sellers).fill(0);
  for (let g = 1; g <= rows; g++) {
    if (tierOf(g) === baseline) baselineRows[sellerOf(g)] = (baselineRows[sellerOf(g)] ?? 0) + 1;
  }
  return { sellerOf, baselineRows, free: Math.max(...baselineRows) + 1 };
}

// ---------------------------------------------------------------- runtime

/** The first user-assigned code no `countries` row holds; a later conflict fails loudly. */
export async function freeScratchCode(db: Db): Promise<string> {
  const pool = userAssignedCodes();
  const taken = must(
    await db.from("countries").select("code").in("code", pool),
    "read the scratch pool",
  ) as { code: string }[];
  const held = new Set(taken.map((row) => row.code));
  const code = pool.find((candidate) => !held.has(candidate));
  if (code === undefined) throw new Error("every user-assigned country code is taken");
  return code;
}

/**
 * The scratch market: the country (closed), its anchor (made by `countries_anchor_on_insert`,
 * born closed, opened here for `feed_page`), its registry row in `markets` (INC-1519: a per-market
 * row names a market — C2b's trigger `market_row_check()` refuses a `market_settings` row for a
 * country with none — and the country's own delete removes it, `ON DELETE CASCADE`, after the
 * cleanup has removed the settings row), and its `market_settings` row — the free number from the
 * plan, the included reach copied from the default row — with its paid_ads feature off.
 */
export async function createMarket(
  db: Db,
  code: string,
  name: string,
  free: number,
): Promise<string> {
  must(
    await db.from("countries").insert({ code, name_en: name, is_active: false }),
    `insert scratch country ${code}`,
  );
  const anchor = must(
    await db
      .from("locations")
      .select("id")
      .eq("level", "country")
      .eq("country_code", code)
      .single(),
    "read the scratch anchor",
  ) as { id: string };
  must(
    await db.from("locations").update({ is_active: true }).eq("id", anchor.id),
    "open the scratch anchor",
  );
  must(
    await db.from("markets").insert({ country_code: code, status: "open" }),
    `register scratch market ${code}`,
  );
  const fallback = must(
    await db.from("market_settings").select("included_reach").is("country_code", null).single(),
    "read the default market",
  ) as { included_reach: string };
  must(
    await db.from("market_settings").insert({
      country_code: code,
      free_regular_ads: free,
      included_reach: fallback.included_reach,
    }),
    "insert the scratch market",
  );
  // The paid switch is the market's row of paid_ads (DEC-720), born with the market: off.
  must(
    await db
      .from("market_features")
      .update({ state: "off", own: true })
      .eq("country_code", code)
      .eq("feature", "paid_ads"),
    "switch the scratch market's paid ads off",
  );
  return anchor.id;
}

/**
 * Cursor stage 5 (C5A, contract 10) — THE BENCH'S ANSWERS AND PRICES. Three scratch filterable
 * properties (a pick-one, a pick-several, a number) linked to every bench top category, and three
 * scratch currencies of the market's user-assigned code, their rates applied by `fx_store` and
 * `fx_apply` as the service's are. Every name starts with the run's prefix, so the cleanup finds them.
 */
export const PICK_VALUES = ["a", "b", "c", "d", "e"];
/** An option the property offers and no bench ad answers: the no-match shape. */
export const PICK_UNANSWERED = "z";
export const MANY_VALUES = ["w", "x", "y"];
/** The rates of the three scratch currencies, per unit of the reference currency. */
export const BENCH_RATES = [2, 50, 150];

export interface BenchFacts {
  keys: { pick: string; many: string; size: string };
  currencies: string[];
}

/** A run's property keys: the prefix in the alphabet a property key takes. */
export function benchKeys(prefix: string): BenchFacts["keys"] {
  const tail = prefix.replace(/-/g, "_");
  return { pick: `${tail}_pick`, many: `${tail}_many`, size: `${tail}_size` };
}

/** Three codes of the market's own user-assigned code, clear of every ISO unit. */
export function benchCurrencyCodes(market: string): string[] {
  return ["Q", "J", "V"].map((letter) => `${market}${letter}`);
}

/** Row `g`'s answers and fixed price: each currency a third, each amount 1 to 997 at its rate. */
export function benchRowFacts(facts: BenchFacts, g: number) {
  const which = g % facts.currencies.length;
  return {
    price_mode: "fixed",
    price_amount: ((g % 997) + 1) * (BENCH_RATES[which] ?? 1),
    price_currency: facts.currencies[which] ?? null,
    attributes: {
      [facts.keys.pick]: PICK_VALUES[g % PICK_VALUES.length],
      [facts.keys.many]: [MANY_VALUES[(g >> 1) % MANY_VALUES.length]],
      [facts.keys.size]: g % 1000,
    },
  };
}

export async function createBenchFacts(
  db: Db,
  prefix: string,
  market: string,
  tops: string[],
): Promise<BenchFacts> {
  const facts: BenchFacts = { keys: benchKeys(prefix), currencies: benchCurrencyCodes(market) };
  const options = (values: string[]) => values.map((value) => ({ value, label_en: value }));
  const made = must(
    await db
      .from("attributes")
      .insert([
        {
          attr_key: facts.keys.pick,
          name_en: facts.keys.pick,
          attr_type: "single_select",
          options: options([...PICK_VALUES, PICK_UNANSWERED]),
        },
        {
          attr_key: facts.keys.many,
          name_en: facts.keys.many,
          attr_type: "multi_select",
          options: options(MANY_VALUES),
        },
        { attr_key: facts.keys.size, name_en: facts.keys.size, attr_type: "number" },
      ])
      .select("id, attr_key"),
    "insert bench properties",
  ) as { id: string; attr_key: string }[];
  const order = [facts.keys.pick, facts.keys.many, facts.keys.size];
  must(
    await db.from("category_attribute_links").insert(
      tops.flatMap((top) =>
        made.map((attribute) => {
          const rank = order.indexOf(attribute.attr_key) + 1;
          return {
            category_id: top,
            attribute_id: attribute.id,
            is_filterable: true,
            display_order: rank,
            filter_rank: rank,
          };
        }),
      ),
    ),
    "link bench properties",
  );
  must(
    await db
      .from("currencies")
      .insert(
        facts.currencies.map((code) => ({ code, name_en: `${prefix}-${code}`, minor_units: 2 })),
      ),
    "insert bench currencies",
  );
  const stored = must(
    await db.rpc("fx_store", {
      p_day: new Date().toISOString().slice(0, 10),
      p_rates: Object.fromEntries(facts.currencies.map((code, i) => [code, BENCH_RATES[i]])),
    }),
    "store bench rates",
  ) as { stored?: unknown };
  if (stored.stored !== facts.currencies.length) throw new Error("fx_store: a bench rate refused");
  must(await db.rpc("fx_apply", { p_only: facts.currencies }), "apply bench rates");
  return facts;
}

/**
 * The properties under `prefix` (their category links go with the categories, deleted first) and the
 * currencies named under it (their rates go by cascade, after the listings priced in them).
 */
export async function removeBenchFacts(db: Db, prefix: string): Promise<void> {
  const properties = must(
    await db
      .from("attributes")
      .select("id")
      .like("attr_key", `${prefix.replace(/-/g, "_")}%`),
    "read bench properties",
  ) as { id: string }[];
  for (const part of chunkByLength(properties.map((row) => row.id))) {
    must(await db.from("attributes").delete().in("id", part), "delete bench properties");
  }
  const currencies = must(
    await db.from("currencies").select("code").like("name_en", `${prefix}%`),
    "read bench currencies",
  ) as { code: string }[];
  for (const part of chunkByLength(currencies.map((row) => row.code))) {
    must(await db.from("currencies").delete().in("code", part), "delete bench currencies");
  }
}

/**
 * The codes of the bench's countries named under `prefix` — a market is found by its country's
 * name, never by the code a run picked (a code whose insert conflicted belongs to another market).
 */
export async function benchCountryCodes(db: Db, prefix: string): Promise<string[]> {
  const rows = must(
    await db.from("countries").select("code, name_en").like("name_en", `${prefix}%`),
    "read scratch countries",
  ) as { code: string; name_en: string }[];
  return rows.filter((row) => isBenchCountry(row.code, row.name_en)).map((row) => row.code);
}

/**
 * Each market's country row, after the one remover (`removeScratchMarketRows`,
 * e2e/helpers/scratch-market-rows.ts, INC-1475) has taken every row that holds it: its settings,
 * places, ads, texts and screening rows. The bench keeps its own read of its codes, its slug-named
 * rows and this delete.
 */
export async function deleteCountries(db: Db, codes: string[]): Promise<void> {
  for (const part of chunkByLength(codes)) {
    must(await db.from("countries").delete().in("code", part), "delete scratch countries");
  }
}
