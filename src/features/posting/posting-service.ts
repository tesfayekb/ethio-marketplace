import { answeredRows } from "@/lib/answered-rows";
import { errorText } from "@/lib/error-text";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rateUntilOf, refusalCode, refusalsOf, splitRefusal } from "@/lib/refusal";
import {
  callRoute,
  routeFailure,
  uploadRoute,
  type RouteAnswer,
  type RoutePath,
} from "@/lib/route-client";
import { currentSession } from "@/lib/supabase-door";
import { tierOf } from "@/components/marketplace/card-tier";
import { supabase } from "@/integrations/supabase/client";
import type { Certification } from "@/features/my-listings/my-listing";

import { createDoorQueue, type DoorQueue } from "./door-queue";
import { readPin, type Pin, type PinPrecision } from "./map/pin";
import { isRateRefusal } from "./refusal-text";
import type { CategoryFacts, DoorAnswer } from "./types";
import type { VisibleWhen } from "./visible-when";
import { shapePlanCaps, shapePostingSchema } from "./schema-shape";
import type { PlaceFact } from "./where-seed";

// D234 speed turn S1 — the pure shapers live in schema-shape.ts; re-exported for every caller.
export { shapeDeal, shapePostingSchema } from "./schema-shape";

/**
 * U6-C1a — THE WIZARD'S ONLY WAY TO THE SERVER.
 *
 * THE CLIENT NEVER WRITES A TABLE. Every mutation goes through an A2/B1 route,
 * which goes through a Tier-A door, which is the authority (F3). The client
 * mirrors validation only to keep `Next` from being pointless — the verdict that
 * counts always comes back from here.
 *
 * READS are a different matter: a seller's own draft and its photos are read
 * straight through the browser client, because `listings_member_read` and
 * `listing_photos_member_read` already scope them to `auth.uid()`. That is RLS
 * doing its job, not a bypass, and it costs no route.
 */

/** The bearer the routes demand; absent means "not signed in" and the route 401s. */
export function mayResumePosting(status: string): boolean {
  return status === "draft";
}

const UNREACHABLE: DoorAnswer = {
  status: 0,
  ok: false,
  refusals: [],
  payload: {},
  unreachable: true,
};

/** INC-1274 — the sign-in has ended: not a failure to reach a verdict, and no verdict. */
const SIGNED_OUT: DoorAnswer = {
  status: 401,
  ok: false,
  refusals: [],
  payload: {},
  unreachable: false,
  signedOut: true,
};

/**
 * THE ONE ADAPTER from the route client's answer to a door's. A 5xx is not a
 * verdict, it is a failure to reach one — the caller retries rather than
 * showing a refusal that nobody made. A 200 with `ok:false` IS a verdict,
 * refusals and all, and a 401/403/409 is one too (the route names the field),
 * so only the server's own breakage counts as unreachable.
 */
function doorAnswerOf(answer: RouteAnswer): DoorAnswer {
  // INC-1274 — the no-token answer (the call never left) and the route's own 401 say the same
  // thing: the sign-in has ended. The route client reported it to the shell already; here it is the
  // signed-out state, never "unreachable" (which retries) and never a refusal nobody made.
  if (answer.kind === "signedOut") return { ...SIGNED_OUT };
  // Offline, blocked, aborted: NOT a refusal. The caller keeps the form state
  // in memory and retries (C4 — never a blank screen, never a phantom).
  if (answer.kind === "unreachable") return UNREACHABLE;
  const payload = answer.payload ?? {};
  if (answer.status === 401) return { ...SIGNED_OUT };
  return {
    status: answer.status,
    ok: payload["ok"] === true,
    refusals: refusalsOf(payload),
    payload,
    unreachable: answer.status >= 500,
  };
}

/**
 * DEC-135 / INC-439 — a save that hangs is a transport failure, not a wait
 * without end: after this many milliseconds the fetch is aborted and the call
 * answers UNREACHABLE ("unsaved"), retried by the next edit.
 */
export const SAVE_TIMEOUT_MS = 30_000;

export async function call(
  path: string,
  body: BodyInit,
  headers: HeadersInit,
): Promise<DoorAnswer> {
  // Every caller posts a JSON string; the route client sets its Content-Type.
  void headers;
  const answer = await callRoute(path as RoutePath, {
    json: JSON.parse(String(body)) as unknown,
    timeoutMs: SAVE_TIMEOUT_MS,
  });
  return doorAnswerOf(answer);
}

export interface DraftBody {
  listingId: string | null;
  step: number;
  categoryId?: string | null;
  title?: string | null;
  description?: string | null;
  videoUrl?: string | null;
  attributes?: unknown;
  priceMode?: string | null;
  priceAmount?: number | null;
  priceCurrency?: string | null;
  pricePeriod?: string | null;
  /** DEC-079 — a commission in basis points (1250 = 12.5 %); null otherwise. */
  priceBp?: number | null;
  /** DEC-081 — the negotiable flag; the route sends only a literal true as true. */
  priceNegotiable?: boolean;
  posterExpiresAt?: string | null;
  coverage?: string[] | null;
  contactPref?: unknown;
}

/** `POST /api/listings/draft` — creates at step 1, updates at every later step. */
export function saveDraft(body: DraftBody): Promise<DoorAnswer> {
  return call("/api/listings/draft", JSON.stringify(body), {
    "Content-Type": "application/json",
  });
}

/**
 * `POST /api/upload/photo` — the four device-encoded variants, multipart (D162
 * added the middle size, `mid`).
 *
 * XHR rather than `fetch`, for ONE reason: `fetch` cannot report upload
 * progress, and on a slow Ethiopian mobile connection a photo tile that sits at
 * "Sending…" with no number is indistinguishable from a stuck one. The progress
 * here is the browser's real byte count, not an animation.
 *
 * D154 B2 — `replaces` names a stored photo of this listing: the upload is that
 * photo turned or cropped in the editor, and takes its place in the order once
 * it passes every check; a refusal leaves the old photo as it was.
 */
export async function uploadPhoto(
  listingId: string,
  variants: { cover: Blob; mid: Blob; card: Blob; thumb: Blob },
  extension: string,
  onProgress?: (percent: number) => void,
  replaces?: string,
  certification?: Certification,
): Promise<DoorAnswer> {
  const form = new FormData();
  form.set("listingId", listingId);
  if (replaces !== undefined) form.set("replaces", replaces);
  if (certification !== undefined) {
    form.set("certified", certification.certified.join(","));
    form.set("language", certification.language);
  }
  for (const variant of ["cover", "mid", "card", "thumb"] as const) {
    // No Content-Type header: the browser sets the multipart boundary itself.
    form.set(variant, variants[variant], `${variant}.${extension}`);
  }

  const answer = await uploadRoute("/api/upload/photo", form, {
    onProgress: onProgress
      ? (loaded, total) => onProgress(Math.min(99, Math.round((loaded / total) * 100)))
      : undefined,
  });
  return doorAnswerOf(answer);
}

/** Bundle 13 turn 12 (D155b / D159) — the background tool's answer. */
export type BackgroundAnswer =
  | { ok: true; picture: Blob; triesLeft: number | null }
  | { ok: false; reason: string; unreachable: boolean; signedOut?: boolean };

