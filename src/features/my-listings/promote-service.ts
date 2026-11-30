import type { MessageKey } from "@/i18n";
import { DOOR_REFUSED_KEY, doorCode } from "@/lib/door-codes";
import { ownValue } from "@/lib/own-key";
import { ReaderError, readFailed, readerFailure } from "@/lib/reader-failure";
import type { DoorFamily } from "@/lib/door-family";
import { readRefusal } from "@/lib/refusal";
import { rpc } from "@/lib/supabase-door";

/**
 * P-2 turn (b) (DEC-349) — THE SELLER'S PROMOTE, through two doors only.
 *
 * `promote_options(listing)` answers everything the sheet shows in one read:
 * the ad's level, the market's paid switch and every enabled self-serve level
 * with its days, amount and availability, by the same reads and the same
 * country rule as `set_listing_level`. This module passes the door's numbers
 * through untouched — it computes no price, no days and no availability — and
 * reads the answer through a shape guard (the generated `Json` is not a shape).
 * `set_listing_level(listing, level)` sets the level; a refusal is read by the one
 * reader (`readRefusal`, F1-5a) and named by `promoteRefusalKey`, never by its text.
 *
 * P-2 (c) c3 (DEC-351, DEC-358) — the same answer carries the ad's reach and
 * the reach rows (the included and the ad's current one always among them);
 * `set_listing_reach(listing, reach)` sets a wider reach, its refusals named by
 * the same mapper with the reach's kind.
 */

export const LEVEL_AVAILABILITY = [
  "available",
  "levelNotAvailable",
  "seasonEnded",
  "notOffered",
] as const;
export type LevelAvailability = (typeof LEVEL_AVAILABILITY)[number];

export const REACH_AVAILABILITY = [
  "available",
  "includedReach",
  "unknownReach",
  "sameReach",
  "lowerReach",
  "notOffered",
] as const;
export type ReachAvailability = (typeof REACH_AVAILABILITY)[number];

/** What a Promote row sets: a level or a reach. */
export type PromoteKind = "level" | "reach";

interface PromoteRow<A> {
  key: string;
  nameEn: string;
  nameAm: string | null;
  sort: number;
  current: boolean;
  /** At or under the ad's level (reach): the setter would answer lowerLevel (lowerReach). */
  below: boolean;
  days: number | null;
  amount: number | null;
  currency: string | null;
  availability: A;
}

export type PromoteLevel = PromoteRow<LevelAvailability>;
export type PromoteReach = PromoteRow<ReachAvailability>;

export interface PromoteOptions {
  status: string;
  level: { key: string; until: string | null; source: string | null };
  country: string;
  paidLevels: boolean;
  currency: string | null;
  levels: PromoteLevel[];
  /** The ad's reach through the one resolver; `included` is the market's included reach. */
  reach: { key: string; until: string | null; source: string | null; included: string };
  reaches: PromoteReach[];
}

type Rec = Record<string, unknown>;

