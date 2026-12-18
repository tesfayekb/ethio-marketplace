import { createHmac, randomBytes } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  LINK_TTL_SECONDS,
  linkExpiry,
  linkSecret,
  makeLinkToken,
  readLinkToken,
  type LinkClaims,
} from "./link-token";

/**
 * Stage 3 a2 (contract 12) — THE OFF LINK'S TOKEN. Every secret is made at run time; the claims
 * are scratch values. A token that was not made here reads as null, whatever way it was altered.
 */
const NOW = 1_800_000_000;
const CLAIMS: LinkClaims = {
  user: "00000000-0000-4000-8000-0000000000a1",
  event: "listing.held",
  channel: "email",
};

const secretOf = () => randomBytes(24).toString("hex");

/** A token signed correctly over an arbitrary payload text, to prove the shape is judged too. */
function signedPayload(text: string, secret: string): string {
  const payload = Buffer.from(text, "utf8");
  const mac = createHmac("sha256", secret).update(payload).digest();
  return `${payload.toString("base64url")}.${mac.toString("base64url")}`;
}

describe("the off link's token (Stage 3 a2)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("MSD-3a a made token reads back as its person, event and channel", () => {
    const secret = secretOf();
    const token = makeLinkToken(CLAIMS, NOW + 100, secret);
    expect(readLinkToken(token, secret, NOW)).toEqual(CLAIMS);
    // The token is two url-safe parts and carries no address.
    expect(token).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    expect(Buffer.from(token.split(".")[0] ?? "", "base64url").toString("utf8")).toBe(
      JSON.stringify({ u: CLAIMS.user, e: CLAIMS.event, c: CLAIMS.channel, x: NOW + 100 }),
    );
  });

  it("MSD-3b an altered payload, an altered mac and a token made with another secret read null", () => {
    const secret = secretOf();
    const token = makeLinkToken(CLAIMS, NOW + 100, secret);
    const [payload = "", mac = ""] = token.split(".");
    const other = Buffer.from(
      JSON.stringify({ u: CLAIMS.user, e: "listing.refused", c: CLAIMS.channel, x: NOW + 100 }),
    ).toString("base64url");
    expect(readLinkToken(`${other}.${mac}`, secret, NOW)).toBeNull();
    // The first character holds six data bits; the last holds two padding bits a decoder ignores.
    const flipped = `${mac.startsWith("A") ? "B" : "A"}${mac.slice(1)}`;
    expect(readLinkToken(`${payload}.${flipped}`, secret, NOW)).toBeNull();
    expect(readLinkToken(`${payload}.`, secret, NOW)).toBeNull();
    expect(readLinkToken(token, secretOf(), NOW)).toBeNull();
  });

  it("MSD-3c a past expiry reads null, and the second the link stops is the first it is refused", () => {
    const secret = secretOf();
    expect(readLinkToken(makeLinkToken(CLAIMS, NOW + 1, secret), secret, NOW)).toEqual(CLAIMS);
    expect(readLinkToken(makeLinkToken(CLAIMS, NOW, secret), secret, NOW)).toBeNull();
    expect(readLinkToken(makeLinkToken(CLAIMS, NOW - 1, secret), secret, NOW)).toBeNull();
  });

  it("MSD-3d a bad form reads null: empty, one part, three parts, foreign characters, too long", () => {
    const secret = secretOf();
    const token = makeLinkToken(CLAIMS, NOW + 100, secret);
    for (const bad of [
      "",
      ".",
      "abc",
      `${token}.${token}`,
      `${token} `,
      `${token}%`,
      `${token.split(".")[0]}+/.${token.split(".")[1]}`,
      `${"A".repeat(601)}`,
    ]) {
      expect(readLinkToken(bad, secret, NOW), bad.slice(0, 20)).toBeNull();
    }
  });

  it("MSD-3e a payload signed correctly but out of shape reads null", () => {
    const secret = secretOf();
    const good = { u: CLAIMS.user, e: CLAIMS.event, c: CLAIMS.channel, x: NOW + 100 };
    expect(readLinkToken(signedPayload(JSON.stringify(good), secret), secret, NOW)).toEqual(CLAIMS);
    for (const bad of [
      "not json",
      "null",
      "[]",
      JSON.stringify({ ...good, extra: 1 }),
      JSON.stringify({ ...good, u: "not-a-uuid" }),
      JSON.stringify({ ...good, e: "Listing Held" }),
      JSON.stringify({ ...good, e: "" }),
      JSON.stringify({ ...good, c: "EMAIL" }),
      JSON.stringify({ ...good, x: "soon" }),
      JSON.stringify({ ...good, x: 1.5 }),
      JSON.stringify({ u: good.u, e: good.e, c: good.c }),
    ]) {
      expect(readLinkToken(signedPayload(bad, secret), secret, NOW), bad).toBeNull();
    }
  });

  it("MSD-3f no secret reads null, and the secret is the environment's, else the E2E build's own, else none", () => {
    const secret = secretOf();
    const token = makeLinkToken(CLAIMS, NOW + 100, secret);
    expect(readLinkToken(token, null, NOW)).toBeNull();
    expect(readLinkToken(token, "", NOW)).toBeNull();
    vi.stubEnv("MAIL_LINK_SECRET", "");
    vi.stubEnv("E2E_FAKE_MAIL", "");
    vi.stubEnv("E2E_FAKE_TRANSLATE", "");
    expect(linkSecret()).toBeNull();
    vi.stubEnv("E2E_FAKE_MAIL", "1");
    expect(linkSecret()).not.toBeNull();
    vi.stubEnv("MAIL_LINK_SECRET", `  ${secret}  `);
    expect(linkSecret()).toBe(secret);
  });

  it("MSD-3g a link made for a notice expires sixty days after the notice was written", () => {
    expect(LINK_TTL_SECONDS).toBe(60 * 86400);
    expect(linkExpiry(NOW)).toBe(NOW + LINK_TTL_SECONDS);
    expect(linkExpiry(NOW + 0.9)).toBe(NOW + LINK_TTL_SECONDS);
  });
});