/** The provider can take a few seconds; past this the call is a transport failure. */
export const BACKGROUND_TIMEOUT_MS = 60_000;

/**
 * `POST /api/listings/background { listingId, photoId }` — the cover's cut-out as
 * an image, with the ad's tries left (`x-tries-left`), or a refusal by name.
 * Nothing is stored by this call: Keep sends the picture through `uploadPhoto`
 * with `replaces`.
 */
export async function removeBackground(
  listingId: string,
  photoId: string,
): Promise<BackgroundAnswer> {
  const answer = await callRoute("/api/listings/background", {
    json: { listingId, photoId },
    timeoutMs: BACKGROUND_TIMEOUT_MS,
    expect: "bytes",
  });
  if (answer.kind === "signedOut" || (answer.kind === "answered" && answer.status === 401))
    return { ok: false, reason: "", unreachable: false, signedOut: true };
  if (answer.kind !== "answered") return { ok: false, reason: "", unreachable: true };
  const type = answer.headers.get("content-type") ?? "";
  if (answer.ok && type.startsWith("image/") && answer.bytes !== null) {
    const left = Number(answer.headers.get("x-tries-left"));
    return {
      ok: true,
      picture: answer.bytes,
      triesLeft: Number.isInteger(left) && left >= 0 ? left : null,
    };
  }
  const reason = refusalsOf(answer.payload ?? {})[0]?.reason ?? "";
  return { ok: false, reason, unreachable: reason === "" || answer.status >= 500 };
}

/** `POST /api/listings/photos/$id { action: 'cover' }`. */
export function setCoverPhoto(photoId: string): Promise<DoorAnswer> {
  return call(`/api/listings/photos/${photoId}`, JSON.stringify({ action: "cover" }), {
    "Content-Type": "application/json",
  });
}

/**
 * D154 — `POST /api/listings/photos/$id { action: 'move', position }`: the photo to
 * that place in the order (0 = first, the cover; a place past the end means last).
 */
export function movePhoto(photoId: string, position: number): Promise<DoorAnswer> {
  return call(`/api/listings/photos/${photoId}`, JSON.stringify({ action: "move", position }), {
    "Content-Type": "application/json",
  });
}

/** `DELETE /api/listings/photos/$id`. */
export async function deletePhoto(photoId: string): Promise<DoorAnswer> {
  return doorAnswerOf(await callRoute(`/api/listings/photos/${photoId}`, { method: "DELETE" }));
}

export interface DraftRow {
  id: string;
  categoryId: string | null;
  draftStep: number;
  status: string;
  title: string | null;
  description: string | null;
  videoUrl: string | null;
  attributes: Record<string, unknown>;
  /** U6-C2a — the price step (4)'s stored answers, so a resume opens on what was saved. */
  priceMode: string | null;
  priceAmount: number | null;
  priceCurrency: string | null;
  pricePeriod: string | null;
  /** DEC-079 — the stored commission in basis points, null for every other mode. */
  priceBp: number | null;
  /** DEC-081 — the stored `price_negotiable` flag. */
  priceNegotiable: boolean;
  /** The stored timestamptz, trimmed to the `YYYY-MM-DD` the date field holds. */
  posterExpiresAt: string | null;
  /** U6-C2b — step 7's stored channels, in `listing_contact_refusals` shape. */
  contactPref: Record<string, unknown>;
  /**
   * U6-C1-R3b-4 — the map pin as the door stores it. The four columns travel
   * together: `set_listing_pin` writes all four or clears all four, so a resume
   * and the buyer preview read ONE source and cannot disagree about a pin.
   * INC-958 — one value, whole or absent (map/pin.ts `readPin`).
   */
  pin: Pin | null;
  /** Part L — the zoom the pin was saved at (3–20), or null. */
  pinZoom: number | null;
  streetAddress: string | null;
  /** Bundle 2 step 10 (P4) — the seller's directions line, kept with or without a pin. */
  directions: string | null;
  /** Bundle 4 step 15 — "Photos coming soon" as the door stores it. */
  photosSoon: boolean;
  /** Turn T1 — the ad's level key (staff set it), for the preview's level look; null = not known. */
  tier: string | null;
}

export interface DraftPhotoRow {
  id: string;
  displayOrder: number;
  paths: Record<string, unknown> | null;
  storagePath: string | null;
  /** D158 — stored while photo screening was off: shown to no buyer until staff approve the ad. */
  unscreened?: boolean;
  /** D154 B3 — the screen's warnings (`not_relevant`), read by the seller and staff only. */
  warnings?: string[];
  /**
   * Bundle 16 turn 4a/4b (D178) — why the photo is hidden from buyers, while a
   * person has not decided (`listing_photo_reviews`, read by the seller and staff
   * only); null once decided or when the photo was never held back.
   */
  review?: PhotoReviewMark | null;
  /**
   * INC-1122 — the stored photo's own pixel size, where the reader's rows carry it (the public ad
   * reader does); absent or null keeps the gallery's long-edge widths.
   */
  width?: number | null;
  height?: number | null;
}

/** D178 — the labels of a photo kept hidden for a person. */
export const PHOTO_REVIEW_LABELS = ["unsure", "not_right", "fail", "held"] as const;

export type PhotoReviewLabel = (typeof PHOTO_REVIEW_LABELS)[number];

export interface PhotoReviewMark {
  label: PhotoReviewLabel;
  /** A fail's code (the screen's refusal code); null for every other label. */
  code: string | null;
  /** The screen's short phrase (English, the model's words): staff read it as text only. */
  evidence: string | null;
}

/**
 * D154 B3 — the photo row's selected columns, with its warnings embedded.
 * Bundle 16 turn 4b — and its review (D178).
 */
export const PHOTO_ROW_SELECT =
  "id,display_order,paths,storage_path,unscreened,width,height,warning:listing_photo_warnings(codes),review:listing_photo_reviews(label,code,evidence,decided_at)";

/**
 * Bundle 16 turn 4b (D178) — an embedded `listing_photo_reviews` row, read as an
 * object or a one-item list: an open review with a known label, or null (none,
 * decided, or unreadable).
 */
export function photoReviewOf(embedded: unknown): PhotoReviewMark | null {
  const row = Array.isArray(embedded) ? embedded[0] : embedded;
  if (row === null || typeof row !== "object") return null;
  const raw = row as Record<string, unknown>;
  const label = raw["label"];
  if (typeof label !== "string" || !(PHOTO_REVIEW_LABELS as readonly string[]).includes(label)) {
    return null;
  }
  if (raw["decided_at"] !== null && raw["decided_at"] !== undefined) return null;
  return {
    label: label as PhotoReviewLabel,
    code: typeof raw["code"] === "string" ? raw["code"] : null,
    evidence: typeof raw["evidence"] === "string" ? raw["evidence"] : null,
  };
}

/**
 * Bundle 16 turn 4b (D158, D178) — a photo held while photo checking was off: it
 * is approved with the ad. A hidden photo with no review row was held before
 * turn 4a; a photo the check judged waits for its own decision.
 */
