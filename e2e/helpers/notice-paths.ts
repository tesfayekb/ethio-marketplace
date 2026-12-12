import type { DoorCall } from "./door-callers";
import { objectOf } from "./ad-translation";
import type { PipelineMarket } from "./screening-moves";
import { scratchStaffer, type ScreeningReap, type Staffer } from "./screening-paths";
import { adminClient, type Permission } from "./users";

/**
 * CURSOR STAGE 2 B10 (DEC-490) — WHAT THE NOTICE TESTS READ AND MAKE BESIDE THE SCREENING HELPERS
 * (NTC-1 to NTC-10, e2e/notifications-core.spec.ts). One place for the two things the tests need
 * that no helper holds (K1):
 *
 * - THE LISTS AND THE COUNT, READ WHOLE. `memberPage`, `staffPage` and `unseenOf` narrow a door's answer by shape: the
 *   answer's keys and each item's keys are the contract's, exactly, and every fact is a string. A
 *   list that grows a key, or loses one, fails here with the door's name, so every test that reads
 *   a list also judges its shape (a payload is narrowed by a guard, never cast).
 * - A STAFF HOLDER OF ONE MARKET. A staff notice carries its market's code, and a holder scoped to a
 *   scratch market reads that market's notices alone, whatever other workers raise on the shared
 *   database (G28). A scratch market's staff notices outlive it (INC-1589) and its code can be
 *   drawn again, so such a holder's count is read as a difference from before the act it judges,
 *   never as an absolute number.
 *
 * Every row made here is a scratch row: the holder is a fresh account with a scratch role the
 * caller's collector reaps (`reapScreening`), scoped to a scratch market the caller's collector removes
 * (its scoped roles go with the market).
 */

function fail(step: string, message: string): never {
  throw new Error(`[e2e:ntc] ${step} failed: ${message}`);
}

/** The ad a member's notice names, as the door reads it (read, never stored). */
export type NoticeListing = { id: string; public_id: string; title: string };

/** A notice of the member's list, as `my_notices` answers it. */
export type MemberNotice = {
  id: string;
  event: string;
  facts: Record<string, string>;
  created_at: string;
  seen: boolean;
  listing: NoticeListing | null;
};

/** A notice of the staff list, as `admin_screening_notices` answers it. */
export type StaffNotice = {
  id: string;
  event: string;
  facts: Record<string, string>;
  country: string | null;
  created_at: string;
  seen: boolean;
};

/** A page of either list: its items, the keyset's next position and the count not yet seen. */
export type NoticePage<Item> = { items: Item[]; next: string | null; unseen: number };

const PAGE_KEYS = ["items", "next", "unseen"];
const MEMBER_KEYS = ["created_at", "event", "facts", "id", "listing", "seen"];
const STAFF_KEYS = ["country", "created_at", "event", "facts", "id", "seen"];
const LISTING_KEYS = ["id", "public_id", "title"];

function keysOf(object: Record<string, unknown>, want: readonly string[], what: string): void {
  const got = Object.keys(object).sort();
  if (JSON.stringify(got) !== JSON.stringify(want))
    fail(what, `its keys are ${got.join(", ")}, not ${want.join(", ")}`);
}

function text(value: unknown, what: string): string {
  if (typeof value !== "string") fail(what, `${JSON.stringify(value)} is not a string`);
  return value;
}

function factsOf(value: unknown, what: string): Record<string, string> {
  const object = objectOf(value);
  if (object === null) fail(what, "the facts are not an object");
  const facts: Record<string, string> = {};
  for (const [key, fact] of Object.entries(object)) facts[key] = text(fact, `${what} fact ${key}`);
  return facts;
}

function listingOf(value: unknown, what: string): NoticeListing | null {
  if (value === null) return null;
  const object = objectOf(value);
  if (object === null) fail(what, "the listing is neither null nor an object");
  keysOf(object, LISTING_KEYS, `${what} listing`);
  return {
    id: text(object["id"], `${what} listing id`),
    public_id: text(object["public_id"], `${what} listing public_id`),
    title: text(object["title"], `${what} listing title`),
  };
}

