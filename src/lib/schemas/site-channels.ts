import { z } from "zod";

import { uuid } from "@/lib/schemas/primitives";

/** POST /api/admin/site-channels/check — the channel of ours to ask the provider about. */
export const SiteChannelCheckBody = z.object({ id: uuid }).strict();

/** POST /api/admin/site-channels/telegram-webhook — nothing is the caller's to name. */
export const SiteChannelWebhookBody = z.object({}).strict();
