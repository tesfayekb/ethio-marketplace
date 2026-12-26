/**
 * cursor-stage3-x3 (contract 4, ACT-007) — POST /api/admin/site-channels/check: asks the provider
 * whether the bot may post, edit and delete in one of our channels, and stores the answer
 * (src/server/channels/channel-check.ts). Staff with `services:manage`.
 *
 * `{ checked: true }` for a good check; `{ checked: false, code }` when the provider says the bot
 * may not, and the channel is then off; 404 `channelNotFound`; 503 `providerUnavailable` when the
 * provider gave no answer about the channel, and nothing is stored.
 */
import { createFileRoute } from "@tanstack/react-router";

import { SiteChannelCheckBody } from "@/lib/schemas/site-channels";
import { clientError, ok, refused } from "@/server/answer";
import { checkSiteChannel } from "@/server/channels/channel-check";
import { log } from "@/server/log";
import { defineRoute } from "@/server/route";

const PATH = "/api/admin/site-channels/check";

export const Route = createFileRoute("/api/admin/site-channels/check")({
  server: {
    handlers: {
      POST: defineRoute({
        path: PATH,
        auth: { staff: { resource: "services", action: "manage" } },
        body: SiteChannelCheckBody,
        badShape: () => clientError("badShape", 400),
        handler: async ({ body, service }) => {
          const answer = await checkSiteChannel(await service(), body.id);
          switch (answer.kind) {
            case "ok":
              return ok({ checked: true });
            case "refused":
              return ok({ checked: false, code: answer.code });
            case "noChannel":
              return clientError("channelNotFound", 404);
            default:
              log.warn(`[site-channels] check ${answer.kind}`);
              return refused("providerUnavailable", 503);
          }
        },
      }),
    },
  },
});
