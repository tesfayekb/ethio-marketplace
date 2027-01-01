import type { ListPage } from "@/features/notices/use-notice-pages";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { refusalsOf } from "@/lib/refusal";
import { callRoute, routeFailure } from "@/lib/route-client";
import { rpc } from "@/lib/supabase-door";

/**
 * lovable-lx6 (item 6) — OUR CHANNELS' ONE SERVICE: the one place that calls the doors of the
 * site's own channels (`admin_site_channels`, `admin_site_channel_set`, `admin_site_channel_posts`),
 * the check route (`POST /api/admin/site-channels/check`), the bot's connection
 * (`/api/admin/site-channels/telegram-webhook`) and the act that keeps one person's ads out of
 * them (`admin_channel_objection_set`), each a typed read or write, with the query keys.
 * A failed call, or an answer out of shape, is a typed ReaderError made at the call.
 *
 * The doors answer no chat id and no bot token, and this module asks for none. A code the screens
 * do not know (a state, a failure) is kept as it came: its drawer says it in a plain form.
 */
type Raw = Record<string, unknown>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}
function rec(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}
function rows(value: unknown, door: string): Raw[] {
  if (!Array.isArray(value)) throw malformed(door);
  return value.map((item) => rec(item, door));
}
function str(value: unknown, door: string): string {
  if (typeof value !== "string") throw malformed(door);
  return value;
}
function nstr(value: unknown, door: string): string | null {
  return value === null || value === undefined ? null : str(value, door);
}
function bool(value: unknown, door: string): boolean {
  if (typeof value !== "boolean") throw malformed(door);
  return value;
}
function count(value: unknown, door: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw malformed(door);
  return value;
}
/** A write's answer: done, or the door's RETURNED refusal thrown as a typed refused failure. */
function done(data: unknown, door: string): Raw {
  const answer = rec(data, door);
  if (answer["ok"] === true) return answer;
  const [first] = refusalsOf(answer);
  if (first === undefined || first.reason === "") throw malformed(door);
  throw new ReaderError({
    class: "refused",
    message: first.detail === undefined ? first.reason : `${first.reason}:${first.detail}`,
  });
}

export const CHANNELS_KEY = [AUTH_DERIVED_ROOT, "admin", "channels"] as const;
export const CHANNEL_LIST_KEY = [...CHANNELS_KEY, "list"] as const;
export const channelPostsKey = (channel: string) => [...CHANNELS_KEY, "posts", channel] as const;

/** One of our channels, with its last seven days. */
export type SiteChannel = Readonly<{
  id: string;
  service: string;
  /** The public name, without "@". */
  name: string;
  country: string;
  /** One category, or null for all. */
  category: string | null;
  /** One place, or null for the whole market. */
  place: string | null;
  language: string;
  on: boolean;
  /** The last good check of this name; null when none stands. */
  checkedAt: string | null;
  posted: number;
  marked: number;
  removed: number;
  failed: number;
  /** The last failure's code: the last check's, or the last failed post's. */
  lastFailure: string | null;
}>;

export async function fetchSiteChannels(): Promise<SiteChannel[]> {
  const door = "admin_site_channels";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  return rows(rec(data, door)["rows"], door).map((row) => ({
    id: str(row["id"], door),
    service: str(row["service"], door),
    name: str(row["name"], door),
    country: str(row["country"], door),
    category: nstr(row["category"], door),
    place: nstr(row["place"], door),
    language: str(row["language"], door),
    on: bool(row["on"], door),
    checkedAt: nstr(row["checked_at"], door),
    posted: count(row["posted"], door),
    marked: count(row["marked"], door),
    removed: count(row["removed"], door),
    failed: count(row["failed"], door),
    lastFailure: nstr(row["last_failure"], door),
  }));
}

/** A channel as its editor sends it: every stored field, changed or not; `id` null adds one. */
export type SiteChannelInput = Readonly<{
  id: string | null;
  name: string;
  country: string;
  category: string | null;
  place: string | null;
  language: string;
  on: boolean;
}>;

