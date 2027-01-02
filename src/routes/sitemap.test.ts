import { beforeEach, describe, expect, it, vi } from "vitest";

import { listingPath } from "@/features/ad-page/address";
import { PROVIDER_ERRORS } from "@/test/provider-errors";

/**
 * Cursor bundle C1, fix F (INC-848) — THE SITEMAP'S ROUTES (SMP-1 → SMP-5), on the
 * categories.test.ts pattern: the anonymous client mocked, the version read and the table reads
 * counted; no real row. Cursor bundle C2a adds the ads' file and the index's count (SMP-6 → SMP-9):
 * the two readers are mocked as the migration declares them (keyset by id, the visible ads only).
 * Cursor stage 5, lane C-2 (INC-846, INC-1440): the two readers answer the server's own client
 * only — the anonymous client is refused, as the database now refuses it — and every address is
 * built on `siteOrigin`: a listed host keeps its origin, any other gets the canonical one.
 */

const state = {
  versionCalls: 0,
  tableCalls: 0,
  version: { data: "7" as unknown, error: null as unknown, status: 200 },
  rows: [] as { id: string; slug: string }[],
  tableError: null as { message: string } | null,
  logs: [] as string[],
  // the ads the public ad page can open, as `sitemap_listing_page` returns them (id order)
  ads: [] as { id: string; public_id: string; title: string; updated_at: string }[],
  countError: null as { message: string } | null,
  pageError: null as { message: string } | null,
  pageCalls: [] as { after: string | undefined; limit: number }[],
  // the arguments of each page read, as the database receives them (a missing key is no argument)
  pageArgs: [] as Record<string, unknown>[],
  countCalls: 0,
  // the readers asked of the anonymous client, which the database refuses (INC-846)
  anonReaderCalls: 0,
};

/** The mocked `sitemap_listing_count` / `sitemap_listing_page`, by the migration's contract. */
function sitemapReader(name: string, args: Record<string, unknown> | undefined) {
  if (name === "sitemap_listing_count") {
    state.countCalls += 1;
    return state.countError === null
      ? { data: state.ads.length, error: null, status: 200 }
      : { data: null, error: state.countError, status: 503 };
  }
  const after = typeof args?.p_after === "string" ? args.p_after : undefined;
  const limit = typeof args?.p_limit === "number" ? args.p_limit : 0;
  state.pageCalls.push({ after, limit });
  state.pageArgs.push({ ...args });
  if (state.pageError !== null) return { data: null, error: state.pageError, status: 503 };
  const rows = state.ads.filter((ad) => after === undefined || ad.id > after).slice(0, limit);
  return { data: rows, error: null, status: 200 };
}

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
      rpc: async (name: string) => {
        if (name === "sitemap_listing_count" || name === "sitemap_listing_page") {
          state.anonReaderCalls += 1;
          return {
            data: null,
            error: { message: `permission denied for function ${name}`, code: "42501" },
            status: 401,
          };
        }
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
// The server's own client, which `ctx.service()` loads: the one that may run the two readers.
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args?: Record<string, unknown>) => sitemapReader(name, args),
  },
}));
vi.mock("@/server/visitor-key", () => ({
  addressKey: () => "hashed:203.0.113.9",
  visitorKey: () => ({ key: "hashed:203.0.113.9", pass: false }),
  subjectKey: (text: string) => `hashed:${text}`,
}));
vi.mock("@/server/error-reports", () => ({ reportServerFailure: () => undefined }));

const publicIdOf = (at: number) => `P${String(at).padStart(7, "0")}`;
const adOf = (at: number) => ({
  id: `id-${String(at).padStart(7, "0")}`,
  public_id: publicIdOf(at),
  title: `ad ${at}`,
  updated_at: "2026-11-01T10:00:00Z",
});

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

type File = "index" | "pages" | "ads";

