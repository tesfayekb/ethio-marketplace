import { RUN, rand } from "./posting";
import { SCRATCH_PREFIXES } from "./scratch";
import { adminClient } from "./users";

/**
 * STAGE 2 B6 (DEC-611) — THE PHOTOS A SCREENING TEST PLANTS AND READS BACK.
 *
 * The doubted photos of an ad are the claim's own material (`judge.photos`): a photo with an open
 * review row (`decided_at` null) whose label is not `held`. The state names the four ways a scratch
 * photo stands beside that rule:
 *
 * - `doubted`: an open review the upload check left (`unsure`), the photo hidden;
 * - `held`: an open review whose label is `held` (kept for staff, never doubted);
 * - `decided`: a review a person already decided (`allowed`), no longer doubted;
 * - `bare`: no review row at all.
 *
 * Every photo is planted hidden (`unscreened` true), a row only: no file is stored, the doors read the
 * row and never the bytes. A deleted ad takes its photo rows (and their reviews) with it, and the
 * queue that purges a deleted row's files takes the scratch keys, which name nothing stored.
 */
export type PlantedState = "doubted" | "held" | "decided" | "bare";

function fail(step: string, message: string): never {
  throw new Error(`[e2e:photos] ${step} failed: ${message}`);
}

/**
 * One scratch photo of the ad at `order`, in `state`; `withCard` false leaves it no card variant (the
 * claim names a doubted photo's card, or null when the row has none). Answers the photo's id.
 */
export async function plantPhoto(
  listingId: string,
  order: number,
  state: PlantedState,
  withCard = true,
): Promise<string> {
  const key = `${SCRATCH_PREFIXES.dash}${RUN}/screening-${rand()}-${order}.webp`;
  const planted = await adminClient()
    .from("listing_photos")
    .insert({
      listing_id: listingId,
      storage_path: key,
      display_order: order,
      exif_stripped: true,
      unscreened: true,
      paths: withCard ? { card: { partition: "default", key } } : {},
    })
    .select("id")
    .single();
  if (planted.error) fail(`the photo ${order}`, planted.error.message);
  const id = String(planted.data.id);
  if (state === "bare") return id;
  const review = await adminClient()
    .from("listing_photo_reviews")
    .insert({
      photo_id: id,
      listing_id: listingId,
      label: state === "held" ? "held" : "unsure",
      ...(state === "decided" ? { decided_at: new Date().toISOString(), decision: "allowed" } : {}),
    });
  if (review.error) fail(`the review of photo ${order}`, review.error.message);
  return id;
}

/** One photo of the ad as a test reads it back: still hidden or not, and its review's state. */
export type PhotoSeen = {
  id: string;
  order: number;
  unscreened: boolean;
  /** `none` (no review row), `open` (not decided), or the decision's word (`allowed`, `second_ai`). */
  review: string;
  /** The person who decided the review; null for none, for an open one and for the second AI. */
  decidedBy: string | null;
};

/** The ad's photos by display order, each as `PhotoSeen`. */
export async function photosOf(listingId: string): Promise<PhotoSeen[]> {
  const photos = await adminClient()
    .from("listing_photos")
    .select("id, display_order, unscreened")
    .eq("listing_id", listingId)
    .order("display_order", { ascending: true });
  if (photos.error) fail("reading the photos", photos.error.message);
  const reviews = await adminClient()
    .from("listing_photo_reviews")
    .select("photo_id, decided_at, decided_by, decision")
    .eq("listing_id", listingId);
  if (reviews.error) fail("reading the reviews", reviews.error.message);
  return (photos.data ?? []).map((photo) => {
    const review = (reviews.data ?? []).find((row) => row.photo_id === photo.id);
    return {
      id: String(photo.id),
      order: Number(photo.display_order),
      unscreened: photo.unscreened === true,
      review: review === undefined ? "none" : (review.decision ?? "open"),
      decidedBy: review?.decided_by ?? null,
    };
  });
}

/** The ad's `screening.photos_shown` audit rows' meta, oldest first (the apply door writes one per move that shows a photo). */
export async function photosShownOf(listingId: string): Promise<Array<Record<string, unknown>>> {
  const { data, error } = await adminClient()
    .from("audit_log")
    .select("meta")
    .eq("action", "screening.photos_shown")
    .eq("entity_id", listingId)
    .order("created_at", { ascending: true });
  if (error) fail("reading the audit rows", error.message);
  return (data ?? []).map((row) =>
    typeof row.meta === "object" && row.meta !== null && !Array.isArray(row.meta)
      ? Object.fromEntries(Object.entries(row.meta))
      : {},
  );
}
