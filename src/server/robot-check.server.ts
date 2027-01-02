import { ROBOT_CHECK_HEADER } from "@/lib/robot-check";
import { standInMode } from "@/server/stand-in";
import { upstream } from "@/server/upstream";
import { passSecret } from "@/server/visitor-pass";

/**
 * Stage 5 (lane R5T, DEC-880; DEC-010) — THE ONE ROBOT CHECK. The test that a visitor is a person
 * and not a script is Cloudflare Turnstile: the browser shows the box and receives a token, and this
 * module asks Turnstile whether the token is good. One verifier for the whole site: the visitors'
 * limits use it through the verify route (src/routes/api/robot-check.ts), and the Contact form's
 * check takes it as it is.
 *
 * The check is ON only when its three values are set: `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`
 * and the pass's secret (src/server/visitor-pass.ts). With one missing it is OFF: no challenge is
 * offered and no token is accepted, so a limit answers as it did before this file. No provider
 * message leaves this module; the call out carries a deadline (src/server/upstream.ts). A stand-in
 * answers only in the E2E build (src/server/stand-in.ts): there the one token `e2e-pass` passes.
 */
export const ROBOT_TOKEN_MAX_CHARS = 2_048;
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const SITEVERIFY_TIMEOUT_MS = 5_000;
const STAND_IN_FLAG = "E2E_FAKE_ROBOT_CHECK";
/** Cloudflare's published test site key (it always passes); the E2E build's stand-in names it. */
const STAND_IN_SITE_KEY = "1x00000000000000000000AA";
export const STAND_IN_TOKEN = "e2e-pass";

function env(name: string): string | null {
  const value = (process.env[name] ?? "").trim();
  return value === "" ? null : value;
}

/** The check's public half when it is on, else null. */
export function robotCheck(): { siteKey: string } | null {
  if (passSecret() === null) return null;
  if (standInMode(STAND_IN_FLAG)) return { siteKey: STAND_IN_SITE_KEY };
  const siteKey = env("TURNSTILE_SITE_KEY");
  return siteKey === null || env("TURNSTILE_SECRET_KEY") === null ? null : { siteKey };
}

/** Whether the caller's screen can draw the box: only then is a challenge an answer it can use. */
export function drawsRobotCheck(request: Request): boolean {
  return request.headers.get(ROBOT_CHECK_HEADER) === "1";
}

export type RobotVerdict = "passed" | "failed" | "off";

/**
 * Asks Turnstile about one token. `off` when the check is not set up; `failed` for a token
 * Turnstile refuses; a call that fails, times out or answers out of shape THROWS (the route's 503).
 */
export async function verifyRobotToken(token: string): Promise<RobotVerdict> {
  if (robotCheck() === null) return "off";
  if (standInMode(STAND_IN_FLAG)) return token === STAND_IN_TOKEN ? "passed" : "failed";
  const secret = env("TURNSTILE_SECRET_KEY");
  if (secret === null) return "off";
  const response = await upstream(
    SITEVERIFY,
    {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }).toString(),
    },
    { timeoutMs: SITEVERIFY_TIMEOUT_MS, label: "turnstile siteverify" },
  );
  if (!response.ok) throw new Error(`turnstile siteverify ${response.status}`);
  const answer: unknown = await response.json();
  const success =
    typeof answer === "object" && answer !== null
      ? (answer as { success?: unknown }).success
      : undefined;
  if (typeof success !== "boolean") throw new Error("turnstile siteverify out of shape");
  return success ? "passed" : "failed";
}
