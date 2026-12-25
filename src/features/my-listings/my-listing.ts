import { fill } from "@/features/posting/refusal-text";
import { offered, type FormKey, type Translate } from "@/i18n/read-with-values";
import type { Refusal } from "@/features/posting/types";
import type { MessageKey } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type { DoorFamily } from "@/lib/door-family";
import { ownValue } from "@/lib/own-key";
import {
  readRefusal,
  refusalText,
  splitRefusal,
  type RefusalFamily,
  type RefusalRead,
} from "@/lib/refusal";

import {
  LISTING_GROUPS,
  parseRow,
  type ListingGroup,
  type MyListingRow,
  type SoldWord,
} from "./my-listings";
import { readFailed } from "@/lib/reader-failure";
import { startScreening } from "./screen-start";

/**
 * Bundle 16 turn 3 — ONE OF THE SELLER'S ADS, its history and its actions (D138;
 * D173–D176; docs/features/my-listings.md, "One ad's page").
 *
 * The read is one door, `my_listing(id)`: the same row as the list (the door's
 * proof P5 holds the two equal), its group, the status a closed ad reopens to, its
 * country and the admin's renew setting. "Not yours" and "not there" are one
 * answer. The history is `listing_history(id)` (who: you, staff or the system —
 * never a staff member's name). The actions are the doors of turn 1; each one
 * re-checks everything (F3), so the buttons offered here are a convenience, never
 * the rule: a refusal comes back in words and the page reloads the ad.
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
  const { data, error } = await supabase.rpc("my_listing", { p_listing_id: listingId });
  if (error) {
    // F1-7a — the gate's code, cut at its first colon (the one reader's cut), not the old sentence.
    if (splitRefusal(error.message.trim()).key === "notYourListing") return "notYours";
    throw readFailed(error);
  }
  const parsed = parseMyListing(data);
  if (parsed === null) throw new Error("my_listing: malformed answer");
  return parsed;
}

/** One line of the ad's history, newest first. */
export interface HistoryLine {
  at: string;
  kind: string;
  by: "you" | "staff" | "system";
  /** A status change's statuses; null when the line changed no status. */
  from: string | null;
  to: string | null;
  /** A Reserved change's new value; null when the line is not one. */
  reserved: boolean | null;
  /** The names of the other fields the change touched. */
  fields: string[];
  /** A staff change's reason (an `admin.listings.reason.*` word) and note. */
  reason: string | null;
  note: string | null;
}

function parseLine(value: unknown): HistoryLine | null {
  if (!isObject(value)) return null;
  const v = value;
  if (typeof v.at !== "string" || typeof v.kind !== "string") return null;
  if (v.by !== "you" && v.by !== "staff" && v.by !== "system") return null;
  if (!isStrOrNull(v.from) || !isStrOrNull(v.to)) return null;
  if (!(v.reserved === null || typeof v.reserved === "boolean")) return null;
  if (!Array.isArray(v.fields) || !v.fields.every((field) => typeof field === "string"))
    return null;
  if (!isStrOrNull(v.reason) || !isStrOrNull(v.note)) return null;
  return {
    at: v.at,
    kind: v.kind,
    by: v.by,
    from: v.from,
    to: v.to,
    reserved: v.reserved,
    fields: v.fields as string[],
    reason: v.reason,
    note: v.note,
  };
}

/** The door's answer, or null on any mismatch (F4). */
export function parseHistory(value: unknown): HistoryLine[] | null {
  if (!Array.isArray(value)) return null;
  const lines: HistoryLine[] = [];
  for (const entry of value) {
    const line = parseLine(entry);
    if (line === null) return null;
    lines.push(line);
  }
  return lines;
}

export async function readHistory(listingId: string): Promise<HistoryLine[]> {
  const { data, error } = await supabase.rpc("listing_history", { p_listing_id: listingId });
  if (error) throw readFailed(error);
  const lines = parseHistory(data);
  if (lines === null) throw new Error("listing_history: malformed answer");
  return lines;
}

export interface ListingCounts {
  views: number;
  shares: number;
  contacts: number;
  saves: number;
}

export function parseListingCounts(value: unknown): ListingCounts | null {
  if (!isObject(value)) return null;
  const { views, shares, contacts, saves } = value;
  const valid = (count: unknown): count is number =>
    typeof count === "number" && Number.isFinite(count) && Number.isInteger(count) && count >= 0;
  if (!valid(views) || !valid(shares) || !valid(contacts) || !valid(saves)) return null;
  return { views, shares, contacts, saves };
}

