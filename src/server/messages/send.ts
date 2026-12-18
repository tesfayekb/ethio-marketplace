import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import type { SendMessageInput } from "@/lib/schemas/messages";
import { uuid } from "@/lib/schemas/primitives";
import { clientError, ok, refused } from "@/server/answer";
import type { RouteContext } from "@/server/route";

import { checkMessage } from "./rules";

/**
 * Stage 3 b1 (contract 8) — THE CORE OF THE SEND ROUTE (`POST /api/messages/send`). What a signed-in
 * person's message goes through, in this order, each step answering before the next begins:
 *
 *   1. the session and the schema — the route mechanism's (route.ts), before this runs;
 *   2. `checkMessage` (rules.ts) — a text that breaks a rule answers 422 with the rule's code and
 *      NOTHING else happens: no database call, no dial spent, no service client loaded;
 *   3. `message_store` through the service client, the SENDER being the session's own user id —
 *      the body has no sender and the schema refuses a key it does not name;
 *   4. the store's answer, parsed against a schema, mapped to the route's envelope:
 *        ok: true           → 200 `{ ok: true, conversation, message, seq, state, replay }`
 *        rateLimited        → 429 `{ error: "rateLimited", resetsAt? }`
 *        conversationNotFound → 404 `{ error: "conversationNotFound" }`
 *        any other code     → 422 `{ error: <the code> }` (the gate's and the store's own words:
 *                             accountDeactivated, acceptanceRequired, noPublicName,
 *                             listingNotAvailable, messagingClosed, paused, ownListing, badValue)
 *
 * A database failure, a network failure or an answer out of shape THROWS: the route mechanism's
 * outer catch answers its one typed server error (never a success-shaped answer). Nothing here
 * delivers a message: a stored message waits in state `pending` for the judge (task b2).
 */

type StoreArgs = Database["public"]["Functions"]["message_store"]["Args"];
type Nullable<T> = { [K in keyof T]: T[K] | null };

/** A refusal's code is a bare word of our own, never text a database or a person could shape. */
const CODE_SHAPE = /^[A-Za-z]{1,40}$/;

const StoreAnswer = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    conversation: uuid,
    message: uuid,
    seq: z.number().int().min(1),
    state: z.enum(["pending", "delivered", "hidden"]),
    replay: z.boolean(),
  }),
  z.object({
    ok: z.literal(false),
    code: z.string().regex(CODE_SHAPE),
    resets_at: z.string().nullish(),
  }),
]);

export async function sendMessage(ctx: RouteContext<SendMessageInput>): Promise<Response> {
  if (ctx.userId === null) throw new Error("send: a signed-in route ran with no caller");
  const checked = checkMessage(ctx.body.text);
  if (!checked.ok) return refused(checked.code, 422);

  const service = await ctx.service();
  const args: Nullable<StoreArgs> = {
    p_sender: ctx.userId,
    p_listing_public_id: ctx.body.listing ?? null,
    p_conversation: ctx.body.conversation ?? null,
    p_client_id: ctx.body.client_id,
    p_body: checked.text,
  };
  const { data, error } = await service
    // The generator types every argument non-null; the store takes NULL for the way in it was not
    // given (exactly one of the two is NULL, which the schema has already ensured).
    .rpc("message_store", args as StoreArgs);
  if (error) throw new Error(`message_store: ${error.message}`);
  const answer = StoreAnswer.safeParse(data);
  if (!answer.success) throw new Error("message_store: answer out of shape");

  const stored = answer.data;
  if (stored.ok) {
    return ok({
      ok: true,
      conversation: stored.conversation,
      message: stored.message,
      seq: stored.seq,
      state: stored.state,
      replay: stored.replay,
    });
  }
  if (stored.code === "rateLimited") {
    const resetsAt = stored.resets_at;
    return clientError("rateLimited", 429, typeof resetsAt === "string" ? { resetsAt } : undefined);
  }
  if (stored.code === "conversationNotFound") return clientError("conversationNotFound", 404);
  return refused(stored.code, 422);
}