function memberItem(value: unknown, what: string): MemberNotice {
  const object = objectOf(value);
  if (object === null) fail(what, "an item is not an object");
  keysOf(object, MEMBER_KEYS, `${what} item`);
  if (typeof object["seen"] !== "boolean") fail(what, "an item's seen is not a boolean");
  return {
    id: text(object["id"], `${what} item id`),
    event: text(object["event"], `${what} item event`),
    facts: factsOf(object["facts"], what),
    created_at: text(object["created_at"], `${what} item created_at`),
    seen: object["seen"],
    listing: listingOf(object["listing"], what),
  };
}

function staffItem(value: unknown, what: string): StaffNotice {
  const object = objectOf(value);
  if (object === null) fail(what, "an item is not an object");
  keysOf(object, STAFF_KEYS, `${what} item`);
  if (typeof object["seen"] !== "boolean") fail(what, "an item's seen is not a boolean");
  const country = object["country"];
  if (country !== null && typeof country !== "string")
    fail(what, "an item's country is neither null nor a string");
  return {
    id: text(object["id"], `${what} item id`),
    event: text(object["event"], `${what} item event`),
    facts: factsOf(object["facts"], what),
    country,
    created_at: text(object["created_at"], `${what} item created_at`),
    seen: object["seen"],
  };
}

function pageOf<Item>(
  call: DoorCall,
  what: string,
  item: (value: unknown, what: string) => Item,
): NoticePage<Item> {
  if (call.error !== null) fail(what, `the door refused: ${call.error}`);
  const answer = objectOf(call.data);
  if (answer === null) fail(what, `no answer object: ${JSON.stringify(call.data)}`);
  keysOf(answer, PAGE_KEYS, what);
  const items: unknown = answer["items"];
  if (!Array.isArray(items)) fail(what, "items is not a list");
  const next = answer["next"];
  if (next !== null && typeof next !== "string") fail(what, "next is neither null nor an id");
  const unseen = answer["unseen"];
  if (typeof unseen !== "number") fail(what, "unseen is not a number");
  return { items: items.map((value) => item(value, what)), next, unseen };
}

/** `my_notices`'s answer: the page, each key of it and of every item judged. */
export function memberPage(call: DoorCall, what: string): NoticePage<MemberNotice> {
  return pageOf(call, what, memberItem);
}

/** `admin_screening_notices`'s answer: the page, each key of it and of every item judged. */
export function staffPage(call: DoorCall, what: string): NoticePage<StaffNotice> {
  return pageOf(call, what, staffItem);
}

/** The counts `my_notices_unseen` answers: the member's, and the staff's (null for a person with no staff event). */
export type UnseenCounts = { member: number; staff: number | null };

/** `my_notices_unseen`'s answer, its two keys judged. */
export function unseenOf(call: DoorCall, what: string): UnseenCounts {
  if (call.error !== null) fail(what, `the door refused: ${call.error}`);
  const answer = objectOf(call.data);
  if (answer === null) fail(what, `no answer object: ${JSON.stringify(call.data)}`);
  keysOf(answer, ["member", "staff"], what);
  const { member, staff } = answer;
  if (typeof member !== "number") fail(what, "member is not a number");
  if (staff !== null && typeof staff !== "number") fail(what, "staff is neither null nor a number");
  return { member, staff };
}

/** The notices that tell about one ad: the ones whose fact `listing` is its id (never a count or a position, G28). */
export function aboutAd<Item extends { facts: Record<string, string> }>(
  items: readonly Item[],
  listingId: string,
): Item[] {
  return items.filter((notice) => notice.facts["listing"] === listingId);
}

/**
 * A scratch person who holds exactly `wanted` in `market` alone: a fresh account whose scratch
 * role (the caller reaps it) is scoped to the market's code. Its staff list holds the market's
 * notices and none of any other market's, so its counts are its own test's.
 */
export async function scopedStaffer(
  reap: ScreeningReap,
  market: PipelineMarket,
  wanted: readonly Permission[],
): Promise<Staffer> {
  const holder = await scratchStaffer(reap.roles, wanted);
  const scoped = await adminClient()
    .from("user_roles")
    .update({ scope_type: "country", scope_country: market.code })
    .eq("user_id", holder.id)
    .in("role_id", reap.roles)
    .select("user_id");
  if (scoped.error) fail(`scoping the holder to ${market.code}`, scoped.error.message);
  if (scoped.data?.length !== 1)
    fail(`scoping the holder to ${market.code}`, `${scoped.data?.length ?? 0} rows, not the one`);
  return holder;
}
