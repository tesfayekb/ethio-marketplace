import { createHmac, randomBytes } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

const flags = vi.hoisted(() => ({ e2e: false }));
vi.mock("@/lib/env-flags", () => ({
  get isE2E() {
    return flags.e2e;
  },
}));

import {
  PASS_COOKIE,
  PASS_TTL_SECONDS,
  makePass,
  passCookie,
  passSecret,
  readPass,
  readPassValue,
} from "./visitor-pass";

/** Rule 50: a secret of a test is random, never a literal shaped like one. */
const SECRET = randomBytes(32).toString("hex");
const NOW = 1_800_000_000;

function signed(payload: unknown, secret = SECRET): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8");
  const mac = createHmac("sha256", secret).update(body).digest();
  return `${body.toString("base64url")}.${mac.toString("base64url")}`;
}

function withCookie(value: string): Request {
  return new Request("https://ethio.com/api/search", { headers: { cookie: value } });
}

afterEach(() => {
  vi.unstubAllEnvs();
  flags.e2e = false;
});

describe("the visitor's pass (Stage 5 R5T, DEC-880)", () => {
  it("VPS-1 a pass made now is read back as its own id until it expires, and never after", () => {
    const pass = makePass(NOW, SECRET);
    expect(pass.id).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(readPassValue(pass.value, NOW, SECRET)).toBe(pass.id);
    expect(readPassValue(pass.value, NOW + PASS_TTL_SECONDS - 1, SECRET)).toBe(pass.id);
    expect(readPassValue(pass.value, NOW + PASS_TTL_SECONDS, SECRET)).toBeNull();
  });

  it("VPS-2 two passes never share an id", () => {
    expect(makePass(NOW, SECRET).id).not.toBe(makePass(NOW, SECRET).id);
  });

  it("VPS-3 another secret, a changed payload and a changed mac are refused alike", () => {
    const pass = makePass(NOW, SECRET);
    const [body, mac] = pass.value.split(".") as [string, string];
    expect(readPassValue(pass.value, NOW, randomBytes(32).toString("hex"))).toBeNull();
    const forged = Buffer.from(
      JSON.stringify({ v: 1, i: pass.id, x: NOW + 10 * PASS_TTL_SECONDS }),
      "utf8",
    ).toString("base64url");
    expect(readPassValue(`${forged}.${mac}`, NOW, SECRET)).toBeNull();
    // the first character carries six whole bits of the mac, so another one is always another mac
    const changed = `${mac.startsWith("A") ? "B" : "A"}${mac.slice(1)}`;
    expect(readPassValue(`${body}.${changed}`, NOW, SECRET)).toBeNull();
  });

  it("VPS-4 a value out of form or out of shape is refused, even with a true mac", () => {
    const bad = [
      "",
      "one-part",
      "a.b.c",
      "not base64!.x",
      `${"a".repeat(400)}.b`,
      signed("text"),
      signed({ v: 2, i: "a".repeat(22), x: NOW + 60 }),
      signed({ v: 1, i: "short", x: NOW + 60 }),
      signed({ v: 1, i: "a".repeat(22), x: "soon" }),
      signed({ v: 1, i: "a".repeat(22), x: NOW + 0.5 }),
    ];
    for (const value of bad) expect(readPassValue(value, NOW, SECRET), value).toBeNull();
    expect(readPassValue(signed({ v: 1, i: "a".repeat(22), x: NOW + 60 }), NOW, SECRET)).toBe(
      "a".repeat(22),
    );
  });

  it("VPS-5 the request's pass is read from its own cookie among others; no secret means no pass", () => {
    vi.stubEnv("VISITOR_PASS_SECRET", SECRET);
    const pass = makePass(NOW, SECRET);
    expect(readPass(withCookie(`lang=am; ${PASS_COOKIE}=${pass.value}; area=3`), NOW)).toBe(
      pass.id,
    );
    expect(readPass(withCookie(`pass=${pass.value}`), NOW)).toBeNull();
    expect(readPass(new Request("https://ethio.com/api/search"), NOW)).toBeNull();
    vi.stubEnv("VISITOR_PASS_SECRET", "  ");
    expect(passSecret()).toBeNull();
    expect(readPass(withCookie(`${PASS_COOKIE}=${pass.value}`), NOW)).toBeNull();
  });

  it("VPS-7 the E2E build has a secret of its own; the environment's comes first; a normal build has none", () => {
    expect(passSecret()).toBeNull();
    flags.e2e = true;
    expect(passSecret()).toBe("e2e-visitor-pass-secret");
    vi.stubEnv("VISITOR_PASS_SECRET", " set ");
    expect(passSecret()).toBe("set");
  });

  it("VPS-6 the cookie is the host's own, kept from scripts, sent on a secure line, for a day", () => {
    expect(passCookie("value")).toBe(
      "__Host-pass=value; Max-Age=86400; Path=/; HttpOnly; Secure; SameSite=Lax",
    );
  });
});
