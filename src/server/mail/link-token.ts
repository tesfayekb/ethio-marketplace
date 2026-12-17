import { createHmac, timingSafeEqual } from "node:crypto";

import { UUID_RE } from "@/lib/uuid";
import { E2E_LINK_SECRET, mailStandIn } from "@/server/mail/stand-in";

/**
 * Stage 3 a2 (DEC-700, RFC 8058, contract 12) — THE OFF LINK'S TOKEN. A mail that may be muted
 * carries one link a person follows without signing in; the token says which person, which event
 * and which channel to switch off, and nothing else. It carries no address.
 *
 *   token   = base64url(payload) "." base64url(mac)
 *   payload = the JSON {"u": <user id>, "e": <event>, "c": <channel>, "x": <expiry, epoch seconds>}
 *   mac     = HMAC-SHA256 of the payload's bytes with `MAIL_LINK_SECRET`
 *
 * `readLinkToken` answers null for a bad form, a bad mac, a payload out of shape and a past expiry
 * alike — one answer, so a caller can say one thing about a link it refuses. The mac is compared in
 * constant time. This file is the only reader of the secret by name.
 */
export const LINK_TTL_SECONDS = 60 * 24 * 60 * 60;
const TOKEN_MAX_CHARS = 600;
const B64URL = /^[A-Za-z0-9_-]+$/;

/** The page a person lands on from the link's GET: the confirm screen (Lovable's next lane). */
export const CONFIRM_PATH = "/notifications/off";
/** The route that acts on the link. */
export const UNSUBSCRIBE_PATH = "/api/public/unsubscribe";

export type LinkClaims = { user: string; event: string; channel: string };

const EVENT = /^[a-z][a-z0-9_.]{0,59}$/;
const CHANNEL = /^[a-z][a-z0-9_]{0,39}$/;

/** The secret: the environment's, else the E2E build's own test value, else none. */
export function linkSecret(): string | null {
  const own = (process.env["MAIL_LINK_SECRET"] ?? "").trim();
  if (own !== "") return own;
  return mailStandIn() ? E2E_LINK_SECRET : null;
}

/** The expiry of a link made for a notice written at `fromSeconds`: 60 days on. */
export function linkExpiry(fromSeconds: number): number {
  return Math.floor(fromSeconds) + LINK_TTL_SECONDS;
}

function macOf(payload: Buffer, secret: string): Buffer {
  return createHmac("sha256", secret).update(payload).digest();
}

export function makeLinkToken(claims: LinkClaims, expires: number, secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: claims.user, e: claims.event, c: claims.channel, x: expires }),
    "utf8",
  );
  return `${payload.toString("base64url")}.${macOf(payload, secret).toString("base64url")}`;
}

function shapeOf(value: unknown): (LinkClaims & { expires: number }) | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  if (keys.join(",") !== "c,e,u,x") return null;
  const { u, e, c, x } = record;
  if (typeof u !== "string" || !UUID_RE.test(u)) return null;
  if (typeof e !== "string" || !EVENT.test(e)) return null;
  if (typeof c !== "string" || !CHANNEL.test(c)) return null;
  if (typeof x !== "number" || !Number.isInteger(x)) return null;
  return { user: u, event: e, channel: c, expires: x };
}

/** The person, event and channel the token names, or null for anything this file did not make. */
export function readLinkToken(
  token: string,
  secret: string | null,
  nowSeconds: number,
): LinkClaims | null {
  if (secret === null || secret === "") return null;
  if (token.length === 0 || token.length > TOKEN_MAX_CHARS) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, encodedMac] = parts;
  if (encodedPayload === undefined || encodedMac === undefined) return null;
  if (!B64URL.test(encodedPayload) || !B64URL.test(encodedMac)) return null;
  const payload = Buffer.from(encodedPayload, "base64url");
  const given = Buffer.from(encodedMac, "base64url");
  const expected = macOf(payload, secret);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(payload.toString("utf8"));
  } catch {
    return null;
  }
  const claims = shapeOf(parsed);
  if (claims === null || claims.expires <= nowSeconds) return null;
  return { user: claims.user, event: claims.event, channel: claims.channel };
}