export async function readListingCounts(listingId: string): Promise<ListingCounts> {
  const { data, error } = await supabase.rpc("listing_counts", { p_listing_id: listingId });
  if (error) throw readFailed(error);
  const counts = parseListingCounts(data);
  if (counts === null) throw new Error("listing_counts: malformed answer");
  return counts;
}

/** The seller's one-tap actions (D173, D174). */
export type ListingAction =
  | "reserve"
  | "unreserve"
  | "sell"
  | "close"
  | "reopen"
  | "renew"
  | "resume"
  | "delete";

/**
 * The actions an ad offers, in the order the page shows them: a live ad —
 * Reserved on or off, Mark as sold, No longer available; a closed ad — Reopen,
 * Mark as sold; an expired ad — Renew, when the admin allows it. Turn 3b (call
 * F): every ad but a removed one can also be deleted, last — a draft, an ad in
 * review (it waits for its answer otherwise, call G), a refused or a sold one
 * included. Editing comes with the edit boxes.
 *
 * Bundle 16 turn R1 (D181) — ONE rule for the ad's page (`actionsFor`, from
 * `my_listing`) and for each row of My listings (`rowActionsFor`, from
 * `my_listings`), so the two never offer different things.
 *
 * P-2 (a) ruling 14 (DEC-328) — a paused ad (its level ended and every free ad
 * of the seller's in its country is in use): Resume first (`resume_listing`, the
 * time it had left), Mark as sold, Delete; it is edited too (EDITABLE_STATUSES —
 * the edit, the pin and photos-soon doors accept it).
 */
export function offerFor(
  status: string,
  reserved: boolean,
  canReopen: boolean,
  renewAllowed: boolean,
): ListingAction[] {
  switch (status) {
    case "active":
    case "reduced":
      return [reserved ? "unreserve" : "reserve", "sell", "close", "delete"];
    case "closed":
      return canReopen ? ["reopen", "sell", "delete"] : ["sell", "delete"];
    case "paused":
      return ["resume", "sell", "delete"];
    case "expired":
      return renewAllowed ? ["renew", "delete"] : ["delete"];
    case "removed":
      return [];
    default:
      return ["delete"];
  }
}

export function actionsFor(ad: MyListing): ListingAction[] {
  return offerFor(
    ad.listing.status,
    ad.listing.reserved,
    ad.resumeStatus !== null,
    ad.renewAllowed,
  );
}

/**
 * Turn R1 — what a row of My listings offers: what its ad's page offers. The list
 * does not carry the status a closed ad reopens to (closing records it, so a closed
 * ad holds one); Reopen is offered, and `runListAction` reads the ad again first.
 */
export function rowActionsFor(row: MyListingRow, renewAllowed: boolean): ListingAction[] {
  return offerFor(row.status, row.reserved, true, renewAllowed);
}

/** Turn R1 — the ad's main next step, drawn filled on its page: Resume, Reopen, Renew, then Mark as sold. */
export function primaryAction(actions: ListingAction[]): ListingAction | null {
  for (const action of ["resume", "reopen", "renew", "sell"] as const) {
    if (actions.includes(action)) return action;
  }
  return null;
}

/** The actions that cannot be undone ask first. */
export const ASKS_FIRST: ReadonlySet<ListingAction> = new Set<ListingAction>(["sell", "delete"]);

/**
 * F1-5a — THE SELLER'S DOORS' WORDS, by code, for the one reader (DEC-339). The shell answers a
 * refusal as `code[:detail]` (`illegalTransition:closed-reduced`); a code with no words here
 * (`notCopied`, `notEditable`, `reviewerOnly`, …) draws the screen's generic line.
 */
