import { readFileSync } from "node:fs";

import { EVENTS_FILE, rowsOf } from "../../scripts/conformance/notice-events";
import { objectOf } from "./ad-translation";
import { doorAnswer } from "./door-answer";
import type { DoorCall } from "./door-callers";
import type { NoticeListing, NoticePage } from "./notice-paths";
import { reviewMove } from "./screening-moves";
import { seedAd, type ScreeningReap, type ScreeningSeller, type Staffer } from "./screening-paths";
import { adminClient } from "./users";

/**
 * CURSOR STAGE 3 A1 — WHAT THE NOTICE CONTROL TESTS READ AND MAKE (NCT-1 to NCT-7,
 * e2e/notice-control.spec.ts). Beside `notice-paths.ts`, which holds the audience doors' readers and
 * stays as it is (this task changes no existing helper). One place for (K1):
 *
 * - THE NINE DOORS' ANSWERS, READ WHOLE. `panelCounts`, `panelPage`, `prefsOf` and `matrixOf` narrow
 *   an answer by shape: the keys of the answer and of every element are the contract's, exactly, and
 *   each value has its type. A door that grows a key or loses one fails here with the door's name; a
 *   payload is narrowed by a guard, never cast.
 * - CONTRACT 1's TABLE: each event's group, priority, panel and lock, copied from the brief's
 *   contract (event | grp | priority | panel | locked). The events a test reads are the events file's
 *   (`scripts/notices/events.txt`), so an event added to the file without a row here fails with its
 *   name, and the next lane adds the row.
 * - THE REFUSED AD, made through the staff door (a person's decision), which tells the seller one
 *   `listing.person_decision` in the panel `selling`.
 * - TWO SERVICE-ROLE READS of a scratch person's own rows: `notification_prefs` and the `notice_seen`
 *   marks.
 *
 * `notice-paths.ts` keeps its own readers private, so the small guards below (`keysOf`, `text`,
 * `listingOf`) exist once here beside theirs: the brief forbids a change to an existing helper, and the
 * report names it (K2).
 *
 * Every row made here is a scratch row of a scratch seller the caller's collector reaps.
 */

function fail(step: string, message: string): never {
  throw new Error(`[e2e:nct] ${step} failed: ${message}`);
}

function keysOf(object: Record<string, unknown>, want: readonly string[], what: string): void {
  const got = Object.keys(object).sort();
  const sorted = [...want].sort();
  if (JSON.stringify(got) !== JSON.stringify(sorted))
    fail(what, `its keys are ${got.join(", ")}, not ${sorted.join(", ")}`);
}

function text(value: unknown, what: string): string {
  if (typeof value !== "string") fail(what, `${JSON.stringify(value)} is not a string`);
  return value;
}

function nullableText(value: unknown, what: string): string | null {
  return value === null ? null : text(value, what);
}

function flag(value: unknown, what: string): boolean {
  if (typeof value !== "boolean") fail(what, `${JSON.stringify(value)} is not a boolean`);
  return value;
}

function whole(value: unknown, what: string): number {
  if (typeof value !== "number" || !Number.isInteger(value))
    fail(what, `${JSON.stringify(value)} is not a whole number`);
  return value;
}

function listOf(value: unknown, what: string): unknown[] {
  if (!Array.isArray(value)) fail(what, "it is not a list");
  return value;
}

function objectIn(value: unknown, what: string): Record<string, unknown> {
  const object = objectOf(value);
  if (object === null) fail(what, `${JSON.stringify(value)} is not an object`);
  return object;
}

/** A door's answer as an object, its refusal failing here with the door's text. */
function answerOf(call: DoorCall, what: string): Record<string, unknown> {
  if (call.error !== null) fail(what, `the door refused: ${call.error}`);
  return objectIn(call.data, `${what} answer`);
}

// ------------------------------------------------------------------ contract 1: the events' control data