export function heldWithAd(row: Pick<DraftPhotoRow, "unscreened" | "review">): boolean {
  return row.unscreened === true && (row.review == null || row.review.label === "held");
}

/**
 * D154 B3 — the codes of an embedded `listing_photo_warnings` row: one row per
 * photo (or none), read as an object or a one-item list; anything else is none.
 */
export function photoWarningsOf(embedded: unknown): string[] {
  const row = Array.isArray(embedded) ? embedded[0] : embedded;
  if (row === null || typeof row !== "object") return [];
  const codes = (row as Record<string, unknown>)["codes"];
  return Array.isArray(codes)
    ? codes.filter((code): code is string => typeof code === "string")
    : [];
}

function numOrNull(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * INC-389 — the owner-only read of a listing's private columns. `null` when the
 * listing is not the caller's (the door's refusal); any other failure throws (F4).
 */
async function readOwnPrivate(listingId: string): Promise<Record<string, unknown> | null> {
  const { data, error } = await supabase.rpc("my_listing_private", { p_listing_id: listingId });
  if (error) {
    // F1-7a — the gate's code, cut at its first colon (the one reader's cut), not the old sentence.
    if (splitRefusal(error.message.trim()).key === "notYourListing") return null;
    throw readFailed(error);
  }
  return data !== null && typeof data === "object" && !Array.isArray(data)
    ? (data as Record<string, unknown>)
    : null;
}

/**
 * The owner's own draft, read as the owner (RLS). `null` means the row is not
 * this account's — which the surface says in words, never as a blank screen.
 * `caps` are the AD's own (its level and its reach, `listing_caps` through the
 * owner's door); `null` when the door does not say them (not known).
 */
export async function readDraft(listingId: string): Promise<{
  draft: DraftRow;
  photos: DraftPhotoRow[];
  coverage: string[];
  caps: PlanCaps | null;
} | null> {
  const { data, error } = await supabase
    .from("listings")
    .select(
      "id,category_id,draft_step,status,title,description,video_url,attributes,price_mode,price_amount,price_currency,price_period,price_bp,price_negotiable,poster_expires_at,pin_precision,pin_zoom,street_address,directions,photos_soon,tier",
    )
    .eq("id", listingId)
    .maybeSingle();
  if (error) throw readFailed(error);
  if (!data) return null;
  // INC-1278 — an answer that is no listing row is a failed read, never an ad with empty fields.
  if (typeof data.id !== "string" || typeof data.status !== "string") {
    throw readFailed("the ad's row: an answer that does not parse");
  }

  // INC-389 — contact_pref and the true pin are private columns: the owner reads
  // them through the owner-only door; a row that is not this account's is null.
  const own = await readOwnPrivate(listingId);
  if (own === null) return null;

  const { data: photos, error: photoError } = await supabase
    .from("listing_photos")
    .select(PHOTO_ROW_SELECT)
    .eq("listing_id", listingId)
    .order("display_order", { ascending: true });
  if (photoError) throw readFailed(photoError);

  // The coverage rows are the seller's own (`listing_locations` is scoped by the
  // listing's owner), read by the door's own `position` (M10), then created_at,
  // then id: the FIRST row is the item's own place — position 1, by the column.
  const { data: places, error: placeError } = await supabase
    .from("listing_locations")
    .select("location_id,created_at")
    .eq("listing_id", listingId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (placeError) throw readFailed(placeError);

  return {
    coverage: answeredRows(places, "listing_locations").map((row) => row.location_id),
    caps: shapePlanCaps(own["caps"] ?? null),
    draft: {
      id: data.id,
      categoryId: data.category_id,
      draftStep: data.draft_step ?? 1,
      status: data.status,
      title: data.title,
      description: data.description,
      videoUrl: data.video_url,
      attributes:
        data.attributes !== null && typeof data.attributes === "object"
          ? (data.attributes as Record<string, unknown>)
          : {},
      priceMode: data.price_mode,
      priceAmount: data.price_amount === null ? null : Number(data.price_amount),
      priceCurrency: data.price_currency,
      pricePeriod: data.price_period,
      priceBp: typeof data.price_bp === "number" ? data.price_bp : null,
      priceNegotiable: data.price_negotiable,
      posterExpiresAt:
        typeof data.poster_expires_at === "string" ? data.poster_expires_at.slice(0, 10) : null,
      contactPref:
        own["contact_pref"] !== null &&
        typeof own["contact_pref"] === "object" &&
        !Array.isArray(own["contact_pref"])
          ? (own["contact_pref"] as Record<string, unknown>)
          : { messages: true },
      pin: readPin(own["pin_lat"], own["pin_lng"], data.pin_precision, "the draft's pin"),
      pinZoom: typeof data.pin_zoom === "number" ? data.pin_zoom : null,
      streetAddress: data.street_address,
      directions: typeof data.directions === "string" ? data.directions : null,
      photosSoon: data.photos_soon === true,
      tier: tierOf(data.tier),
    },
    photos: answeredRows(photos, "listing_photos").map(photoRowOf),
  };
}

/**
 * Bundle 17 turn 2 — one `listing_photos` row as the grid reads it (the columns
 * of `PHOTO_ROW_SELECT`), shared by the owner's read above and the staff's
 * edit read (use-edit-draft.ts), so the two cannot disagree about a photo.
 */
export function photoRowOf(row: {
  id: string;
  display_order: number;
  paths: unknown;
  storage_path: string | null;
  unscreened: boolean | null;
  /** INC-1375 — the stored photo's pixel size; kept only when both are present. */
  width?: number | null;
  height?: number | null;
  warning: unknown;
  review: unknown;
}): DraftPhotoRow {
  return {
    id: row.id,
    displayOrder: row.display_order,
    paths: (row.paths ?? null) as Record<string, unknown> | null,
    storagePath: row.storage_path,
    unscreened: row.unscreened === true,
    warnings: photoWarningsOf(row.warning),
    review: photoReviewOf(row.review),
    ...(row.width != null && row.height != null ? { width: row.width, height: row.height } : {}),
  };
}

/**
 * INC-1242 — the staff's read of one ad's photos: the door `admin_listing_photos`
 * (listings:view, the ad in the caller's countries; the review only for a holder
 * of listings:review for the ad's country). The door answers the columns of
 * `PHOTO_ROW_SELECT`, the warning and the review as objects, so `photoRowOf`
 * reads them as it reads the owner's. Null when the answer is out of shape.
 */
export function parseStaffPhotos(value: unknown): DraftPhotoRow[] | null {
  if (!Array.isArray(value)) return null;
  const rows: DraftPhotoRow[] = [];
  for (const item of value as unknown[]) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) return null;
    const row = item as Record<string, unknown>;
    const order = row["display_order"];
    const paths = row["paths"];
    const path = row["storage_path"];
    if (typeof row["id"] !== "string" || typeof order !== "number" || !Number.isFinite(order)) {
      return null;
    }
    if (paths !== null && (typeof paths !== "object" || Array.isArray(paths))) return null;
    if (path !== null && typeof path !== "string") return null;
    if (typeof row["unscreened"] !== "boolean") return null;
    rows.push(
      photoRowOf({
        id: row["id"],
        display_order: order,
        paths,
        storage_path: path,
        unscreened: row["unscreened"],
        warning: row["warning"],
        review: row["review"],
        width: pixelsOf(row["width"]),
        height: pixelsOf(row["height"]),
      }),
    );
  }
  return rows;
}