const SELLER_DOOR_REFUSALS = {
  // L22b — the dial's words that say WHEN, for a reset instant still to come.
  when: {
    rateLimited: "myListings.error.rateLimitedWhen",
    postingHeld: "post.refusal.postingHeldWhen",
  },
  words: {
    rateLimited: "myListings.error.rateLimited",
    postingHeld: "post.refusal.postingHeld",
    accountDeactivated: "myListings.error.deactivated",
    // Bundle 16 turn R2 — the edit's and the copy's own refusals.
    nothingChanged: "myListings.editBox.nothing",
    inReview: "myListings.ad.waiting",
    residencyUnknown: "post.refusal.residencyUnknown",
    noFreeSlot: "post.refusal.noFreeSlot",
    renewOff: "myListings.renewOff",
    severeRemove: "myListings.error.severe",
    // DEC-391 — a row that is not the caller's answers `notYourListing`, found or not.
    notYourListing: "myListings.error.notYours",
    listingNotFound: "myListings.error.notYours",
    illegalTransition: "myListings.error.changed",
    notLive: "myListings.error.changed",
    ownerOnly: "myListings.error.changed",
    renewNeedsExpired: "myListings.error.changed",
    notPaused: "myListings.error.changed",
    // INC-1280 (10a-2, D24/D25) — the copy's, the reserve's and the edit's own codes.
    notCopied: "myListings.refusal.notCopied",
    badValue: "post.refusal.badValue",
    notEditable: "myListings.refusal.notEditable",
    listingNotEditable: "myListings.refusal.notEditable",
    draftNotEdited: "myListings.refusal.draftNotEdited",
    renewFirst: "myListings.refusal.renewFirst",
    badShape: "post.refusal.badShape",
    streetTooLong: "post.refusal.streetTooLong",
    directionsTooLong: "post.refusal.directionsTooLong",
    contactInNote: "post.refusal.contactInNote",
    // Cursor bundle C2a — a renewal while staff paused posting (`paused:posting`).
    paused: "post.refusal.postingPaused",
  },
  generic: "myListings.error.failed",
} as const satisfies DoorFamily<{
  doors:
    | "set_listing_reserved"
    | "mark_sold"
    | "transition_listing"
    | "renew_listing"
    | "resume_listing"
    | "copy_my_listing"
    | "edit_my_listing";
  also: { noFreeSlot: "returned"; renewOff: "returned"; renewNeedsExpired: "returned" };
  unreachable: {
    enforcementOnly: "the seller's actions send closed, removed or the ad's own resume status, as its owner";
    ownerDeleted: "the seller's actions never send screening";
    severeRestore: "the seller's actions never send screening";
    serviceOnly: "the seller's actions never send paused";
  };
  generic: {
    unknownDial: "met only in a market whose automatic switch is on; its words come with the Stage 2 screens (cursor stage 2 A4)";
    reviewerOnly: "met only when the ad left closed or paused while the page was open, so Reopen became a review";
    ownListing: "met only when the ad left closed or paused while the page was open, so Reopen became a review";
  };
}>;

/**
 * INC-1280 — `notCopied:draft` (a draft is never copied) has its own words. The reader keys a
 * family by code, so the copy-from-a-draft refusal reads through its own family's line.
 */
const SELLER_DRAFT_COPY_REFUSALS = {
  ...SELLER_DOOR_REFUSALS,
  words: {
    rateLimited: SELLER_DOOR_REFUSALS.words.rateLimited,
    postingHeld: SELLER_DOOR_REFUSALS.words.postingHeld,
    accountDeactivated: SELLER_DOOR_REFUSALS.words.accountDeactivated,
    residencyUnknown: SELLER_DOOR_REFUSALS.words.residencyUnknown,
    notYourListing: SELLER_DOOR_REFUSALS.words.notYourListing,
    listingNotFound: SELLER_DOOR_REFUSALS.words.listingNotFound,
    notCopied: "myListings.refusal.notCopiedDraft",
  },
} as const satisfies DoorFamily<{
  doors: "copy_my_listing";
  generic: {
    unknownDial: "met only in a market whose automatic switch is on; its words come with the Stage 2 screens (cursor stage 2 A4)";
  };
}>;

function sellerFamily(refusal: string): RefusalFamily {
  const { key, tail } = splitRefusal(refusal.trim());
  return key === "notCopied" && tail === "draft"
    ? SELLER_DRAFT_COPY_REFUSALS
    : SELLER_DOOR_REFUSALS;
}

/** The door's refusal (its error's message, or a returned reason), in the seller's words. */
export function actionErrorKey(refusal: string): MessageKey {
  return readRefusal(refusal, sellerFamily(refusal)).key;
}

/** L22b — the door's read with its tail, for `actionOutcomeText`. */
export function actionErrorRead(refusal: string): RefusalRead {
  return readRefusal(refusal, sellerFamily(refusal));
}

