import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/**
 * cursor-stage3-x3 (contract 2) — WHAT THE WEBHOOK READS OF A CALL: the secret header, compared in
 * constant time, and of the body only a private chat's text message and the bot's own membership
 * change there (core.telegram.org/bots/api#update). Everything else is ignored.
 */
export const SECRET_HEADER = "x-telegram-bot-api-secret-token";

const digest = (text: string): Buffer => createHash("sha256").update(text, "utf8").digest();

/** Both sides are hashed first, so neither a length nor a byte of the secret leaks. */
export function secretMatches(secret: string | null, given: string | null): boolean {
  if (secret === null || given === null) return false;
  return timingSafeEqual(digest(secret), digest(given));
}

const chat = z.object({ id: z.number().int(), type: z.string() });
const updateShape = z.object({
  update_id: z.number().int(),
  message: z.object({ chat, date: z.number().int(), text: z.string().optional() }).optional(),
  my_chat_member: z
    .object({
      chat,
      date: z.number().int(),
      new_chat_member: z.object({ status: z.string() }),
    })
    .optional(),
});

/** The webhook's address: the route's, and the one the registration gives the provider. */
export const TELEGRAM_PATH = "/api/public/telegram";

/** What one call asks of the bot. `at` is the provider's time of it, as an ISO string. */
export type BotAsk =
  | { kind: "code"; chat: number; code: string; at: string }
  | { kind: "start" | "other"; chat: number; at: string }
  | { kind: "stop" | "gone"; chat: number; at: string }
  | { kind: "nothing" };

const START = /^\/start(?:@[A-Za-z0-9_]+)?(?:\s+(\S+))?\s*$/;
const STOP = /^\/stop(?:@[A-Za-z0-9_]+)?\s*$/;
const NOTHING: BotAsk = { kind: "nothing" };

const iso = (seconds: number): string => new Date(seconds * 1000).toISOString();

export function readUpdate(text: string): BotAsk {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) return NOTHING;
    throw error;
  }
  const parsed = updateShape.safeParse(value);
  if (!parsed.success) return NOTHING;
  const { message, my_chat_member: member } = parsed.data;
  if (member !== undefined) {
    // The person blocked the bot (`kicked`) or left the chat: the link ends without an answer.
    const left = ["kicked", "left"].includes(member.new_chat_member.status);
    return member.chat.type === "private" && left
      ? { kind: "gone", chat: member.chat.id, at: iso(member.date) }
      : NOTHING;
  }
  if (message === undefined || message.chat.type !== "private" || message.text === undefined) {
    return NOTHING;
  }
  const base = { chat: message.chat.id, at: iso(message.date) };
  const start = START.exec(message.text);
  if (start !== null) {
    const code = start[1];
    return code === undefined ? { kind: "start", ...base } : { kind: "code", code, ...base };
  }
  return { kind: STOP.test(message.text) ? "stop" : "other", ...base };
}