/**
 * INC-1375 (staff half) — a stored size the door answers: a positive whole number, else nothing.
 * Never a refusal, so the read keeps working on a database that does not answer sizes yet.
 */
function pixelsOf(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : null;
}

/** A typed failure on a refusal or an answer out of shape; never an empty list for either. */
export async function readStaffPhotos(listingId: string): Promise<DraftPhotoRow[]> {
  const { data, error } = await supabase.rpc("admin_listing_photos", { p_listing_id: listingId });
  if (error) throw readFailed(error);
  const rows = parseStaffPhotos(data);
  if (rows === null) {
    throw new ReaderError({ class: "malformed", message: "admin_listing_photos malformed" });
  }
  return rows;
}

/** W6b-1 R4 — the places of the seller's most recent OTHER listing. */
export interface LastPlaces {
  /** The market the item place sits in. */
  country: string;
  /** The item place (`listings.location_id`) — a city or a sub-city. */
  itemId: string;
  /** Every place it showed in, item place first, in the item place's market only. */
  placeIds: string[];
  /** Bundle 2 Q4 — the last post's pin and its two text lines; null when it had no pin. */
  pin: LastPin | null;
  /**
   * Bundle 4 step 18 (turn 6 item 5) — a saved place's street line and
   * directions when it holds no pin; absent for a last post.
   */
  lines?: { street: string | null; directions: string | null };
}

export interface LastPin {
  lat: number;
  lng: number;
  precision: PinPrecision;
  zoom: number | null;
  street: string | null;
  directions: string | null;
}

/**
 * B3 — the country of one place (the item's own, `coverage[0]`), from the same
 * public `locations` read the last-places prefill uses. `null` when the place is not there; a read
 * that failed, or an answer out of shape, throws the typed failure and the form says so (INC-1278).
 */
export async function readPlaceCountry(placeId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("locations")
    .select("country_code")
    .eq("id", placeId)
    .maybeSingle();
  if (error) throw readFailed(error);
  if (data === null) return null;
  if (typeof data.country_code !== "string") {
    throw readFailed("the item place's country: an answer that does not parse");
  }
  return data.country_code;
}

/**
 * Turn 34c-5 (INC-933) — THE SIGNED-IN SELLER'S ID, from the door's session read (no
 * network). `null` when nobody is signed in; a read that failed throws a ReaderError —
 * unknown, never "nobody is signed in" (INC-914). Every "the seller's own row" read below
 * filters by it (INC-330).
 */
async function signedInSellerId(): Promise<string | null> {
  const read = await currentSession();
  if (read.failed) throw readFailed(read.error);
  return read.session?.user.id ?? null;
}

/**
 * W6b-1 R4 — THE LAST POST'S PLACES, for a NEW post's prefill. Filtered by
 * `seller_id` explicitly (INC-330): RLS also shows every ACTIVE listing, so the
 * filter — not the policy — keeps another seller's places out. A draft is not a
 * post yet, so only listings past the draft stage count; `excludeId` keeps the
 * draft on screen out. Only the place's `country_code` is read from
 * `locations` (the public read), so the step can open the right market; names
 * still come from the cached tree. "Nothing found" is `null`; a failed read throws the typed
 * failure (`readFailed`, INC-1257) and the caller treats it as no prefill, with one logged line (F4).
 */