/** L22b — a refused outcome's key, with the read only when it can say when (other shapes unchanged). */
function refused(refusal: string): { key: MessageKey; read?: RefusalRead } {
  const read = actionErrorRead(refusal);
  return read.when === undefined || read.tail === undefined
    ? { key: read.key }
    : { key: read.key, read };
}

export type ActionOutcome =
  | { ok: true }
  | { ok: false; key: MessageKey; reason?: LegalReason; read?: RefusalRead };

/** L22b — a refused outcome as the seller reads it, saying when the dial resets. */
export function actionOutcomeText(
  outcome: { key: MessageKey; read?: RefusalRead },
  t: (key: MessageKey) => string,
  language: string,
): string {
  return outcome.read === undefined
    ? t(outcome.key)
    : refusalText(outcome.read, t, undefined, language);
}

/** The renew door answers its refusals in its body, not as an error. */
function refusalOf(data: unknown): string | null {
  if (!isObject(data) || data.ok !== false) return null;
  const first = Array.isArray(data.refusals) ? data.refusals[0] : undefined;
  if (!isObject(first) || typeof first.reason !== "string") return "failed";
  // INC-1751 — the held posting's end is a returned detail as well as a shell tail.
  return first.reason === "postingHeld" && typeof first.detail === "string"
    ? `${first.reason}:${first.detail}`
    : first.reason;
}

/** One action, through its door, as the signed-in seller. */
export async function runAction(
  ad: MyListing,
  action: ListingAction,
  certification?: Certification,
): Promise<ActionOutcome> {
  const id = ad.listing.id;
  let result: { data: unknown; error: { message: string } | null };
  switch (action) {
    case "reserve":
    case "unreserve":
      result = await supabase.rpc("set_listing_reserved", {
        p_listing_id: id,
        p_reserved: action === "reserve",
      });
      break;
    case "sell":
      result = await supabase.rpc("mark_sold", { p_listing_id: id });
      break;
    case "close":
      result = await supabase.rpc("transition_listing", {
        p_listing_id: id,
        p_new_status: "closed",
      });
      break;
    case "reopen":
      if (ad.resumeStatus === null) return { ok: false, key: "myListings.error.changed" };
      result = await supabase.rpc("transition_listing", {
        p_listing_id: id,
        p_new_status: ad.resumeStatus,
      });
      break;
    case "renew":
      // Bundle 22 turn 4 — the certification, sent only when given.
      result = await supabase.rpc("renew_listing", {
        p_listing_id: id,
        ...certificationArgs(certification),
      });
      break;
    case "resume":
      // P-2 (a) — out of the pause, to the status it was paused from; the free-slot law answers noFreeSlot.
      result = await supabase.rpc("resume_listing", { p_listing_id: id });
      break;
    case "delete":
      // Turn 3b (call F) — deleted by its owner: it leaves My listings; the record stays.
      result = await supabase.rpc("transition_listing", {
        p_listing_id: id,
        p_new_status: "removed",
      });
      break;
  }
  if (result.error) {
    const reason = legalReasonOf(result.error.message);
    const words = refused(result.error.message);
    return reason === undefined ? { ok: false, ...words } : { ok: false, ...words, reason };
  }
  const refusal = refusalOf(result.data);
  if (refusal !== null) return { ok: false, ...refused(refusal) };
  // A renewal starts the check only when its answer sends the ad to screening (the door queued its job);
  // a renewal that goes live at once queues none (renew_listing's two success answers).
  if (
    action === "renew" &&
    isObject(result.data) &&
    result.data.ok === true &&
    result.data.status === "screening"
  )
    void startScreening(id);
  return { ok: true };
}

/**
 * Turn R1 — an action taken from the list. The ad is read again first: its status
 * may have changed since the list was read, and a closed ad's reopening status
 * comes with it. The action runs only when the ad still offers it; its door
 * re-checks everything anyway (F3).
 */
/** Bundle 22 turn 8 — public legal setting; unavailable data never becomes a guessed sentence. */
export async function readSoldVisibleDays(): Promise<number | null> {
  const { data, error } = await supabase.rpc("sold_visible_days");
  if (error) {
    console.error("[client-error] sold-visible-days read failed", error);
    return null;
  }
  if (typeof data !== "number" || !Number.isInteger(data) || data <= 0) {
    console.error("[client-error] sold-visible-days malformed answer");
    return null;
  }
  return data;
}

