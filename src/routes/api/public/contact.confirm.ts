import { createFileRoute } from "@tanstack/react-router";
import { createHash } from "node:crypto";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { ContactConfirmQuery } from "@/lib/schemas/contact";
import { ok, redirect } from "@/server/answer";
import { CONFIRM_PAGE, CONFIRM_ROUTE } from "@/server/desk/case-mail";
import { defineRoute, type RouteContext } from "@/server/route";

/**
 * Cursor stage 3 x2 (contract 5) — /api/public/contact/confirm: the one-time link of the
 * confirmation mail confirms its typed address by the token alone (`case_address_confirm`, once,
 * while it lives). A good, a used, an ended and an unknown token are answered with the SAME words,
 * so the answer tells a stranger nothing about an address. Stage 3 x3 (contract 12, INC-1734): a
 * mail reader opens links by itself, so only POST confirms, under the `contact:confirm` dial for
 * one network address; GET answers 303 to the page that posts, and changes nothing.
 */
export async function confirmToken(
  ctx: RouteContext<unknown, unknown, z.infer<typeof ContactConfirmQuery>>,
): Promise<Response> {
  const admin = await ctx.service();
  const { error } = await admin.rpc("case_address_confirm", {
    p_token_hash: createHash("sha256").update(ctx.query.token).digest("hex"),
  });
  if (error) throw new Error(`case_address_confirm: ${error.message}`);
  return ok({ ok: true });
}

const toPage = (token: string | null): Response =>
  redirect(token === null ? CONFIRM_PAGE : `${CONFIRM_PAGE}?token=${encodeURIComponent(token)}`, {
    status: 303,
  });

const open = defineRoute({
  path: CONFIRM_ROUTE,
  auth: "none",
  query: ContactConfirmQuery,
  badShape: () => toPage(null),
  handler: async (ctx: RouteContext<unknown, unknown, z.infer<typeof ContactConfirmQuery>>) =>
    toPage(ctx.query.token),
});

const confirm = defineRoute({
  path: CONFIRM_ROUTE,
  auth: "none",
  query: ContactConfirmQuery,
  badShape: () => ok({ ok: true }),
  rate: [{ dial: DIALS.contactConfirm, key: "address" }],
  handler: confirmToken,
});

export const Route = createFileRoute("/api/public/contact/confirm")({
  server: { handlers: { GET: open, POST: confirm } },
});
