import { beforeEach, describe, expect, it, vi } from "vitest";

import { PROVIDER_ERRORS } from "@/test/provider-errors";

/**
 * Cursor bundle C1, fix F (INC-848) — THE SITEMAP'S TWO ROUTES (SMP-1 → SMP-5), on the
 * categories.test.ts pattern: the anonymous client mocked, the version read and the table reads
 * counted; no real row.
 */

const state = {
  versionCalls: 0,
  tableCalls: 0,
  version: { data: "7" as unknown, error: null as unknown, status: 200 },
  rows: [] as { id: string; slug: string }[],
  tableError: null as { message: string } | null,
  logs: [] as string[],
};

function table() {
  state.tableCalls += 1;
  let paged = false;
  const builder = {
    select: () => builder,
    eq: () => builder,
    order: () => builder,
    limit: () => builder,
    gt: () => {
      paged = true;
      return builder;
    },
    then: (resolve: (value: unknown) => unknown) =>
      resolve(
        state.tableError === null
          ? { data: paged ? [] : state.rows, error: null }
          : { data: null, error: state.tableError, status: 500 },
      ),
  };
  return builder;
}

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
      rpc: async () => {
        state.versionCalls += 1;
        return state.version;
      },
      from: () => table(),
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
vi.mock("@/server/catalog-find.server", () => ({
  clientAddress: () => "203.0.113.9",
  hashAddress: (address: string) => `hashed:${address}`,
}));
vi.mock("@/server/error-reports", () => ({ reportServerFailure: () => undefined }));

type Get = (args: { request: Request; params: unknown }) => Promise<Response>;

/** The route's GET handler, found by shape (no cast): its `options.server.handlers.GET`. */
function handlerOf(route: object): Get {
  const reach = (from: unknown, key: string): unknown =>
    typeof from === "object" && from !== null ? Reflect.get(from, key) : undefined;
  const get = reach(reach(reach(route, "options"), "server"), "handlers");
  const handler = reach(get, "GET");
  if (typeof handler !== "function") throw new Error("the route has no GET handler");
  return async (args) => {
    const answer: unknown = await Reflect.apply(handler, undefined, [args]);
    if (!(answer instanceof Response)) throw new Error("the handler answered no Response");
    return answer;
  };
}

type File = "index" | "pages";

async function loadGet(file: File): Promise<Get> {
  vi.resetModules();
  const { Route } =
    file === "index" ? await import("./sitemap[.]xml") : await import("./sitemaps.pages[.]xml");
  return handlerOf(Route);
}

const ask = (get: Get, url: string, headers: Record<string, string> = {}) =>
  get({ request: new Request(url, { headers }), params: {} });

beforeEach(() => {
  state.versionCalls = 0;
  state.tableCalls = 0;
  state.version = { data: "7", error: null, status: 200 };
  state.rows = [
    { id: "a", slug: "vehicles" },
    { id: "b", slug: "it's<x>" },
  ];
  state.tableError = null;
  state.logs = [];
});

describe("the sitemap routes (INC-848)", () => {
  it("SMP-1 the index names the pages file on the request's own origin, and a repeat with its ETag is a 304", async () => {
    const get = await loadGet("index");
    const response = await ask(get, "https://ethio.test/sitemap.xml");
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "  <sitemap><loc>https://ethio.test/sitemaps/pages.xml</loc></sitemap>\n" +
        "</sitemapindex>\n",
    );
    const etag = response.headers.get("ETag");
    expect(etag).toMatch(/^"sitemap-index-[0-9a-f]{16}"$/);
    const again = await ask(get, "https://ethio.test/sitemap.xml", { "If-None-Match": etag ?? "" });
    expect(again.status).toBe(304);
    expect(await again.text()).toBe("");
    // the index reads nothing from the database
    expect(state.versionCalls + state.tableCalls).toBe(0);
  });

  it("SMP-2 the pages file lists the three fixed pages and one address per active category, absolute and escaped", async () => {
    const get = await loadGet("pages");
    const response = await ask(get, "https://ethio.test/sitemaps/pages.xml");
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "  <url><loc>https://ethio.test/</loc></url>\n" +
        "  <url><loc>https://ethio.test/terms</loc></url>\n" +
        "  <url><loc>https://ethio.test/privacy</loc></url>\n" +
        "  <url><loc>https://ethio.test/c/vehicles</loc></url>\n" +
        "  <url><loc>https://ethio.test/c/it&apos;s%3Cx%3E</loc></url>\n" +
        "</urlset>\n",
    );
    expect(response.headers.get("ETag")).toBe('"sitemap-pages-7"');
    // another origin is another file's addresses, never the first request's
    const other = await ask(get, "http://other.test/sitemaps/pages.xml");
    expect(await other.text()).toContain("<loc>http://other.test/c/vehicles</loc>");
  });

  it("SMP-3 a held body is reused while the version stands: the version is asked each time, the table once; a matching ETag is a 304 with nothing read", async () => {
    const get = await loadGet("pages");
    const cold = await ask(get, "https://ethio.test/sitemaps/pages.xml", {
      "If-None-Match": '"sitemap-pages-7"',
    });
    expect(cold.status).toBe(304);
    expect(state.tableCalls).toBe(0);
    await ask(get, "https://ethio.test/sitemaps/pages.xml");
    await ask(get, "https://ethio.test/sitemaps/pages.xml");
    expect(state.versionCalls).toBe(3);
    expect(state.tableCalls).toBe(1);
    // a new version is read again
    state.version = { data: "8", error: null, status: 200 };
    const next = await ask(get, "https://ethio.test/sitemaps/pages.xml");
    expect(next.headers.get("ETag")).toBe('"sitemap-pages-8"');
    expect(state.tableCalls).toBe(2);
  });

  it("SMP-4 a failed read is the boundary's error, never an empty file", async () => {
    const get = await loadGet("pages");
    state.tableError = { message: PROVIDER_ERRORS.TypeError.message };
    const failed = await ask(get, "https://ethio.test/sitemaps/pages.xml");
    expect(failed.status).toBe(500);
    expect(failed.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
    expect(((await failed.json()) as { error: string }).error).toBe("server error");
    state.tableError = null;
    state.version = {
      data: null,
      error: { message: PROVIDER_ERRORS.TypeError.message },
      status: 503,
    };
    expect((await ask(get, "https://ethio.test/sitemaps/pages.xml")).status).toBe(503);
    // nothing failed is held: the next good read answers the file
    state.version = { data: "7", error: null, status: 200 };
    expect((await ask(get, "https://ethio.test/sitemaps/pages.xml")).status).toBe(200);
  });

  it("SMP-5 both answer application/xml in UTF-8, nosniff and a public cache line", async () => {
    for (const [file, url] of [
      ["index", "https://ethio.test/sitemap.xml"],
      ["pages", "https://ethio.test/sitemaps/pages.xml"],
    ] as const) {
      const response = await ask(await loadGet(file), url);
      expect(response.headers.get("Content-Type")).toBe("application/xml; charset=utf-8");
      expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(response.headers.get("Cache-Control")).toContain("public");
      expect(response.headers.get("Vary")).toBe("Accept-Encoding");
    }
  });
});
