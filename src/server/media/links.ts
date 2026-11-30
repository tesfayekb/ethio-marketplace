import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { gateRefusal, ReaderError, readFailed } from "@/lib/reader-failure";
import { isPartition, readLinks, type Partition } from "./storage";

/**
 * INC-588 / D151 — WHO GETS A PHOTO'S LINK, AND FOR HOW LONG.
 *
 * The upload route stores every variant as `{ partition, key }` in
 * `listing_photos.paths`, never a URL, and the `listing-photos` bucket is
 * private (the operator's choice of 2026-10-13: links that expire, D151). A
 * reader therefore asks for links: the CALLER's own client reads the photo
 * rows first, so `listing_photos`' policies decide whose rows come back — the
 * seller's own (`listing_photos_member_read`) and anyone's for an active
 * listing's stripped photos, and a sold one's for 30 days after it sold
 * (`listing_photos_public_read` and `listing_photos_member_read`, through
 * `listing_is_public`). Staff read the others through
 * the door `admin_photo_link_rows` (INC-1242; below). Only then does the service
 * client sign the keys of the rows that came back. Nobody is shown a photo
 * they could not already read; only stripped rows are signed, as the
 * bucket's own public rule requires.
 */

/** One hour: a page left open longer asks again (the client refreshes at 45 minutes). */
export const PHOTO_LINK_SECONDS = 3600;

/**
 * The variants a reader may draw. `original` is the cover's key under its legacy name.
 * D162 adds the middle size (`mid`, 960 px), which photos stored before it lack.
 */
export const READ_VARIANTS = ["card", "thumb", "mid", "cover"] as const;

/** A request names at most this many photos (a listing holds at most ten). */
export const MAX_LINK_PHOTOS = 30;

export interface PhotoRowForLinks {
  id: string;
  paths: unknown;
  exif_stripped: boolean | null;
}

export interface VariantRef {
  variant: string;
  partition: Partition;
  key: string;
}

/** The signable variants of one stored photo; a bare string or a partition outside the registry's shape is skipped. */
export function variantRefs(paths: unknown): VariantRef[] {
  if (paths === null || typeof paths !== "object" || Array.isArray(paths)) return [];
  const record = paths as Record<string, unknown>;
  const refs: VariantRef[] = [];
  for (const variant of READ_VARIANTS) {
    const ref = record[variant];
    if (ref === null || typeof ref !== "object") continue;
    const { partition, key } = ref as { partition?: unknown; key?: unknown };
    if (typeof key !== "string" || key === "") continue;
    if (!isPartition(partition)) continue;
    refs.push({ variant, partition, key });
  }
  return refs;
}

/**
 * INC-606 — the variants a request asks for (`["card", "thumb"]` for a listing
 * card), or every readable variant when it names none. Null for a malformed list.
 */
export function variantsOf(raw: unknown): readonly string[] | null {
  if (raw === undefined) return READ_VARIANTS;
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const known = new Set<string>(READ_VARIANTS);
  if (!raw.every((variant) => typeof variant === "string" && known.has(variant))) return null;
  return [...new Set(raw as string[])];
}

/** The photo ids of a request body: strings only, each once, at most MAX_LINK_PHOTOS. */
export function photoIdsOf(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const ids = [...new Set(raw.filter((id): id is string => typeof id === "string" && id !== ""))];
  if (ids.length === 0 || ids.length > MAX_LINK_PHOTOS) return null;
  return ids;
}

/**
 * INC-1242 — THE STAFF'S ROWS, THROUGH THEIR DOOR. A staff member's own read of
 * `listing_photos` no longer returns other people's photos (the staff rule is
 * gone from the table); the ids the caller's read did not answer are asked once
 * of `admin_photo_link_rows` as the caller (listings:view, the ads in the
 * caller's countries). A gate refusal means the caller is not staff: those ids
 * are absent, as they are for any photo the caller may not read, and nothing is
 * logged as a route error. Any other failure is thrown for the route's 503; an
 * answer out of shape is a `malformed` failure.
 */
