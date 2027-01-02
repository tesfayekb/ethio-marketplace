import { createHash, randomBytes } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

const flags = vi.hoisted(() => ({ e2e: true }));
vi.mock("@/lib/env-flags", () => ({
  get isE2E() {
    return flags.e2e;
  },
}));

import { addressKey, subjectKey, visitorKey } from "./visitor-key";
import { PASS_COOKIE, makePass } from "./visitor-pass";

/** Rule 50: a secret of a test is random, never a literal shaped like one. */
const SECRET = randomBytes(32).toString("hex");

/** The key of a text: its sha256 in hex, computed here and not by the code under test. */
const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");
const at = (headers: Record<string, string>) =>
  new Request("https://ethio.com/api/search", { headers });

afterEach(() => {
  vi.unstubAllEnvs();
  flags.e2e = true;
});

describe("a visitor's keys (Stage 5 R5T, DEC-880, INC-2049)", () => {
  it("VK-1 the address is the edge's before a forwarded one, and its key is its hash, never itself", () => {
    const request = at({
      "cf-connecting-ip": "192.0.2.4",
      "x-forwarded-for": "198.51.100.8, 10.0.0.1",
    });
    expect(addressKey(request)).toBe(sha256("192.0.2.4"));
    expect(addressKey(request)).not.toContain("192.0.2.4");
  });

  it("VK-2 without the edge's header the first forwarded address is taken; with none, one shared key", () => {
    expect(addressKey(at({ "x-forwarded-for": "198.51.100.8, 10.0.0.1" }))).toBe(
      sha256("198.51.100.8"),
    );
    expect(addressKey(at({}))).toBe(sha256("unknown"));
  });

  it("VK-3 a test build's own header gives a test its own address; a normal build never reads it", () => {
    const request = at({ "x-e2e-catalog-find-key": "finder-unit", "x-forwarded-for": "1.2.3.4" });
    expect(addressKey(request)).toBe(sha256("e2e:finder-unit"));
    flags.e2e = false;
    expect(addressKey(request)).toBe(sha256("1.2.3.4"));
  });

  it("VK-4 a scope is part of what is hashed", () => {
    const request = at({ "cf-connecting-ip": "192.0.2.4" });
    expect(addressKey(request, "typing")).toBe(sha256("typing:192.0.2.4"));
  });

  it("VK-5 a visitor without a pass is counted by the address; with a valid pass by the pass alone", () => {
    vi.stubEnv("VISITOR_PASS_SECRET", SECRET);
    const plain = at({ "cf-connecting-ip": "192.0.2.4" });
    expect(visitorKey(plain)).toEqual({ key: sha256("192.0.2.4"), pass: false });
    const pass = makePass(Date.now() / 1000, SECRET);
    const carried = at({ "cf-connecting-ip": "192.0.2.4", cookie: `${PASS_COOKIE}=${pass.value}` });
    expect(visitorKey(carried)).toEqual({ key: sha256(`pass:${pass.id}`), pass: true });
    expect(visitorKey(carried, "typing")).toEqual({
      key: sha256(`typing:pass:${pass.id}`),
      pass: true,
    });
    const forged = at({ "cf-connecting-ip": "192.0.2.4", cookie: `${PASS_COOKIE}=a.b` });
    expect(visitorKey(forged)).toEqual({ key: sha256("192.0.2.4"), pass: false });
  });

  it("VK-6 a subject's key is the hash of its text", () => {
    expect(subjectKey("buyer@example.test")).toBe(sha256("buyer@example.test"));
  });

  it("VK-7 every key made here has the one form a counting door may ask for: 64 hex characters (INC-2016, INC-2061)", () => {
    vi.stubEnv("VISITOR_PASS_SECRET", SECRET);
    const pass = makePass(Date.now() / 1000, SECRET);
    const plain = at({ "cf-connecting-ip": "192.0.2.4" });
    const carried = at({ "cf-connecting-ip": "192.0.2.4", cookie: `${PASS_COOKIE}=${pass.value}` });
    const keys = [
      addressKey(plain),
      addressKey(plain, "typing"),
      visitorKey(plain).key,
      visitorKey(plain, "typing").key,
      visitorKey(carried).key,
      visitorKey(carried, "typing").key,
      subjectKey("buyer@example.test"),
    ];
    for (const key of keys) expect(key).toMatch(/^[a-f0-9]{64}$/);
    expect(new Set(keys).size).toBe(5);
  });
});
