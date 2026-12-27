/**
 * cursor-stage3-x3 (contract 2) — THE TELEGRAM WEBHOOK'S ONE REGISTRATION, run by the operator once
 * the bot's token and the webhook's secret are in the environment:
 *
 *   bun scripts/notices/telegram-webhook.ts <the site's https origin>
 *
 * It tells the provider the webhook's address and the secret, through the adapter and the secret's
 * one reader (CF-TG-3), and prints one line with the outcome alone: never the token or the secret.
 */
import { setBotWebhook, telegramConfigured } from "@/server/telegram/bot";
import { TELEGRAM_PATH } from "@/server/telegram/update";
import { telegramWebhookSecret } from "@/server/telegram/webhook-secret";

/** The provider's own form of the secret (core.telegram.org/bots/api#setwebhook). */
const SECRET_FORM = /^[A-Za-z0-9_-]{1,256}$/;

export async function registerWebhook(
  origin: string | undefined,
): Promise<{ ok: boolean; line: string }> {
  let url: URL;
  try {
    url = new URL(TELEGRAM_PATH, origin);
  } catch {
    return { ok: false, line: "name the site's https origin, as the first word after the script" };
  }
  if (url.protocol !== "https:") return { ok: false, line: "the origin is not https" };
  const secret = telegramWebhookSecret();
  if (!telegramConfigured() || secret === null)
    return { ok: false, line: "the bot's token or the webhook's secret is not set" };
  if (!SECRET_FORM.test(secret))
    return { ok: false, line: "the webhook's secret holds a character the provider refuses" };
  const outcome = await setBotWebhook(url.href, secret);
  return outcome === "ok"
    ? { ok: true, line: `webhook set: ${url.href}` }
    : { ok: false, line: `the provider did not take it: ${outcome}` };
}

if (import.meta.main) {
  const { ok, line } = await registerWebhook(process.argv[2]);
  console.log(line);
  process.exit(ok ? 0 : 1);
}
