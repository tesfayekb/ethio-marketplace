import type { MessageKey } from "@/i18n";
import { DIALS } from "@/lib/dials";
import type { Refusal } from "@/lib/refusal";

/**
 * U6-C1a — THE WIZARD'S VOCABULARY.
 *
 * The eight steps are the SPEC's steps (§4 B2), not the UI's convenience: the
 * server's `draft_step` counts in exactly these numbers, so the wizard and the
 * door never disagree about where a seller is.
 */
export const STEPS = [
  { step: 1, nameKey: "post.step.category" },
  { step: 2, nameKey: "post.step.photos" },
  { step: 3, nameKey: "post.step.specifications" },
  { step: 4, nameKey: "post.step.price" },
  { step: 5, nameKey: "post.step.details" },
  { step: 6, nameKey: "post.step.place" },
  { step: 7, nameKey: "post.step.contact" },
  { step: 8, nameKey: "post.step.review" },
] as const satisfies readonly { step: number; nameKey: MessageKey }[];

export const TOTAL_STEPS = STEPS.length;

/**
 * D39 / DEC-110 — THE ORDER A SELLER WALKS, not the door's numbers. The door
 * keeps 1 category · 2 photos · 3 specifications · 4 price · 5 title and
 * description · 6 place · 7 contact · 8 review; the seller meets
 * category → specifications → photos → price → title → place → contact →
 * review. Every "next", "previous", rail and "Step N of M" reads this list.
 */
export const SEQUENCE = [1, 3, 2, 4, 5, 6, 7, 8] as const;

/** The 1-based position a door step holds in the walk. */
export function positionOf(step: number): number {
  const index = (SEQUENCE as readonly number[]).indexOf(step);
  return index === -1 ? 1 : index + 1;
}

/** The door step at a 1-based position of the walk. */
export function stepAt(position: number): number {
  return SEQUENCE[Math.min(Math.max(position, 1), SEQUENCE.length) - 1];
}

export function nextOf(step: number): number {
  return stepAt(positionOf(step) + 1);
}

export function prevOf(step: number): number {
  return stepAt(positionOf(step) - 1);
}

export interface StepProgress {
  draftStep: number;
  photosCount: number;
}

/**
 * ONE PREDICATE for "this step is behind the seller". Photos are optional and
 * never door-validated, so passing them is not recorded: a draft that went on
 * to the price page (step 4, DEC-109) has passed them. `draftStep >= 2` is the OLD order's fact and is
 * deliberately not used.
 */
export function isStepFinished(step: number, { draftStep, photosCount }: StepProgress): boolean {
  if (step === 2) return photosCount >= 1 || draftStep >= 4;
  return draftStep >= step;
}

/** Where a resumed draft opens: the first unfinished step of the walk. */
export function firstUnfinished(ctx: StepProgress): number {
  return SEQUENCE.find((step) => !isStepFinished(step, ctx)) ?? 8;
}

/** The steps this landing implements; the rest render "opens later" honestly. */
export const IMPLEMENTED_THROUGH = 8;

/**
 * D22 (M-MAINT-3) — HOW MANY PHOTOS A LISTING MAY CARRY IS THE PLAN'S ANSWER,
 * not a constant: `get_posting_schema` reports `plan.max_photos` and the photos
 * step, the caption and the review line all read that one document (see
 * `PlanCaps` in posting-service.ts). The upload door counts for itself, so the
 * screen's cap is a mirror (F3). The constant this block replaced is gone on
 * purpose — a second dial could disagree with the plan.
 */

/**
 * U6-C1-R2 — HOW MANY TIMES THE WRITING HELPER MAY BE ASKED, per listing.
 * The DOOR counts the spend (`consume_rate_limit` over a ten-year window); the
 * screen and the door read the one registry entry (DIALS.assistListing,
 * src/lib/dials.ts), so the words and the count cannot disagree.
 */
export const ASSIST_TRIES = DIALS.assistListing.limit.fallback;

