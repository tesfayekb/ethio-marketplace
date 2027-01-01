import type { DoorFamily } from "@/lib/door-family";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";
import { rpc } from "@/lib/supabase-door";

/**
 * lovable-lset7 (INC-1808) — WHO THE NOTICES COME FROM: the two doors of the senders (a2), each a
 * typed read or write.
 *
 *   admin_mail_streams()                                     services:view → every sender
 *   admin_mail_stream_set(stream, name, address, reply, max) services:manage → step-up → one sender
 *
 * A way whose sender is not set sends nothing. An answer out of shape is `malformed`, never a
 * half-read sender.
 */

/** The way whose sender is a bot: it has a name and no address (docs/features/notifications-core.md). */
const BOT_STREAM = "telegram";
export const isBotStream = (stream: string) => stream === BOT_STREAM;

/** A bot's name as the provider gives it, without "@" (`my_telegram` reads no other form). */
export const BOT_NAME = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;
/** The door's own form of an address, and the longest it stores. */
const ADDRESS = /^[^\s@]+@[^\s@]+$/;
export const isAddress = (typed: string) => typed.length <= 254 && ADDRESS.test(typed);
/** The most a day the door stores. */
export const MOST_A_DAY = 100_000;

export type MailSender = Readonly<{
  stream: string;
  name: string | null;
  address: string | null;
  reply: string | null;
  /** The most that may go out in one day, and what has gone out since midnight UTC. */
  limit: number;
  sentToday: number;
}>;
export type MailSenderInput = Omit<MailSender, "sentToday">;

export const MAIL_SENDERS_KEY = [AUTH_DERIVED_ROOT, "admin", "notices", "senders"] as const;

export const MAIL_SENDER_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    badValue: "admin.notices.senders.error.value",
    nothingChanged: "admin.notices.refusal.nothingChanged",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_mail_streams" | "admin_mail_stream_set";
  also: { P0009: "raise" };
}>;

type Raw = Record<string, unknown>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}
function record(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}
function textOrNull(value: unknown, door: string): string | null {
  if (value === null) return null;
  if (typeof value !== "string") throw malformed(door);
  return value;
}
function count(value: unknown, door: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw malformed(door);
  return value;
}

/** Every sender, in the door's order. */
export async function readMailSenders(): Promise<readonly MailSender[]> {
  const door = "admin_mail_streams";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const streams = record(data, door)["streams"];
  if (!Array.isArray(streams)) throw malformed(door);
  return streams.map((value: unknown) => {
    const row = record(value, door);
    const stream = row["stream"];
    if (typeof stream !== "string" || stream === "") throw malformed(door);
    return {
      stream,
      name: textOrNull(row["from_name"], door),
      address: textOrNull(row["from_address"], door),
      reply: textOrNull(row["reply_to"], door),
      limit: count(row["daily_budget"], door),
      sentToday: count(row["sent_today"], door),
    };
  });
}

/** Stores one sender: every value is sent as it stands, an empty one as null. */
export async function setMailSender(input: MailSenderInput): Promise<void> {
  const door = "admin_mail_stream_set";
  const { data, error } = await rpc(door, {
    p_stream: input.stream,
    p_from_name: input.name,
    p_from_address: input.address,
    p_reply_to: input.reply,
    p_daily_budget: input.limit,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  count(answer["daily_budget"], door);
}
