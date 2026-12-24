import { createFileRoute } from "@tanstack/react-router";
import { createHash } from "node:crypto";
import { z } from "zod";

import { ContactConfirmQuery } from "@/lib/schemas/contact";
import { ok } from "@/server/answer";
import { CONFIRM_ROUTE } from "@/server/desk/case-mail";
import { defineRoute, type RouteContext } from "@/server/route";

/**
 * Cursor stage 3 x2 (contract 5) — GET and POST /api/public/contact/confirm: the one-time link of
 * the confirmation mail confirms its typed address by the token alone (`case_address_confirm`, once,
 * while it lives). A good, a used, an ended and an unknown token are answered with the SAME words,
 * so the answer tells a stranger nothing about an address.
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

const confirm = defineRoute({
  path: CONFIRM_ROUTE,
  auth: "none",
  query: ContactConfirmQuery,
  badShape: () => ok({ ok: true }),
  handler: confirmToken,
});

export const Route = createFileRoute("/api/public/contact/confirm")({
  server: { handlers: { GET: confirm, POST: confirm } },
});