/** What the brief's contract 1 sets for each event: its group, priority, panel, lock and email mute. */
export type EventControl = {
  group: string;
  priority: string;
  panel: string;
  locked: boolean;
  may_mute: boolean;
};

/** Contract 1's table, event by event (event | grp | priority | panel | locked | may_mute). */
export const EVENT_CONTROL: ReadonlyMap<string, EventControl> = new Map([
  [
    "ads.saved_gone",
    { group: "ads", priority: "routine", panel: "account", locked: false, may_mute: true },
  ],
  [
    "ads.saved_news",
    { group: "ads", priority: "routine", panel: "account", locked: false, may_mute: true },
  ],
  [
    "appeal.result",
    { group: "ads", priority: "important", panel: "selling", locked: true, may_mute: false },
  ],
  [
    "cases.answered",
    { group: "account", priority: "important", panel: "account", locked: false, may_mute: true },
  ],
  [
    "listing.held",
    { group: "ads", priority: "important", panel: "selling", locked: true, may_mute: false },
  ],
  [
    "listing.needs_edits",
    { group: "ads", priority: "important", panel: "selling", locked: true, may_mute: false },
  ],
  [
    "listing.person_decision",
    { group: "ads", priority: "important", panel: "selling", locked: true, may_mute: false },
  ],
  [
    "listing.refused",
    { group: "ads", priority: "important", panel: "selling", locked: true, may_mute: false },
  ],
  [
    "messages.received_buying",
    { group: "messages", priority: "important", panel: "account", locked: false, may_mute: true },
  ],
  [
    "messages.received_selling",
    { group: "messages", priority: "important", panel: "selling", locked: false, may_mute: true },
  ],
  [
    "messages.received_shop",
    { group: "messages", priority: "important", panel: "selling", locked: false, may_mute: true },
  ],
  [
    "messages.report_closed",
    { group: "messages", priority: "routine", panel: "account", locked: false, may_mute: true },
  ],
  [
    "questions.published",
    { group: "community", priority: "routine", panel: "account", locked: false, may_mute: true },
  ],
  [
    "questions.to_answer",
    { group: "community", priority: "important", panel: "selling", locked: false, may_mute: true },
  ],
  [
    "shop.member_changed",
    { group: "account", priority: "important", panel: "selling", locked: true, may_mute: false },
  ],
  [
    "shop.strike",
    { group: "account", priority: "important", panel: "selling", locked: false, may_mute: true },
  ],
  [
    "staff.ai_credit_low",
    { group: "staff", priority: "important", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "staff.ai_provider_back",
    { group: "staff", priority: "routine", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "staff.ai_provider_stopped",
    { group: "staff", priority: "urgent", panel: "admin", locked: true, may_mute: false },
  ],
  [
    "staff.item_failed",
    { group: "staff", priority: "important", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "staff.legal_case",
    { group: "staff", priority: "important", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "staff.privacy_case",
    { group: "staff", priority: "important", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "staff.setting_changed",
    { group: "staff", priority: "routine", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "staff.severe_hold",
    { group: "staff", priority: "urgent", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "staff.standing_case",
    { group: "staff", priority: "important", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "staff.support_case",
    { group: "staff", priority: "routine", panel: "admin", locked: false, may_mute: false },
  ],
  [
    "standing.limit",
    { group: "account", priority: "urgent", panel: "account", locked: true, may_mute: false },
  ],
  [
    "standing.paused",
    { group: "account", priority: "important", panel: "account", locked: true, may_mute: false },
  ],
  [
    "standing.strike",
    { group: "account", priority: "urgent", panel: "account", locked: true, may_mute: false },
  ],
]);

/** The words contract 1 allows in each control column. */
export const GROUP_WORDS = ["messages", "ads", "account", "community", "staff"] as const;
export const PRIORITY_WORDS = ["urgent", "important", "routine"] as const;
export const PANEL_WORDS = ["account", "selling", "admin"] as const;

/** One line of `scripts/notices/events.txt`: the event, who it is told to, and a staff event's permission. */
export type FileEvent = { event: string; audience: string; permission: string | null };

/** The events file's events, in its order (sorted by key). */
export function fileEvents(): FileEvent[] {
  return rowsOf(readFileSync(EVENTS_FILE, "utf8")).map(({ line, cells }) => {
    const [event, audience, permission] = cells;
    if (event === undefined || audience === undefined || permission === undefined)
      fail("the events file", `line ${line} has fewer than three cells`);
    return { event, audience, permission: permission === "-" ? null : permission };
  });
}

/** Contract 1's row for an event of the file; an event with no row fails by its name. */
export function controlOf(event: string): EventControl {
  const control = EVENT_CONTROL.get(event);
  if (control === undefined)
    fail(
      "contract 1's table",
      `${event} is in the events file and has no row in EVENT_CONTROL (e2e/helpers/notice-panel-paths.ts)`,
    );
  return control;
}

// ------------------------------------------------------------------ the panels' count and list

/** The three notice counts of `my_unseen`: each at most 100; `admin` is null for a caller who reads no staff notice. */
export type PanelCounts = { account: number; selling: number; admin: number | null };

/** `my_unseen`'s answer, every key of it judged; the member panels carry a count of unread messages beside the notices (INC-1693). */
export function panelCounts(call: DoorCall, what: string): PanelCounts {
  const answer = answerOf(call, what);
  keysOf(answer, ["panels"], what);
  const panels = objectIn(answer["panels"], `${what} panels`);
  keysOf(panels, PANEL_WORDS, `${what} panels`);
  const counted = (name: string, value: unknown): number => {
    const entry = objectIn(value, `${what} ${name}`);
    keysOf(entry, name === "admin" ? ["notices"] : ["notices", "messages"], `${what} ${name}`);
    if (name !== "admin") whole(entry["messages"], `${what} ${name} messages`);
    return whole(entry["notices"], `${what} ${name} notices`);
  };
  const admin = panels["admin"];
  return {
    account: counted("account", panels["account"]),
    selling: counted("selling", panels["selling"]),
    admin: admin === null ? null : counted("admin", admin),
  };
}

/** A notice of a panel's list, as `my_panel_notices` answers it. */
export type PanelNotice = {
  id: string;
  event: string;
  group: string;
  priority: string;
  facts: Record<string, string>;
  country: string | null;
  created_at: string;
  seen: boolean;
  listing: NoticeListing | null;
};

function listingOf(value: unknown, what: string): NoticeListing | null {
  if (value === null) return null;
  const object = objectIn(value, `${what} listing`);
  keysOf(object, ["id", "public_id", "title"], `${what} listing`);
  return {
    id: text(object["id"], `${what} listing id`),
    public_id: text(object["public_id"], `${what} listing public_id`),
    title: text(object["title"], `${what} listing title`),
  };
}

function panelItem(value: unknown, what: string): PanelNotice {
  const object = objectIn(value, `${what} item`);
  keysOf(
    object,
    ["country", "created_at", "event", "facts", "group", "id", "listing", "priority", "seen"],
    `${what} item`,
  );
  const facts: Record<string, string> = {};
  for (const [key, fact] of Object.entries(objectIn(object["facts"], `${what} facts`)))
    facts[key] = text(fact, `${what} fact ${key}`);
  return {
    id: text(object["id"], `${what} item id`),
    event: text(object["event"], `${what} item event`),
    group: text(object["group"], `${what} item group`),
    priority: text(object["priority"], `${what} item priority`),
    facts,
    country: nullableText(object["country"], `${what} item country`),
    created_at: text(object["created_at"], `${what} item created_at`),
    seen: flag(object["seen"], `${what} item seen`),
    listing: listingOf(object["listing"], what),
  };
}

/** `my_panel_notices`'s answer: the page, each key of it and of every item judged. */
export function panelPage(call: DoorCall, what: string): NoticePage<PanelNotice> {
  const answer = answerOf(call, what);
  keysOf(answer, ["items", "next", "unseen"], what);
  return {
    items: listOf(answer["items"], `${what} items`).map((item) => panelItem(item, what)),
    next: nullableText(answer["next"], `${what} next`),
    unseen: whole(answer["unseen"], `${what} unseen`),
  };
}

// ------------------------------------------------------------------ a person's settings

/** A channel of a person's settings: switched on for the person, and whether the person may switch it. */
export type PrefChannel = { channel: string; on: boolean; may_mute: boolean };

/** A member event of a person's settings. */
export type PrefEvent = {
  event: string;
  group: string;
  priority: string;
  panel: string;
  channels: PrefChannel[];
};

/** `my_notice_prefs`'s answer: the events, and the one staff switch (null for a caller who reads no staff notice). */
export type NoticePrefs = {
  events: PrefEvent[];
  staff: { channels: Array<{ channel: string; on: boolean }> } | null;
};

export function prefsOf(call: DoorCall, what: string): NoticePrefs {
  const answer = answerOf(call, what);
  keysOf(answer, ["events", "staff"], what);
  const events = listOf(answer["events"], `${what} events`).map((value): PrefEvent => {
    const event = objectIn(value, `${what} event`);
    keysOf(event, ["channels", "event", "group", "panel", "priority"], `${what} event`);
    return {
      event: text(event["event"], `${what} event name`),
      group: text(event["group"], `${what} event group`),
      priority: text(event["priority"], `${what} event priority`),
      panel: text(event["panel"], `${what} event panel`),
      channels: listOf(event["channels"], `${what} event channels`).map((entry): PrefChannel => {
        const channel = objectIn(entry, `${what} event channel`);
        keysOf(channel, ["channel", "may_mute", "on"], `${what} event channel`);
        return {
          channel: text(channel["channel"], `${what} channel name`),
          on: flag(channel["on"], `${what} channel on`),
          may_mute: flag(channel["may_mute"], `${what} channel may_mute`),
        };
      }),
    };
  });
  const staff = answer["staff"];
  if (staff === null) return { events, staff: null };
  const switches = objectIn(staff, `${what} staff`);
  keysOf(switches, ["channels"], `${what} staff`);
  return {
    events,
    staff: {
      channels: listOf(switches["channels"], `${what} staff channels`).map((entry) => {
        const channel = objectIn(entry, `${what} staff channel`);
        keysOf(channel, ["channel", "on"], `${what} staff channel`);
        return {
          channel: text(channel["channel"], `${what} staff channel name`),
          on: flag(channel["on"], `${what} staff channel on`),
        };
      }),
    },
  };
}

// ------------------------------------------------------------------ the control page's reader

/** A channel of the matrix: its switch and its outbox counts (queued and claimed; failed in the last day). */
export type MatrixChannel = {
  channel: string;
  enabled: boolean;
  queued: number;
  failed_24h: number;
};

/** An event of the matrix, with its channel rows. */
export type MatrixEvent = {
  event: string;
  audience: string;
  group: string;
  priority: string;
  panel: string;
  enabled: boolean;
  locked: boolean;
  hourly_cap: number;
  permission: string | null;
  channels: Array<{ channel: string; enabled: boolean; may_mute: boolean }>;
};

export type NoticeMatrix = { channels: MatrixChannel[]; events: MatrixEvent[] };

/** `admin_notice_matrix`'s answer, every key of it and of every element judged. */
export function matrixOf(call: DoorCall, what: string): NoticeMatrix {
  const answer = answerOf(call, what);
  keysOf(answer, ["channels", "events"], what);
  const channels = listOf(answer["channels"], `${what} channels`).map((value): MatrixChannel => {
    const channel = objectIn(value, `${what} channel`);
    keysOf(channel, ["channel", "enabled", "failed_24h", "queued"], `${what} channel`);
    return {
      channel: text(channel["channel"], `${what} channel name`),
      enabled: flag(channel["enabled"], `${what} channel enabled`),
      queued: whole(channel["queued"], `${what} channel queued`),
      failed_24h: whole(channel["failed_24h"], `${what} channel failed_24h`),
    };
  });
  const events = listOf(answer["events"], `${what} events`).map((value): MatrixEvent => {
    const event = objectIn(value, `${what} event`);
    keysOf(
      event,
      [
        "audience",
        "channels",
        "enabled",
        "event",
        "group",
        "hourly_cap",
        "locked",
        "panel",
        "permission",
        "priority",
      ],
      `${what} event`,
    );
    return {
      event: text(event["event"], `${what} event name`),
      audience: text(event["audience"], `${what} event audience`),
      group: text(event["group"], `${what} event group`),
      priority: text(event["priority"], `${what} event priority`),
      panel: text(event["panel"], `${what} event panel`),
      enabled: flag(event["enabled"], `${what} event enabled`),
      locked: flag(event["locked"], `${what} event locked`),
      hourly_cap: whole(event["hourly_cap"], `${what} event hourly_cap`),
      permission: nullableText(event["permission"], `${what} event permission`),
      channels: listOf(event["channels"], `${what} event channels`).map((entry) => {
        const row = objectIn(entry, `${what} event channel`);
        keysOf(row, ["channel", "enabled", "may_mute"], `${what} event channel`);
        return {
          channel: text(row["channel"], `${what} event channel name`),
          enabled: flag(row["enabled"], `${what} event channel enabled`),
          may_mute: flag(row["may_mute"], `${what} event channel may_mute`),
        };
      }),
    };
  });
  return { channels, events };
}

// ------------------------------------------------------------------ what the tests make and read

/**
 * An ad of the seller that a person refused through the staff door: the seller holds one
 * `listing.person_decision` for it (panel `selling`). The ad is the collector's, with the seller.
 */
export async function reviewerRefusedAd(
  reap: ScreeningReap,
  seller: ScreeningSeller,
  reviewer: Staffer,
): Promise<string> {
  const ad = await seedAd(reap, seller, "screening");
  doorAnswer(await reviewMove(reviewer.staff, ad, "rejected"), "admin_review_listing");
  return ad;
}

/** A scratch person's own `notification_prefs`, read as the service role (the column holds only what the person switched off). */
export async function prefsColumnOf(userId: string): Promise<Record<string, unknown>> {
  const read = await adminClient()
    .from("profiles")
    .select("notification_prefs")
    .eq("user_id", userId)
    .single();
  if (read.error) fail(`reading ${userId}'s notification_prefs`, read.error.message);
  return objectIn(read.data.notification_prefs, "notification_prefs");
}

/** A scratch person's own `notice_seen` rows as `[audience, seen_at]`, sorted by audience, read as the service role. */
export async function seenMarksOf(userId: string): Promise<Array<[string, string]>> {
  const read = await adminClient()
    .from("notice_seen")
    .select("audience, seen_at")
    .eq("user_id", userId)
    .order("audience", { ascending: true });
  if (read.error) fail(`reading ${userId}'s notice_seen rows`, read.error.message);
  return read.data.map((row): [string, string] => [row.audience, row.seen_at]);
}

/** The ids of a scratch person's own notices, newest first, read as the service role. */
export async function noticeIdsOf(userId: string): Promise<string[]> {
  const read = await adminClient()
    .from("notices")
    .select("id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
  if (read.error) fail(`reading ${userId}'s notices`, read.error.message);
  return read.data.map((row) => row.id);
}

/** How many audit rows the three control setters have written, read as the service role. */
export async function controlAuditCount(): Promise<number> {
  const read = await adminClient()
    .from("audit_log")
    .select("id", { count: "exact", head: true })
    .in("action", ["notices.event_set", "notices.event_channel_set", "notices.channel_set"]);
  if (read.error) fail("counting the control audit rows", read.error.message);
  if (read.count === null) fail("counting the control audit rows", "no count came back");
  return read.count;
}
