import { createFileRoute } from "@tanstack/react-router";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { CONTACT_BYTES, ContactBody } from "@/lib/schemas/contact";
import { uuid } from "@/lib/schemas/primitives";
import { clientError, ok, upstreamUnavailable } from "@/server/answer";
import { hashAddress } from "@/server/catalog-find.server";
import { sendConfirmation } from "@/server/desk/case-mail";
import { spend } from "@/server/dials";
import { defineRoute, type RouteContext } from "@/server/route";
import { siteOrigin } from "@/server/site-origin";

/**
 * Cursor stage 3 x2 (contract 5, DEC-463) — POST /api/public/contact, the Contact page's one door.
 * The order: the byte ceiling by header before anything, the shape, then the two dials (per network
 * address, and for a signed-out person per typed address), then `case_contact_open`.
 *
 * Signed in (the session's bearer), it opens a `contact` case for the caller. Signed out, the case
 * is stored with the typed address UNCONFIRMED and that address is sent ONE fixed confirmation mail
 * (our words and a one-time link; never the person's own text) while no earlier link lives. A mail
 * that did not leave ends its link, so the next send tries again, and the answer says it: the case
 * is kept either way. The token leaves in the mail alone; the database keeps its hash.
 */
const PATH = "/api/public/contact";

const Opened = z.object({ case: uuid, mail: z.boolean() });

const hashOf = (token: string): string => createHash("sha256").update(token).digest("hex");

type Body = z.infer<typeof ContactBody>;

export async function contactPost(ctx: RouteContext<Body>): Promise<Response> {
  const { subject, text, email, language, client } = ctx.body;
  const signedOut = ctx.userId === null;
  if (signedOut && email === undefined) return clientError("badShape", 400);
  if (signedOut && email !== undefined) {
    let spent;
    try {
      spent = await spend(DIALS.contactAddress, hashAddress(email));
    } catch {
      return upstreamUnavailable(PATH, `rate limit ${DIALS.contactAddress.action}`, 0);
    }
    if (!spent.allowed)
      return clientError(
        "rateLimited",
        429,
        spent.resetsAt !== null ? { resetsAt: spent.resetsAt } : undefined,
      );
  }

  const token = signedOut ? randomBytes(32).toString("base64url") : null;
  const tokenHash = token === null ? null : hashOf(token);
  const admin = await ctx.service();
  const { data, error } = await admin.rpc("case_contact_open", {
    p_person: ctx.userId as string,
    p_email: (signedOut ? (email ?? null) : null) as string,
    p_subject: subject,
    p_text: text,
    p_language: language,
    p_token_hash: tokenHash as string,
    p_client: client,
  });
  if (error) throw new Error(`case_contact_open: ${error.message}`);
  const opened = Opened.safeParse(data);
  if (!opened.success) throw new Error("case_contact_open: answer out of shape");
  if (!signedOut) return ok({ ok: true });
  // a link that still lives confirms this case too: no second mail
  if (!opened.data.mail || token === null || tokenHash === null || email === undefined)
    return ok({ ok: true, confirmation: "sent" });

  const sent = await sendConfirmation(admin, {
    caseId: opened.data.case,
    email,
    language,
    origin: siteOrigin(ctx.request),
    token,
    tokenHash,
  });
  const marked = await admin.rpc("case_contact_mailed", {
    p_case: opened.data.case,
    p_sent: sent,
  });
  if (marked.error) throw new Error(`case_contact_mailed: ${marked.error.message}`);
  return ok({ ok: true, confirmation: sent ? "sent" : "notSent" });
}

export const Route = createFileRoute("/api/public/contact")({
  server: {
    handlers: {
      POST: defineRoute({
        path: PATH,
        auth: "optional",
        body: ContactBody,
        limits: { bodyBytes: CONTACT_BYTES },
        badShape: "clientError",
        rate: [{ dial: DIALS.contactNetwork, key: "address" }],
        handler: contactPost,
      }),
    },
  },
});
