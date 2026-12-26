import { standInMode } from "@/server/stand-in";

/**
 * cursor-stage3-x3 — THE TELEGRAM STAND-IN, one switch for the Telegram modules. The flag
 * `E2E_FAKE_TELEGRAM` is named here and nowhere else; `standInMode` (src/server/stand-in.ts)
 * answers true only in the E2E build, so on a production build every reader below is `false`
 * whatever the environment says.
 *
 * What the E2E build stands in: the adapter calls no provider (bot.ts), and the webhook's secret
 * header is matched against the value below when the environment holds none, so a browser test can
 * send an update the server accepts. It is a public test value of this repository; it opens nothing
 * outside the E2E build.
 */
export const TELEGRAM_STAND_IN_FLAG = "E2E_FAKE_TELEGRAM";

export function telegramStandIn(): boolean {
  return standInMode(TELEGRAM_STAND_IN_FLAG);
}

/** The E2E build's own webhook secret (never read on a production build). */
export const E2E_TELEGRAM_WEBHOOK_SECRET = "e2e-only-telegram-webhook";
