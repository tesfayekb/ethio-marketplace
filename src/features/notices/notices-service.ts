import type { NoticePanel } from "@/config/panels.types";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * Stage 3 (LS3A, DEC-659, DEC-664) — THE NOTICES' ONE SERVICE: the panel doors of Cursor's a1, each a
 * typed read or write. A panel's notices (`my_panel_notices`), the one count for each panel
 * (`my_unseen`), a panel's seen mark (`my_panel_seen`), and a person's notice settings
 * (`my_notice_prefs`, `my_notice_pref_set`), and a person's Telegram link (`my_telegram`,
 * `telegram_link_start`, `telegram_unlink`; lovable-lx6 item 5). Every failure is a ReaderError made at the call
 * (readFailed), and an answer out of shape is one too, so a screen never draws a half-read row.
 * Screens read notices only through here.
 */

export {
  CARD_NOTICES_KEY,
  MEMBER_NOTICES_KEY,
  NOTICE_PREFS_KEY,
  NOTICES_KEY,
  SELLING_NOTICES_KEY,
  STAFF_NOTICES_KEY,
  TELEGRAM_KEY,
  UNSEEN_NOTICES_KEY,
} from "./notice-keys";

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
/**
 * One unseen count for each panel; `admin` is null for a person who reads no staff notice.
 * LX1 part 2 (INC-1693) — `messages`: beside them, the unread messages of the conversations each
 * member panel's inbox shows (Admin holds none).
 */
export type UnseenNotices = Readonly<{
  account: number;
  selling: number;
  admin: number | null;
  messages: Readonly<{ account: number; selling: number }>;
}>;
/** The two panels a member's own notices belong to. */
export type MemberNoticePanel = Exclude<NoticePanel, "admin">;

/** One channel of one notice: its state, and whether the person may switch it. */
export type NoticeChannelPref = Readonly<{ channel: string; on: boolean; mayMute: boolean }>;
export type NoticeEventPref = Readonly<{
  event: string;
  panel: string;
  channels: readonly NoticeChannelPref[];
}>;
/** A person's notice settings; `staff` is null for a person who reads no staff notice. */
export type NoticePrefs = Readonly<{
  events: readonly NoticeEventPref[];
  staff: Readonly<{ channels: readonly NoticeChannelPref[] }> | null;
}>;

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

function pageArgs(panel: NoticePanel, limit: number, before: string | null) {
  return { p_panel: panel, p_limit: limit, ...(before === null ? {} : { p_before: before }) };
}

/** A member panel's notices (the caller's own), newest first; `before` is the last id of the previous page. */
export async function readPanelNotices(
  panel: MemberNoticePanel,
  limit: number = NOTICE_PAGE,
  before: string | null = null,
): Promise<NoticePage<MemberNotice>> {
  const door = "my_panel_notices";
  const { data, error } = await rpc(door, pageArgs(panel, limit, before));
  if (error) throw readFailed(error);
  return page(data, door, (raw) => memberRow(raw, door));
}

/** The Admin panel's notices: the staff notices the caller may read, in its markets, newest first. */
export async function readAdminNotices(
  limit: number = NOTICE_PAGE,
  before: string | null = null,
): Promise<NoticePage<StaffNotice>> {
  const door = "my_panel_notices";
  const { data, error } = await rpc(door, pageArgs("admin", limit, before));
  if (error) throw readFailed(error);
  return page(data, door, (raw) => staffRow(raw, door));
}

/** One unseen count for each panel (each counted to 100 at most by the door). */
export async function readUnseen(): Promise<UnseenNotices> {
  const door = "my_unseen";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const panels = record(record(data, door)["panels"], door);
  const of = (panel: NoticePanel) => count(record(panels[panel], door)["notices"], door);
  const messages = (panel: MemberNoticePanel) =>
    count(record(panels[panel], door)["messages"], door);
  return {
    account: of("account"),
    selling: of("selling"),
    admin: panels["admin"] === null ? null : of("admin"),
    messages: { account: messages("account"), selling: messages("selling") },
  };
}

/** Marks every notice of one panel seen up to now; a refusal comes back as the door's answer. */
export async function markSeen(panel: NoticePanel): Promise<void> {
  const door = "my_panel_seen";
  const { data, error } = await rpc(door, { p_panel: panel });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  text(answer["seen_at"], door);
}

function list(value: unknown, door: string): unknown[] {
  if (!Array.isArray(value)) throw malformed(door);
  return value;
}

/** A person's notice settings: each member event with its channels, and the staff switch. */
export async function readNoticePrefs(): Promise<NoticePrefs> {
  const door = "my_notice_prefs";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  const staff = answer["staff"];
  return {
    events: list(answer["events"], door).map((value) => {
      const event = record(value, door);
      return {
        event: text(event["event"], door),
        panel: text(event["panel"], door),
        channels: list(event["channels"], door).map((entry) => {
          const channel = record(entry, door);
          return {
            channel: text(channel["channel"], door),
            on: flag(channel["on"], door),
            mayMute: flag(channel["may_mute"], door),
          };
        }),
      };
    }),
    staff:
      staff === null
        ? null
        : {
            channels: list(record(staff, door)["channels"], door).map((entry) => {
              const channel = record(entry, door);
              // The staff switch is the person's own: every channel it lists may be switched.
              return {
                channel: text(channel["channel"], door),
                on: flag(channel["on"], door),
                mayMute: true,
              };
            }),
          },
  };
}

/** Sets one switch (`event` is a member event, or the word `staff`); a refusal is a ReaderError. */
export async function setNoticePref(event: string, channel: string, on: boolean): Promise<void> {
  const door = "my_notice_pref_set";
  const { data, error } = await rpc(door, { p_event: event, p_channel: channel, p_on: on });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  flag(answer["on"], door);
}

/**
 * lovable-lx6 (item 5) — A PERSON'S TELEGRAM LINK (`my_telegram`): whether one stands and since
 * when, the bot's public name, and whether Telegram notices are open on the site. The door answers
 * no chat id and no code, and this module keeps none.
 */
export type TelegramLink = Readonly<{
  linked: boolean;
  since: string | null;
  bot: string | null;
  open: boolean;
}>;

export async function readTelegram(): Promise<TelegramLink> {
  const door = "my_telegram";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  const since = answer["since"];
  const bot = answer["bot"];
  return {
    linked: flag(answer["linked"], door),
    since: since === null || since === undefined ? null : text(since, door),
    bot: bot === null || bot === undefined ? null : text(bot, door),
    // A site with no Telegram channel row answers no value: that is not open.
    open: answer["open"] === true,
  };
}

/** The one host a link's address may name. */
const TELEGRAM_ORIGIN = "https://t.me";

/**
 * Asks for a link's address (`telegram_link_start`): the address to open ONCE and the instant it
 * stops working. The address carries the link's code: the caller opens it and keeps nothing of it;
 * it is no part of a key, a log or a drawn text. An address of any other host is out of shape.
 */
export async function startTelegramLink(): Promise<Readonly<{ url: string; endsAt: string }>> {
  const door = "telegram_link_start";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  const url = text(answer["url"], door);
  if (!url.startsWith(`${TELEGRAM_ORIGIN}/`)) throw malformed(door);
  return { url, endsAt: text(answer["ends_at"], door) };
}

/** Ends the person's Telegram link (`telegram_unlink`); with none standing the door still answers done. */
export async function unlinkTelegram(): Promise<void> {
  const door = "telegram_unlink";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  flag(answer["was_linked"], door);
}