export async function readLastListingPlaces(excludeId: string | null): Promise<LastPlaces | null> {
  const userId = await signedInSellerId();
  if (userId === null) return null;
  let query = supabase
    .from("listings")
    .select("id,location_id,created_at,pin_precision,pin_zoom,street_address,directions")
    .eq("seller_id", userId)
    .neq("status", "draft")
    .not("location_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1);
  if (excludeId !== null) query = query.neq("id", excludeId);
  const { data: last, error } = await query.maybeSingle();
  if (error) throw readFailed(error);
  if (last === null || last.location_id === null) return null;
  const { data: rows, error: rowError } = await supabase
    .from("listing_locations")
    .select("location_id,created_at,locations(country_code)")
    .eq("listing_id", last.id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (rowError) throw readFailed(rowError);
  const spots = answeredRows(rows, "listing_locations");
  const countryOf = (row: { locations: unknown }) => {
    const place = row.locations as { country_code?: unknown } | null;
    return typeof place?.country_code === "string" ? place.country_code : null;
  };
  const item = spots.find((row) => row.location_id === last.location_id);
  const country = item === undefined ? null : countryOf(item);
  if (country === null) return null;
  const others = spots
    .filter((row) => row.location_id !== last.location_id && countryOf(row) === country)
    .map((row) => row.location_id);
  const own = last.pin_precision === null ? null : await readOwnPrivate(last.id);
  // INC-958 — the pin whole or absent; an unreadable private row is no prefill, as before.
  const read =
    own === null
      ? null
      : readPin(own["pin_lat"], own["pin_lng"], last.pin_precision, "the last post's pin");
  const pin: LastPin | null =
    read === null
      ? null
      : {
          ...read,
          zoom: last.pin_zoom ?? null,
          street: last.street_address ?? null,
          directions: last.directions ?? null,
        };
  return { country, itemId: last.location_id, placeIds: [last.location_id, ...others], pin };
}

/**
 * Bundle 4 step 18 — "This is also my shop or office": the seller's saved place,
 * through the owner-only doors (the table has no client access). `null` = none.
 * A failed read throws (F4); the caller logs it and falls back to the last post.
 */
export interface SellerPlace {
  locationId: string;
  pin: (Pin & { zoom: number | null }) | null;
  street: string | null;
  directions: string | null;
}

/**
 * Bundle 7 D2 — THE CALLER'S RECENT CATEGORIES (my_recent_categories, M10): the
 * ordered ids of the leaves the seller published in, or null on any failure.
 */
export async function readRecentCategories(market: string | null): Promise<string[] | null> {
  try {
    const { data, error } = await supabase.rpc(
      "my_recent_categories",
      market === null ? undefined : { p_market: market },
    );
    if (error) {
      console.error("[recent-categories] read refused", error.message);
      return null;
    }
    const list =
      data !== null && typeof data === "object" && !Array.isArray(data)
        ? (data as Record<string, unknown>)["categories"]
        : null;
    if (!Array.isArray(list)) return null;
    return list.flatMap((entry) => {
      const id = (entry as Record<string, unknown> | null)?.["id"];
      return typeof id === "string" ? [id] : [];
    });
  } catch (cause) {
    console.error("[recent-categories] read threw", cause);
    return null;
  }
}

/**
 * Bundle 7 D3 — the facts of the draft's own saved places (country, level and
 * chain), so the place step can seed from them whatever market is on screen.
 * `null` on any failure (logged): the step then behaves as it did before.
 */
export async function readPlaceFacts(ids: string[]): Promise<PlaceFact[] | null> {
  if (ids.length === 0) return [];
  try {
    const { data, error } = await supabase
      .from("locations")
      .select("id,country_code,level,region_id,city_id,parent_id,is_active")
      .in("id", ids)
      .order("id", { ascending: true });
    if (error) {
      console.error("[place-facts] read refused", error.message);
      return null;
    }
    return answeredRows(data, "locations").map((row) => ({
      id: row.id,
      country: row.country_code,
      level: row.level,
      regionId: row.region_id,
      cityId: row.city_id,
      parentId: row.parent_id,
      active: row.is_active,
    }));
  } catch (error) {
    console.error("[place-facts] read failed", error);
    return null;
  }
}

export async function readSellerPlace(): Promise<SellerPlace | null> {
  const { data, error } = await supabase.rpc("my_seller_place");
  if (error) throw readFailed(error);
  const row =
    data !== null && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : null;
  if (row === null || typeof row["location_id"] !== "string") return null;
  const pin = readPin(row["pin_lat"], row["pin_lng"], row["pin_precision"], "the seller's place");
  const text = (key: string) => (typeof row[key] === "string" ? (row[key] as string) : null);
  return {
    locationId: row["location_id"],
    pin: pin === null ? null : { ...pin, zoom: numOrNull(row["pin_zoom"]) },
    street: text("street_address"),
    directions: text("directions"),
  };
}

/** The saved place as the prefill reads a last post: one place, its pin and lines. */
export async function sellerPlaceAsLast(place: SellerPlace): Promise<LastPlaces | null> {
  const country = await readPlaceCountry(place.locationId);
  if (country === null) return null;
  return {
    country,
    itemId: place.locationId,
    placeIds: [place.locationId],
    pin:
      place.pin === null
        ? null
        : { ...place.pin, street: place.street, directions: place.directions },
    ...(place.pin === null && (place.street !== null || place.directions !== null)
      ? { lines: { street: place.street, directions: place.directions } }
      : {}),
  };
}

/**
 * Cursor 8c-3a ruling 1 — a door call's answer with what failed kept: saved, or refused with the
 * door's own `code[:detail]` (the form `PinAnswer` has, INC-1341), null when the failure named no
 * code (a network or server failure, which the screen words in its own line). The screen draws a
 * code in the posting family's words (`draftRefusalText`).
 */
export type ActionAnswer = { ok: true } | { ok: false; refusal: string | null };

/** The refusal a failed door call carries: its `code[:detail]`, or none when it named no code. */
function refusalOf(error: { message: string }): string | null {
  return refusalCode(error) === null ? null : error.message.trim();
}

/** Ticking saves the listing's first place, pin and lines; refused answers keep the door's code (logged). */
export async function saveSellerPlace(listingId: string): Promise<ActionAnswer> {
  const { data, error } = await supabase.rpc("save_seller_place", { p_listing_id: listingId });
  if (error !== null) {
    console.error("[seller-place] save refused:", error.message);
    return { ok: false, refusal: refusalOf(error) };
  }
  const ok =
    data !== null && typeof data === "object" && (data as Record<string, unknown>)["ok"] === true;
  if (!ok) {
    console.error("[seller-place] save refused:", JSON.stringify(data));
    return { ok: false, refusal: null };
  }
  return { ok: true };
}

/** Unticking clears the saved place; a refused answer keeps the door's code (logged). */
export async function clearSellerPlace(): Promise<ActionAnswer> {
  const { error } = await supabase.rpc("clear_seller_place");
  if (error !== null) {
    console.error("[seller-place] clear refused:", error.message);
    return { ok: false, refusal: refusalOf(error) };
  }
  return { ok: true };
}

/**
 * Bundle 2 step 15 (Q3) — the contact channels of the seller's last post, read
 * as `readLastListingPlaces` reads it: the seller's own, past the draft stage
 * (INC-330), newest first, this draft excluded. `null` when there is none;
 * a failed read throws (F4), the caller logs it.
 */
export async function readLastListingContact(
  excludeId: string | null,
): Promise<Record<string, unknown> | null> {
  if ((await signedInSellerId()) === null) return null;
  // INC-389 — contact_pref is private; the owner-only door reads the last post.
  const { data, error } = await supabase.rpc("my_last_listing_private", {
    p_exclude: excludeId ?? undefined,
  });
  if (error) throw readFailed(error);
  const row = data !== null && typeof data === "object" && !Array.isArray(data) ? data : null;
  const pref = (row as Record<string, unknown> | null)?.["contact_pref"];
  if (pref === null || pref === undefined || typeof pref !== "object" || Array.isArray(pref)) {
    return null;
  }
  return pref as Record<string, unknown>;
}

/**
 * U6-C1b — ONE DEFINITION AS THE FORM NEEDS IT.
 *
 * The names are the door's own (`attr_key`, `attr_type`, `min_bound`), carried
 * across into camelCase ONCE here, so no control reads a snake_case key and no
 * control invents a field the read does not carry.
 */
export interface AttrDef {
  attributeId: string;
  attrKey: string;
  attrType: string;
  nameEn: string;
  nameAm: string | null;
  helpTextEn: string | null;
  helpTextAm: string | null;
  isRequired: boolean;
  /** B19 M2 — the link's filter flag, which the key-facts fallback needs (`is_filterable`). */
  isFilterable: boolean;
  unit: string | null;
  /** Bundle 5 C6 — the Amharic unit; empty or absent prints the English one. */
  unitAm?: string | null;
  minBound: string | null;
  maxBound: string | null;
  decimals: number | null;
  format: string | null;
  preset: string | null;
  maxLength: number | null;
  optionCount: number;
  allowOther: boolean;
  /**
   * M-MAINT-2 §12 — the LINK's own narrowing and default: `allowedOptions` is the
   * subset of the definition's option values this category accepts (`null` = all),
   * and `defaultValue` prefills an empty field. The door narrows too
   * (`optionNotAllowed`), so this is a mirror (F3).
   */
  allowedOptions: string[] | null;
  defaultValue: unknown;
  /**
   * D24 (M-MAINT-3, INC-381) — THE CONDITION THIS DETAIL HANGS ON: `{ key, in }`
   * (with an optional `and` pair) names a
   * SIBLING detail in the same category and the answers that make this one apply.
   * `null` = always asked. `validate_listing_attributes` treats an unmet link as
   * absent for `required` and DROPS any value sent for it, so the form's hiding
   * is a mirror of the door, never the authority (F3).
   */
  visibleWhen: VisibleWhen | null;
  /**
   * D46 — the link's card rank as `get_posting_schema` serves it (`card_rank`);
   * rank 1 is the leaf's identity. `null` = not a card.
   */
  cardRank: number | null;
  /** D201 §4 (B19 M2) — the link's key-facts rank 1–4, as `get_posting_schema` and `public_listing_json` serve it (`fact_rank`); null when none. */
  factRank: number | null;
}

/**
 * D22, DEC-356 — THE CAPS, one shape for both sources: a new ad's from
 * `get_posting_schema`'s `plan` block (the baseline level's photos for the
 * category, the default market's included reach), an existing ad's from the
 * owner's door (`my_listing_private`'s
 * `caps`, its own level and reach). `maxPhotos` is the ONE dial the photos step
 * obeys; the upload door counts for itself, so this is a mirror (F3). A null
 * cap is no limit.
 */
export interface PlanCaps {
  plan: string;
  maxCities: number | null;
  maxRegions: number | null;
  maxCountries: number | null;
  maxPhotos: number | null;
}

export interface PostingSchema {
  /** How many details this category asks for, and how many of them are required. */
  details: number;
  required: number;
  attributes: AttrDef[];
  /**
   * U6-C2a — the `category` block the read already carried and step 1 never used:
   * what the CATEGORY decides about price, period, poster window and
   * capabilities. The price step (4) mirrors every one of them (the door still decides).
   */
  category: CategoryFacts | null;
  /** D22 — the caller's own plan caps; `null` when the read carries no block. */
  plan: PlanCaps | null;
}

/**
 * THE MARKET OF A FORM'S QUESTIONS (lane LWM), and what the ad already answers. A market's list
 * leaves out the questions it does not ask; an answer the ad holds to one of them keeps its question
 * on the form, because nothing the seller wrote is ever put out of sight: the door names it, and the
 * seller clears it.
 */
export interface FormLists {
  market: string | null;
  /** The keys the ad holds an answer to. */
  held?: readonly string[];
}
const EVERY_MARKET: FormLists = { market: null };

/**
 * D11 — the posting schema for a leaf: the anon-callable public read. Step 1 uses
 * the counts to say what the form will ask for before the seller commits to the
 * category; step 3 builds every control from the definitions.
 * INC-1278 — a read that failed throws the typed failure: a category with no questions is an
 * answer, never what a failed read looks like.
 */
export async function readPostingSchema(
  categoryId: string,
  lists: FormLists = EVERY_MARKET,
): Promise<PostingSchema> {
  const { schema, failure, until } = await readPostingSchemaAnswer(categoryId, lists);
  if (schema !== null) return schema;
  // No failure of its own is the read's hourly limit, with its reset instant when it named one.
  throw failure ?? readFailed(until === undefined ? "rateLimited" : `rateLimited:${until}`);
}

interface PostingSchemaAnswer {
  schema: PostingSchema | null;
  rateLimited: boolean;
  until?: string;
  failure?: ReaderError;
}

/**
 * INC-397 — the door counts schema reads (`door_context`'s `schema_read` dial) and refuses
 * `rateLimited` past it, as the shell's error (F1-5a); the details step says so in plain words
 * instead of "could not be loaded", the refusal read by the one reader (`isRateRefusal`).
 * `schema` is null on any failure.
 */
export async function readPostingSchemaAnswer(
  categoryId: string,
  lists: FormLists = EVERY_MARKET,
): Promise<PostingSchemaAnswer> {
  const { market, held = [] } = lists;
  if (market === null) return (await askPostingSchema(categoryId, null)).answer;
  const own = await askPostingSchema(categoryId, market);
  // The ad's category is not in this market's list: its form stays whole, and the door says so.
  if (own.elsewhere) return (await askPostingSchema(categoryId, null)).answer;
  const schema = own.answer.schema;
  if (schema === null) return own.answer;
  const asked = new Set(schema.attributes.map((def) => def.attrKey));
  if (held.every((key) => asked.has(key))) return own.answer;
  const whole = (await askPostingSchema(categoryId, null)).answer;
  // Without the whole list an answer could not be told from a removed one: the read has failed.
  if (whole.schema === null) return whole;
  return {
    schema: {
      ...schema,
      attributes: [
        ...schema.attributes,
        ...whole.schema.attributes.filter(
          (def) => !asked.has(def.attrKey) && held.includes(def.attrKey),
        ),
      ],
    },
    rateLimited: false,
  };
}

/** One ask of the door; `elsewhere` when it says the market does not offer the category. */
async function askPostingSchema(
  categoryId: string,
  market: string | null,
): Promise<{ answer: PostingSchemaAnswer; elsewhere: boolean }> {
  const { data, error } = await supabase.rpc("get_posting_schema", {
    p_category_id: categoryId,
    ...(market === null ? {} : { p_market: market }),
  });
  if (error && refusalCode(error) === "categoryNotInMarket") {
    return { answer: { schema: null, rateLimited: false }, elsewhere: true };
  }
  return { answer: schemaAnswerOf(data, error), elsewhere: false };
}

function schemaAnswerOf(data: unknown, error: { message: string } | null): PostingSchemaAnswer {
  if (error) {
    const rateLimited = isRateRefusal(error);
    if (!rateLimited) {
      console.error("[posting] schema read failed:", error.message);
      return { schema: null, rateLimited, failure: readFailed(error) };
    }
    // L22 (bundle 1 part B) — the dial's reset instant, only when it names one.
    const until = rateUntilOf(error.message);
    return until === undefined
      ? { schema: null, rateLimited }
      : { schema: null, rateLimited, until };
  }
  // LS2 (Q4) — an answer that does not have the shape asked for is a typed failure made at the read.
  const schema = shapePostingSchema(data);
  return schema === null
    ? {
        schema,
        rateLimited: false,
        failure: readFailed("posting schema: an answer that does not parse"),
      }
    : { schema, rateLimited: false };
}

/**
 * `POST /api/listings/assist` (DEC-072) — the writing assistant.
 *
 * GROUNDED-ONLY: the body carries the facts the seller already gave and nothing
 * else, and the answer is a SUGGESTION the seller may edit or discard. A provider
 * failure comes back as a refusal, so nothing is ever written from a guess (F4).
 */
export function requestAssist(body: {
  /** The draft, so the door can count this listing's five tries (U6-C1-R2). */
  listingId: string | null;
  categoryId: string;
  /** The chosen category's full path, in the seller's language. */
  categoryPath: string;
  attrs: Record<string, unknown>;
  /** Step 13 — deal facts only; the amount and the currency are never sent. */
  negotiable: boolean;
  period: string | null;
  locale: string;
  /** The first three stored photos, by id: the server reads and signs them (INC-588, D151). */
  photoIds: string[];
  /** The seller's own draft; their words win over the model's phrasing. */
  title: string;
  description: string;
  /** Every suggestion already shown, so the next one takes a different angle. */
  previous: { title: string; description: string }[];
}): Promise<DoorAnswer> {
  return call("/api/listings/assist", JSON.stringify(body), {
    "Content-Type": "application/json",
  });
}

/**
 * Bundle 18 turn 1 (INC-669) — `GET /api/listings/assist?listingId=<id>`: the
 * writing budget's true remaining for the seller's own ad, nothing spent. Null
 * when the route could not say (offline, a refusal, no session): the screen then
 * keeps its own count, as before.
 */
export async function peekAssist(listingId: string): Promise<number | null> {
  const answer = doorAnswerOf(
    await callRoute(`/api/listings/assist?listingId=${encodeURIComponent(listingId)}`),
  );
  const left = answer.ok ? answer.payload["triesLeft"] : null;
  return typeof left === "number" && Number.isInteger(left) && left >= 0 ? left : null;
}

/**
 * U6-C2b — STEP 7's IDENTITY, read as the owner (`profiles_owner_read`).
 *
 * A seller who has posted before must not be asked again: the stored alias,
 * seller type, business name, channels and home country come back here so the
 * screen can CONFIRM them instead of demanding them (spec §4 B2 step 7).
 * `null` means the read itself failed — the screen says so rather than pretending
 * this is a first posting (F4).
 */
export interface SellerIdentity {
  alias: string | null;
  sellerType: string | null;
  businessName: string | null;
  /** D17 (M-MAINT-2 A) — the account's own name, never the public one. */
  firstName: string | null;
  lastName: string | null;
  contactPrefs: Record<string, unknown>;
  homeCountryCode: string | null;
  /** Bundle 3 step 12 — the seller confirmed it; publishing requires this. */
  homeCountryConfirmed: boolean;
  /** U6-C1-R2 — the account's own name, the source of the SUGGESTED alias. */
  displayName: string | null;
}

/** Bundle 3 step 20 — the seller line's facts, as `my_seller_line()` holds them. */
export interface SellerLineFacts {
  alias: string | null;
  previousAlias: string | null;
  memberSince: string | null;
  /**
   * Walk fix 3 (M4) — the change rule's two dates: the next allowed change,
   * and the end of the 24-hour correction window after a change. Both are
   * null before M4 and for a seller who has never named themselves.
   */
  nextChangeAt: string | null;
  correctionUntil: string | null;
  /** N1b-2c (INC-977) — true while the owner's name is held for review (M3a); false otherwise. */
  underReview: boolean;
}

/**
 * The signed-in seller's own line. `null` when nobody is signed in; a failed
 * read throws (F4) and the caller logs it.
 */
export async function readSellerLine(): Promise<SellerLineFacts | null> {
  if ((await signedInSellerId()) === null) return null;
  const { data, error } = await supabase.rpc("my_seller_line");
  if (error) throw readFailed(error);
  // INC-1278 — an answer that is no line is a failed read, never a seller with no name.
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw readFailed("my_seller_line: an answer that is no line");
  }
  const row = data as Record<string, unknown>;
  const text = (key: string) => (typeof row[key] === "string" ? (row[key] as string) : null);
  return {
    alias: text("alias"),
    previousAlias: text("previous_alias"),
    memberSince: text("member_since"),
    nextChangeAt: text("next_change_at"),
    correctionUntil: text("correction_until"),
    underReview: row.under_review === true,
  };
}

export async function readSellerIdentity(): Promise<SellerIdentity | null> {
  // Turn 34c-5 — the session's own id, not a server round trip (`auth.getUser()` was one).
  const userId = await signedInSellerId();
  if (userId === null) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "seller_alias,seller_type,business_name,first_name,last_name,contact_prefs,home_country_code,country_source,display_name",
    )
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw readFailed(error);
  if (!data) {
    return {
      alias: null,
      sellerType: null,
      businessName: null,
      firstName: null,
      lastName: null,
      contactPrefs: {},
      homeCountryCode: null,
      homeCountryConfirmed: false,
      displayName: null,
    };
  }
  return {
    alias: data.seller_alias ?? null,
    sellerType: data.seller_type ?? null,
    businessName: data.business_name ?? null,
    firstName: data.first_name ?? null,
    lastName: data.last_name ?? null,
    contactPrefs:
      data.contact_prefs !== null && typeof data.contact_prefs === "object"
        ? (data.contact_prefs as Record<string, unknown>)
        : {},
    homeCountryCode: data.home_country_code ?? null,
    homeCountryConfirmed: data.country_source === "user_confirmed",
    displayName: data.display_name ?? null,
  };
}

