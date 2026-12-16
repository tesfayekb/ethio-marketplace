import type { NoticePanel } from "@/config/panels.types";
import type { DoorFamily } from "@/lib/door-family";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";
import { rpc } from "@/lib/supabase-door";

/**
 * Stage 3 (LS3A, DEC-686) — THE NOTICE CONTROL PAGE'S ONE SERVICE: Cursor's control doors (a1), each
 * a typed read or write.
 *
 *   admin_notice_matrix()                                   services:view → every channel and kind
 *   admin_notice_event_set(event, enabled, priority)        services:manage → step-up → one kind
 *   admin_notice_event_channel_set(event, channel, enabled) the same → one channel of one kind
 *   admin_notice_channel_set(channel, enabled)              the same → one channel
 *
 * A failed read is a ReaderError made at the call (readFailed); an answer out of shape, or a
 * group, priority or panel outside the lists the tables' CHECKs allow, is `malformed`: the page
 * never draws a half-read switch. A refusal is thrown as the door raised it.
 */

/** The values `notice_events.group` allows (its CHECK); the page draws a filter choice for each. */
export const NOTICE_GROUPS = ["messages", "ads", "account", "community", "staff"] as const;
export type NoticeGroup = (typeof NOTICE_GROUPS)[number];
/** The values `notice_events.priority` allows (its CHECK); the row's select offers each. */
export const NOTICE_PRIORITIES = ["urgent", "important", "routine"] as const;
export type NoticePriority = (typeof NOTICE_PRIORITIES)[number];
/** The values `notice_events.panel` allows (its CHECK). */
export const NOTICE_PANELS = [
  "account",
  "selling",
  "admin",
] as const satisfies readonly NoticePanel[];

/** One channel for the whole site: its switch and the outbox's counts. */
export type ControlChannel = Readonly<{
  channel: string;
  enabled: boolean;
  /** Outbox rows waiting to go out (queued or claimed). */
  queued: number;
  /** Outbox rows that failed in the last 24 hours. */
  failed24h: number;
}>;
/** One channel of one kind. */
export type ControlEventChannel = Readonly<{ channel: string; enabled: boolean }>;
/** One notice kind: its site-wide switch, its priority and its channels. */
export type ControlEvent = Readonly<{
  event: string;
  group: NoticeGroup;
  priority: NoticePriority;
  panel: NoticePanel;
  enabled: boolean;
  /** True: the site-wide switch cannot go off (its priority and channels may still change). */
  locked: boolean;
  channels: readonly ControlEventChannel[];
}>;
export type NoticeMatrix = Readonly<{
  channels: readonly ControlChannel[];
  events: readonly ControlEvent[];
}>;

export const NOTICE_CONTROL_KEY = [AUTH_DERIVED_ROOT, "admin", "notices", "matrix"] as const;

/**
 * INC-1280 — the control doors as one typed family, for the one refusal reader. A locked kind's
 * site switch answers notEditable and a value as it stands nothingChanged; each has its own words.
 * badValue no screen can send: a switch names a kind and a channel the matrix answered, sends a
 * boolean, and the priority select offers only the three values the table allows.
 */
export const NOTICE_CONTROL_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    // The step-up gate's own SQLSTATE, when it arrives with no message.
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    nothingChanged: "admin.notices.refusal.nothingChanged",
    notEditable: "admin.notices.refusal.notEditable",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors:
    | "admin_notice_matrix"
    | "admin_notice_event_set"
    | "admin_notice_event_channel_set"
    | "admin_notice_channel_set";
  also: { P0009: "raise" };
  unreachable: {
    badValue: "the page sends a kind and a channel the matrix answered, a boolean, and one of the three priorities its select offers";
  };
}>;

type Raw = Record<string, unknown>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}

function record(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}

function list(value: unknown, door: string): unknown[] {
  if (!Array.isArray(value)) throw malformed(door);
  return value;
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

function oneOf<T extends string>(value: unknown, allowed: readonly T[], door: string): T {
  const found = allowed.find((entry) => entry === value);
  if (found === undefined) throw malformed(door);
  return found;
}

/** The matrix, as the door answered it; exported for the page's tests of a refreshed read. */
export function matrixOf(data: unknown): NoticeMatrix {
  const door = "admin_notice_matrix";
  const answer = record(data, door);
  return {
    channels: list(answer["channels"], door).map((value) => {
      const channel = record(value, door);
      return {
        channel: text(channel["channel"], door),
        enabled: flag(channel["enabled"], door),
        queued: count(channel["queued"], door),
        failed24h: count(channel["failed_24h"], door),
      };
    }),
    events: list(answer["events"], door).map((value) => {
      const event = record(value, door);
      return {
        event: text(event["event"], door),
        group: oneOf(event["group"], NOTICE_GROUPS, door),
        priority: oneOf(event["priority"], NOTICE_PRIORITIES, door),
        panel: oneOf(event["panel"], NOTICE_PANELS, door),
        enabled: flag(event["enabled"], door),
        locked: flag(event["locked"], door),
        channels: list(event["channels"], door).map((entry) => {
          const channel = record(entry, door);
          return {
            channel: text(channel["channel"], door),
            enabled: flag(channel["enabled"], door),
          };
        }),
      };
    }),
  };
}

/** Every channel and every kind, with their switches and the outbox's counts. */
export async function readNoticeMatrix(): Promise<NoticeMatrix> {
  const { data, error } = await rpc("admin_notice_matrix");
  if (error) throw readFailed(error);
  return matrixOf(data);
}

/** Sets one kind's site-wide switch and its priority (both are sent; the door compares them). */
export async function setNoticeEvent(
  event: string,
  enabled: boolean,
  priority: NoticePriority,
): Promise<void> {
  const door = "admin_notice_event_set";
  const { data, error } = await rpc(door, {
    p_event: event,
    p_enabled: enabled,
    p_priority: priority,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  flag(answer["enabled"], door);
  oneOf(answer["priority"], NOTICE_PRIORITIES, door);
}

/** Switches one channel of one kind. */
export async function setNoticeEventChannel(
  event: string,
  channel: string,
  enabled: boolean,
): Promise<void> {
  const door = "admin_notice_event_channel_set";
  const { data, error } = await rpc(door, {
    p_event: event,
    p_channel: channel,
    p_enabled: enabled,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  flag(answer["enabled"], door);
}

/** Switches one channel for the whole site. */
export async function setNoticeChannel(channel: string, enabled: boolean): Promise<void> {
  const door = "admin_notice_channel_set";
  const { data, error } = await rpc(door, { p_channel: channel, p_enabled: enabled });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  flag(answer["enabled"], door);
}
