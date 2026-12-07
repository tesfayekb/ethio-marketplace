/**
 * Cursor bundle C1, fix E — ONE SERVER LOG LINE, WITH A REQUEST ID (RQS-1 → RQS-4). The writer
 * (src/server/log.ts) puts `[req <id>]` before what a caller wrote while a request is answered
 * and writes the line exactly as today outside one; the scope (src/server/request-scope.ts) keeps
 * each request's id apart from every other request's.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { log } from "@/server/log";
import { currentRequestId, runInRequestScope } from "@/server/request-scope";
import { logRouteError } from "@/server/supabase/user-client";

afterEach(() => vi.restoreAllMocks());

describe("the request's scope and the one writer (fix E)", () => {
  it("RQS-1 inside a scope each level puts the prefix first and leaves the rest as written; outside none", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const failure = new Error("boom");

    log.error("outside", 1);
    log.warn("[slow-rpc]", "feed_page", 5001);
    log.info("outside info");
    expect(error.mock.calls).toEqual([["outside", 1]]);
    expect(warn.mock.calls).toEqual([["[slow-rpc]", "feed_page", 5001]]);
    expect(info.mock.calls).toEqual([["outside info"]]);

    error.mockClear();
    warn.mockClear();
    info.mockClear();
    runInRequestScope({ id: "req-one", nonce: "n", after: null }, () => {
      log.error("[ssr-error]", "/x", failure);
      log.warn("[slow-rpc]", "feed_page", 5001);
      log.info("[ad-view] listingNotFound");
    });
    expect(error.mock.calls).toEqual([["[req req-one]", "[ssr-error]", "/x", failure]]);
    expect(warn.mock.calls).toEqual([["[req req-one]", "[slow-rpc]", "feed_page", 5001]]);
    expect(info.mock.calls).toEqual([["[req req-one]", "[ad-view] listingNotFound"]]);
  });

  it("RQS-2 two requests at once keep their own ids across awaits", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const answer = (id: string, waitMs: number) =>
      runInRequestScope({ id, nonce: "n", after: null }, async () => {
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        log.error("[ssr-error]", id);
        return currentRequestId();
      });

    const [first, second] = await Promise.all([answer("slow", 20), answer("fast", 1)]);

    expect([first, second]).toEqual(["slow", "fast"]);
    expect(error.mock.calls).toEqual([
      ["[req fast]", "[ssr-error]", "fast"],
      ["[req slow]", "[ssr-error]", "slow"],
    ]);
    expect(currentRequestId()).toBeNull();
  });

  it("RQS-3 a line written after its request's function returned (a streamed body) keeps the id", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const stream = runInRequestScope({ id: "streamed", nonce: "n", after: null }, () => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          log.error("[first-screen] late line");
          resolve();
        }, 5);
      });
    });
    expect(error).not.toHaveBeenCalled();
    await stream;
    expect(error.mock.calls).toEqual([["[req streamed]", "[first-screen] late line"]]);
  });

  it("RQS-4 logRouteError writes its one line through the writer", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);

    logRouteError("/api/example", "no message of its own");
    runInRequestScope({ id: "route", nonce: "n", after: null }, () =>
      logRouteError("/api/example", "no message of its own"),
    );

    const [outside, inside] = error.mock.calls;
    expect(outside?.slice(0, 2)).toEqual(["[ssr-error]", "/api/example"]);
    expect(inside?.[0]).toBe("[req route]");
    expect(inside?.slice(1)).toEqual(outside);
  });
});
