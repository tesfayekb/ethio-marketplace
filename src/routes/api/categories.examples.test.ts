import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { providerError } from "@/test/provider-errors";

/**
 * THE LINES OF EXAMPLES ON defineRoute: the anonymous client mocked, the
 * view's reads counted and the clock faked; no real row.
 */

const state = {
  asked: [] as [string, unknown][],
  answer: { data: null as unknown, error: null as unknown, status: 200 },
  logs: [] as string[],
};

const answerOf = (version: string, label: string) => ({
  version,
  lines: {
    c1: [
      { label_en: label, label_am: null },
      { label_en: "Other one", label_am: "ሌላ" },
    ],
  },
});

vi.mock("@/server/supabase/user-client", () => {
  const routeJson = (body: unknown, status: number) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  return {
    routeJson,
    logRouteError: (path: string, message: unknown) => {
      state.logs.push(`${path} ${String(message)}`);
    },
    anonymousClient: () => ({
      rpc: async (name: string, args?: unknown) => {
        state.asked.push([name, args]);
        return state.answer;
      },
    }),
    userClientFromRequest: async () => ({ supabase: null, userId: null, reason: null }),
    refuseUserClient: () => null,
    consumeRate: async () => ({ allowed: true, resetsAt: null }),
    envDial: (_name: string, fallback: number) => fallback,
    upstreamFailed: (error: { message?: string } | null, status: number) =>
      error !== null && (status === 0 || status >= 502),
    upstreamUnavailable: (path: string, what: string, status: number) => {
      state.logs.push(`${path} ${what}: upstream unavailable (${status})`);
      return routeJson({ error: "upstream unavailable" }, 503);
    },
    doorAnswer: (data: unknown) => data,
  };
});
vi.mock("@/server/visitor-key", () => ({
  addressKey: () => "hashed:203.0.113.9",
  visitorKey: () => ({ key: "hashed:203.0.113.9", pass: false }),
  subjectKey: (text: string) => `hashed:${text}`,
}));

type Get = (args: { request: Request; params: unknown }) => Promise<Response>;

async function loadGet(): Promise<Get> {
  vi.resetModules();
  const { categoryExamplesGet } = await import("./categories.examples");
  return categoryExamplesGet;
}

const call = (get: Get, query = "", headers: Record<string, string> = {}) =>
  get({
    request: new Request(`http://x/api/categories/examples${query}`, { headers }),
    params: {},
  });

beforeEach(() => {
  state.asked = [];
  state.logs = [];
  state.answer = { data: answerOf("v1", "First"), error: null, status: 200 };
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-28T12:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

const later = (ms: number) => vi.setSystemTime(new Date(Date.now() + ms));

describe("categories examples route", () => {
  it("CEX-1 the view's answer is served with the market and its version in the ETag, and a second request inside the hold asks nothing", async () => {
    const get = await loadGet();
    const response = await call(get, "?market=XA");
    expect(response.status).toBe(200);
    expect(response.headers.get("ETag")).toBe('"cat-examples-XA-v1"');
    expect(response.headers.get("Cache-Control")).toBe(
      "public, max-age=60, stale-while-revalidate=300",
    );
    expect(await response.text()).toBe(JSON.stringify(answerOf("v1", "First")));
    later(59_000);
    const again = await call(get, "?market=XA", { "If-None-Match": '"cat-examples-XA-v1"' });
    expect(again.status).toBe(304);
    expect(state.asked).toEqual([["category_examples_view", { p_market: "XA" }]]);
  });

  it("CEX-2 two markets are held apart and a bad market is refused 400 before any read", async () => {
    const get = await loadGet();
    for (const query of ["?market=xa", "?market=XAA", "?market="]) {
      const refused = await call(get, query);
      expect(refused.status, query).toBe(400);
      expect(await refused.json(), query).toEqual({ error: "badShape" });
    }
    expect(state.asked).toEqual([]);
    const body = async (query: string) => (await call(get, query)).text();
    const first = await body("?market=XA");
    state.answer = { data: answerOf("v2", "Second"), error: null, status: 200 };
    const second = await body("?market=XB");
    state.answer = { data: answerOf("v3", "Third"), error: null, status: 200 };
    const every = await body("");
    expect(new Set([first, second, every]).size).toBe(3);
    expect(await body("?market=XA")).toBe(first);
    expect(await body("?market=XB")).toBe(second);
    expect(await body("")).toBe(every);
    expect(state.asked).toEqual([
      ["category_examples_view", { p_market: "XA" }],
      ["category_examples_view", { p_market: "XB" }],
      ["category_examples_view", { p_market: null }],
    ]);
  });

  it("CEX-3 after the hold an unchanged version keeps the held body and a moved one replaces it, each with one read of the view", async () => {
    const get = await loadGet();
    const first = await (await call(get, "?market=XA")).text();
    // The same version with other labels: the held body stays.
    state.answer = { data: answerOf("v1", "Not taken"), error: null, status: 200 };
    later(61_000);
    expect(await (await call(get, "?market=XA")).text()).toBe(first);
    expect(state.asked).toHaveLength(2);
    state.answer = { data: answerOf("v2", "Moved"), error: null, status: 200 };
    later(61_000);
    const moved = await call(get, "?market=XA");
    expect(moved.headers.get("ETag")).toBe('"cat-examples-XA-v2"');
    expect(await moved.text()).toBe(JSON.stringify(answerOf("v2", "Moved")));
    expect(state.asked).toHaveLength(3);
  });

  it("CEX-4 a failed read answers through the failure responder and holds nothing", async () => {
    const get = await loadGet();
    state.answer = { data: null, error: providerError("PGRST000"), status: 503 };
    expect((await call(get, "?market=XA")).status).toBe(503);
    state.answer = { data: null, error: providerError("42501"), status: 400 };
    const failed = await call(get, "?market=XA");
    expect(failed.status).toBe(500);
    expect(((await failed.json()) as { error: string }).error).toBe("server error");
    state.answer = { data: { version: "v1" }, error: null, status: 200 };
    expect((await call(get, "?market=XA")).status).toBe(500);
    state.answer = { data: answerOf("v1", "First"), error: null, status: 200 };
    expect((await call(get, "?market=XA")).status).toBe(200);
    expect(state.asked).toHaveLength(4);
    expect(state.logs.length).toBeGreaterThan(0);
  });
});
