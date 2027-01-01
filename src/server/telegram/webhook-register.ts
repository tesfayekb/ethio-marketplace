/**
 * cursor-stage3-x3 (contract 2), moved here by cursor-stage3-set1 (contract 4, INC-1767) — THE
 * TELEGRAM WEBHOOK'S ONE REGISTRATION, with two callers: the route of Admin, Our channels
 * (src/routes/api/admin/site-channels/telegram-webhook.ts) and the operator's script
 * (scripts/notices/telegram-webhook.ts). CF-TG-4: nothing else calls `setBotWebhook`.
 *
 * It tells the provider the webhook's address and the secret, through the adapter and the secret's
 * one reader (CF-TG-3). Its answer holds the outcome alone: never the token, the secret or the
 * provider's own text.
 */
import { botWebhookAddress, setBotWebhook, telegramConfigured } from "@/server/telegram/bot";
import { TELEGRAM_PATH } from "@/server/telegram/update";
import { telegramWebhookSecret } from "@/server/telegram/webhook-secret";

/** The provider's own form of the secret (core.telegram.org/bots/api#setwebhook). */
const SECRET_FORM = /^[A-Za-z0-9_-]{1,256}$/;

/** Why the bot is not connected; `site_bot_audit` takes these codes and no other. */
export type WebhookRefusal = "notConfigured" | "providerRefused" | "providerUnavailable";

export type Registration =
  | { ok: true; line: string; code: null }
  | { ok: false; line: string; code: WebhookRefusal };

const no = (code: WebhookRefusal, line: string): Registration => ({ ok: false, line, code });

export async function registerWebhook(origin: string | undefined): Promise<Registration> {
  let url: URL;
  try {
    url = new URL(TELEGRAM_PATH, origin);
  } catch {
    return no("notConfigured", "name the site's https origin, as the first word after the script");
  }
  if (url.protocol !== "https:") return no("notConfigured", "the origin is not https");
  const secret = telegramWebhookSecret();
  if (!telegramConfigured() || secret === null)
    return no("notConfigured", "the bot's token or the webhook's secret is not set");
  if (!SECRET_FORM.test(secret))
    return no("notConfigured", "the webhook's secret holds a character the provider refuses");
  const outcome = await setBotWebhook(url.href, secret);
  if (outcome === "ok") return { ok: true, line: `webhook set: ${url.href}`, code: null };
  const code =
    outcome === "retry"
      ? "providerUnavailable"
      : outcome === "not_configured"
        ? "notConfigured"
        : "providerRefused";
  return no(code, `the provider did not take it: ${outcome}`);
}

/**
 * Does the provider hold `origin`'s webhook address? `failure` names why it is not known or why
 * there is no bot to hold one; "retry" alone means the provider gave no answer.
 */
export async function webhookConnected(
  origin: string,
): Promise<{ connected: boolean; failure: string | null }> {
  const held = await botWebhookAddress();
  if (held.kind !== "ok") return { connected: false, failure: held.kind };
  return { connected: held.url === new URL(TELEGRAM_PATH, origin).href, failure: null };
}
