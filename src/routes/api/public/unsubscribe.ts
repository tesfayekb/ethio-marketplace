import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { clientError, ok, redirect } from "@/server/answer";
import {
  CONFIRM_PATH,
  linkSecret,
  OffLinkQuery,
  readLinkToken,
  UNSUBSCRIBE_PATH,
} from "@/server/mail/link-token";
import { defineRoute, type RouteContext } from "@/server/route";

/**
 * Stage 3 a2 (DEC-700, RFC 8058, contract 12) — /api/public/unsubscribe: the one link a mail
 * carries to switch one event's mail off. The token (link-token.ts) names the person, the event
 * and the channel; it carries no address; the route reads it from the QUERY alone (`{ t }`,
 * strict) and reads no body — a mail client's one-click post (`List-Unsubscribe=One-Click`) and
 * the confirm screen's post are the same call.
 *
 *   GET   changes NOTHING: a 303 to the confirm screen (`/notifications/off?t=<token>`); a scanner
 *         that opens the link by GET switches nothing off.
 *   POST  a dial by network address BEFORE anything is parsed (`mailUnsubscribe`), then
 *         `readLinkToken`: a bad form, a bad mac, a past expiry or no secret in the environment
 *         are the SAME constant 400 `badLink`, which changes nothing and says nothing of which;
 *         else `notice_unsubscribe` for the token's own (person, event, channel):
 *           done                → 200 `{ ok: true }`
 *           notEditable         → 200 `{ ok: false, reason: "notEditable" }`
 *           badValue            → the constant 400 (the token named something the database refuses)
 *
 * A token is proof of the link's maker, not of a session: the function it reaches changes only the
 * token's own channel of the token's own event, to off, and refuses a channel the person cannot
 * edit. Nothing else is reachable from here.
 */
const refusedLink = (): Response => clientError("badLink", 400);

const unsubscribeAnswer = z.union([
  z.object({ done: z.literal(true) }).passthrough(),
  z.object({ done: z.literal(false), why: z.enum(["badValue", "notEditable"]) }).passthrough(),
]);

export async function offGet(
  ctx: RouteContext<unknown, unknown, z.infer<typeof OffLinkQuery>>,
): Promise<Response> {
  return redirect(`${CONFIRM_PATH}?t=${encodeURIComponent(ctx.query.t)}`, { status: 303 });
}

export async function offPost(
  ctx: RouteContext<unknown, unknown, z.infer<typeof OffLinkQuery>>,
): Promise<Response> {
  const claims = readLinkToken(ctx.query.t, linkSecret(), Math.floor(Date.now() / 1000));
  if (claims === null) return refusedLink();
  const admin = await ctx.service();
  const { data, error } = await admin.rpc("notice_unsubscribe", {
    p_user: claims.user,
    p_event: claims.event,
    p_channel: claims.channel,
  });
  if (error) throw new Error(`notice_unsubscribe: ${error.message}`);
  const answer = unsubscribeAnswer.safeParse(data);
  if (!answer.success) throw new Error("notice_unsubscribe: answer out of shape");
  if (answer.data.done) return ok({ ok: true });
  if (answer.data.why === "notEditable") return ok({ ok: false, reason: "notEditable" });
  return refusedLink();
}

export const Route = createFileRoute("/api/public/unsubscribe")({
  server: {
    handlers: {
      GET: defineRoute({
        path: UNSUBSCRIBE_PATH,
        auth: "none",
        query: OffLinkQuery,
        badShape: () => refusedLink(),
        handler: offGet,
      }),
      POST: defineRoute({
        path: UNSUBSCRIBE_PATH,
        auth: "none",
        query: OffLinkQuery,
        badShape: () => refusedLink(),
        rate: [{ dial: DIALS.mailUnsubscribe, key: "address", when: "beforeParse" }],
        handler: offPost,
      }),
    },
  },
});
