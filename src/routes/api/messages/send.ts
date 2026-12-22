import { createFileRoute } from "@tanstack/react-router";

import { SEND_MESSAGE_BYTES, SendMessageBody } from "@/lib/schemas/messages";
import { refused } from "@/server/answer";
import { sendMessage } from "@/server/messages/send";
import { defineRoute } from "@/server/route";

/**
 * Stage 3 b1 (contract 8, DEC-681) — /api/messages/send: the one way a message enters a
 * conversation.
 *
 *   POST  { listing?: <an ad's public id>, conversation?: <uuid>, client_id: <uuid>, text,
 *           starter?: still_available | is_negotiable | where_is_it }
 *           exactly one of `listing` (the first message about an ad) and `conversation`;
 *           `starter` goes with `listing` alone and is answered on a conversation's first message
 *           from the ad's own fields;
 *           → 200 { ok, conversation, message, seq, state, replay, code? }: `state` is what became of
 *             the message once it was judged at once (`pending`, `delivered` or `hidden`), `code`
 *             only when it is hidden
 *           → 422 { error: <a rule's or the gate's code> }, 404 conversationNotFound,
 *             429 rateLimited { resetsAt? }
 *
 * The route mechanism answers first: the byte ceiling (16 KiB, before the body is read), the
 * session (a signed-out call is 401), the content type, the strict UTF-8 read and the schema (a
 * body outside it is 422 `badValue`; the sender is never a field of it). Then the core
 * (src/server/messages/send.ts) runs the rules, then `message_store` for the session's own user, then
 * the judge at once and, when the message still waits, the fallback (src/server/messages/judge.ts).
 * No screen calls this route yet and every market's messaging switch ships off.
 */
const PATH = "/api/messages/send";

export const Route = createFileRoute("/api/messages/send")({
  server: {
    handlers: {
      POST: defineRoute({
        path: PATH,
        auth: "user",
        body: SendMessageBody,
        limits: { bodyBytes: SEND_MESSAGE_BYTES },
        badShape: () => refused("badValue", 422),
        handler: sendMessage,
      }),
    },
  },
});
