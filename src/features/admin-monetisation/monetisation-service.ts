import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

import {
  readMarket,
  readOverride,
  readPrice,
  readProduct,
  readRows,
  rowOf,
  type MarketRow,
  type OverrideRow,
  type PriceRow,
  type ProductRow,
} from "./monetisation-rows";

/**
 * P-1b (D290, D295, D303, D311, D312) — ADMIN › MONETISATION: THE CLIENT SEAM.
 *
 * ONE READ for the four product tables: the staff reader
 * `admin_list_monetisation()` (M-c) answers `{markets, products, overrides,
 * prices}` in one round trip, each row with its author's and editor's display
 * names and never their ids. It is the ONE admin reader of `package_prices`
 * (CF-PRICE-1) and of `listing_packages` / `level_overrides` (CF-LEVEL-1): the
 * rows are shown as data; an ad's price is only ever the SQL resolver
 * `product_price_for`, its perks only ever `level_perks_for`.
 *
 * Seven WRITES, each a SECURITY DEFINER door that re-checks the permission, the
 * second factor and the `staff_config` dial before any side effect:
 * `admin_save_listing_package`, `admin_save_level_override`,
 * `admin_clear_level_override`, `admin_save_package_price`,
 * `admin_edit_package_price`, `admin_end_package_price` and
 * `admin_save_market_settings`. The exchange rates section adds its own read
 * (`admin_fx_rates`) and two writes (`admin_fx_hand_set`, `admin_fx_hand_clear`).
 *
 * Law F4 — no phantom success: every door error is thrown; a failed read is a
 * typed `ReaderError`; `useMonetisationError` reads the door's refusal code
 * through `readRefusal` over `MONETISATION_DOOR_REFUSALS` (F1-6b). Every call goes through the Supabase door
 * (DEC-261).
 */

export type { MarketRow, OverrideRow, PriceRow, ProductRow } from "./monetisation-rows";
export { PLACEMENTS, PRODUCT_KINDS } from "./monetisation-rows";
export type { Placement, ProductKind } from "./monetisation-rows";

/* --------------------------------- reads --------------------------------- */

export interface MonetisationConsole {
  markets: MarketRow[];
  products: ProductRow[];
  overrides: OverrideRow[];
  prices: PriceRow[];
}

/** The ONE read: the four tables in one round trip, as the console shows them. */
export async function listMonetisation(): Promise<MonetisationConsole> {
  const { data, error } = await rpc("admin_list_monetisation");
  if (error) throw readFailed(error);
  const answer = rowOf(data, "admin_list_monetisation");
  return {
    markets: readRows(answer, "markets", readMarket),
    products: readRows(answer, "products", readProduct),
    overrides: readRows(answer, "overrides", readOverride),
    prices: readRows(answer, "prices", readPrice),
  };
}

/* ------------------------------ the rates read ------------------------------ */

/** A rate: the currency's units for one unit of the reference currency, as the door names it. */
export interface FxServiceRate {
  perUsd: number;
  /** The service's day, "YYYY-MM-DD". */
  day: string;
}
export interface FxHandRate {
  perUsd: number;
  note: string | null;
  setAt: string;
}
export interface FxAppliedRate {
  perUsd: number;
  appliedAt: string;
}
/** One currency of `admin_fx_rates()`: each rate absent (null) or as stored. */
export interface FxRateRow {
  currency: string;
  service: FxServiceRate | null;
  hand: FxHandRate | null;
  applied: FxAppliedRate | null;
}
export interface FxRates {
  /** The newest day any rate was stored for; null before the first. */
  day: string | null;
  currencies: FxRateRow[];
}

function ratesMalformed(what: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `admin_fx_rates: ${what}` });
}

function ratesText(row: object, name: string): string {
  const value: unknown = Reflect.get(row, name);
  if (typeof value !== "string") throw ratesMalformed(`${name} is not text`);
  return value;
}

function ratesTextOrNull(row: object, name: string): string | null {
  const value: unknown = Reflect.get(row, name);
  return value === null || value === undefined ? null : ratesText(row, name);
}

/** A rate's number as stored: a finite number, never a stand-in. */
function ratesNumber(row: object): number {
  const value: unknown = Reflect.get(row, "perUsd");
  if (typeof value !== "number" || !Number.isFinite(value))
    throw ratesMalformed("perUsd is not a number");
  return value;
}

/** A rate's own object, or null when the answer holds none for it. */
function ratesPart<T>(row: object, name: string, read: (part: object) => T): T | null {
  const value: unknown = Reflect.get(row, name);
  return value === null || value === undefined ? null : read(rowOf(value, name));
}