export async function runListAction(
  listingId: string,
  action: ListingAction,
  certification?: Certification,
): Promise<ActionOutcome> {
  let ad: MyListing | "notYours";
  try {
    ad = await readMyListing(listingId);
  } catch {
    return { ok: false, key: "myListings.error.failed" };
  }
  if (ad === "notYours") return { ok: false, key: "myListings.error.notYours" };
  if (!actionsFor(ad).includes(action)) return { ok: false, key: "myListings.error.changed" };
  return runAction(ad, action, certification);
}

/**
 * Bundle 22 turn 5 — the notice after a bulk action: the done sentence, the refused sentence and
 * the ads that need the publishing statement (each renewed on its own), joined by one space.
 */
export function bulkNotice(
  words: Translate,
  result: { done: number; notChanged: number; reason: string | null; needsStatement: string[] },
): { text: string; tone: "done" | "error" } {
  const { t, tv } = words;
  const { done, notChanged, reason, needsStatement } = result;
  const parts: string[] = [];
  if (done > 0 || (notChanged === 0 && needsStatement.length === 0))
    parts.push(tv("myListings.bulk.done", { count: done }));
  if (notChanged > 0)
    parts.push(tv("myListings.bulk.refused", { count: notChanged, reason: reason ?? "" }));
  if (needsStatement.length > 0)
    parts.push(tv("myListings.bulk.needsStatement", { titles: needsStatement.join(", ") }));
  return {
    text: parts.join(" "),
    tone: notChanged === 0 && needsStatement.length === 0 ? "done" : "error",
  };
}

/** What the page says once an action is done (a deleted ad's page leaves for My listings). */
export const DONE_KEY: Record<Exclude<ListingAction, "delete">, MessageKey> = {
  reserve: "myListings.done.reserve",
  unreserve: "myListings.done.unreserve",
  sell: "myListings.done.sell",
  close: "myListings.done.close",
  reopen: "myListings.done.reopen",
  renew: "myListings.done.renew",
  // P-2 (a) ruling 14 — no resume line of its own yet: the ad is live again, as a reopened one is.
  resume: "myListings.done.reopen",
};

/** Turn R1 — what the list says once an ad is deleted from it. */
export const DELETED_KEY: MessageKey = "myListings.done.delete";

/** Each action's button. */
/**
 * L11c — a map whose renew entry is a message with forms (its words change with the days): typed
 * by the action, so the renew key is a `FormKey` and every other one a `MessageKey`, and a form key
 * handed to `t` is a type error. The renew words are drawn by `renewLabel` and `renewBody`.
 */
type KeysOf<A extends string> = { [K in A]: K extends "renew" ? FormKey : MessageKey };

export const ACTION_KEY = {
  reserve: "myListings.action.reserve",
  unreserve: "myListings.action.unreserve",
  sell: "myListings.action.sell",
  close: "myListings.action.close",
  reopen: "myListings.action.reopen",
  renew: "myListings.action.renew",
  resume: "myListings.ad.resume",
  delete: "myListings.action.delete",
} as const satisfies KeysOf<ListingAction>;

/** Turn 3b (call H) — Mark as sold, rented or filled, by the ad's word. */
export const SELL_KEY: Record<SoldWord, MessageKey> = {
  sold: "myListings.action.sell",
  rented: "myListings.action.rent",
  filled: "myListings.action.fill",
};
export const SOLD_DONE_KEY: Record<SoldWord, MessageKey> = {
  sold: "myListings.done.sell",
  rented: "myListings.done.rent",
  filled: "myListings.done.fill",
};

/** The button's word and the done line, the sold word applied. */
export function actionKey(action: Exclude<ListingAction, "renew">, word: SoldWord): MessageKey {
  return action === "sell" ? SELL_KEY[word] : ACTION_KEY[action];
}

/**
 * L11c — the renew button's words: by its days when the read carries them, else the action's
 * words with no number (never a zero or an empty value).
 */
export function renewLabel({ t, tv }: Translate, days: number | null): string {
  return days === null
    ? t("myListings.action.renewNoDays")
    : tv(ACTION_KEY.renew, offered({ count: days }));
}

/** L11c — the bulk renew confirm's words, by the same rule. */
export function renewBody({ t, tv }: Translate, days: number | null): string {
  return days === null
    ? t("myListings.bulk.renewBodyNoDays")
    : tv(BULK_BODY_KEY.renew, offered({ count: days }));
}
export function doneKey(action: Exclude<ListingAction, "delete">, word: SoldWord): MessageKey {
  return action === "sell" ? SOLD_DONE_KEY[word] : DONE_KEY[action];
}

