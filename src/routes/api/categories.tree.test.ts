import { beforeEach, describe, expect, it, vi } from "vitest";

import { childrenOf, parseCategoryTree, rootsOf } from "@/features/categories/category-tree";

/**
 * Foundations turn 6 (INC-862 T2) — THE CATEGORY TREE ON defineRoute: the
 * anonymous client mocked, the version read and the table reads counted
 * (G27/G38); no real row.
 */

const state = {
  versionCalls: 0,
  tableCalls: 0,
  version: { data: "7" as unknown, error: null as unknown, status: 200 },
  logs: [] as string[],
  asked: [] as [string, unknown][],
  nodes: null as unknown[] | null,
  pointers: null as unknown[] | null,
  view: { hidden: [], also: [], root_order: [] } as unknown,
  compares: [] as unknown,
  /** The door answers a market its own version; every other code one. */
  marketVersions: {} as Record<string, string>,
};

const NODES = [
  { id: "b", name_en: "B", display_order: 2 },
  { id: "a", name_en: "A", display_order: 1 },
];
const POINTERS = [
  {
    id: "p1",
    child_id: "b",
    parent_id: "a",
    display_order: 0,
    is_primary: true,
    created_at: "2026-01-01T00:00:00Z",
  },
];

function table(name: string) {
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
      resolve({
        data: paged
          ? []
          : name === "categories"
            ? (state.nodes ?? NODES)
            : (state.pointers ?? POINTERS),
        error: null,
      }),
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
      rpc: async (name: string, args?: unknown) => {
        state.asked.push([name, args]);
        if (name === "category_market_view") {
          return { data: state.view, error: null, status: 200 };
        }
        if (name === "category_compares") {
          return { data: state.compares, error: null, status: 200 };
        }
        state.versionCalls += 1;
        const market = (args as { p_market?: string } | undefined)?.p_market;
        const own = market === undefined ? undefined : state.marketVersions[market];
        return own === undefined ? state.version : { data: own, error: null, status: 200 };
      },
      from: (name: string) => table(name),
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
  const { Route } = await import("./categories.tree");
  const server = (Route.options as unknown as { server: { handlers: { GET: Get } } }).server;
  return server.handlers.GET;
}

const call = (get: Get, headers: Record<string, string> = {}, query = "") =>
  get({
    request: new Request(`http://x/api/categories/tree${query}`, { headers }),
    params: {},
  });

/** A category row as the table answers it; the order is the only choice. */
const row = (id: string, display_order: number) => ({
  id,
  name_en: id,
  name_am: null,
  slug: id,
  icon: null,
  allow_listings: true,
  is_catchall: false,
  image_url: null,
  image_thumb_url: null,
  display_order,
});

/** A pointer row; a null parent makes a root pointer. */
const edge = (child_id: string, parent_id: string | null, display_order: number) => ({
  id: `${parent_id ?? "root"}-${child_id}`,
  child_id,
  parent_id,
  display_order,
  is_primary: true,
  created_at: "2026-01-01T00:00:00Z",
});

beforeEach(() => {
  state.versionCalls = 0;
  state.tableCalls = 0;
  state.version = { data: "7", error: null, status: 200 };
  state.logs = [];
  state.asked = [];
  state.nodes = null;
  state.pointers = null;
  state.view = { hidden: [], also: [], root_order: [] };
  state.marketVersions = {};
  state.compares = [];
});

