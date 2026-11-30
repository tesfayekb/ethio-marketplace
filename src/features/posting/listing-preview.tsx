import type { AttrOption } from "./attribute-options";
import type { AttrDef, DraftPhotoRow } from "./posting-service";
import type { DealLists } from "./types";
import { ListingDetail } from "./preview/listing-detail";

/**
 * U6-C2b — WHAT THE BUYER WILL SEE (spec §4 B2 step 8), as the wizard's and the review step's
 * card. INC-1374 — the card is the one ad view drawn short (`ListingDetail compact`): its title,
 * price, cover, deal and place lines are the ad view's own, never a second copy.
 */
export function ListingPreview({
  tier,
  title,
  description,
  priceMode,
  priceAmount,
  priceCurrency,
  pricePeriod,
  priceBp = null,
  basisLabel = null,
  deal = null,
  dealDefinitions,
  priceNegotiable = false,
  attributes,
  definitions,
  attributeOptions = {},
  photos,
  illustrationUrl = null,
  photosSoon = false,
  coverage,
  country,
  contactPref,
}: {
  /** Turn T1 — the ad's level key as read; null = not known. */
  tier: string | null;
  title: string;
  description: string;
  priceMode: string;
  priceAmount: number | null;
  priceCurrency: string | null;
  pricePeriod: string | null;
  /** DEC-079 — a commission in basis points; judged before any amount (L6). */
  priceBp?: number | null;
  /** DEC-079 — the basis option's label, so a money price reads "per <basis>". */
  basisLabel?: string | null;
  /** Bundle 4 step 10 — the door's deal lists: the size and terms lines under the price. */
  deal?: DealLists | null;
  /** Turn 5 item 2 — definitions for the size and terms lines only (defaults to `definitions`). */
  dealDefinitions?: AttrDef[];
  /** DEC-081 — "Price is negotiable", shown as a badge beside the price. */
  priceNegotiable?: boolean;
  attributes: Record<string, unknown>;
  definitions: AttrDef[];
  attributeOptions?: Record<string, AttrOption[]>;
  photos: DraftPhotoRow[];
  /** Step 14 — the nearest ancestor category's picture, shown when there is no photo. */
  illustrationUrl?: string | null;
  /** Step 15 — the seller ticked "Photos coming soon". */
  photosSoon?: boolean;
  coverage: string[];
  /** The market the coverage belongs to, so place names can be resolved. */
  country: string | null;
  contactPref: Record<string, unknown>;
}) {
  return (
    <ListingDetail
      compact
      actor="owner"
      tier={tier}
      look={null}
      title={title}
      description={description}
      priceMode={priceMode}
      priceAmount={priceAmount}
      priceCurrency={priceCurrency}
      pricePeriod={pricePeriod}
      priceBp={priceBp}
      basisLabel={basisLabel}
      deal={deal}
      {...(dealDefinitions === undefined ? {} : { dealDefinitions })}
      priceNegotiable={priceNegotiable}
      attributes={attributes}
      definitions={definitions}
      attributeOptions={attributeOptions}
      photos={photos}
      illustrationUrl={illustrationUrl}
      photosSoon={photosSoon}
      coverage={coverage}
      country={country}
      contactPref={contactPref}
      sellerAlias={null}
      sellerBusinessName={null}
    />
  );
}

export default ListingPreview;
