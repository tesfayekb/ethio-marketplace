/**
 * Stage 5 (R5T, DEC-880) — THE ROBOT CHECK'S NAMES, shared by the server and by the box a screen
 * draws. Pure data, no imports.
 *
 * A screen that can draw the box says so on its request with `ROBOT_CHECK_HEADER: 1`; only then is
 * a visitor over a limit asked for the check (429 `robotCheck` with the site key) and not refused.
 * The box loads `ROBOT_CHECK_SCRIPT` (Cloudflare Turnstile), whose origin the security policy lists
 * (src/server/security-headers.ts), and posts the token it receives to `ROBOT_CHECK_ROUTE`.
 */
export const ROBOT_CHECK_HEADER = "x-robot-check";
export const ROBOT_CHECK_ROUTE = "/api/robot-check";
export const ROBOT_CHECK_SCRIPT =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
