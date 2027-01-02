import { beforeEach, describe, expect, it, vi } from "vitest";

import { DIALS } from "@/lib/dials";

const state = vi.hoisted(() => ({
  spent: [] as { action: string; key: string }[],
  allowed: true,
  resetsAt: null as string | null,
  visitor: { key: "hashed:203.0.113.9", pass: false },
  scopes: [] as (string | undefined)[],
  check: { siteKey: "site-key" } as { siteKey: string } | null,
}));
vi.mock("@/server/dials", () => ({
  spend: async (dial: { action: string }, key: string) => {
    state.spent.push({ action: dial.action, key });
    return { allowed: state.allowed, resetsAt: state.resetsAt, remaining: 0 };
  },
}));
vi.mock("@/server/visitor-key", () => ({
  visitorKey: (_request: Request, scope?: string) => {
    state.scopes.push(scope);
    return state.visitor;
  },
}));
vi.mock("@/server/robot-check.server", () => ({
  robotCheck: () => state.check,
  drawsRobotCheck: (request: Request) => request.headers.get("x-robot-check") === "1",
}));

const { spendVisitor, visitorRefusal } = await import("./visitor-spend");

const draws = new Request("https://ethio.com/api/search", { headers: { "x-robot-check": "1" } });
const plain = new Request("https://ethio.com/api/search");

beforeEach(() => {
  state.spent = [];
  state.scopes = [];
  state.allowed = true;
  state.resetsAt = null;
  state.visitor = { key: "hashed:203.0.113.9", pass: false };
  state.check = { siteKey: "site-key" };
});

describe("the visitor's spend (Stage 5 R5T, DEC-880)", () => {
  it("VSP-1 the dial is spent once under the visitor's key, with the scope the site names", async () => {
    const verdict = await spendVisitor(draws, DIALS.findAddress, { scope: "typing" });
    expect(state.spent).toEqual([{ action: "find:address", key: "hashed:203.0.113.9" }]);
    expect(state.scopes).toEqual(["typing"]);
    expect(verdict).toMatchObject({ allowed: true, challenge: null });
  });

  it("VSP-2 over the limit the robot check is asked only when all four hold: the site says so, no pass, the screen draws the box, the check is on", async () => {
    state.allowed = false;
    const ask = async (request: Request, challenge?: boolean) =>
      (await spendVisitor(request, DIALS.findAddress, { challenge })).challenge;
    expect(await ask(draws, true)).toEqual({ siteKey: "site-key" });
    expect(await ask(draws, false)).toBeNull();
    expect(await ask(draws)).toBeNull();
    expect(await ask(plain, true)).toBeNull();
    state.check = null;
    expect(await ask(draws, true)).toBeNull();
    state.check = { siteKey: "site-key" };
    state.visitor = { key: "pass:abc", pass: true };
    expect(await ask(draws, true)).toBeNull();
  });

  it("VSP-3 an allowed spend never asks", async () => {
    expect(
      (await spendVisitor(draws, DIALS.findAddress, { challenge: true })).challenge,
    ).toBeNull();
  });

  it("VSP-4 the refusal is 429: robotCheck with the site key when asked, else rateLimited; both name the reset when one is known", async () => {
    const asked = visitorRefusal({
      allowed: false,
      remaining: 0,
      resetsAt: "2026-12-31T12:00:00Z",
      challenge: { siteKey: "site-key" },
    });
    expect(asked.status).toBe(429);
    expect(await asked.json()).toEqual({
      error: "robotCheck",
      resetsAt: "2026-12-31T12:00:00Z",
      siteKey: "site-key",
    });
    expect(asked.headers.get("cache-control")).toBe("no-store");
    const refused = visitorRefusal({
      allowed: false,
      remaining: 0,
      resetsAt: null,
      challenge: null,
    });
    expect(refused.status).toBe(429);
    expect(await refused.json()).toEqual({ error: "rateLimited" });
    const timed = visitorRefusal({
      allowed: false,
      remaining: 0,
      resetsAt: "2026-12-31T12:00:00Z",
      challenge: null,
    });
    expect(await timed.json()).toEqual({ error: "rateLimited", resetsAt: "2026-12-31T12:00:00Z" });
  });
});
