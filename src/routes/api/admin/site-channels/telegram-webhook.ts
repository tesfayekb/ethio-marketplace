/**
 * cursor-stage3-set1 (contract 4, INC-1767) — /api/admin/site-channels/telegram-webhook: staff with
 * `services:manage` connect the Telegram bot from the admin.
 *
 * POST registers the webhook at the site's own published origin, never one a request names, and
 * answers `{ connected: true }` or `{ connected: false, code }` with `notConfigured`,
 * `providerRefused` or `providerUnavailable`; each one is audited with its outcome.
 * GET answers `{ connected }` by asking the provider which address it holds; 503
 * `providerUnavailable` when the provider gave no answer, so that silence never reads as "not
 * connected".
 */
import { createFileRoute } from "@tanstack/react-router";

import type { Database } from "@/integrations/supabase/types";
import { readFailed } from "@/lib/reader-failure";
import { SiteChannelWebhookBody } from "@/lib/schemas/site-channels";
import type { DoorArgs } from "@/lib/supabase-door";
import { clientError, ok, refused } from "@/server/answer";
import { log } from "@/server/log";
import { defineRoute } from "@/server/route";
import { CANONICAL_ORIGIN } from "@/server/site-origin";
import { registerWebhook, webhookConnected } from "@/server/telegram/webhook-register";

const PATH = "/api/admin/site-channels/telegram-webhook";

const STAFF = { staff: { resource: "services", action: "manage" } } as const;

type AuditArgs = Database["public"]["Functions"]["site_bot_audit"]["Args"];

export const Route = createFileRoute("/api/admin/site-channels/telegram-webhook")({
  server: {
    handlers: {
      GET: defineRoute({
        path: PATH,
        auth: STAFF,
        handler: async () => {
          const { connected, failure } = await webhookConnected(CANONICAL_ORIGIN);
          if (failure !== null) log.warn(`[site-channels] telegram-webhook read ${failure}`);
          if (failure === "retry") return refused("providerUnavailable", 503);
          return ok({ connected });
        },
      }),
      POST: defineRoute({
        path: PATH,
        auth: STAFF,
        body: SiteChannelWebhookBody,
        limits: { bodyBytes: 256 },
        badShape: () => clientError("badShape", 400),
        handler: async ({ userId, service }) => {
          if (userId === null) return clientError("forbidden", 403);
          const answer = await registerWebhook(CANONICAL_ORIGIN);
          const args: DoorArgs<"site_bot_audit"> = { p_actor: userId, p_code: answer.code };
          const admin = await service();
          const audited = await admin.rpc("site_bot_audit", args as AuditArgs);
          if (audited.error) throw readFailed(audited.error, audited.status);
          if (answer.ok) return ok({ connected: true });
          log.warn(`[site-channels] telegram-webhook ${answer.code}`);
          return ok({ connected: false, code: answer.code });
        },
      }),
    },
  },
});