async function readStaffLinkRows(
  reader: SupabaseClient<Database>,
  photoIds: readonly string[],
): Promise<PhotoRowForLinks[]> {
  const { data, error } = await reader.rpc("admin_photo_link_rows", {
    p_photo_ids: [...photoIds],
  });
  if (error) {
    if (gateRefusal(error) !== null) return [];
    throw readFailed(error);
  }
  if (!Array.isArray(data)) {
    throw new ReaderError({ class: "malformed", message: "admin_photo_link_rows malformed" });
  }
  const rows: PhotoRowForLinks[] = [];
  for (const item of data as unknown[]) {
    const row =
      item !== null && typeof item === "object" ? (item as Record<string, unknown>) : null;
    const stripped = row?.["exif_stripped"];
    if (
      row === null ||
      typeof row["id"] !== "string" ||
      (stripped !== null && typeof stripped !== "boolean")
    ) {
      throw new ReaderError({ class: "malformed", message: "admin_photo_link_rows malformed" });
    }
    rows.push({ id: row["id"], paths: row["paths"], exif_stripped: stripped });
  }
  return rows;
}

/**
 * DEC-195 (bundle 19 turn 27) — ONE READER-AND-SIGNER for every door that
 * hands out photo links: the rows are read as the CALLER's client (so
 * `listing_photos`' own policies decide what comes back), then signed by the
 * service client for PHOTO_LINK_SECONDS. Throws on a failed read or a failed
 * signature — each door turns that into its own refusal (the photo-links
 * route a 503; the feed an answer without `coverLinks`). A signed-in caller's
 * route passes `staffDoor`: the ids its own read left out are then asked of the
 * staff door (INC-1242); the feed never does.
 */
export async function readAndSignPhotoLinks(
  reader: SupabaseClient<Database>,
  photoIds: readonly string[],
  variants: readonly string[] = READ_VARIANTS,
  options: { staffDoor?: boolean } = {},
): Promise<Record<string, Record<string, string>>> {
  const { data: rows, error } = await reader
    .from("listing_photos")
    .select("id, paths, exif_stripped")
    .in("id", [...photoIds]);
  if (error) throw readFailed(error);
  const own: PhotoRowForLinks[] = rows ?? [];
  const answered = new Set(own.map((row) => row.id));
  const left = photoIds.filter((id) => !answered.has(id));
  const staff =
    options.staffDoor === true && left.length > 0 ? await readStaffLinkRows(reader, left) : [];
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return signPhotoRows(supabaseAdmin, [...own, ...staff], variants);
}

/**
 * D234 speed turn S2 — THE PHOTOS OF A PUBLIC LISTING DOCUMENT. `public_listing`,
 * read as the caller (the anonymous client), answers only the photos the public
 * policy admits — stripped and not held (`public_listing_json`, the predicate of
 * `listing_photos_public_read`) — so its rows are signed as they stand, with no
 * second read: the ad page's photos in its server HTML, the share image's
 * redirect. At most MAX_LINK_PHOTOS. Every other door reads its rows as the
 * caller first (readAndSignPhotoLinks).
 */
export async function signPublicPhotos(
  photos: readonly { id: string; paths: unknown }[],
  variants: readonly string[] = READ_VARIANTS,
): Promise<Record<string, Record<string, string>>> {
  const rows = photos
    .filter((photo) => photo.id !== "")
    .slice(0, MAX_LINK_PHOTOS)
    .map((photo) => ({ id: photo.id, paths: photo.paths, exif_stripped: true }));
  if (rows.length === 0) return {};
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return signPhotoRows(supabaseAdmin, rows, variants);
}

/**
 * Signs every readable variant of the given rows: `{ [photoId]: { [variant]: link } }`.
 * Rows not stripped are left out; a photo with no signable variant is absent.
 */
export async function signPhotoRows(
  service: SupabaseClient<Database>,
  rows: PhotoRowForLinks[],
  variants: readonly string[] = READ_VARIANTS,
): Promise<Record<string, Record<string, string>>> {
  const wanted = rows
    .filter((row) => row.exif_stripped === true)
    .map((row) => ({
      id: row.id,
      refs: variantRefs(row.paths).filter((ref) => variants.includes(ref.variant)),
    }));
  const out: Record<string, Record<string, string>> = {};
  for (const partition of new Set(wanted.flatMap((row) => row.refs.map((ref) => ref.partition)))) {
    const keys = wanted.flatMap((row) =>
      row.refs.filter((ref) => ref.partition === partition).map((ref) => ref.key),
    );
    const links = await readLinks(service, partition, [...new Set(keys)], PHOTO_LINK_SECONDS);
    for (const row of wanted) {
      for (const ref of row.refs) {
        const link = ref.partition === partition ? links.get(ref.key) : undefined;
        if (link === undefined) continue;
        out[row.id] = { ...(out[row.id] ?? {}), [ref.variant]: link };
      }
    }
  }
  return out;
}
