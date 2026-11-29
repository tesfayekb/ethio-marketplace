/**
 * INC-421 — THE 5xx BODY PASS-THROUGH CONTRACT.
 *
 * `normalizeCatastrophicSsrResponse` must read a 5xx JSON body to recognise
 * h3's swallowed-error shape, and reading a CLONE left the ORIGINAL body
 * disturbed — the wire answer went out with `Content-Length: 0` and every
 * route's 5xx answer reached the client empty (AT-58's refused commit lost
 * its forwarded message). These tests pin the fix: a 5xx JSON answer that
 * is not the swallowed shape passes through byte for byte, and the swallowed
 * shape still becomes the error page.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

const handler = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@tanstack/react-start/server-entry", () => ({ default: handler }));

import server, { normalizeCatastrophicSsrResponse } from "./server";

const REQUEST = new Request("https://example.test/api/example");

/** Fix E — a line written inside a request starts with `[req <id>]`; the call's rest, after it. */
const REQUEST_PREFIX = /^\[req [0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\]$/;
function afterPrefix(call: unknown[]): unknown[] {
  expect(String(call[0])).toMatch(REQUEST_PREFIX);
  return call.slice(1);
}

afterEach(() => vi.restoreAllMocks());

describe("abandoned requests (INC-871)", () => {
  function request(aborted: boolean) {
    const controller = new AbortController();
    const value = new Request("https://example.test/api/example?private=query", {
      signal: controller.signal,
    });
    if (aborted) controller.abort();
    return value;
  }

  it("ABT-1 an abandoned handler throw logs only client-aborted and answers empty 499", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    handler.fetch.mockRejectedValueOnce(new Error("live failure control"));
    const out = await server.fetch(request(true), {}, {});
    expect(out.status).toBe(499);
    expect(await out.text()).toBe("");
    expect(log.mock.calls.map(afterPrefix)).toEqual([["[client-aborted]", "GET", "/api/example"]]);
  });

  it("ABT-2 the same throw on a live request logs ssr-error and renders 500", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const failure = new Error("live failure control");
    handler.fetch.mockRejectedValueOnce(failure);
    const out = await server.fetch(request(false), {}, {});
    expect(out.status).toBe(500);
    expect(out.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(await out.text()).toContain("<");
    expect(afterPrefix(log.mock.calls[0] ?? [])[0]).toBe("[ssr-error]");
    expect(afterPrefix(log.mock.calls[1] ?? [])).toEqual([failure]);
    expect(log.mock.calls.some((line) => afterPrefix(line)[0] === "[client-aborted]")).toBe(false);
  });

  it("ABT-3 an abandoned swallowed HTTPError answers the same empty 499", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const swallowed = new Response(JSON.stringify({ unhandled: true, message: "HTTPError" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
    const out = await normalizeCatastrophicSsrResponse(request(true), swallowed);
    expect(out.status).toBe(499);
    expect(await out.text()).toBe("");
    expect(log.mock.calls).toEqual([["[client-aborted]", "GET", "/api/example"]]);
  });
});

describe("clientAborted (INC-871 part 2)", () => {
  it("ABT-4 a live request answers null and logs nothing", async () => {
    const { clientAborted } = await import("@/server/answer");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(clientAborted(new Request("https://example.test/api/example"))).toBeNull();
    expect(log).not.toHaveBeenCalled();
  });

  it("ABT-5 an aborted request answers 499 with an empty body", async () => {
    const { clientAborted } = await import("@/server/answer");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const controller = new AbortController();
    controller.abort();
    const out = clientAborted(
      new Request("https://example.test/api/example", { signal: controller.signal }),
    );
    expect(out?.status).toBe(499);
    expect(await out?.text()).toBe("");
  });
});

describe("normalizeCatastrophicSsrResponse (INC-421)", () => {
  it("passes a 5xx JSON answer through with its body byte for byte", async () => {
    const body = JSON.stringify({
      error: "server error",
      message: 'duplicate key value violates unique constraint "rank_unique"',
      detail: "Key (category_id, card_rank)=(…, 3) already exists.",
    });
    const original = new Response(body, {
      status: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });

    const out = await normalizeCatastrophicSsrResponse(REQUEST, original);

    expect(out.status).toBe(500);
    expect(out.headers.get("content-type")).toBe("application/json");
    expect(out.headers.get("cache-control")).toBe("no-store");
    expect(await out.text()).toBe(body);
  });

  it("still turns h3's swallowed-error shape into the error page", async () => {
    const swallowed = new Response(JSON.stringify({ unhandled: true, message: "HTTPError" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });

    const out = await normalizeCatastrophicSsrResponse(REQUEST, swallowed);

    expect(out.status).toBe(500);
    expect(out.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(await out.text()).toContain("<");
  });

  it("leaves non-JSON 5xx and sub-500 answers untouched", async () => {
    const html = new Response("<h1>oops</h1>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    });
    expect(await normalizeCatastrophicSsrResponse(REQUEST, html)).toBe(html);

    const ok = new Response("{}", {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
    expect(await normalizeCatastrophicSsrResponse(REQUEST, ok)).toBe(ok);
  });
});

describe("the security headers on every answer (cursor bundle C1, fix A)", () => {
  const EVERY_ANSWER_HEADERS = [
    "content-security-policy",
    "permissions-policy",
    "referrer-policy",
    "strict-transport-security",
    "x-content-type-options",
    "x-frame-options",
    "x-request-id",
  ];

  afterEach(() => vi.unstubAllEnvs());

  function carried(out: Response): string[] {
    return EVERY_ANSWER_HEADERS.filter((name) => out.headers.has(name));
  }

  it("SHD-7 the framework's answer carries the headers and the request's id, in the page's own policy", async () => {
    vi.stubEnv("DEV", false);
    handler.fetch.mockResolvedValueOnce(
      new Response("<!doctype html><p>page</p>", {
        headers: { "content-type": "text/html; charset=utf-8" },
      }),
    );
    const out = await server.fetch(REQUEST, {}, {});

    expect(carried(out)).toEqual(EVERY_ANSWER_HEADERS);
    expect(out.headers.get("x-request-id")).toMatch(/^[0-9a-f-]{36}$/);
    const nonce = /'nonce-([^']+)'/.exec(out.headers.get("content-security-policy") ?? "")?.[1];
    expect(nonce).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    expect(await out.text()).toBe("<!doctype html><p>page</p>");

    // each request has its own id and its own nonce
    handler.fetch.mockResolvedValueOnce(
      new Response("<p>again</p>", { headers: { "content-type": "text/html" } }),
    );
    const next = await server.fetch(REQUEST, {}, {});
    expect(next.headers.get("x-request-id")).not.toBe(out.headers.get("x-request-id"));
    expect(next.headers.get("content-security-policy")).not.toBe(
      out.headers.get("content-security-policy"),
    );
  });

  it("SHD-8 the error page, the abandoned request's 499 and a route's JSON answer carry them too", async () => {
    vi.stubEnv("DEV", false);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    handler.fetch.mockRejectedValueOnce(new Error("live failure control"));
    const errorPage = await server.fetch(REQUEST, {}, {});
    expect(errorPage.status).toBe(500);
    expect(carried(errorPage)).toEqual(EVERY_ANSWER_HEADERS);
    expect(errorPage.headers.get("content-security-policy")).toContain("script-src 'self' 'nonce-");

    const controller = new AbortController();
    controller.abort();
    handler.fetch.mockRejectedValueOnce(new Error("live failure control"));
    const gone = await server.fetch(
      new Request("https://example.test/api/example", { signal: controller.signal }),
      {},
      {},
    );
    expect(gone.status).toBe(499);
    expect(carried(gone)).toEqual(EVERY_ANSWER_HEADERS);

    handler.fetch.mockResolvedValueOnce(
      new Response("{}", { headers: { "content-type": "application/json" } }),
    );
    const json = await server.fetch(REQUEST, {}, {});
    expect(json.headers.get("content-security-policy")).toBe(
      "default-src 'none'; frame-ancestors 'none'",
    );
    expect(json.headers.get("x-request-id")).toMatch(/^[0-9a-f-]{36}$/);
  });
});