async function loadGet(file: File): Promise<Get> {
  vi.resetModules();
  const { Route } =
    file === "index"
      ? await import("./sitemap[.]xml")
      : file === "pages"
        ? await import("./sitemap-pages[.]xml")
        : await import("./sitemap-ads[.]xml");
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
  state.ads = [];
  state.countError = null;
  state.pageError = null;
  state.pageCalls = [];
  state.pageArgs = [];
  state.countCalls = 0;
  state.anonReaderCalls = 0;
});

/**
 * SMP-10 builds sixty thousand ads and reads their pages nine times, so its work is larger than
 * the default timeout allows for: 2743 ms on CI's run 46526045270. This timeout keeps a run twice
 * as slow under half of it (INC-1394).
 */
const SIXTY_THOUSAND_ADS_MS = 15_000;

describe("the sitemap routes (INC-848)", () => {
  it("SMP-1 the index names the pages file on the request's own origin, and a repeat with its ETag is a 304", async () => {
    const get = await loadGet("index");
    const response = await ask(get, "https://ethio.com/sitemap.xml");
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "  <sitemap><loc>https://ethio.com/sitemap-pages.xml</loc></sitemap>\n" +
        "</sitemapindex>\n",
    );
    const etag = response.headers.get("ETag");
    expect(etag).toMatch(/^"sitemap-index-[0-9a-f]{16}"$/);
    const again = await ask(get, "https://ethio.com/sitemap.xml", { "If-None-Match": etag ?? "" });
    expect(again.status).toBe(304);
    expect(await again.text()).toBe("");
    // the index reads one number (the ads' count), never a table or the category version
    expect(state.versionCalls + state.tableCalls).toBe(0);
    // the count is held for a window (SMP-13): the repeat reads nothing
    expect(state.countCalls).toBe(1);
  });

  it("SMP-2 the pages file lists the five fixed pages and one address per active category, absolute and escaped", async () => {
    const get = await loadGet("pages");
    const response = await ask(get, "https://ethio.com/sitemap-pages.xml");
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "  <url><loc>https://ethio.com/</loc></url>\n" +
        "  <url><loc>https://ethio.com/terms</loc></url>\n" +
        "  <url><loc>https://ethio.com/privacy</loc></url>\n" +
        "  <url><loc>https://ethio.com/why-refused</loc></url>\n" +
        "  <url><loc>https://ethio.com/help</loc></url>\n" +
        "  <url><loc>https://ethio.com/c/vehicles</loc></url>\n" +
        "  <url><loc>https://ethio.com/c/it&apos;s%3Cx%3E</loc></url>\n" +
        "</urlset>\n",
    );
    expect(response.headers.get("ETag")).toBe('"sitemap-pages-7"');
    // another origin is another file's addresses, never the first request's
    const other = await ask(get, "http://localhost:3000/sitemap-pages.xml");
    expect(await other.text()).toContain("<loc>http://localhost:3000/c/vehicles</loc>");
  });

  it("SMP-3 a held body is reused while the version stands: the version is asked each time, the table once; a matching ETag is a 304 with nothing read", async () => {
    const get = await loadGet("pages");
    const cold = await ask(get, "https://ethio.com/sitemap-pages.xml", {
      "If-None-Match": '"sitemap-pages-7"',
    });
    expect(cold.status).toBe(304);
    expect(state.tableCalls).toBe(0);
    await ask(get, "https://ethio.com/sitemap-pages.xml");
    await ask(get, "https://ethio.com/sitemap-pages.xml");
    expect(state.versionCalls).toBe(3);
    expect(state.tableCalls).toBe(1);
    // a new version is read again
    state.version = { data: "8", error: null, status: 200 };
    const next = await ask(get, "https://ethio.com/sitemap-pages.xml");
    expect(next.headers.get("ETag")).toBe('"sitemap-pages-8"');
    expect(state.tableCalls).toBe(2);
  });

  it("SMP-4 a failed read is the boundary's error, never an empty file", async () => {
    const get = await loadGet("pages");
    state.tableError = { message: PROVIDER_ERRORS.TypeError.message };
    const failed = await ask(get, "https://ethio.com/sitemap-pages.xml");
    expect(failed.status).toBe(500);
    expect(failed.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
    expect(((await failed.json()) as { error: string }).error).toBe("server error");
    state.tableError = null;
    state.version = {
      data: null,
      error: { message: PROVIDER_ERRORS.TypeError.message },
      status: 503,
    };
    expect((await ask(get, "https://ethio.com/sitemap-pages.xml")).status).toBe(503);
    // nothing failed is held: the next good read answers the file
    state.version = { data: "7", error: null, status: 200 };
    expect((await ask(get, "https://ethio.com/sitemap-pages.xml")).status).toBe(200);
  });

  it("SMP-5 all three answer application/xml in UTF-8, nosniff and a public cache line", async () => {
    for (const [file, url] of [
      ["index", "https://ethio.com/sitemap.xml"],
      ["pages", "https://ethio.com/sitemap-pages.xml"],
      ["ads", "https://ethio.com/sitemap-ads.xml"],
    ] as const) {
      const response = await ask(await loadGet(file), url);
      expect(response.headers.get("Content-Type")).toBe("application/xml; charset=utf-8");
      expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(response.headers.get("Cache-Control")).toContain("public");
      expect(response.headers.get("Vary")).toBe("Accept-Encoding");
    }
  });

  it("SMP-6 the index names one ads file per 50,000 ads from the count, and none when there are none", async () => {
    const get = await loadGet("index");
    const none = await (await ask(get, "https://ethio.com/sitemap.xml")).text();
    expect(none).not.toContain("sitemap-ads");
    state.ads = Array.from({ length: 100_001 }, (_, at) => adOf(at));
    // The count is held for a window (SMP-13), so the larger count is read by a fresh module.
    const three = await (await ask(await loadGet("index"), "https://ethio.com/sitemap.xml")).text();
    expect(three).toContain("<loc>https://ethio.com/sitemap-pages.xml</loc>");
    for (const page of [1, 2, 3])
      expect(three).toContain(`<loc>https://ethio.com/sitemap-ads.xml?page=${page}</loc>`);
    expect(three).not.toContain("?page=4");
  });

  it("SMP-7 the ads file lists each visible ad at listingPath's address with its lastmod, on the request's origin; an invisible ad is absent", async () => {
    // the reader returns only what a signed-out visitor can open: a draft or removed ad is not a row
    state.ads = [
      {
        id: "a1",
        public_id: "ABCD2345",
        title: "Tom & Jerry <x>",
        updated_at: "2026-11-01T10:00:00Z",
      },
      { id: "a2", public_id: "EFGH6789", title: "", updated_at: "2026-11-02T10:00:00+00:00" },
    ];
    const get = await loadGet("ads");
    const response = await ask(get, "https://ethio.com/sitemap-ads.xml?page=1");
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        `  <url><loc>https://ethio.com${listingPath("Tom & Jerry <x>", "ABCD2345")}</loc><lastmod>2026-11-01T10:00:00.000Z</lastmod></url>\n` +
        `  <url><loc>https://ethio.com${listingPath("", "EFGH6789")}</loc><lastmod>2026-11-02T10:00:00.000Z</lastmod></url>\n` +
        "</urlset>\n",
    );
    expect(response.headers.get("ETag")).toMatch(/^"sitemap-ads-[0-9a-f]{16}"$/);
    // a draft ad the reader does not return is not in the file
    const body = await (await ask(get, "http://localhost:3000/sitemap-ads.xml")).text();
    expect(body).toContain("<loc>http://localhost:3000/l/tom-jerry-x-ABCD2345</loc>");
    expect(body).not.toContain("DRAFT0000");
  });

  it("SMP-8 a file is 50,000 addresses read in pages of 5000 by keyset; a page past the last is a 404, a bad page a 400", async () => {
    state.ads = Array.from({ length: 60_000 }, (_, at) => adOf(at));
    const get = await loadGet("ads");
    const second = await ask(get, "https://ethio.com/sitemap-ads.xml?page=2");
    expect(second.status).toBe(200);
    const body = await second.text();
    expect(body.match(/<url>/g)?.length).toBe(10_000);
    expect(body).toContain(listingPath("ad 50000", publicIdOf(50_000)));
    expect(body).not.toContain(listingPath("ad 49999", publicIdOf(49_999)));
    // twelve reads of 5000: ten walked past, two read; each after the last id before it
    expect(state.pageCalls).toHaveLength(12);
    expect(state.pageCalls.every((call) => call.limit === 5000)).toBe(true);
    expect(state.pageCalls[0]?.after).toBeUndefined();
    expect(state.pageCalls[1]?.after).toBe(adOf(4999).id);
    expect(state.pageCalls[11]?.after).toBe(adOf(54_999).id);
    const past = await ask(get, "https://ethio.com/sitemap-ads.xml?page=3");
    expect(past.status).toBe(404);
    expect(((await past.json()) as { error: string }).error).toBe("noSuchPage");
    for (const bad of ["page=0", "page=x", "page=-1", "other=1"])
      expect((await ask(get, `https://ethio.com/sitemap-ads.xml?${bad}`)).status).toBe(400);
    // no ad at all: the first file is an empty set, never a 404
    state.ads = [];
    expect((await ask(get, "https://ethio.com/sitemap-ads.xml")).status).toBe(200);
  });

  it("SMP-9 a failed count or ads read is the boundary's error, never a shorter file or index", async () => {
    state.ads = [adOf(0)];
    state.countError = { message: PROVIDER_ERRORS.TypeError.message };
    for (const [file, url] of [
      ["index", "https://ethio.com/sitemap.xml"],
      ["ads", "https://ethio.com/sitemap-ads.xml"],
    ] as const)
      expect((await ask(await loadGet(file), url)).status).toBe(503);
    state.countError = null;
    state.pageError = { message: PROVIDER_ERRORS.TypeError.message };
    const failed = await ask(await loadGet("ads"), "https://ethio.com/sitemap-ads.xml");
    expect(failed.status).toBe(503);
    expect(failed.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
  });

  it(
    "SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392)",
    async () => {
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date("2026-11-30T10:00:00Z"));
        state.ads = Array.from({ length: 60_000 }, (_, at) => adOf(at));
        const get = await loadGet("ads");
        const first = await ask(get, "https://ethio.com/sitemap-ads.xml?page=1");
        expect(first.status).toBe(200);
        const cold = { counts: state.countCalls, pages: state.pageCalls.length };
        expect(cold).toEqual({ counts: 1, pages: 10 });
        // Same window: the same page, from this origin and from another, reads nothing.
        const again = await ask(get, "https://ethio.com/sitemap-ads.xml?page=1");
        const other = await ask(get, "http://localhost:3000/sitemap-ads.xml?page=1");
        expect(again.headers.get("ETag")).toBe(first.headers.get("ETag"));
        expect(await again.text()).toBe(await first.clone().text());
        expect(await other.text()).toContain(
          `<loc>http://localhost:3000${listingPath("ad 0", publicIdOf(0))}</loc>`,
        );
        expect({ counts: state.countCalls, pages: state.pageCalls.length }).toEqual(cold);
        // Another page is its own entry.
        await ask(get, "https://ethio.com/sitemap-ads.xml?page=2");
        expect(state.countCalls).toBe(2);
        // A page past the last answers 404 from the count every time and holds nothing.
        for (let again = 0; again < 2; again += 1)
          expect((await ask(get, "https://ethio.com/sitemap-ads.xml?page=3")).status).toBe(404);
        expect(state.countCalls).toBe(4);
        // The next window reads the page again.
        vi.setSystemTime(new Date("2026-11-30T10:06:00Z"));
        await ask(get, "https://ethio.com/sitemap-ads.xml?page=1");
        expect(state.countCalls).toBe(5);
        // A failed read is answered as a failure and holds nothing: the next good read answers the file.
        vi.setSystemTime(new Date("2026-11-30T10:12:00Z"));
        state.pageError = { message: PROVIDER_ERRORS.TypeError.message };
        expect((await ask(get, "https://ethio.com/sitemap-ads.xml?page=1")).status).toBe(503);
        state.pageError = null;
        expect((await ask(get, "https://ethio.com/sitemap-ads.xml?page=1")).status).toBe(200);
      } finally {
        vi.useRealTimers();
      }
    },
    SIXTY_THOUSAND_ADS_MS,
  );

  it("SMP-13 the index reads the count once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed read is never held (INC-1392's sibling)", async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-12-22T10:00:00Z"));
      state.ads = Array.from({ length: 50_001 }, (_, at) => adOf(at));
      const get = await loadGet("index");
      const first = await (await ask(get, "https://ethio.com/sitemap.xml")).text();
      expect(first).toContain("<loc>https://ethio.com/sitemap-ads.xml?page=2</loc>");
      expect(state.countCalls).toBe(1);
      // Same window: a second ask and another origin read nothing, and each builds its own addresses.
      state.ads = [];
      expect(await (await ask(get, "https://ethio.com/sitemap.xml")).text()).toBe(first);
      const other = await (await ask(get, "http://localhost:3000/sitemap.xml")).text();
      expect(other).toContain("<loc>http://localhost:3000/sitemap-ads.xml?page=2</loc>");
      expect(state.countCalls).toBe(1);
      // The next window reads again.
      vi.setSystemTime(new Date("2026-12-22T10:06:00Z"));
      expect(await (await ask(get, "https://ethio.com/sitemap.xml")).text()).not.toContain(
        "sitemap-ads",
      );
      expect(state.countCalls).toBe(2);
      // A failed read is answered as a failure and holds nothing: the next good read answers the index.
      vi.setSystemTime(new Date("2026-12-22T10:12:00Z"));
      state.countError = { message: PROVIDER_ERRORS.TypeError.message };
      expect((await ask(get, "https://ethio.com/sitemap.xml")).status).toBe(503);
      state.countError = null;
      expect((await ask(get, "https://ethio.com/sitemap.xml")).status).toBe(200);
      expect(state.countCalls).toBe(4);
    } finally {
      vi.useRealTimers();
    }
  });

  it("SMP-11 a host the site does not list gets the canonical origin in every address of all three files, a listed host keeps its own, and the readers are asked of the server's client only (INC-846, INC-1440)", async () => {
    state.ads = [adOf(1), adOf(2)];
    for (const [file, path] of [
      ["index", "/sitemap.xml"],
      ["pages", "/sitemap-pages.xml"],
      ["ads", "/sitemap-ads.xml"],
    ] as const) {
      const get = await loadGet(file);
      // a Host the request carries is a claim: an unlisted one never reaches a `<loc>`
      for (const unlisted of ["https://evil.example", "https://ethio.com.evil.example"]) {
        const body = await (await ask(get, `${unlisted}${path}`)).text();
        expect(body).toContain("<loc>https://my-market-dawn.lovable.app/");
        expect(body).not.toContain("evil.example");
        expect(body.match(/<loc>(?!https:\/\/my-market-dawn\.lovable\.app\/)/g)).toBeNull();
      }
      // a listed host keeps its own origin
      const kept = await (await ask(get, `https://www.ethio.com${path}`)).text();
      expect(kept).toContain("<loc>https://www.ethio.com/");
      expect(kept).not.toContain("my-market-dawn");
    }
    // the readers ran for the index and the ads' file, and never on the anonymous client
    expect(state.countCalls).toBeGreaterThan(0);
    expect(state.pageCalls.length).toBeGreaterThan(0);
    expect(state.anonReaderCalls).toBe(0);
  });

  it("SMP-12 the ads' reader is asked with both arguments it has no default for: the first page's `p_after` is a null, never left out", async () => {
    state.ads = [adOf(1), adOf(2)];
    const get = await loadGet("ads");
    expect((await ask(get, "https://ethio.com/sitemap-ads.xml")).status).toBe(200);
    expect(state.pageArgs).toEqual([{ p_after: null, p_limit: 5000 }]);
  });
});
