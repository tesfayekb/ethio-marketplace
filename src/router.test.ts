// @vitest-environment jsdom
import { QueryObserver, type QueryClient } from "@tanstack/react-query";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { onUnauthorised } from "@/features/auth/session-end";
import { runInRequestScope } from "@/server/request-scope";

/**
 * F1-7d (INC-1218) — THE QUERY CLIENT'S RETRY RULE (the brief's conformance guard). The client
 * the router hands every route never retries an answer that ended the session — whatever retry
 * a query sets for itself — keeps every other query's own rule, and reports the end to the shell.
 */
vi.mock("./routeTree.gen", () => ({ routeTree: {} }));
vi.mock("@tanstack/react-router", () => ({
  createRouter: (options: { context: { queryClient: QueryClient } }) => ({
    options,
    subscribe: () => () => undefined,
  }),
}));

let client: QueryClient;
beforeAll(async () => {
  const { getRouter } = await import("./router");
  const router: unknown = getRouter();
  const context: unknown = Reflect.get(Reflect.get(Object(router), "options"), "context");
  client = Reflect.get(Object(context), "queryClient");
});

const unauthorised = { message: "notSignedIn", code: "P0D01", details: "", hint: "", status: 401 };

describe("the query client's retry rule", () => {
  it("RTR-1 a read that answered 401 is called once, even with its own retry, and the shell hears it", async () => {
    const heard: Array<string | null> = [];
    const off = onUnauthorised((code) => heard.push(code));
    const queryFn = vi.fn().mockRejectedValue(unauthorised);
    await expect(
      client.fetchQuery({ queryKey: ["rtr-1"], queryFn, retry: 3, retryDelay: 0 }),
    ).rejects.toBe(unauthorised);
    off();
    expect(queryFn).toHaveBeenCalledTimes(1);
    expect(heard).toEqual(["notSignedIn"]);
  });

  it("RTR-2 a stale token's code is not retried either", async () => {
    const stale = { message: "JWT expired", code: "PGRST301", details: "", hint: "" };
    const queryFn = vi.fn().mockRejectedValue(stale);
    await expect(
      client.fetchQuery({ queryKey: ["rtr-2"], queryFn, retry: 2, retryDelay: 0 }),
    ).rejects.toBe(stale);
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it("RTR-3 every other failure keeps the query's own rule: its own count, three when watched, none when fetched", async () => {
    const failed = { message: "boom", status: 500 };
    const own = vi.fn().mockRejectedValue(failed);
    await expect(
      client.fetchQuery({ queryKey: ["rtr-3a"], queryFn: own, retry: 2, retryDelay: 0 }),
    ).rejects.toBe(failed);
    expect(own).toHaveBeenCalledTimes(3);
    const none = vi.fn().mockRejectedValue(failed);
    await expect(
      client.fetchQuery({ queryKey: ["rtr-3b"], queryFn: none, retry: false }),
    ).rejects.toBe(failed);
    expect(none).toHaveBeenCalledTimes(1);
    const fetched = vi.fn().mockRejectedValue(failed);
    await expect(
      client.fetchQuery({ queryKey: ["rtr-3c"], queryFn: fetched, retryDelay: 0 }),
    ).rejects.toBe(failed);
    expect(fetched).toHaveBeenCalledTimes(1);
    const watched = vi.fn().mockRejectedValue(failed);
    const observer = new QueryObserver(client, {
      queryKey: ["rtr-3d"],
      queryFn: watched,
      retryDelay: 0,
    });
    await new Promise<void>((settled) => {
      const off = observer.subscribe((result) => {
        if (result.status !== "error") return;
        off();
        settled();
      });
    });
    expect(watched).toHaveBeenCalledTimes(4);
  });

  it("RTR-4 a write refused with notSignedIn reaches the shell; a write refused otherwise does not", async () => {
    const heard: Array<string | null> = [];
    const off = onUnauthorised((code) => heard.push(code));
    const refuse = (error: unknown) =>
      client
        .getMutationCache()
        .build(client, { mutationFn: () => Promise.reject(error) })
        .execute(undefined)
        .catch(() => undefined);
    await refuse(new Error("notSignedIn"));
    await refuse(new Error("permissionDenied"));
    off();
    expect(heard).toEqual(["notSignedIn"]);
  });
});

describe("the router's nonce (cursor bundle C1, fix A)", () => {
  async function routerOptions(): Promise<unknown> {
    const { getRouter } = await import("./router");
    return Reflect.get(Object(getRouter()), "options");
  }
  const ssrOf = (options: unknown): unknown => Reflect.get(Object(options), "ssr");

  it("SHD-9 on the server the router's option holds the request's nonce; the browser's holds none", async () => {
    try {
      vi.stubEnv("SSR", true);
      const inRequest = await runInRequestScope(
        { id: "request-one", nonce: "nonce-one", after: null },
        routerOptions,
      );
      expect(ssrOf(inRequest)).toEqual({ nonce: "nonce-one" });

      // a server outside a request has no nonce to give
      expect(ssrOf(await routerOptions())).toBeUndefined();

      // the browser build reads its nonce from the page, never from a request scope
      vi.stubEnv("SSR", false);
      const inBrowser = await runInRequestScope(
        { id: "request-two", nonce: "nonce-two", after: null },
        routerOptions,
      );
      expect(ssrOf(inBrowser)).toBeUndefined();
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