/**
 * THE RATES ANSWER'S SHAPE, field by field (the console's way, monetisation-rows.ts): a field of
 * another shape is a malformed read, never a default.
 */
export function readFxRates(data: unknown): FxRates {
  const answer = rowOf(data, "admin_fx_rates");
  return {
    day: ratesTextOrNull(answer, "day"),
    currencies: readRows(answer, "currencies", (entry) => {
      const row = rowOf(entry, "a currency");
      return {
        currency: ratesText(row, "currency"),
        service: ratesPart(row, "service", (part) => ({
          perUsd: ratesNumber(part),
          day: ratesText(part, "day"),
        })),
        hand: ratesPart(row, "hand", (part) => ({
          perUsd: ratesNumber(part),
          note: ratesTextOrNull(part, "note"),
          setAt: ratesText(part, "setAt"),
        })),
        applied: ratesPart(row, "applied", (part) => ({
          perUsd: ratesNumber(part),
          appliedAt: ratesText(part, "appliedAt"),
        })),
      };
    }),
  };
}

/**
 * L5A2 (ruling 6) — the exchange rates section's ONE READ: the staff reader `admin_fx_rates()`,
 * every currency in use with its service, hand and applied rates, in the answer's order. It reads
 * no table (CF-LEVEL-1, CF-PRICE-1 are untouched): the door answers, the shape above narrows.
 */
export async function listFxRates(): Promise<FxRates> {
  const { data, error } = await rpc("admin_fx_rates");
  if (error) throw readFailed(error);
  return readFxRates(data);
}

/* --------------------------------- doors --------------------------------- */

/** A thrown door refusal keeps the message AND the SQLSTATE (P0009 is the step-up gate). */
export class MonetisationDoorError extends Error {
  readonly code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = "MonetisationDoorError";
    this.code = code;
  }
}

function refused(error: { message: string; code: string } | null): void {
  if (error) throw new MonetisationDoorError(error.message, error.code);
}

export interface SaveProductInput {
  key: string;
  kind: "level" | "reach";
  nameEn: string;
  /** null = no Amharic name yet (the English stands in). */
  nameAm: string | null;
  days: number;
  enabled: boolean;
  selfServe: boolean;
  extendsLifetime: boolean;
  /** The level's own perks; a reach product sends none (the door refuses them). */
  maxPhotos: number | null;
  placement: string | null;
  badge: boolean | null;
  /** A reach product's place limits (a null cap = no limit), always set for a reach; null for a level. */
  caps: ReachCaps | null;
  /** null = the door keeps the stored order (0 for a new product). */
  sort: number | null;
}

/** A reach row's three place limits, each null for no limit (DEC-356). */
export interface ReachCaps {
  maxCities: number | null;
  maxRegions: number | null;
  maxCountries: number | null;
}

export async function saveProduct(input: SaveProductInput): Promise<void> {
  const { error } = await rpc("admin_save_listing_package", {
    p_key: input.key,
    p_kind: input.kind,
    p_name_en: input.nameEn,
    p_days: input.days,
    p_enabled: input.enabled,
    p_self_serve: input.selfServe,
    p_extends_lifetime: input.extendsLifetime,
    // INC-188 — the editor round-trips every stored field it shows.
    ...(input.nameAm === null ? {} : { p_name_am: input.nameAm }),
    ...(input.maxPhotos === null ? {} : { p_max_photos: input.maxPhotos }),
    ...(input.placement === null ? {} : { p_placement: input.placement }),
    ...(input.badge === null ? {} : { p_badge: input.badge }),
    // DEC-356 — a reach row always states its three caps (a JSON null = no limit); a level never.
    ...(input.kind === "reach" && input.caps !== null
      ? {
          p_caps: {
            max_cities: input.caps.maxCities,
            max_regions: input.caps.maxRegions,
            max_countries: input.caps.maxCountries,
          },
        }
      : {}),
    ...(input.sort === null ? {} : { p_sort: input.sort }),
  });
  refused(error);
}

export interface SaveOverrideInput {
  levelKey: string;
  /** null = every category. */
  categoryId: string | null;
  /** null = every country. */
  countryCode: string | null;
  /** Each null = the level's own value; the door refuses all four null. */
  days: number | null;
  maxPhotos: number | null;
  placement: string | null;
  badge: boolean | null;
}

export async function saveOverride(input: SaveOverrideInput): Promise<void> {
  const { error } = await rpc("admin_save_level_override", {
    p_level_key: input.levelKey,
    ...(input.categoryId === null ? {} : { p_category_id: input.categoryId }),
    ...(input.countryCode === null ? {} : { p_country_code: input.countryCode }),
    ...(input.days === null ? {} : { p_days: input.days }),
    ...(input.maxPhotos === null ? {} : { p_max_photos: input.maxPhotos }),
    ...(input.placement === null ? {} : { p_placement: input.placement }),
    ...(input.badge === null ? {} : { p_badge: input.badge }),
  });
  refused(error);
}