function isObject(value: unknown): value is Rec {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isStrOrNull(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}
function isNumOrNull(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

function parseRow<A extends string>(value: unknown, known: readonly A[]): PromoteRow<A> | null {
  if (!isObject(value)) return null;
  const availability = known.find((entry) => entry === value.availability);
  if (
    availability === undefined ||
    typeof value.key !== "string" ||
    typeof value.name_en !== "string" ||
    !isStrOrNull(value.name_am) ||
    typeof value.sort !== "number" ||
    typeof value.current !== "boolean" ||
    typeof value.below !== "boolean" ||
    !isNumOrNull(value.days) ||
    !isNumOrNull(value.amount) ||
    !isStrOrNull(value.currency)
  )
    return null;
  return {
    key: value.key,
    nameEn: value.name_en,
    nameAm: value.name_am,
    sort: value.sort,
    current: value.current,
    below: value.below,
    days: value.days,
    amount: value.amount,
    currency: value.currency,
    availability,
  };
}

function parseRows<A extends string>(value: unknown, known: readonly A[]): PromoteRow<A>[] | null {
  if (!Array.isArray(value)) return null;
  const rows: PromoteRow<A>[] = [];
  for (const entry of value) {
    const parsed = parseRow(entry, known);
    if (parsed === null) return null;
    rows.push(parsed);
  }
  return rows;
}

/** The door's answer, or null on any mismatch. */
export function parsePromoteOptions(value: unknown): PromoteOptions | null {
  if (!isObject(value) || value.ok !== true || typeof value.status !== "string") return null;
  const level = value.level;
  if (
    !isObject(level) ||
    typeof level.key !== "string" ||
    !isStrOrNull(level.until) ||
    !isStrOrNull(level.source)
  )
    return null;
  const reach = value.reach;
  if (
    !isObject(reach) ||
    typeof reach.key !== "string" ||
    !isStrOrNull(reach.until) ||
    !isStrOrNull(reach.source) ||
    typeof reach.included !== "string"
  )
    return null;
  if (
    typeof value.country !== "string" ||
    typeof value.paidLevels !== "boolean" ||
    !isStrOrNull(value.currency)
  )
    return null;
  const levels = parseRows(value.levels, LEVEL_AVAILABILITY);
  const reaches = parseRows(value.reaches, REACH_AVAILABILITY);
  if (levels === null || reaches === null) return null;
  return {
    status: value.status,
    level: { key: level.key, until: level.until, source: level.source },
    country: value.country,
    paidLevels: value.paidLevels,
    currency: value.currency,
    levels,
    reach: { key: reach.key, until: reach.until, source: reach.source, included: reach.included },
    reaches,
  };
}

/** The sheet's one read; a refusal or a malformed answer throws a ReaderError. */
export async function readPromoteOptions(listingId: string): Promise<PromoteOptions> {
  const { data, error } = await rpc("promote_options", { p_listing_id: listingId });
  if (error !== null) throw readFailed(error);
  const options = parsePromoteOptions(data);
  if (options === null)
    throw new ReaderError({ class: "malformed", message: "promote_options: malformed answer" });
  return options;
}

const REFUSAL_KEY = {
  rateLimited: "myListings.error.rateLimited",
  accountDeactivated: "myListings.error.deactivated",
  // DEC-391 (F1-5a) — a row that is not the seller's answers `notYourListing`, found or not.
  notYourListing: "myListings.error.notYours",
  listingNotFound: "myListings.error.notYours",
  notLive: "myListings.promote.error.notLive",
  sameLevel: "myListings.promote.error.sameLevel",
  lowerLevel: "myListings.promote.error.lowerLevel",
  unknownLevel: "myListings.promote.error.unknownLevel",
  listingNotPlaced: "myListings.promote.error.listingNotPlaced",
  levelNotAvailable: "myListings.promote.error.levelNotAvailable",
  seasonEnded: "myListings.promote.error.seasonEnded",
  notOffered: "myListings.promote.error.notOffered",
  marketNotSet: "myListings.promote.error.marketNotSet",
  creditsNotAvailable: "myListings.promote.error.creditsNotAvailable",
} as const satisfies Record<string, MessageKey>;

/** The reach's own words; every other code reads the level's (REFUSAL_KEY). */
const REACH_REFUSAL_KEY = {
  unknownReach: "myListings.promote.error.unknownReach",
  sameReach: "myListings.promote.error.sameReach",
  lowerReach: "myListings.promote.error.lowerReach",
  includedReach: "myListings.promote.error.includedReach",
  notOffered: "myListings.promote.error.reachNotOffered",
} as const satisfies Record<string, MessageKey>;

/** The two kinds' words for the one reader (DEC-339): a code without words is `door.refused`. */
const LEVEL_REFUSALS = {
  words: REFUSAL_KEY,
  generic: DOOR_REFUSED_KEY,
} as const satisfies DoorFamily<{
  doors: "set_listing_level" | "promote_options";
  unreachable: Record<
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "ownerDeleted"
    | "ownerOnly"
    | "ownListing"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore",
    "the level door enters the state machine only for its owner's paused ad, to that ad's resume status"
  >;
}>;
const REACH_REFUSALS = {
  words: {
    rateLimited: REFUSAL_KEY.rateLimited,
    accountDeactivated: REFUSAL_KEY.accountDeactivated,
    notYourListing: REFUSAL_KEY.notYourListing,
    notLive: REFUSAL_KEY.notLive,
    listingNotPlaced: REFUSAL_KEY.listingNotPlaced,
    creditsNotAvailable: REFUSAL_KEY.creditsNotAvailable,
    ...REACH_REFUSAL_KEY,
  },
  generic: DOOR_REFUSED_KEY,
} as const satisfies DoorFamily<{
  doors: "set_listing_reach";
  unreachable: Record<
    "badValue",
    "the reach door writes only its ad's own columns and a price's use count, never a price's market column, so the market row check does not fire"
  >;
}>;

function refusalKeyOf(code: string, kind: PromoteKind): MessageKey | undefined {
  return (
    (kind === "reach" ? ownValue(REACH_REFUSAL_KEY, code) : undefined) ??
    ownValue(REFUSAL_KEY, code)
  );
}

/** A door refusal in the seller's words; a code without words of its own is `door.refused`. */
export function promoteRefusalKey(error: unknown, kind: PromoteKind): MessageKey {
  return readRefusal(error, kind === "reach" ? REACH_REFUSALS : LEVEL_REFUSALS).key;
}

/**
 * The sheet's read failure in words, through the one reader (bundle 1 part C, CF-FORM-3): a read
 * the door refused by a code is named in the level's words; any other failure is the plain retry
 * line.
 */
export function promoteReadErrorKey(error: unknown): MessageKey {
  const failure = readerFailure(error);
  return doorCode(failure).code === null
    ? "myListings.error.failed"
    : readRefusal(failure, LEVEL_REFUSALS).key;
}

/** Why a row the ad cannot take is not offered (the door's availability, in words). */
export function availabilityKey(
  availability: LevelAvailability | ReachAvailability,
  kind: PromoteKind,
): MessageKey | null {
  return availability === "available" ? null : (refusalKeyOf(availability, kind) ?? null);
}

export type SetLevelOutcome = { ok: true; until: string } | { ok: false; key: MessageKey };

function setOutcome(data: unknown, error: unknown, kind: PromoteKind): SetLevelOutcome {
  if (error !== null) return { ok: false, key: promoteRefusalKey(error, kind) };
  if (!isObject(data) || data.ok !== true || typeof data.until !== "string")
    return { ok: false, key: "myListings.error.failed" };
  return { ok: true, until: data.until };
}

/** Sets the ad's level as its seller. The door writes nothing when it refuses. */
export async function setListingLevel(
  listingId: string,
  levelKey: string,
): Promise<SetLevelOutcome> {
  const { data, error } = await rpc("set_listing_level", {
    p_listing_id: listingId,
    p_level_key: levelKey,
  });
  return setOutcome(data, error, "level");
}

/** Sets a wider reach on the ad as its seller. The door writes nothing when it refuses. */
export async function setListingReach(
  listingId: string,
  reachKey: string,
): Promise<SetLevelOutcome> {
  const { data, error } = await rpc("set_listing_reach", {
    p_listing_id: listingId,
    p_reach_key: reachKey,
  });
  return setOutcome(data, error, "reach");
}