/**
 * `POST /api/listings/identity` — `save_posting_identity`, which is the only
 * authority on an alias (case-insensitive uniqueness AND the reserved list). The
 * screen mirrors the SHAPE so a plainly wrong alias costs no round trip; whether
 * an alias is FREE is a question only this door can answer (F3).
 *
 * Every field is optional and a missing one leaves the stored value alone, so the
 * availability check sends the alias alone and changes nothing else.
 */
export function saveIdentity(body: {
  alias?: string;
  sellerType?: string;
  businessName?: string | null;
  /** D17 — both travel to `p_first_name`/`p_last_name`; a missing one is silence. */
  firstName?: string | null;
  lastName?: string | null;
  contactPref?: unknown;
  homeCountryCode?: string;
}): Promise<DoorAnswer> {
  return call("/api/listings/identity", JSON.stringify(body), {
    "Content-Type": "application/json",
  });
}

/**
 * Bundle 3 step 19 — `POST /api/listings/alias`: `check_seller_alias` answers ok
 * or the refusal and writes nothing; the name is claimed by `saveIdentity` when
 * the contact step is saved.
 */
export function checkAlias(alias: string): Promise<DoorAnswer> {
  return call("/api/listings/alias", JSON.stringify({ alias }), {
    "Content-Type": "application/json",
  });
}