export async function clearOverride(id: string): Promise<void> {
  const { error } = await rpc("admin_clear_level_override", { p_id: id });
  refused(error);
}

export interface SavePriceInput {
  packageKey: string;
  /** null = every market. */
  countryCode: string | null;
  /** null = every category. */
  categoryId: string | null;
  amount: number;
  currency: string;
  creditCost: number;
  /** ISO; the door defaults to now() when null. */
  validFrom: string | null;
  /** ISO; null = open-ended. */
  validTo: string | null;
}

function priceArgs(input: SavePriceInput) {
  return {
    p_amount: input.amount,
    p_currency: input.currency,
    p_credit_cost: input.creditCost,
    ...(input.countryCode === null ? {} : { p_country_code: input.countryCode }),
    ...(input.categoryId === null ? {} : { p_category_id: input.categoryId }),
    ...(input.validFrom === null ? {} : { p_valid_from: input.validFrom }),
    ...(input.validTo === null ? {} : { p_valid_to: input.validTo }),
  };
}

export async function savePrice(input: SavePriceInput): Promise<void> {
  const { error } = await rpc("admin_save_package_price", {
    p_package_key: input.packageKey,
    ...priceArgs(input),
  });
  refused(error);
}

/** Edit while unused (`used_count = 0`) and live; the door refuses otherwise. */
export async function editPrice(id: string, input: SavePriceInput): Promise<void> {
  const { error } = await rpc("admin_edit_package_price", { p_id: id, ...priceArgs(input) });
  refused(error);
}

export async function endPrice(id: string, validTo: string | null): Promise<void> {
  const { error } = await rpc("admin_end_package_price", {
    p_id: id,
    ...(validTo === null ? {} : { p_valid_to: validTo }),
  });
  refused(error);
}

export interface SaveMarketInput {
  /** null = the default row ("any other country"). */
  countryCode: string | null;
  freeRegularAds: number;
  includedReach: string;
  paidLevels: boolean;
  /** Both required while paid levels are on; a null is stored as a blank (the door keeps nothing). */
  launchCredits: number | null;
  launchDays: number | null;
}

export async function saveMarket(input: SaveMarketInput): Promise<void> {
  const { error } = await rpc("admin_save_market_settings", {
    p_free_regular_ads: input.freeRegularAds,
    p_included_reach: input.includedReach,
    p_paid_levels: input.paidLevels,
    ...(input.countryCode === null ? {} : { p_country_code: input.countryCode }),
    ...(input.launchCredits === null ? {} : { p_launch_credits: input.launchCredits }),
    ...(input.launchDays === null ? {} : { p_launch_days: input.launchDays }),
  });
  refused(error);
}

/** The door's bound on a hand rate's note (`badValue`). */
export const HAND_NOTE_MAX = 200;
/** The door's bound on a hand rate: above zero and below this (`badValue`). */
export const HAND_RATE_BELOW = 1_000_000_000_000;

/** A write door's answer is `{ ok: true }`; anything else is no success (F4). */
function accepted(data: unknown, door: string): void {
  const ok: unknown =
    data !== null && typeof data === "object" ? Reflect.get(data, "ok") : undefined;
  if (ok !== true) throw new MonetisationDoorError(`${door}: answer out of shape`, "");
}

export interface SetHandRateInput {
  currency: string;
  /** The currency's units for one unit of the reference currency. */
  perUsd: number;
  /** null = no note (the door stores none). */
  note: string | null;
}

export async function setHandRate(input: SetHandRateInput): Promise<void> {
  const { data, error } = await rpc("admin_fx_hand_set", {
    p_currency: input.currency,
    p_per_usd: input.perUsd,
    p_note: input.note ?? "",
  });
  refused(error);
  accepted(data, "admin_fx_hand_set");
}

export async function clearHandRate(currency: string): Promise<void> {
  const { data, error } = await rpc("admin_fx_hand_clear", { p_currency: currency });
  refused(error);
  accepted(data, "admin_fx_hand_clear");
}

/* ------------------------------- the shapes ------------------------------- */

/** The door's key shape (`listing_packages_key_check`), so the form refuses before the round trip. */
export const PRODUCT_KEY_PATTERN = /^[a-z][a-z0-9_]{1,31}$/;
/** The door's name bound (`badName`): required English, 80 characters at most. */
export const PRODUCT_NAME_MAX = 80;
