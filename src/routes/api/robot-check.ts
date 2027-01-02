import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { clientError, ok, refused, upstreamUnavailable } from "@/server/answer";
import {
  ROBOT_TOKEN_MAX_CHARS,
  robotCheck,
  verifyRobotToken,
  type RobotVerdict,
} from "@/server/robot-check.server";
import { defineRoute } from "@/server/route";
import { makePass, passCookie, passSecret } from "@/server/visitor-pass";

/**
 * Stage 5 (lane R5T, DEC-880) — THE ROBOT CHECK'S ROUTE.
 *
 *   GET  /api/robot-check           → { siteKey }: the check's public half, or null when it is off.
 *                                     A screen that shows the box without a challenge reads it here.
 *   POST /api/robot-check { token } → { ok: true } and the visitor's pass in an HttpOnly cookie, set
 *                                     on this answer alone (never cached); 403 `robotCheckFailed`
 *                                     for a token Turnstile refuses; 503 `robotCheckOff` when the
 *                                     check is not set up; 503 when Turnstile cannot be asked.
 *
 * One pass asked for is counted per network address before the body is read (robotCheckAddress).
 * The token is asked of Turnstile by src/server/robot-check.server.ts; no provider message is
 * answered. The pass (src/server/visitor-pass.ts) names nobody.
 */
const PATH = "/api/robot-check";

export const RobotCheckBody = z
  .object({ token: z.string().min(1).max(ROBOT_TOKEN_MAX_CHARS) })
  .strict();

const read = defineRoute({
  path: PATH,
  auth: "none",
  handler: async () =>
    ok({ siteKey: robotCheck()?.siteKey ?? null }, { cache: "public, max-age=300" }),
});

const verify = defineRoute({
  path: PATH,
  auth: "none",
  body: RobotCheckBody,
  badShape: "clientError",
  limits: { bodyBytes: 4_096 },
  rate: [{ dial: DIALS.robotCheckAddress, key: "address", when: "beforeParse" }],
  handler: async ({ body }) => {
    let verdict: RobotVerdict;
    try {
      verdict = await verifyRobotToken(body.token);
    } catch {
      return upstreamUnavailable(PATH, "turnstile siteverify", 0);
    }
    const secret = passSecret();
    if (verdict === "off" || secret === null) return refused("robotCheckOff", 503);
    if (verdict === "failed") return clientError("robotCheckFailed", 403);
    const pass = makePass(Date.now() / 1000, secret);
    return ok({ ok: true }, { headers: { "Set-Cookie": passCookie(pass.value) } });
  },
});

export const Route = createFileRoute("/api/robot-check")({
  server: { handlers: { GET: read, POST: verify } },
});
