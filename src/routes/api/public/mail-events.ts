import { createFileRoute } from "@tanstack/react-router";

import { clientError, ok } from "@/server/answer";
import { log } from "@/server/log";
import { readDeliveryReport } from "@/server/mail/delivery-report";
import { verifySvix, webhookSecret } from "@/server/mail/svix";
import { defineRoute, type RouteContext } from "@/server/route";

/**
 * Stage 3 a2 (DEC-700, contract 11) — POST /api/public/mail-events: the mail provider's delivery
 * reports. No session; the report's signature (svix.ts) over the body's own text is the only
 * caller check, made BEFORE the body is parsed, read further or written.
 *
 *   1  `raw: true`, 64 KiB — the mechanism answers 413 over the ceiling, before the text is read
 *      (a body over it never reaches the signature check), and 400 for text that is not UTF-8
 *   2  the signature and the window — a missing secret, header, a stale timestamp or no matching
 *      signature all answer the same constant 401, and the log names the reason word only
 *   3  the text read against the report's shape (delivery-report.ts): a body out of shape after a
 *      good signature answers 200 and logs `[mail-events] unreadable` (a retry cannot mend it)
 *   4  `notice_delivery_record` for a delivered report, a permanent bounce and a complaint; every
 *      other type, a temporary bounce included, is 200 with nothing written and one line naming it
 *
 * Every verified answer is the same `{ ok: true }`: it names nothing that was found. A failed write
 * throws, so the provider's retry (any non-2xx) reaches a database that can answer; the recorded
 * outcome is idempotent. The recipient's address and the subject are never read and never logged.
 */
export const MAIL_EVENTS_PATH = "/api/public/mail-events";
/** The ceiling of the report's text, checked by the route mechanism before the text is read. */
const REPORT_BYTES = 65_536;

const refused = (): Response => clientError("unauthorized", 401);

export async function mailEventsHandler(
  ctx: RouteContext<unknown, unknown, unknown>,
): Promise<Response> {
  const text = ctx.raw ?? "";
  const verdict = verifySvix(
    webhookSecret(),
    ctx.request.headers,
    text,
    Math.floor(Date.now() / 1000),
  );
  if (!verdict.ok) {
    log.warn(`[mail-events] refused ${verdict.reason}`);
    return refused();
  }
  const report = readDeliveryReport(text);
  if (report.kind === "unreadable") {
    log.info("[mail-events] unreadable");
    return ok({ ok: true });
  }
  if (report.kind === "ignored") {
    log.info(`[mail-events] ignored ${report.type}`);
    return ok({ ok: true });
  }
  const admin = await ctx.service();
  const { error } = await admin.rpc("notice_delivery_record", {
    p_provider_id: report.emailId,
    p_kind: report.kind,
    p_at: report.at,
  });
  if (error) throw new Error(`notice_delivery_record: ${error.message}`);
  return ok({ ok: true });
}

export const Route = createFileRoute("/api/public/mail-events")({
  server: {
    handlers: {
      POST: defineRoute({
        path: MAIL_EVENTS_PATH,
        auth: "none",
        raw: true,
        limits: { bodyBytes: REPORT_BYTES },
        handler: mailEventsHandler,
      }),
    },
  },
});