/**
 * U6-C2a — THE PRICE VOCABULARY, the door's own words (DEC-067, D13).
 *
 * These four modes and six periods are `listings_price_mode_check` and
 * `listings_price_period_check` verbatim. They are declared ONCE here because the
 * screen, the save body and the tests must all use the same spellings — a fifth
 * mode invented in a component would be refused by the door, not by a type.
 */
/** DEC-081 (D62) — "negotiable" is no longer a mode; it is the `price_negotiable` flag. */
export const PRICE_MODES = ["fixed", "free", "contact", "commission"] as const;
export const PRICE_PERIODS = ["once", "hour", "day", "week", "month", "year"] as const;

export type PriceMode = (typeof PRICE_MODES)[number];
export type PricePeriod = (typeof PRICE_PERIODS)[number];

/**
 * The `category` block of `get_posting_schema` — what the CATEGORY decides about
 * a listing's price, its poster window and its capabilities (DEC-052/067).
 */
export interface CategoryFacts {
  id: string;
  slug: string;
  nameEn: string;
  priceEnabled: boolean;
  defaultPricePeriod: string;
  pricePeriodLocked: boolean;
  /** The category's listing lifetime in days; `null` = no limit (DEC-117). */
  expiryDays: number | null;
  /** DEC-052 — `bookable` / `map_pin`; the pin is a named deferral (see docs). */
  capabilities: string[];
  /**
   * DEC-109 — the price page's rows, as the door groups them (`deal_group`),
   * each list in display order. The screen keeps no list of its own.
   */
  deal: DealLists;
}

export interface DealLists {
  basis: string[];
  size: string[];
  quantity: string[];
  terms: string[];
}

/** One refusal, exactly as a door or route worded it: the one shape (DEC-339). */
export type { Refusal };

/** What every route answer looks like once parsed (F4: a refusal is an answer). */
export interface DoorAnswer {
  status: number;
  ok: boolean;
  refusals: Refusal[];
  /** The door's own payload, for `listing_id` / `draft_step` and friends. */
  payload: Record<string, unknown>;
  /** True when the request never reached the server (offline, blocked, 5xx). */
  unreachable: boolean;
  /**
   * INC-1274 — true when the answer says the caller's sign-in has ended (the call never left with
   * no session, or the server answered 401). Not a verdict on the answers and not a transport
   * failure: nothing is retried by a timer, and the form asks the person to sign in again.
   */
  signedOut?: boolean;
}

/** The autosave's visible state (C4 — every screen says where it stands). */
export type SaveState = "idle" | "saving" | "saved" | "unsaved";

/**
 * One photo in the grid, from the moment the device picks it.
 *
 * U6-C2b / PP-10 — THE RETRY LAW IS IN THE STATE, NOT IN THE BUTTON.
 * `refused` is a VERDICT: the screening said no, and saying it again cannot
 * change the answer, so a refused tile never retries — it shows its reason once
 * and waits to be replaced. `failed` is the absence of a verdict (offline, or the
 * server's own breakage): that is retried ONCE automatically, and if it fails
 * again the tile says "couldn't send" and offers the seller the retry.
 */
export interface PhotoItem {
  /** A client id, stable across the upload so progress belongs to one tile. */
  localId: string;
  /** The server's photo id once registered. */
  photoId: string | null;
  /** The on-device blob URL — the preview until the server confirms. */
  previewUrl: string;
  state: "preparing" | "uploading" | "stored" | "failed" | "refused";
  percent: number;
  /** A refused photo names its reason in words and can be replaced. */
  refusalKey: MessageKey | null;
  isCover: boolean;
  /** Kept so a failed upload can be retried without re-picking the file. */
  file: File | null;
  /** How many times THIS tile has been sent; the auto-retry spends exactly one. */
  attempts: number;
  /**
   * INC-1302, LS2 — why a failed send did not reach a verdict, for the failure notice (drawn by
   * `signedOutReading()` / `offlineReading()`, refusals by construction); null when none.
   */
  failedAs?: "signedOut" | "offline" | null;
}
