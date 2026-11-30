import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

/**
 * Foundations turn 3 (DEC-237) — "THIS LISTING IS THE CALLER'S": one read AS
 * THE CALLER, carrying both conditions — the id and the seller — never a
 * caller-scoped read alone (INC-830). The three outcomes stay distinct; each
 * route maps them to its own answers.
 */
export type Row<C extends string> = Record<string, unknown> & { readonly __columns?: C };

export type OwnListingOutcome<C extends string> =
  | { row: Row<C> }
  | { error: PostgrestError }
  | { row: null };

/**
 * C2b ruling 3 (INC-1405) — THE COLUMNS A SELLER'S OWN READ OF `listings` MAY NAME.
 *
 * `authenticated` holds SELECT on `listings` column by column (read on ethio-staging and
 * ethio-prod with `has_column_privilege`, the same on both); a read as the caller that names any
 * other column answers `42501 permission denied for table listings` for the whole read, as the
 * upload route's first draft did with `home_country_code` (INC-537's class, its second time). The
 * set is those columns, sorted; `ownListing` refuses a column outside it before it reads.
 */
export const OWNER_READABLE_COLUMNS: ReadonlySet<string> = new Set([
  "attributes",
  "category_id",
  "cover_photo_id",
  "created_at",
  "description",
  "directions",
  "draft_step",
  "draft_updated_at",
  "expires_at",
  "id",
  "location_id",
  "photos_soon",
  "pin_precision",
  "pin_show_lat",
  "pin_show_lng",
  "pin_zoom",
  "poster_expires_at",
  "price_amount",
  "price_bp",
  "price_currency",
  "price_mode",
  "price_negotiable",
  "price_period",
  "price_unit",
  "price_unit_text",
  "published_at",
  "published_first_at",
  "renewed_count",
  "seller_id",
  "sold_at",
  "status",
  "street_address",
  "tier",
  "title",
  "updated_at",
  "video_url",
]);

/** The names in a select list that the owner's grant does not cover (a `*`, an alias or an embed too). */
export function columnsOutsideGrant(columns: string): string[] {
  return columns
    .split(",")
    .map((name) => name.trim())
    .filter((name) => !OWNER_READABLE_COLUMNS.has(name));
}

export async function ownListing<C extends string>(
  supabase: SupabaseClient<Database>,
  userId: string,
  listingId: string,
  columns: C,
): Promise<OwnListingOutcome<C>> {
  const outside = columnsOutsideGrant(columns);
  if (outside.length > 0) {
    throw new Error(
      `ownListing: ${outside.map((name) => JSON.stringify(name)).join(", ")} is outside the owner-readable columns of listings`,
    );
  }
  const { data, error } = await supabase
    .from("listings")
    .select(columns)
    .eq("id", listingId)
    .eq("seller_id", userId)
    .maybeSingle();
  if (error) return { error };
  if (data === null) return { row: null };
  return { row: data as unknown as Row<C> };
}
