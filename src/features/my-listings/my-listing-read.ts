import { readFailed } from "@/lib/reader-failure";
import { splitRefusal } from "@/lib/refusal";
import { rpc } from "@/lib/supabase-door";

import { LISTING_GROUPS, parseRow, type ListingGroup, type MyListingRow } from "./my-listings";

/**
 * lovable-lpw (INC-1788) — THE READ OF ONE OF THE SELLER'S ADS, apart from its actions and their
 * words (my-listing.ts, which hands it on). The shell's crumb on an ad's Edit makes this read
 * (src/components/shell/seller-crumbs.tsx); while it came with the actions, every word of the
 * seller's pages and of the posting wizard's refusals counted as a word the shell can show and
 * rode every visitor's first download (scripts/conformance/strings-layers.ts).
 */
export interface MyListing {
  listing: MyListingRow;
  group: ListingGroup;
  /** The live status a closed ad reopens to; null for any other ad. */
  resumeStatus: "active" | "reduced" | null;
  countryCode: string | null;
  /** D174 3, D175 2 — the admin's renew setting. */
  renewAllowed: boolean;
  renewDays: number | null;
}

type Rec = Record<string, unknown>;

function isObject(value: unknown): value is Rec {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isStrOrNull(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

/** The door's answer, or null on any mismatch (F4). */
export function parseMyListing(value: unknown): MyListing | null {
  if (!isObject(value)) return null;
  // M1b: the shared row parser retains publicId, defaulting older answers to null.
  const listing = parseRow(value.listing);
  if (listing === null) return null;
  const group = LISTING_GROUPS.find((entry) => entry === value.group);
  if (group === undefined) return null;
  const resume = value.resumeStatus;
  if (!(resume === null || resume === "active" || resume === "reduced")) return null;
  if (!isStrOrNull(value.countryCode) || typeof value.renewAllowed !== "boolean") return null;
  const days = value.renewDays;
  if (!(days === null || (typeof days === "number" && Number.isInteger(days) && days > 0)))
    return null;
  return {
    listing,
    group,
    resumeStatus: resume,
    countryCode: value.countryCode,
    renewAllowed: value.renewAllowed,
    renewDays: days,
  };
}

/**
 * The ad, as its seller; `"notYours"` when the door says the ad is not the
 * caller's (or does not exist). Any other failure, and a malformed answer, throws.
 */
export async function readMyListing(listingId: string): Promise<MyListing | "notYours"> {
  const { data, error } = await rpc("my_listing", { p_listing_id: listingId });
  if (error) {
    // F1-7a — the gate's code, cut at its first colon (the one reader's cut), not the old sentence.
    if (splitRefusal(error.message.trim()).key === "notYourListing") return "notYours";
    throw readFailed(error);
  }
  const parsed = parseMyListing(data);
  if (parsed === null) throw new Error("my_listing: malformed answer");
  return parsed;
}
