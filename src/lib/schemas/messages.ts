import { z } from "zod";

import { SEND_TEXT_HARD_MAX } from "@/lib/message-limits";

import { publicId, uuid } from "./primitives";

/**
 * Stage 3 b1 (contract 8) — THE SHAPE OF A SENT MESSAGE, for `POST /api/messages/send`: what the
 * browser says, and nothing it could use to speak as someone else. The sender is never in it: the
 * route takes the sender from the session alone, so a `sender` key (like any key not named here)
 * is a refusal of the whole body, never a value to ignore (`.strict()`).
 *
 * A message is written either about an ad — the first message of a conversation, by the ad's
 * public id — or into a conversation that exists, by its id: exactly one of `listing` and
 * `conversation`. `client_id` is the id the browser made for THIS message, so a retry of the same
 * message is stored once. `text` is the person's words as typed: the rules module (trim, limit,
 * links, numbers, codes) judges them, the schema only bounds them.
 */

/** The route's byte ceiling: a message's words are at most 4,000 characters, 16 KiB is generous. */
export const SEND_MESSAGE_BYTES = 16_384;

/** The longest `text` the schema lets through to the rules: the table's own hard ceiling (src/lib/message-limits.ts). */
export { SEND_TEXT_HARD_MAX };

/**
 * cursor-stage3-x1b (contract 3, INC-1698) — the starters a first message may
 * carry: the server answers each from the ad's own published fields
 * (src/server/messages/auto-answer.ts).
 */
export const STARTER_KEYS = ["still_available", "is_negotiable", "where_is_it"] as const;
export type StarterKey = (typeof STARTER_KEYS)[number];

export const SendMessageBody = z
  .object({
    listing: publicId.optional(),
    conversation: uuid.optional(),
    client_id: uuid,
    text: z.string().max(SEND_TEXT_HARD_MAX),
    starter: z.enum(STARTER_KEYS).optional(),
  })
  .strict()
  .refine((body) => (body.listing === undefined) !== (body.conversation === undefined), {
    message: "exactly one of listing and conversation",
    path: ["listing"],
  })
  // a starter opens a conversation: a message into one that exists is a later one
  .refine((body) => body.starter === undefined || body.conversation === undefined, {
    message: "a starter goes with a first message alone",
    path: ["starter"],
  });

export type SendMessageInput = z.infer<typeof SendMessageBody>;
