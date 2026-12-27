import { E2E_TELEGRAM_WEBHOOK_SECRET, telegramStandIn } from "@/server/telegram/stand-in";

/**
 * cursor-stage3-x3 — THE ONE READER OF THE WEBHOOK'S SECRET `TELEGRAM_WEBHOOK_SECRET` (CF-TG-3):
 * the value the operator gives the provider with the webhook's address, which the provider sends
 * back in every call's header. Null when it is not set: the webhook then takes no call.
 */
export function telegramWebhookSecret(): string | null {
  const set = (process.env["TELEGRAM_WEBHOOK_SECRET"] ?? "").trim();
  if (set !== "") return set;
  return telegramStandIn() ? E2E_TELEGRAM_WEBHOOK_SECRET : null;
}