/** The confirm of an action that cannot be undone: its question and what it means. */
export function confirmKeys(
  action: "sell" | "delete",
  word: SoldWord,
): { title: MessageKey; body: MessageKey; yes: MessageKey } {
  if (action === "delete")
    return {
      title: "myListings.confirm.deleteTitle",
      body: "myListings.confirm.deleteBody",
      yes: "myListings.action.delete",
    };
  const title: Record<SoldWord, MessageKey> = {
    sold: "myListings.confirm.sellTitle",
    rented: "myListings.confirm.rentTitle",
    filled: "myListings.confirm.fillTitle",
  };
  const body: Record<SoldWord, MessageKey> = {
    sold: "myListings.confirm.sellBody",
    rented: "myListings.confirm.rentBody",
    filled: "myListings.confirm.fillBody",
  };
  return { title: title[word], body: body[word], yes: SELL_KEY[word] };
}

/**
 * Turn R1 (D182 2) — the actions My listings takes on several ticked ads at once,
 * from tablet width up: Mark as sold, No longer available, Renew, Delete. Each one
 * is offered for the ticked ads that offer it, asks first with their count, and
 * runs ad by ad through `runListAction`.
 */
export const BULK_ACTIONS = ["sell", "close", "renew", "delete"] as const;
export type BulkAction = (typeof BULK_ACTIONS)[number];

/** The ticked ads that offer an action, in the list's order. */
export function bulkTargets(
  rows: MyListingRow[],
  action: BulkAction,
  renewAllowed: boolean,
): MyListingRow[] {
  return rows.filter((row) => rowActionsFor(row, renewAllowed).includes(action));
}

/** The words of the ticked ads' sold marks, each once, in the order sold, rented, filled. */
export function soldWordsOf(rows: MyListingRow[]): SoldWord[] {
  const words = new Set(rows.map((row) => row.soldWord));
  return (["sold", "rented", "filled"] as const).filter((word) => words.has(word));
}

/** A bulk action's button: Mark as sold (rented, filled) by the ads' one word, or all three. */
export function bulkLabelKey(action: Exclude<BulkAction, "renew">, words: SoldWord[]): MessageKey {
  if (action !== "sell") return ACTION_KEY[action];
  const [only, ...rest] = words;
  return only !== undefined && rest.length === 0 ? SELL_KEY[only] : "myListings.bulk.sellMixed";
}

/** What a bulk action's confirm says. */
export const BULK_BODY_KEY = {
  sell: "myListings.bulk.sellBody",
  close: "myListings.bulk.closeBody",
  renew: "myListings.bulk.renewBody",
  delete: "myListings.bulk.deleteBody",
} as const satisfies KeysOf<BulkAction>;

/** The seller's word for a status in the history (reach is staff's lever and is not shown). */
export const STATUS_WORD: Record<string, MessageKey> = {
  draft: "myListings.status.draft",
  screening: "myListings.group.review",
  held: "myListings.group.review",
  active: "myListings.group.live",
  reduced: "myListings.group.live",
  rejected: "myListings.notApproved",
  removed: "admin.listings.status.removed",
  closed: "myListings.closedLine",
  expired: "admin.listings.status.expired",
  sold: "myListings.group.sold",
  paused: "myListings.paused",
};

/**
 * The history the seller reads: a status change between two statuses the seller
 * reads as one — active and reduced (reach is staff's lever and is not shown), screening
 * and held — that changed nothing else is left out.
 */
export function sellerLines(lines: HistoryLine[]): HistoryLine[] {
  return lines.filter((line) => {
    if (line.from === null || line.to === null || line.reserved !== null) return true;
    if (line.fields.length > 0) return true;
    const from = ownValue(STATUS_WORD, line.from);
    return from === undefined || from !== ownValue(STATUS_WORD, line.to);
  });
}

/**
 * Bundle 16 turn R2 (D172, D177) — THE SELLER'S EDIT IN BOXES. The statuses an ad
 * is edited in: live (with full or reduced reach), closed, paused and refused. An ad in
 * review waits for its answer (call G), an expired ad is renewed first, a draft
 * continues in the posting form, a sold or removed ad is not edited. The door
 * (`edit_my_listing`) holds the same rule.
 */