/**
 * Bundle 3 step 21 — three free names from the business name, else first and
 * last name. Walk fix 2 (M4) — the draft's category travels too, so a seller
 * without a Latin name is offered the category word instead of nothing.
 * INC-1305 — a read that fails throws the typed failure (a refusal's own reason), never an empty
 * list that reads as "no free names": the step draws the failure notice with Retry.
 */
export async function suggestAliases(body: {
  businessName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  categoryId?: string | null;
}): Promise<string[]> {
  const answer = await callRoute("/api/listings/alias", {
    json: { ...body, suggest: true },
    timeoutMs: SAVE_TIMEOUT_MS,
  });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const payload = answer.payload ?? {};
  if (payload["ok"] !== true) {
    throw readFailed(refusalsOf(payload)[0]?.reason ?? `route ${answer.status}`, answer.status);
  }
  const list = payload["suggestions"];
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
}

/**
 * Walk fix 5 (M4) — `change_home_country`: confirms a first country (stamping
 * nothing) or changes a confirmed one inside the 30-day rule; a change too
 * soon is refused `countryTooSoon` with the next allowed date as the detail.
 */
export function changeHomeCountry(code: string): Promise<DoorAnswer> {
  return call("/api/listings/identity", JSON.stringify({ homeCountryChange: code }), {
    "Content-Type": "application/json",
  });
}

/**
 * Walk fix 6 — every row of the countries table, for the home-country list.
 * The screen orders them: open markets first, then A–Z by the shown name.
 */
export interface CountryRow {
  code: string;
  nameEn: string;
  isActive: boolean;
}

export async function readCountries(): Promise<CountryRow[]> {
  const { data, error } = await supabase
    .from("countries")
    .select("code,name_en,is_active")
    .order("name_en");
  if (error) throw readFailed(error);
  return answeredRows(data, "countries").map((row) => ({
    code: row.code,
    nameEn: row.name_en,
    isActive: row.is_active,
  }));
}

/**
 * `POST /api/listings/publish` — `publish_listing`, which moves a complete draft
 * to SCREENING. Nothing goes live from here: D1 is the gateway that decides, and
 * "in review" is the honest word for what the seller has just done (DEC-065).
 */
export function publishListing(
  listingId: string,
  certification?: { certified: string[]; language: string },
): Promise<DoorAnswer> {
  const body =
    certification === undefined
      ? { listingId }
      : { listingId, certified: certification.certified, language: certification.language };
  return call("/api/listings/publish", JSON.stringify(body), {
    "Content-Type": "application/json",
  });
}

