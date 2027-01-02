import { randomBytes } from "node:crypto";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  standIn: false,
  calls: [] as { url: string; init: RequestInit; opts: { timeoutMs: number; label: string } }[],
  answer: (() => new Response("{}")) as () => Response | Promise<Response>,
}));
vi.mock("@/server/stand-in", () => ({ standInMode: () => state.standIn }));
vi.mock("@/lib/env-flags", () => ({ isE2E: false }));
vi.mock("@/server/upstream", () => ({
  upstream: async (url: string, init: RequestInit, opts: { timeoutMs: number; label: string }) => {
    state.calls.push({ url, init, opts });
    return state.answer();
  },
}));

const { drawsRobotCheck, robotCheck, verifyRobotToken } = await import("./robot-check.server");

/** Rule 50: a secret of a test is random, never a literal shaped like one. */
const TURNSTILE_SECRET = randomBytes(32).toString("hex");
const PASS_SECRET = randomBytes(32).toString("hex");

function on(): void {
  vi.stubEnv("TURNSTILE_SITE_KEY", "site-key");
  vi.stubEnv("TURNSTILE_SECRET_KEY", TURNSTILE_SECRET);
  vi.stubEnv("VISITOR_PASS_SECRET", PASS_SECRET);
}

beforeEach(() => {
  state.standIn = false;
  state.calls = [];
  state.answer = () => new Response(JSON.stringify({ success: true }));
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the one robot check (Stage 5 R5T, DEC-880)", () => {
  it("RBK-1 the check is on only with its three values; with one missing it is off and asks nobody", async () => {
    on();
    expect(robotCheck()).toEqual({ siteKey: "site-key" });
    for (const missing of ["TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY", "VISITOR_PASS_SECRET"]) {
      on();
      vi.stubEnv(missing, "");
      expect(robotCheck(), missing).toBeNull();
      expect(await verifyRobotToken("token"), missing).toBe("off");
    }
    expect(state.calls).toEqual([]);
  });

  it("RBK-2 a token is asked of Turnstile once, with the secret in the body, under a deadline", async () => {
    on();
    expect(await verifyRobotToken("the token")).toBe("passed");
    expect(state.calls).toHaveLength(1);
    const [call] = state.calls;
    expect(call?.url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    expect(call?.init.method).toBe("POST");
    expect(call?.init.body).toBe(`secret=${TURNSTILE_SECRET}&response=the+token`);
    expect(call?.opts).toEqual({ timeoutMs: 5000, label: "turnstile siteverify" });
  });

  it("RBK-3 a token Turnstile refuses fails, whatever else its answer says", async () => {
    on();
    state.answer = () =>
      new Response(JSON.stringify({ success: false, "error-codes": ["timeout-or-duplicate"] }));
    expect(await verifyRobotToken("token")).toBe("failed");
  });

  it("RBK-4 a failed call and an answer out of shape throw: neither is a pass nor a refusal", async () => {
    on();
    state.answer = () => new Response("down", { status: 502 });
    await expect(verifyRobotToken("token")).rejects.toThrow("turnstile siteverify 502");
    state.answer = () => new Response(JSON.stringify({ success: "yes" }));
    await expect(verifyRobotToken("token")).rejects.toThrow("out of shape");
    state.answer = () => {
      throw new Error("upstream turnstile siteverify timed out after 5000ms");
    };
    await expect(verifyRobotToken("token")).rejects.toThrow("timed out");
  });

  it("RBK-5 the stand-in passes its one token, calls nobody, and needs only the pass's secret", async () => {
    state.standIn = true;
    expect(robotCheck()).toBeNull();
    vi.stubEnv("VISITOR_PASS_SECRET", PASS_SECRET);
    expect(robotCheck()).toEqual({ siteKey: "1x00000000000000000000AA" });
    expect(await verifyRobotToken("e2e-pass")).toBe("passed");
    expect(await verifyRobotToken("anything else")).toBe("failed");
    expect(state.calls).toEqual([]);
  });

  it("RBK-6 a screen says it draws the box with one header value and no other", () => {
    const at = (headers: Record<string, string>) => new Request("https://ethio.com/x", { headers });
    expect(drawsRobotCheck(at({ "x-robot-check": "1" }))).toBe(true);
    expect(drawsRobotCheck(at({ "x-robot-check": "true" }))).toBe(false);
    expect(drawsRobotCheck(at({}))).toBe(false);
  });
});
