import { createHmac, randomBytes } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SVIX_WINDOW_SECONDS, verifySvix, webhookSecret } from "./svix";

/**
 * Stage 3 a2 (contract 11) — THE PROVIDER'S REPORT CHECK. The first case is the Svix page's own
 * published example (https://docs.svix.com/receiving/verifying-payloads/how-manual, "Example
 * signatures", read 17 Dec 2026); the secret is written in two parts so no whole secret-shaped
 * literal sits in a file (the page's value, rule 50). Every other secret is made at run time.
 */
const EXAMPLE = {
  secret: "whsec_" + "plJ3nmyCDGBKInavdOK15jsl",
  payload: '{"event_type":"ping","data":{"success":true}}',
  id: "msg_loFOjxBNrRLzqYUf",
  timestamp: "1731705121",
  signature: "v1,rAvfW3dJ/X/qxhsaXPOyyCGmRKsaKWcsNccKXlIktD0=",
};

function runtimeSecret(): { secret: string; key: Buffer } {
  const key = randomBytes(24);
  return { secret: `whsec_${key.toString("base64")}`, key };
}

function sign(key: Buffer, id: string, timestamp: string, body: string): string {
  return `v1,${createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64")}`;
}

function headersOf(id: string | null, timestamp: string | null, signature: string | null): Headers {
  const headers = new Headers();
  if (id !== null) headers.set("svix-id", id);
  if (timestamp !== null) headers.set("svix-timestamp", timestamp);
  if (signature !== null) headers.set("svix-signature", signature);
  return headers;
}

const NOW = 1_800_000_000;

describe("the provider's report check (Stage 3 a2)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("MSD-1a the Svix page's published example passes", () => {
    const headers = headersOf(EXAMPLE.id, EXAMPLE.timestamp, EXAMPLE.signature);
    expect(verifySvix(EXAMPLE.secret, headers, EXAMPLE.payload, Number(EXAMPLE.timestamp))).toEqual(
      { ok: true },
    );
  });

  it("MSD-1b the example fails with an altered body, a wrong secret and a wrong id", () => {
    const now = Number(EXAMPLE.timestamp);
    const headers = headersOf(EXAMPLE.id, EXAMPLE.timestamp, EXAMPLE.signature);
    expect(verifySvix(EXAMPLE.secret, headers, `${EXAMPLE.payload} `, now)).toEqual({
      ok: false,
      reason: "bad_signature",
    });
    const other = runtimeSecret().secret;
    expect(verifySvix(other, headers, EXAMPLE.payload, now)).toEqual({
      ok: false,
      reason: "bad_signature",
    });
    const renamed = headersOf("msg_other", EXAMPLE.timestamp, EXAMPLE.signature);
    expect(verifySvix(EXAMPLE.secret, renamed, EXAMPLE.payload, now).ok).toBe(false);
  });

  it("MSD-1c a stale timestamp and a future one past the window fail, the window's edge passes", () => {
    const { secret, key } = runtimeSecret();
    const body = '{"type":"email.delivered"}';
    const at = String(NOW);
    const headers = headersOf("msg_a", at, sign(key, "msg_a", at, body));
    expect(verifySvix(secret, headers, body, NOW + SVIX_WINDOW_SECONDS)).toEqual({ ok: true });
    expect(verifySvix(secret, headers, body, NOW - SVIX_WINDOW_SECONDS)).toEqual({ ok: true });
    expect(verifySvix(secret, headers, body, NOW + SVIX_WINDOW_SECONDS + 1)).toEqual({
      ok: false,
      reason: "stale",
    });
    expect(verifySvix(secret, headers, body, NOW - SVIX_WINDOW_SECONDS - 1)).toEqual({
      ok: false,
      reason: "stale",
    });
  });

  it("MSD-1d a missing header fails, one header at a time, and so does a malformed timestamp", () => {
    const { secret, key } = runtimeSecret();
    const body = "{}";
    const at = String(NOW);
    const good = sign(key, "msg_a", at, body);
    for (const headers of [
      headersOf(null, at, good),
      headersOf("msg_a", null, good),
      headersOf("msg_a", at, null),
      headersOf("msg_a", "yesterday", good),
      headersOf("msg_a", "-5", good),
      headersOf("", at, good),
    ]) {
      expect(verifySvix(secret, headers, body, NOW)).toEqual({ ok: false, reason: "headers" });
    }
  });

  it("MSD-1e a wrong secret fails, and a missing or malformed secret refuses by its own word", () => {
    const { key } = runtimeSecret();
    const body = "{}";
    const at = String(NOW);
    const headers = headersOf("msg_a", at, sign(key, "msg_a", at, body));
    expect(verifySvix(runtimeSecret().secret, headers, body, NOW)).toEqual({
      ok: false,
      reason: "bad_signature",
    });
    for (const secret of [undefined, "", "   ", "whsec_", "no-prefix", "whsec_not base64!"]) {
      expect(verifySvix(secret, headers, body, NOW), String(secret)).toEqual({
        ok: false,
        reason: "secret_missing",
      });
    }
  });

  it("MSD-1f a header with two v1 values passes on the second, and a v2 value or a bare value is no match", () => {
    const { secret, key } = runtimeSecret();
    const body = '{"a":1}';
    const at = String(NOW);
    const good = sign(key, "msg_a", at, body);
    const wrong = sign(randomBytes(24), "msg_a", at, body);
    expect(verifySvix(secret, headersOf("msg_a", at, `${wrong} ${good}`), body, NOW)).toEqual({
      ok: true,
    });
    expect(verifySvix(secret, headersOf("msg_a", at, `${good} ${wrong}`), body, NOW)).toEqual({
      ok: true,
    });
    expect(verifySvix(secret, headersOf("msg_a", at, `${wrong} v2,garbage`), body, NOW).ok).toBe(
      false,
    );
    expect(
      verifySvix(secret, headersOf("msg_a", at, good.replace("v1,", "v2,")), body, NOW).ok,
    ).toBe(false);
    expect(verifySvix(secret, headersOf("msg_a", at, good.slice(3)), body, NOW).ok).toBe(false);
  });

  it("MSD-1g the secret the route reads is the environment's, else the E2E build's own, else none", () => {
    vi.stubEnv("RESEND_WEBHOOK_SECRET", "");
    vi.stubEnv("E2E_FAKE_MAIL", "");
    vi.stubEnv("E2E_FAKE_TRANSLATE", "");
    expect(webhookSecret()).toBeUndefined();
    vi.stubEnv("E2E_FAKE_MAIL", "1");
    const standIn = webhookSecret();
    expect(standIn?.startsWith("whsec_")).toBe(true);
    const own = runtimeSecret().secret;
    vi.stubEnv("RESEND_WEBHOOK_SECRET", `  ${own}  `);
    expect(webhookSecret()).toBe(own);
  });
});
