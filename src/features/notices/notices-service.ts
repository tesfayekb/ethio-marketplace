import type { DoorFamily } from "@/lib/door-family";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * Stage 2 (LS2H Part 2) — THE NOTICES' ONE SERVICE: the four doors of Cursor's b10, each a typed
 * read or write. A member's notices (`my_notices`), the staff notices (`admin_screening_notices`),
 * the two unseen counts (`my_notices_unseen`) and the seen mark (`my_notices_seen`). Every failure
 * is a ReaderError made at the call (readFailed), and an answer out of shape is one too, so a screen
 * never draws a half-read row. Screens read notices only through here.
 */

export const NOTICES_KEY = [AUTH_DERIVED_ROOT, "notices"] as const;
export const MEMBER_NOTICES_KEY = [...NOTICES_KEY, "member"] as const;
/** The account card's three newest: a key of its own, so the page's pages never mix with it. */
export const CARD_NOTICES_KEY = [...NOTICES_KEY, "card"] as const;
export const STAFF_NOTICES_KEY = [...NOTICES_KEY, "staff"] as const;
export const UNSEEN_NOTICES_KEY = [...NOTICES_KEY, "unseen"] as const;

/**
 * INC-1280 — the notices' doors as one typed family. Their own refusal is badValue alone, and no
 * screen can send one: every read asks for NOTICE_PAGE or 3 rows, a next page names an id the same
 * door answered, and the seen mark's audience is one of the two words the door takes. Gate codes
 * (notSignedIn, rateLimited) are read by the shared refusal reader.
 */
export const NOTICE_REFUSALS = {} as const satisfies DoorFamily<{
  doors: "my_notices" | "admin_screening_notices" | "my_notices_seen";
  unreachable: {
    badValue: "the service sends a fixed limit, a next id the door answered, and member or staff";
  };
}>;

/** The most rows one read asks for: the doors refuse more than 50 (badValue). */
export const NOTICE_PAGE = 20;

export type MemberNotice = Readonly<{
  id: string;
  event: string;
  facts: Readonly<Record<string, string>>;
  created_at: string;
  seen: boolean;
  listing: Readonly<{ id: string; public_id: string; title: string }> | null;
}>;
export type StaffNotice = Readonly<{
  id: string;
  event: string;
  facts: Readonly<Record<string, string>>;
  /** The notice's market; null for a notice written for no market (the door answers it as null). */
  country: string | null;
  created_at: string;
  seen: boolean;
}>;
export type NoticePage<T> = Readonly<{ items: readonly T[]; next: string | null; unseen: number }>;
/** The two unseen counts; `staff` is null for a person who holds no staff notices. */
export type UnseenNotices = Readonly<{ member: number; staff: number | null }>;
export type NoticeAudience = "member" | "staff";

type Raw = Record<string, unknown>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}

function record(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}

function text(value: unknown, door: string): string {
  if (typeof value !== "string" || value === "") throw malformed(door);
  return value;
}

function count(value: unknown, door: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw malformed(door);
  return value;
}

function flag(value: unknown, door: string): boolean {
  if (typeof value !== "boolean") throw malformed(door);
  return value;
}

/** A notice's facts: an object of text values (the emitter stores nothing else). */
function facts(value: unknown, door: string): Readonly<Record<string, string>> {
  const raw = record(value, door);
  const out: Record<string, string> = {};
  for (const [key, item] of Object.entries(raw)) {
    if (typeof item !== "string") throw malformed(door);
    out[key] = item;
  }
  return out;
}

function page<T>(data: unknown, door: string, row: (raw: Raw) => T): NoticePage<T> {
  const answer = record(data, door);
  const items = answer["items"];
  if (!Array.isArray(items)) throw malformed(door);
  const next = answer["next"];
  if (next !== null && typeof next !== "string") throw malformed(door);
  return {
    items: items.map((item) => row(record(item, door))),
    next: next === "" ? null : next,
    unseen: count(answer["unseen"], door),
  };
}

function memberRow(raw: Raw, door: string): MemberNotice {
  const listing = raw["listing"];
  return {
    id: text(raw["id"], door),
    event: text(raw["event"], door),
    facts: facts(raw["facts"], door),
    created_at: text(raw["created_at"], door),
    seen: flag(raw["seen"], door),
    listing:
      listing === null
        ? null
        : (() => {
            const ad = record(listing, door);
            return {
              id: text(ad["id"], door),
              public_id: text(ad["public_id"], door),
              title: typeof ad["title"] === "string" ? ad["title"] : "",
            };
          })(),
  };
}

function staffRow(raw: Raw, door: string): StaffNotice {
  return {
    id: text(raw["id"], door),
    event: text(raw["event"], door),
    facts: facts(raw["facts"], door),
    country: raw["country"] === null ? null : text(raw["country"], door),
    created_at: text(raw["created_at"], door),
    seen: flag(raw["seen"], door),
  };
}

/** The caller's own notices, newest first; `before` is the last id of the previous page. */
export async function readMyNotices(
  limit: number = NOTICE_PAGE,
  before: string | null = null,
): Promise<NoticePage<MemberNotice>> {
  const door = "my_notices";
  const { data, error } = await rpc(door, {
    p_limit: limit,
    ...(before === null ? {} : { p_before: before }),
  });
  if (error) throw readFailed(error);
  return page(data, door, (raw) => memberRow(raw, door));
}

/** The staff notices the caller may read, in its markets, newest first. */
export async function readStaffNotices(
  limit: number = NOTICE_PAGE,
  before: string | null = null,
): Promise<NoticePage<StaffNotice>> {
  const door = "admin_screening_notices";
  const { data, error } = await rpc(door, {
    p_limit: limit,
    ...(before === null ? {} : { p_before: before }),
  });
  if (error) throw readFailed(error);
  return page(data, door, (raw) => staffRow(raw, door));
}

/** The two unseen counts (each counted to 100 at most by the door). */
export async function readUnseen(): Promise<UnseenNotices> {
  const door = "my_notices_unseen";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  const staff = answer["staff"];
  return {
    member: count(answer["member"], door),
    staff: staff === null ? null : count(staff, door),
  };
}

/** Marks every notice of one audience seen up to now; a refusal comes back as the door's answer. */
export async function markSeen(audience: NoticeAudience): Promise<void> {
  const door = "my_notices_seen";
  const { data, error } = await rpc(door, { p_audience: audience });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  text(answer["seen_at"], door);
}