/**
 * Bundle 2 step 10 — THE TWO TEXT LINES the pin's door also writes. A call that
 * leaves out `p_street` or `p_directions` CLEARS that column (7423f49a), so every
 * call of `set_listing_pin` below states both from the draft's current values.
 */
export interface PlaceText {
  street: string | null;
  directions: string | null;
}

function textArgs(text: PlaceText) {
  return {
    p_street: text.street ?? undefined,
    p_directions: text.directions ?? undefined,
  };
}

/**
 * Bundle 4 step 15 — "PHOTOS COMING SOON": the owner-only door
 * `set_listing_photos_soon` (rate-gated, one revision row). The screen only
 * reflects what the door wrote; a failure is logged and returned (F4).
 */
export async function savePhotosSoon(listingId: string, on: boolean): Promise<ActionAnswer> {
  const { error } = await supabase.rpc("set_listing_photos_soon", {
    p_listing_id: listingId,
    p_on: on,
  });
  if (error !== null) {
    console.error("[photos-soon] set_listing_photos_soon refused:", error.message);
    return { ok: false, refusal: refusalOf(error) };
  }
  return { ok: true };
}

/** The door's reason in the screen's words; anything else is a plain failure (F4). */
function pinAnswer(message: string): "contactInNote" | "rateLimited" | "failed" {
  console.error("[pin] set_listing_pin refused:", message);
  const { key } = splitRefusal(message.trim());
  if (key === "contactInNote") return "contactInNote";
  // M9b / INC-444 — the revise dial refuses with the code rateLimited (INC-1189: read by its head).
  return key === "rateLimited" ? "rateLimited" : "failed";
}

const pinQueues = new Map<string, DoorQueue>();

/**
 * INC-526 (bundle 11 turn C9) — A DRAFT'S PIN-DOOR CALLS RUN ONE AT A TIME, through
 * one queue per draft shared by the place step and the wizard. Every call below
 * restates the lines it does not change, so a caller builds what it restates
 * inside its queued job, when the job runs (src/features/posting/door-queue.ts).
 */
export function pinDoorQueue(listingId: string): DoorQueue {
  let queue = pinQueues.get(listingId);
  if (queue === undefined) {
    queue = createDoorQueue();
    pinQueues.set(listingId, queue);
  }
  return queue;
}

/**
 * INC-1341 — `set_listing_pin`'s answer to a pin save: saved, or refused with the door's own
 * `code[:detail]` (`badLatitude`, `badLongitude`, `badPrecision`, `badZoom`, `directionsTooLong`,
 * `contactInNote`, `rateLimited`, …) — null when the failure named no code (a network or server
 * failure, which the sheet words as "not saved").
 */
export type PinAnswer = ActionAnswer;

/**
 * U6-C1-R3b-4 — THE PIN'S OWN DOOR: `set_listing_pin`.
 *
 * SECURITY DEFINER, owner-gated, and the only way the pin columns change. The
 * call carries the caller's own session, so a listing that is not this account's
 * is refused by the function, not by the screen.
 */
export async function savePin(
  listingId: string,
  lat: number,
  lng: number,
  precision: PinPrecision,
  text: PlaceText,
  zoom: number | null = null,
): Promise<PinAnswer> {
  // Part L — an omitted zoom keeps the zoom the pin was saved at.
  const { error } = await supabase.rpc("set_listing_pin", {
    p_listing_id: listingId,
    p_lat: lat,
    p_lng: lng,
    p_precision: precision,
    p_zoom: zoom ?? undefined,
    ...textArgs(text),
  });
  if (error !== null) {
    pinAnswer(error.message);
    // INC-1341 — the door's refusal travels to the pin sheet as its `code[:detail]`, drawn in the
    // posting family's words (`draftRefusalText`); a failure that names no code carries none.
    return { ok: false, refusal: refusalCode(error) === null ? null : error.message.trim() };
  }
  return { ok: true };
}

/**
 * "Remove the pin": the coordinates are omitted (the door's DEFAULT NULL spells
 * "clear"); the text lines the caller wants kept are restated.
 */
export async function clearPin(listingId: string, text: PlaceText): Promise<boolean> {
  return (await clearPinAnswer(listingId, text)).ok;
}

/**
 * INC-1351 — `clearPin`'s answer with what failed kept: the door's refusal as its `code[:detail]`
 * (a failure that names no code carries none), drawn by the place step in the posting family's
 * words (`draftRefusalText`) beside the pin line, as `savePin`'s is on the pin sheet.
 */
export async function clearPinAnswer(listingId: string, text: PlaceText): Promise<PinAnswer> {
  const { error } = await supabase.rpc("set_listing_pin", {
    p_listing_id: listingId,
    ...textArgs(text),
  });
  if (error !== null) {
    pinAnswer(error.message);
    return { ok: false, refusal: refusalCode(error) === null ? null : error.message.trim() };
  }
  return { ok: true };
}

/** W6b-2 B3 / step 10 — the draft's own location details and directions. */
export async function readPlaceText(listingId: string): Promise<PlaceText> {
  const { data, error } = await supabase
    .from("listings")
    .select("street_address,directions")
    .eq("id", listingId)
    .maybeSingle();
  if (error !== null) {
    console.error("[pin] place text read failed:", error.message);
    throw readFailed(error);
  }
  return {
    street: typeof data?.street_address === "string" ? data.street_address : null,
    directions: typeof data?.directions === "string" ? data.directions : null,
  };
}

/**
 * W6b-2 B3 / step 10 — THE TEXT LINES THROUGH THE PIN'S OWN DOOR. With a pin,
 * the pin is re-sent unchanged beside them (zoom omitted, so it is kept);
 * without one, the coordinates are omitted and the door keeps the text alone.
 */
export async function savePlaceText(
  listingId: string,
  text: PlaceText,
  pin: Pin | null,
): Promise<"saved" | "contactInNote" | "rateLimited" | "failed"> {
  return (await savePlaceTextAnswer(listingId, text, pin)).answer;
}

/**
 * L22 (bundle 1 part B) — `savePlaceText`'s answer with the dial's reset instant beside it
 * (`until`, present only when the door's `rateLimited` names one); the answer is the same.
 */
export async function savePlaceTextAnswer(
  listingId: string,
  text: PlaceText,
  pin: Pin | null,
): Promise<{
  answer: "saved" | "contactInNote" | "rateLimited" | "failed";
  until?: string;
  /** INC-1351 — a `failed` answer keeps the door's refusal (`code[:detail]`) when it named a code. */
  refusal?: string;
}> {
  const { error } = await supabase.rpc("set_listing_pin", {
    p_listing_id: listingId,
    ...(pin === null ? {} : { p_lat: pin.lat, p_lng: pin.lng, p_precision: pin.precision }),
    ...textArgs(text),
  });
  if (error === null) return { answer: "saved" };
  const answer = pinAnswer(error.message);
  if (answer === "failed" && refusalCode(error) !== null)
    return { answer, refusal: error.message.trim() };
  const until = answer === "rateLimited" ? rateUntilOf(error.message) : undefined;
  return until === undefined ? { answer } : { answer, until };
}
