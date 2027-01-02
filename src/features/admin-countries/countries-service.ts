import { answeredRows } from "@/lib/answered-rows";
import { readFailed } from "@/lib/reader-failure";
import { supabase } from "@/integrations/supabase/client";
import { rpc } from "@/lib/supabase-door";

import {
  parseMarkets,
  type MarketFieldChanges,
  type MarketRow,
  type MarketStatus,
} from "./market-readiness";

/**
 * LOCATIONS ERA L2b-C1 — THE COUNTRIES CONSOLE CLIENT SEAM.
 *
 * Every write below is a SECURITY DEFINER door landed by L1a (20260915162505)
 * that re-checks `has_permission(auth.uid(), …)` and
 * `require_step_up_if_needed(...)` server-side (E7 / F3). The browser never
 * writes `public.countries`, `public.country_root_order` or a country anchor:
 * the READ is `admin_list_countries` (L2b-M), whose column names are copied
 * from the SQL declaration.
 *
 * Law F4 — no phantom success: every error is thrown, never swallowed, and
 * `useCountryRefusal` (`country-refusals.ts`) reads the door's refusal through
 * the one reader, with this console's own words.
 *
 * DEC-333 (F1-4b) — every write answers `{ ok: true }` and refuses by a code; a
 * door's optional argument is passed as NULL through `DoorArgs` (`rpc()`,
 * src/lib/supabase-door.ts), never by a cast.
 */

export const UNIT_SYSTEMS = ["metric", "imperial"] as const;
export type UnitSystem = (typeof UNIT_SYSTEMS)[number];

export interface CountryRow {
  code: string;
  nameEn: string;
  isActive: boolean;
  unitSystem: string;
  currencyCode: string | null;
  displayOrder: number;
  updatedAt: string;
  /** The market's own `level = 'country'` place; born inactive at L2b-M. */
  anchorId: string | null;
  anchorActive: boolean;
  placeCount: number;
  activePlaceCount: number;
  /** How many country-scoped role grants point at this market. */
  scopedRoleCount: number;
  /** The category slugs of this market's rail order, in position order. */
  rootOrder: string[];
}

export async function listCountries(): Promise<CountryRow[]> {
  const { data, error } = await supabase.rpc("admin_list_countries");
  if (error) throw readFailed(error);
  return answeredRows(data, "admin_list_countries").map((row) => ({
    code: row.code,
    nameEn: row.name_en,
    isActive: row.is_active === true,
    unitSystem: row.unit_system ?? "metric",
    currencyCode: row.currency_code ?? null,
    displayOrder: Number(row.display_order ?? 0),
    updatedAt: row.updated_at ?? "",
    anchorId: row.anchor_id ?? null,
    anchorActive: row.anchor_active === true,
    placeCount: Number(row.place_count ?? 0),
    activePlaceCount: Number(row.active_place_count ?? 0),
    scopedRoleCount: Number(row.scoped_role_count ?? 0),
    rootOrder: (row.root_order ?? []) as string[],
  }));
}

export interface UpsertCountryInput {
  code: string;
  nameEn: string;
  unitSystem: string;
  currencyCode: string | null;
  displayOrder: number;
}

export async function upsertCountry(input: UpsertCountryInput): Promise<void> {
  const { error } = await rpc("admin_upsert_country", {
    p_code: input.code,
    p_name_en: input.nameEn,
    p_unit_system: input.unitSystem,
    p_currency_code: input.currencyCode,
    p_display_order: input.displayOrder,
  });
  if (error) throw readFailed(error);
}

/**
 * Opening or closing a market. A close is REFUSED with `scopedRolesExist` while
 * country-scoped roles point at it; the console then offers the explicit forced
 * close, which hides the market and keeps every grant (F4/F5 — the door is the
 * authority in both branches).
 */
export async function setCountryActive(input: {
  code: string;
  active: boolean;
  forceHide?: boolean;
}): Promise<void> {
  const { error } = await rpc("admin_set_country_active", {
    p_code: input.code,
    p_active: input.active,
    p_force_hide: input.forceHide === true,
  });
  if (error) throw readFailed(error);
}

/** An EMPTY id list resets the market to the global root order. */
export async function setCountryRootOrder(input: {
  code: string;
  categoryIds: string[];
}): Promise<void> {
  const { error } = await rpc("admin_set_country_root_order", {
    p_code: input.code,
    p_category_ids: input.categoryIds,
  });
  if (error) throw readFailed(error);
}

/**
 * L5 part 3 — every market's readiness (`admin_markets()`, `countries:view`, global), out of shape
 * refused as a typed failure by `parseMarkets`.
 */
export async function listMarkets(): Promise<MarketRow[]> {
  const { data, error } = await supabase.rpc("admin_markets");
  if (error) throw readFailed(error);
  return parseMarkets(data);
}

/**
 * L5 part 3 — a market's status or fields (`admin_set_market`, its permission, step-up, scoped
 * to the row's country): only the keys given are sent; the door is the authority on each value.
 */
export async function setMarket(input: {
  code: string;
  changes: MarketFieldChanges | { status: MarketStatus };
}): Promise<void> {
  const { error } = await rpc("admin_set_market", {
    p_country: input.code,
    p_changes: input.changes,
  });
  if (error) throw readFailed(error);
}

/**
 * lovable-lx2 part 1 (DEC-720) — marks one feature's checks as passed in one market
 * (`admin_market_feature_ready`, `markets:update`, step-up): it does not switch the feature on,
 * it only lets it be switched on. The note (1 to 280 characters) is kept in the audit log.
 */
export async function markMarketFeatureReady(input: {
  code: string;
  feature: string;
  note: string;
}): Promise<void> {
  const { error } = await rpc("admin_market_feature_ready", {
    p_country: input.code,
    p_feature: input.feature,
    p_note: input.note,
  });
  if (error) throw readFailed(error);
}

/**
 * lovable-lx2 part 1 (DEC-720) — turns one feature of one market on or off
 * (`admin_market_feature_set`, `markets:update`, step-up), with its note. The door is the
 * authority: a feature whose checks are not passed and a charging one without its launch credits
 * are refused.
 */
export async function setMarketFeature(input: {
  code: string;
  feature: string;
  on: boolean;
  note: string;
}): Promise<void> {
  const { error } = await rpc("admin_market_feature_set", {
    p_country: input.code,
    p_feature: input.feature,
    p_on: input.on,
    p_note: input.note,
  });
  if (error) throw readFailed(error);
}

/* -------------------------------- sieve ---------------------------------- */

export interface CountryFilter {
  /** Matched against the name and the code. */
  search: string;
  /** "" = both, "open" | "closed" otherwise. */
  status: string;
}

/** ONE READ, sieved in the browser: a keystroke costs no request (G2). */
export function filterCountries(rows: CountryRow[], filter: CountryFilter): CountryRow[] {
  const needle = filter.search.trim().toLowerCase();
  return rows.filter((row) => {
    if (filter.status === "open" && !row.isActive) return false;
    if (filter.status === "closed" && row.isActive) return false;
    if (needle === "") return true;
    return row.nameEn.toLowerCase().includes(needle) || row.code.toLowerCase().includes(needle);
  });
}

export const COUNTRY_COLUMN_PRIORITIES = {
  name: "primary",
  status: "primary",
  market: "secondary",
  places: "secondary",
  units: "secondary",
  rail: "detail",
  roles: "detail",
  updated: "wide",
} as const;
