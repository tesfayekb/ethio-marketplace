import { seedListingRow } from "./listing-seed";
import { destroyLocation, seedScratchChain } from "./locations";
import { destroyCategoryBranch, destroyListingsOf, RUN, rand, seedCategoryBranch } from "./posting";
import { adminClient } from "./users";

/**
 * CURSOR STAGE 2 A1, MOVED HERE IN PULL REQUEST B, PART 2 — A SCRATCH AD IN REVIEW, AND THE ROWS THE
 * SCREENING SPECS READ OF IT. Two specs seed an ad and read its job, its verdicts and its status
 * (e2e/screening-pipeline.spec.ts and e2e/screening-judge.spec.ts), so the seeding is one function, not
 * a copy in each (K1). Every row made here is a scratch row; the spec's `afterEach` reaps it through
 * the bed it passed (the ads first, then — after any scratch market — the places and categories).
 */

/** What a spec has made and must remove: the sellers whose ads it seeded, the places, the categories. */
export type Bed = { sellers: string[]; regions: string[]; branches: string[][] };

export function newBed(): Bed {
  return { sellers: [], regions: [], branches: [] };
}

/** A seller with its own category branch and its own place, all three recorded on the bed. */
export async function placeSeller<T extends { id: string }>(bed: Bed, seller: T) {
  bed.sellers.push(seller.id);
  const { parent, leaf } = await seedCategoryBranch();
  bed.branches.push([String(parent.slug), String(leaf.slug)]);
  const chain = await seedScratchChain("ET");
  bed.regions.push(String(chain.region.slug));
  return { ...seller, leafId: String(leaf.id), cityId: String(chain.city.id) };
}

/** The ads of the bed's sellers go first: a scratch market they are homed in may then be removed. */
export async function reapAds(bed: Bed): Promise<void> {
  for (const sellerId of bed.sellers.splice(0)) await destroyListingsOf(sellerId);
}

/** The places and categories go last, after any scratch market. */
export async function reapPlaces(bed: Bed): Promise<void> {
  for (const slug of bed.regions.splice(0)) await destroyLocation(slug);
  for (const branch of bed.branches.splice(0)) await destroyCategoryBranch(branch);
}

export type PlacedSeller = { id: string; leafId: string; cityId: string };

/** A scratch ad of the seller in `status`, with its place; extra columns ride in `more`. */
export async function seedAd(
  seller: PlacedSeller,
  status: string,
  more: Record<string, unknown> = {},
): Promise<string> {
  const live = status === "active";
  const published = new Date(Date.now() - 20 * 86_400_000).toISOString();
  const row = await seedListingRow(
    {
      category_id: seller.leafId,
      seller_id: seller.id,
      location_id: seller.cityId,
      home_country_code: "ET",
      title: `E2E screening ${RUN.replace(/[0-9]/g, "x")} ${rand().replace(/[0-9]/g, "q")}`,
      description: "e2e scratch listing for the screening pipeline",
      attributes: {},
      price_mode: "fixed",
      price_amount: 100,
      price_currency: "ETB",
      price_period: "once",
      price_set_at: published,
      contact_pref: { messages: true },
      status,
      tier: "regular",
      published_at: live ? published : null,
      published_first_at: live ? published : null,
      expires_at: live ? new Date(Date.now() + 10 * 86_400_000).toISOString() : null,
      ...more,
    },
    { tag: "scp", beyondFreeSlots: "level" },
  );
  const located = await adminClient()
    .from("listing_locations")
    .insert({ listing_id: row.id, location_id: seller.cityId, position: 1 });
  if (located.error) throw new Error(`[e2e:scp] coverage failed: ${located.error.message}`);
  return String(row.id);
}

export async function jobsOf(listingId: string) {
  const { data, error } = await adminClient()
    .from("screening_jobs")
    .select("id, state, stage, outcome, fingerprint")
    .eq("item_id", listingId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`[e2e:scp] reading the jobs failed: ${error.message}`);
  return data ?? [];
}

export async function verdictsOf(listingId: string) {
  const { data, error } = await adminClient()
    .from("screening_verdicts")
    .select("id, pass, decision, fingerprint, rules_version, codes")
    .eq("item_id", listingId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`[e2e:scp] reading the verdicts failed: ${error.message}`);
  return data ?? [];
}

export async function listingRow(listingId: string) {
  const { data, error } = await adminClient()
    .from("listings")
    .select("status, street_address, directions, pin_lat, pin_lng, updated_at")
    .eq("id", listingId)
    .single();
  if (error) throw new Error(`[e2e:scp] reading the listing failed: ${error.message}`);
  return data;
}