/** Adds a channel (saved off) or changes one; answers its id. */
export async function setSiteChannel(input: SiteChannelInput): Promise<string> {
  const door = "admin_site_channel_set";
  const { data, error } = await rpc(door, {
    p_id: input.id,
    p_name: input.name,
    p_country: input.country,
    p_category: input.category,
    p_place: input.place,
    p_language: input.language,
    p_on: input.on,
  });
  if (error) throw readFailed(error);
  return str(done(data, door)["id"], door);
}

const CHECK_ROUTE = "/api/admin/site-channels/check";

/** A check's answer: good, or what the bot may not do yet (the provider's code). */
export type ChannelChecked = Readonly<{ checked: true } | { checked: false; code: string }>;

/**
 * Asks the provider whether the bot may post, edit and delete in one of our channels. A channel
 * that is gone (404) and a provider that gave no answer (503) are the route's own failures.
 */
export async function checkSiteChannel(id: string): Promise<ChannelChecked> {
  const answer = await callRoute(CHECK_ROUTE, { method: "POST", auth: "required", json: { id } });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const checked = answer.payload?.["checked"];
  if (checked === true) return { checked: true };
  const code = answer.payload?.["code"];
  if (checked !== false || typeof code !== "string" || code === "") throw malformed(CHECK_ROUTE);
  return { checked: false, code };
}

const BOT_ROUTE = "/api/admin/site-channels/telegram-webhook";
export const BOT_KEY = [...CHANNELS_KEY, "bot"] as const;

/**
 * lovable-lset3 (INC-1767) — whether the provider holds the site's own webhook address, so that
 * the bot hears what people send it. A provider that gave no answer (503) is the route's own
 * failure: silence never reads as "not connected".
 */
export async function fetchBotConnected(): Promise<boolean> {
  const answer = await callRoute(BOT_ROUTE, { auth: "required" });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const connected = answer.payload?.["connected"];
  if (typeof connected !== "boolean") throw malformed(BOT_ROUTE);
  return connected;
}

/** A connection's answer: done, or why not (the route's code). */
export type BotConnected = Readonly<{ connected: true } | { connected: false; code: string }>;

/** Registers the webhook at the site's own address; the request names no address. */
export async function connectBot(): Promise<BotConnected> {
  const answer = await callRoute(BOT_ROUTE, { method: "POST", auth: "required", json: {} });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const connected = answer.payload?.["connected"];
  if (connected === true) return { connected: true };
  const code = answer.payload?.["code"];
  if (connected !== false || typeof code !== "string" || code === "") throw malformed(BOT_ROUTE);
  return { connected: false, code };
}

/** One post of a channel: the ad's public id (null once the ad is gone), its state and its failure. */
export type ChannelPost = Readonly<{
  id: string;
  listing: string | null;
  state: string;
  failure: string | null;
  at: string;
}>;

/** A page of a channel's posts, newest first; `next` is the last row's pair (`<instant>|<id>`). */
export async function fetchChannelPosts(
  channel: string,
  mark: string | null,
): Promise<ListPage<ChannelPost>> {
  const door = "admin_site_channel_posts";
  const cut = mark === null ? -1 : mark.lastIndexOf("|");
  const { data, error } = await rpc(door, {
    p_channel: channel,
    ...(mark === null || cut < 0
      ? {}
      : { p_before: mark.slice(0, cut), p_before_id: mark.slice(cut + 1) }),
  });
  if (error) throw readFailed(error);
  const answer = rec(data, door);
  const items = rows(answer["rows"], door).map(
    (row): ChannelPost => ({
      id: str(row["id"], door),
      listing: nstr(row["listing"], door),
      state: str(row["state"], door),
      failure: nstr(row["failure"], door),
      at: str(row["at"], door),
    }),
  );
  const last = items[items.length - 1];
  return {
    items,
    next: bool(answer["more"], door) && last !== undefined ? `${last.at}|${last.id}` : null,
  };
}

/**
 * Keeps one person's ads out of our channels (`on` true), or allows them again (`on` false), with
 * the reason. The door answers `nothingChanged` when that is how it stands already: no read tells
 * a screen the person's state, and none is assumed.
 */
export async function setChannelObjection(
  person: string,
  on: boolean,
  reason: string,
): Promise<void> {
  const door = "admin_channel_objection_set";
  const { data, error } = await rpc(door, { p_person: person, p_on: on, p_reason: reason });
  if (error) throw readFailed(error);
  done(data, door);
}