export const EDITABLE_STATUSES: ReadonlySet<string> = new Set([
  "active",
  "reduced",
  "closed",
  "paused",
  "rejected",
]);

/**
 * D182 4 — the ads "Post a similar ad" copies: every ad but a draft (it continues in
 * the posting form), a removed one (staff's) and a refused one (it is edited). The
 * door (`copy_my_listing`) holds the same rule.
 */
export function copyable(status: string): boolean {
  return status !== "draft" && status !== "removed" && status !== "rejected";
}

/**
 * P-2 (b) E9 — the ads Promote is offered on: a live ad and a paused one, the
 * same rule for the row menu and the ad page. The door (`set_listing_level`,
 * notLive) holds the same rule.
 */
export function promotable(status: string): boolean {
  return status === "active" || status === "reduced" || status === "paused";
}

export type EditOutcome =
  | { ok: true; status: string; review: boolean }
  | { ok: false; refusals: Refusal[] }
  | { ok: false; key: MessageKey; reason?: LegalReason };

/** Bundle 22 turn 4 — the seller doors' legal refusals, kept as the door's word for certifyRefusal. */
export type LegalReason = "acceptanceRequired" | "certificationRequired";
export function legalReasonOf(message: string): LegalReason | undefined {
  const word = splitRefusal(message.trim()).key;
  return word === "acceptanceRequired" || word === "certificationRequired" ? word : undefined;
}

/** Bundle 22 turn 4 — the certification a seller door call carries (the statements' version ids, the UI language). */
export type Certification = { certified: string[]; language: string };
function certificationArgs(certification: Certification | undefined) {
  return certification === undefined
    ? {}
    : { p_certified: certification.certified, p_language: certification.language };
}

/**
 * Bundle 17 turn 2 (INC-665) — a specification's refusal names its `attr_key`
 * (the attribute authority's own word — the validator's shape, as the posting
 * routes and the staff's door read it), never `field`; it resolves to the key its
 * control is drawn under, and its `detail` travels with it. Until this turn an
 * `attr_key` refusal was dropped here and the edit said "failed" instead.
 */
function refusalsOf(value: unknown): Refusal[] {
  if (!isObject(value) || !Array.isArray(value.refusals)) return [];
  return value.refusals.flatMap((entry): Refusal[] => {
    if (!isObject(entry) || typeof entry.reason !== "string") return [];
    const field =
      typeof entry.field === "string"
        ? entry.field
        : typeof entry.attr_key === "string"
          ? entry.attr_key
          : null;
    if (field === null) return [];
    return [
      {
        field,
        reason: entry.reason,
        ...(typeof entry.detail === "string" ? { detail: entry.detail } : {}),
      },
    ];
  });
}

/**
 * The changed fields of one ad, through its door. The door decides what applies at
 * once (amounts and picked answers) and what goes to review (words, D177); its
 * content refusals come back as the posting form's, under their fields.
 */
export async function editMyListing(
  listingId: string,
  changes: Record<string, unknown>,
  certification?: Certification,
): Promise<EditOutcome> {
  const { data, error } = await supabase.rpc("edit_my_listing", {
    p_listing_id: listingId,
    p_changes: changes as Json,
    ...certificationArgs(certification),
  });
  if (error) {
    const reason = legalReasonOf(error.message);
    return reason === undefined
      ? { ok: false, key: actionErrorKey(error.message) }
      : { ok: false, key: actionErrorKey(error.message), reason };
  }
  if (isObject(data) && data.ok === true && typeof data.status === "string") {
    if (data.review === true) void startScreening(listingId);
    return { ok: true, status: data.status, review: data.review === true };
  }
  const refusals = refusalsOf(data);
  return refusals.length > 0
    ? { ok: false, refusals }
    : { ok: false, key: "myListings.error.failed" };
}

/** D182 4 — Post a similar ad: the new draft's id, or the refusal in words. */
export async function copyMyListing(
  listingId: string,
): Promise<{ ok: true; listingId: string } | { ok: false; key: MessageKey; read?: RefusalRead }> {
  const { data, error } = await supabase.rpc("copy_my_listing", { p_listing_id: listingId });
  if (error) return { ok: false, ...refused(error.message) };
  if (isObject(data) && data.ok === true && typeof data.listing_id === "string") {
    return { ok: true, listingId: data.listing_id };
  }
  return { ok: false, key: "myListings.error.failed" };
}
