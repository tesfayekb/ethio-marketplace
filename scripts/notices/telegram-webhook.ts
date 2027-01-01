/**
 * cursor-stage3-x3 (contract 2) — THE OPERATOR'S WAY TO CONNECT THE TELEGRAM BOT, the second one
 * beside the button of Admin, Our channels (cursor-stage3-set1, INC-1767). Run once the bot's token
 * and the webhook's secret are in the environment:
 *
 *   bun scripts/notices/telegram-webhook.ts <the site's https origin>
 *
 * The registration is src/server/telegram/webhook-register.ts; this prints its one line, which holds
 * the outcome alone: never the token or the secret.
 */
import { registerWebhook } from "@/server/telegram/webhook-register";

if (import.meta.main) {
  const { ok, line } = await registerWebhook(process.argv[2]);
  console.log(line);
  process.exit(ok ? 0 : 1);
}
