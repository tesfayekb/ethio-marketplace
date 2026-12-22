import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import type { SendMessageInput } from "@/lib/schemas/messages";
import { uuid } from "@/lib/schemas/primitives";
import { errorText } from "@/lib/error-text";
import { clientError, ok, refused } from "@/server/answer";
import type { Admin } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import type { RouteContext } from "@/server/route";

import { textToStore } from "./contact-hold";
import { judgeAtOnce, standingOf, type Standing } from "./judge";
import { checkMessage } from "./rules";
import type { StarterCall } from "./starter";

/**
 * Stage 3 b1 (contract 8) and b2 (contracts 3 and 7) — THE CORE OF THE SEND ROUTE
 * (`POST /api/messages/send`). What a signed-in person's message goes through, in this order, each step
 * answering before the next begins:
 *
 *   1. the session and the schema — the route mechanism's (route.ts), before this runs;
 *   2. `checkMessage` (rules.ts) — a text that breaks a rule answers 422 with the rule's code and
 *      NOTHING else happens: no database call, no dial spent, no service client loaded;
 *   2b. `textToStore` (contact-hold.ts) — a text with no phone number and no e-mail address goes on
 *      untouched and reads nothing; with one, the ladder's reader is asked whether the sender or the
 *      person written to carries a live strike, and if so each detail is replaced by its mark;
 *   3. `message_store` through the service client, the SENDER being the session's own user id —
 *      the body has no sender and the schema refuses a key it does not name; it stores the message
 *      `pending` and, in its own transaction, its one screening job (the answer names it, `job`);
 *   4. the store's answer, parsed against a schema, mapped to the route's envelope:
 *        ok: true           → 200 `{ ok: true, conversation, message, seq, state, replay, code? }`
 *                             — `state` is what became of the message, `code` only when it is hidden
 *        rateLimited        → 429 `{ error: "rateLimited", resetsAt? }`
 *        conversationNotFound → 404 `{ error: "conversationNotFound" }`
 *        any other code     → 422 `{ error: <the code> }` (the gate's and the store's own words:
 *                             accountDeactivated, acceptanceRequired, noPublicName,
 *                             listingNotAvailable, messagingClosed, paused, ownListing, badValue,
 *                             frozen)
 *   5. a FRESH message is judged at once (judge.ts): the pipeline's worker on its one job with the first
 *      judge held to three seconds, then, when the message still waits, `message_fallback`. The answer's
 *      `state` is the message's state after that: `delivered`, `hidden` (with the sender's own message's
 *      `code`), or `pending`. A retry of a stored message (`replay`) runs no judge and no fallback: it
 *      answers the stored state (and a hidden message's code, read back).
 *   6. a `starter` on a conversation's FIRST message (fresh, number 1, not hidden) is answered from
 *      the ad's own published fields (starter.ts). Its failure is logged and the send stands.
 *
 * A database failure, a network failure or an answer out of shape THROWS: the route mechanism's
 * outer catch answers its one typed server error (never a success-shaped answer). Nothing here
 * delivers or hides a message: only `screening_apply` and `message_fallback` do (CF-MSG-5).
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
    /** The message's one job: answered with a fresh message, never with a replay. */
    job: uuid.optional(),
  }),
  z.object({
    ok: z.literal(false),
    code: z.string().regex(CODE_SHAPE),
    resets_at: z.string().nullish(),
  }),
]);

type Stored = Extract<z.infer<typeof StoreAnswer>, { ok: true }>;

/** What the sender is told of the message: a fresh one is judged now, a retried one is read as stored. */
async function standingAfter(service: Admin, stored: Stored): Promise<Standing> {
  if (stored.replay) {
    return stored.state === "hidden"
      ? await standingOf(service, stored.message)
      : { state: stored.state, code: null };
  }
  if (stored.job === undefined) throw new Error("message_store: a fresh message answered no job");
  return await judgeAtOnce(service, { message: stored.message, job: stored.job });
}

/** The starter's answer never fails the send: a failure is logged and the message stands. */
async function answerStarterQuietly(service: Admin, call: StarterCall): Promise<void> {
  try {
    // loaded here: a send with no starter never loads the catalogues
    const { answerStarter } = await import("./starter");
    await answerStarter(service, call);
  } catch (error) {
    log.error("[ssr-error] /api/messages/send starter:", errorText(error));
  }
}

export async function sendMessage(ctx: RouteContext<SendMessageInput>): Promise<Response> {
  if (ctx.userId === null) throw new Error("send: a signed-in route ran with no caller");
  const checked = checkMessage(ctx.body.text);
  if (!checked.ok) return refused(checked.code, 422);

  const service = await ctx.service();
  // while a strike lasts, a phone number or an e-mail address goes in as its mark (contact-hold.ts)
  const text = await textToStore(service, {
    sender: ctx.userId,
    conversation: ctx.body.conversation ?? null,
    listing: ctx.body.listing ?? null,
    text: checked.text,
  });
  const args: Nullable<StoreArgs> = {
    p_sender: ctx.userId,
    p_listing_public_id: ctx.body.listing ?? null,
    p_conversation: ctx.body.conversation ?? null,
    p_client_id: ctx.body.client_id,
    p_body: text,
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
    const standing = await standingAfter(service, stored);
    const { listing, starter } = ctx.body;
    const first = !stored.replay && stored.seq === 1;
    if (starter !== undefined && listing !== undefined && first && standing.state !== "hidden") {
      await answerStarterQuietly(service, {
        conversation: stored.conversation,
        listing,
        starter,
      });
    }
    return ok({
      ok: true,
      conversation: stored.conversation,
      message: stored.message,
      seq: stored.seq,
      state: standing.state,
      replay: stored.replay,
      ...(standing.state === "hidden" && standing.code !== null ? { code: standing.code } : {}),
    });
  }
  if (stored.code === "rateLimited") {
    const resetsAt = stored.resets_at;
    return clientError("rateLimited", 429, typeof resetsAt === "string" ? { resetsAt } : undefined);
  }
  if (stored.code === "conversationNotFound") return clientError("conversationNotFound", 404);
  return refused(stored.code, 422);
}
