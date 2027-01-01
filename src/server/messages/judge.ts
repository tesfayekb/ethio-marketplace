import { z } from "zod";

import type { Admin } from "@/server/jobs/job-core";
import { CODE_PATTERN } from "@/server/screening/judge-answer";

/**
 * Cursor stage 3 b2 (contracts 3 and 4) — THE JUDGE AT ONCE AND THE FALLBACK, as the send core asks
 * them. After `message_store` answers a FRESH message and its one job (written in the store's own
 * transaction), this file:
 *
 *   1  runs the pipeline's worker on that one job (`screenMessageNow`, src/server/jobs/screening-run.ts:
 *      the first judge's call held to three seconds), for at most `AT_ONCE_ROUTE_MS` — the route's own
 *      deadline, three seconds of judge with the doors' time and a margin on top;
 *   2  reads what became of the message (its `state`, and the code when hidden) — the verdict is the
 *      apply door's, never this file's: a message reaches its receiver only through `screening_apply`
 *      or `message_fallback` (CF-MSG-5), and this file writes no state of its own;
 *   3  when the message is still `pending` (the judge was late, refused, over budget or switched off, the
 *      job went to the second judge, or the run was stale or failed), asks `message_fallback`, whose
 *      answer is the message's state: `delivered` between two people in good standing who have both
 *      written, else `pending` — the job stays queued and the minute run judges it when the AI answers.
 *
 * A database failure or an answer out of shape THROWS (the route mechanism's outer catch answers its one
 * typed server error): never a success-shaped answer for a state this file could not read.
 */

export type MessageState = "pending" | "delivered" | "hidden";

/** What the sender is told of their own message: its state, and its code only when it is hidden. */
export type Standing = { state: MessageState; code: string | null };

/** The route's own deadline over the judge at once: the judge's 3 s, the three doors, and a margin. */
export const AT_ONCE_ROUTE_MS = 8_000;

/**
 * The one stored word that is no policy code: a release `message_gate` refused, so the message
 * stays hidden and reaches nobody (cursor-stage3-sec1, contract 9).
 */
const RELEASED_UNDELIVERED = "releasedUndelivered";

const MessageRow = z
  .object({
    state: z.enum(["pending", "delivered", "hidden"]),
    hidden_code: z
      .union([z.literal(RELEASED_UNDELIVERED), z.string().regex(CODE_PATTERN)])
      .nullable(),
  })
  .strict();

/** The fallback never hides a message: its answer is the message's state, `pending` or `delivered`. */
const FallbackAnswer = z.enum(["pending", "delivered"]);

/** The work, or the end of `ms`, whichever comes first (the timer never outlives the work). */
function within(work: Promise<void>, ms: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    work.then(
      () => {
        clearTimeout(timer);
        resolve();
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** The state of one stored message as the sender may be told it: read through the service client. */
export async function standingOf(service: Admin, message: string): Promise<Standing> {
  const { data, error } = await service
    .from("messages")
    .select("state, hidden_code")
    .eq("id", message)
    .maybeSingle();
  if (error) throw new Error(`messages: ${error.message}`);
  const row = MessageRow.safeParse(data);
  if (!row.success) throw new Error("messages: the stored message's state is out of shape");
  return {
    state: row.data.state,
    code: row.data.state === "hidden" ? row.data.hidden_code : null,
  };
}

async function fallbackOf(service: Admin, message: string): Promise<"pending" | "delivered"> {
  const { data, error } = await service.rpc("message_fallback", { p_message: message });
  if (error) throw new Error(`message_fallback: ${error.message}`);
  const state = FallbackAnswer.safeParse(data);
  if (!state.success) throw new Error("message_fallback: answer out of shape");
  return state.data;
}

/** A fresh stored message's standing after the judge at once and, when it is still waiting, the fallback. */
export async function judgeAtOnce(
  service: Admin,
  stored: { message: string; job: string },
  limitMs: number = AT_ONCE_ROUTE_MS,
): Promise<Standing> {
  // loaded here, never at the route's first read: a refused text or a replay never loads the AI stack
  const { screenMessageNow } = await import("@/server/jobs/screening-run");
  await within(screenMessageNow(service, stored.job), limitMs);
  const standing = await standingOf(service, stored.message);
  if (standing.state !== "pending") return standing;
  return { state: await fallbackOf(service, stored.message), code: null };
}
