import { standInMode } from "@/server/stand-in";

/**
 * Stage 3 a2 — THE MAIL STAND-IN, one switch for the mail modules. The flag `E2E_FAKE_MAIL` is named
 * here and nowhere else; `standInMode` (src/server/stand-in.ts) answers true only in the E2E build, so
 * on a production build every reader below is `false` whatever the environment says.
 *
 * What the E2E build stands in: the adapter sends nothing (resend.ts), and the two signed readers
 * (the provider's delivery report, the off link's token) use the secrets below when the environment
 * holds none, so a browser lane can sign a call the server then accepts. The two values are public
 * test values of this repository; neither opens anything outside the E2E build.
 */
export const MAIL_STAND_IN_FLAG = "E2E_FAKE_MAIL";

export function mailStandIn(): boolean {
  return standInMode(MAIL_STAND_IN_FLAG);
}

/** The E2E build's own off-link secret (never read on a production build). */
export const E2E_LINK_SECRET = "e2e-only-mail-link-secret";

/** The E2E build's own webhook secret, in the provider's `whsec_<base64>` form (built, not typed). */
export const E2E_WEBHOOK_SECRET = `whsec_${btoa("e2e-only-mail-webhook-secret")}`;