describe("categories tree route", () => {
  it("TREE-1 a 200 carries the ETag, Cache-Control, Vary and the {version, nodes, pointers} body", async () => {
    const get = await loadGet();
    const response = await call(get);
    expect(response.status).toBe(200);
    expect(response.headers.get("ETag")).toBe('"cat-tree-7"');
    expect(response.headers.get("Cache-Control")).toBe(
      "public, max-age=60, stale-while-revalidate=300",
    );
    expect(response.headers.get("Vary")).toBe("Accept-Encoding");
    expect(response.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
    const expected = JSON.stringify({
      version: "7",
      nodes: [NODES[1], NODES[0]],
      pointers: [{ child_id: "b", parent_id: "a", display_order: 0, is_primary: true }],
    });
    expect(await response.text()).toBe(expected);
  });

  it("TREE-2 If-None-Match equal answers 304 with the ETag and no body, warm and cold", async () => {
    const get = await loadGet();
    const cold = await call(get, { "If-None-Match": '"cat-tree-7"' });
    expect(cold.status).toBe(304);
    expect(cold.headers.get("ETag")).toBe('"cat-tree-7"');
    expect(await cold.text()).toBe("");
    expect(state.tableCalls).toBe(0);
    await call(get);
    const warm = await call(get, { "If-None-Match": '"cat-tree-7"' });
    expect(warm.status).toBe(304);
    expect(warm.headers.get("ETag")).toBe('"cat-tree-7"');
    expect(warm.headers.get("Cache-Control")).toBe(
      "public, max-age=60, stale-while-revalidate=300",
    );
    expect(await warm.text()).toBe("");
  });

  it("TREE-3 two requests read the version twice (ttl 0) and the tables once", async () => {
    const get = await loadGet();
    await call(get);
    await call(get);
    expect(state.versionCalls).toBe(2);
    expect(state.tableCalls).toBe(2);
  });

  it("TREE-4 a version-read error answers 503 when upstream failed, 500 otherwise, never cached", async () => {
    const get = await loadGet();
    state.version = { data: null, error: { message: "gateway" }, status: 503 };
    expect((await call(get)).status).toBe(503);
    state.version = { data: null, error: { message: "boom" }, status: 400 };
    const failed = await call(get);
    expect(failed.status).toBe(500);
    expect(((await failed.json()) as { error: string }).error).toBe("server error");
    state.version = { data: "7", error: null, status: 200 };
    expect((await call(get)).status).toBe(200);
    expect(state.tableCalls).toBe(2);
  });

  it("TREE-5 no market answers today's body and asks the version with no market", async () => {
    const get = await loadGet();
    state.view = { hidden: ["a"], also: ["b"], root_order: ["b"] };
    const response = await call(get);
    expect(response.headers.get("ETag")).toBe('"cat-tree-7"');
    expect(await response.text()).toBe(
      JSON.stringify({
        version: "7",
        nodes: [NODES[1], NODES[0]],
        pointers: [{ child_id: "b", parent_id: "a", display_order: 0, is_primary: true }],
      }),
    );
    expect(state.asked).toEqual([
      ["get_category_tree_version", undefined],
      ["category_compares", undefined],
    ]);
  });

  it("TREE-6 a market's hidden categories are not served, root_order comes first and an also category after the market's own", async () => {
    const get = await loadGet();
    state.nodes = [
      row("r1", 1),
      row("r2", 2),
      row("r3", 3),
      row("r4", 0),
      row("gone", 4),
      row("own", 5),
      row("also", 1),
      row("lost", 2),
    ];
    state.pointers = [
      edge("r1", null, 1),
      edge("r3", null, 3),
      edge("r4", null, 0),
      edge("gone", null, 4),
      edge("own", "r1", 5),
      edge("also", "r1", 1),
      edge("lost", "gone", 2),
      edge("own", "gone", 1),
    ];
    state.view = {
      hidden: ["gone", "lost"],
      also: ["r4", "also"],
      root_order: ["r3", "r1"],
    };
    const response = await call(get, {}, "?market=XA");
    expect(response.status).toBe(200);
    expect(response.headers.get("ETag")).toBe('"cat-tree-XA-7"');
    const parsed = parseCategoryTree(await response.json());
    if (parsed === null) throw new Error("the body is not a tree");
    const ids = (list: { id: string }[]) => list.map((node) => node.id);
    expect(ids(rootsOf(parsed.tree))).toEqual(["r3", "r1", "r2", "r4"]);
    expect(ids(childrenOf(parsed.tree, "r1"))).toEqual(["own", "also"]);
    expect([...parsed.tree.byId.keys()].sort()).toEqual(["also", "own", "r1", "r2", "r3", "r4"]);
    expect([...parsed.tree.childrenOf.keys()]).toEqual(["r1"]);
    expect(state.asked).toEqual([
      ["get_category_tree_version", { p_market: "XA" }],
      ["category_market_view", { p_market: "XA" }],
      ["category_compares", undefined],
    ]);
  });

  it("TREE-7 two markets are held apart and a bad market is refused 400 before any read", async () => {
    const get = await loadGet();
    for (const query of ["?market=xa", "?market=XAA", "?market="]) {
      const refused = await call(get, {}, query);
      expect(refused.status, query).toBe(400);
      expect(await refused.json(), query).toEqual({ error: "badShape" });
    }
    expect(state.asked).toEqual([]);
    expect(state.tableCalls).toBe(0);
    state.marketVersions = { XA: "7a", XB: "7b" };
    const body = async (query: string) => (await call(get, {}, query)).text();
    state.view = { hidden: ["b"], also: [], root_order: [] };
    const first = await body("?market=XA");
    state.view = { hidden: [], also: [], root_order: ["b"] };
    const second = await body("?market=XB");
    const every = await body("");
    expect(new Set([first, second, every]).size).toBe(3);
    expect(await body("?market=XA")).toBe(first);
    expect(await body("?market=XB")).toBe(second);
    expect(await body("")).toBe(every);
    expect(state.tableCalls).toBe(6);
    expect(state.asked.filter(([name]) => name === "category_market_view")).toHaveLength(2);
  });

  it("TREE-8 two codes the door answers with one version share one held body, read once", async () => {
    const get = await loadGet();
    const first = await call(get, {}, "?market=QA");
    const second = await call(get, {}, "?market=QB");
    expect(first.headers.get("ETag")).toBe('"cat-tree-QA-7"');
    expect(second.headers.get("ETag")).toBe('"cat-tree-QB-7"');
    expect(await second.text()).toBe(await first.text());
    expect(state.versionCalls).toBe(2);
    expect(state.tableCalls).toBe(2);
    expect(state.asked.filter(([name]) => name === "category_market_view")).toHaveLength(1);
  });

  it("TREE-9 a category that offers Compare says so and the others say nothing; an answer that is no list is a failed read (DEC-949)", async () => {
    const get = await loadGet();
    state.compares = ["b", "gone"];
    const body = (await (await call(get)).json()) as { nodes: Record<string, unknown>[] };
    expect(body.nodes.map((node) => [node["id"], node["compare"]])).toEqual([
      ["a", undefined],
      ["b", true],
    ]);
    state.compares = { b: true };
    state.version = { data: "8", error: null, status: 200 };
    expect((await call(get)).status).toBe(500);
  });
});
