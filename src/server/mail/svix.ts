import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { E2E_WEBHOOK_SECRET, mailStandIn } from "@/server/mail/stand-in";

/**
 * Stage 3 a2 (DEC-700, contract 11) — THE PROVIDER'S REPORT CHECK. The provider signs each delivery
 * report with the Svix scheme (https://docs.svix.com/receiving/verifying-payloads/how-manual, read
 * 17 Dec 2026): the headers `svix-id`, `svix-timestamp` and `svix-signature`; the signed content is
 * `<id>.<timestamp>.<raw body>`; the key is the base64 decoding of the secret after its `whsec_`
 * prefix; HMAC-SHA256, base64; the signature header is a space-separated list of `v1,<base64>`
 * values and any one may match. The timestamp must sit within five minutes of now either way.
 *
 * A pure function over the raw body BEFORE anything is parsed, read or written. It always computes
 * and compares, so a missing header or secret costs the same work; every value is compared as the
 * SHA-256 digest of both strings with `timingSafeEqual`, so neither a length nor a byte leaks, and
 * every listed signature is compared (no early exit). The secret, the signatures and the body are
 * never returned or logged: the refusal is a reason word the route logs by name.
 */
export const SVIX_WINDOW_SECONDS = 300;

export type SvixRefusal = "secret_missing" | "headers" | "stale" | "bad_signature";
export type SvixVerdict = { ok: true } | { ok: false; reason: SvixRefusal };

const SECRET_PREFIX = "whsec_";
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

/** The secret the route verifies with: the environment's, else the E2E build's own test value. */
export function webhookSecret(): string | undefined {
  const own = (process.env["RESEND_WEBHOOK_SECRET"] ?? "").trim();
  if (own !== "") return own;
  return mailStandIn() ? E2E_WEBHOOK_SECRET : undefined;
}

const digest = (text: string): Buffer => createHash("sha256").update(text, "utf8").digest();

/** The key's bytes, or null when the secret is not `whsec_<base64>` with a body. */
function keyOf(secret: string): Buffer | null {
  if (!secret.startsWith(SECRET_PREFIX)) return null;
  const encoded = secret.slice(SECRET_PREFIX.length);
  if (encoded === "" || !BASE64.test(encoded)) return null;
  const key = Buffer.from(encoded, "base64");
  return key.length === 0 ? null : key;
}

export function verifySvix(
  secret: string | undefined,
  headers: Pick<Headers, "get">,
  rawBody: string,
  nowSeconds: number,
): SvixVerdict {
  const key = keyOf((secret ?? "").trim());
  const id = headers.get("svix-id") ?? "";
  const timestampText = headers.get("svix-timestamp") ?? "";
  const given = headers.get("svix-signature") ?? "";
  const timestamp = /^\d{1,12}$/.test(timestampText) ? Number(timestampText) : -1;
  const headersOk = id !== "" && id.length <= 256 && timestamp >= 0 && given !== "";

  // Always compute and compare, so a missing key, header or signature costs the same work.
  const expected = createHmac("sha256", key ?? Buffer.from("missing"))
    .update(`${id}.${timestampText}.${rawBody}`, "utf8")
    .digest("base64");
  const expectedDigest = digest(expected);
  let matched = false;
  for (const entry of given.split(" ")) {
    const comma = entry.indexOf(",");
    const version = comma < 0 ? "" : entry.slice(0, comma);
    const signature = comma < 0 ? "" : entry.slice(comma + 1);
    const same = timingSafeEqual(expectedDigest, digest(signature));
    if (version === "v1" && same) matched = true;
  }

  if (key === null) return { ok: false, reason: "secret_missing" };
  if (!headersOk) return { ok: false, reason: "headers" };
  if (!matched) return { ok: false, reason: "bad_signature" };
  if (Math.abs(nowSeconds - timestamp) > SVIX_WINDOW_SECONDS) return { ok: false, reason: "stale" };
  return { ok: true };
}
