import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import { isE2E } from "@/lib/env-flags";

/**
 * Stage 5 (lane R5T, DEC-880) — THE VISITOR'S PASS. A visitor who passed the robot check carries a
 * pass, and the limits count that pass by itself instead of the internet address it shares with
 * other people. The pass names nobody: it is a random id and an expiry, signed.
 *
 *   cookie  = `__Host-pass` (HttpOnly, Secure, SameSite=Lax, Path=/, a day)
 *   value   = base64url(payload) "." base64url(mac)
 *   payload = the JSON {"v": 1, "i": <22 characters, 128 random bits>, "x": <expiry, epoch seconds>}
 *   mac     = HMAC-SHA256 of the payload's bytes with `VISITOR_PASS_SECRET`
 *
 * `readPass` answers null for a missing cookie, a bad form, a bad mac, a payload out of shape and a
 * past expiry alike. The mac is compared in constant time. Nothing is stored: a pass is void when it
 * expires or when the secret changes. This file is the only reader of the secret by name, and the
 * verify route (src/routes/api/robot-check.ts) is the only maker of a pass.
 */
export const PASS_COOKIE = "__Host-pass";
export const PASS_TTL_SECONDS = 86_400;
/** The E2E build's own secret: no environment value is needed by the browser tests. */
const E2E_PASS_SECRET = "e2e-visitor-pass-secret";
const VALUE_MAX_CHARS = 300;
const B64URL = /^[A-Za-z0-9_-]+$/;
const PASS_ID = /^[A-Za-z0-9_-]{22}$/;

/** The secret: the environment's, else the E2E build's own test value, else none. */
export function passSecret(): string | null {
  const own = (process.env["VISITOR_PASS_SECRET"] ?? "").trim();
  if (own !== "") return own;
  return isE2E ? E2E_PASS_SECRET : null;
}

function macOf(payload: Buffer, secret: string): Buffer {
  return createHmac("sha256", secret).update(payload).digest();
}

/** A new pass that expires `PASS_TTL_SECONDS` after `nowSeconds`: its id and its cookie value. */
export function makePass(nowSeconds: number, secret: string): { id: string; value: string } {
  const id = randomBytes(16).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ v: 1, i: id, x: Math.floor(nowSeconds) + PASS_TTL_SECONDS }),
    "utf8",
  );
  return {
    id,
    value: `${payload.toString("base64url")}.${macOf(payload, secret).toString("base64url")}`,
  };
}

/** The id of the pass a cookie value holds, or null. */
export function readPassValue(value: string, nowSeconds: number, secret: string): string | null {
  if (value.length > VALUE_MAX_CHARS) return null;
  const parts = value.split(".");
  if (parts.length !== 2) return null;
  const [body, mac] = parts as [string, string];
  if (!B64URL.test(body) || !B64URL.test(mac)) return null;
  const payload = Buffer.from(body, "base64url");
  const given = Buffer.from(mac, "base64url");
  const expected = macOf(payload, secret);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  let claims: unknown;
  try {
    claims = JSON.parse(payload.toString("utf8"));
  } catch {
    return null;
  }
  if (typeof claims !== "object" || claims === null) return null;
  const { v, i, x } = claims as { v?: unknown; i?: unknown; x?: unknown };
  if (v !== 1 || typeof i !== "string" || !PASS_ID.test(i)) return null;
  if (typeof x !== "number" || !Number.isInteger(x) || x <= nowSeconds) return null;
  return i;
}

/** The value of the pass cookie in a request's `Cookie` header, or null. */
function cookieValue(request: Request): string | null {
  const header = request.headers.get("cookie");
  if (header === null) return null;
  for (const part of header.split(";")) {
    const at = part.indexOf("=");
    if (at === -1) continue;
    if (part.slice(0, at).trim() === PASS_COOKIE) return part.slice(at + 1).trim();
  }
  return null;
}

/** The id of the request's valid pass, or null: no secret set means no pass is honoured. */
export function readPass(request: Request, nowSeconds = Date.now() / 1000): string | null {
  const secret = passSecret();
  if (secret === null) return null;
  const value = cookieValue(request);
  return value === null ? null : readPassValue(value, nowSeconds, secret);
}

/** The `Set-Cookie` line that gives a pass to the browser. */
export function passCookie(value: string): string {
  return `${PASS_COOKIE}=${value}; Max-Age=${PASS_TTL_SECONDS}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}
