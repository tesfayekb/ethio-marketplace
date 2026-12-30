import { compareCodes } from "@/lib/reader-locale";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { conditional, notModified, readFailure } from "@/server/answer";
import { defineRoute, type RouteContext } from "@/server/route";
import { versionCache } from "@/server/version-cache";
import { readAllPages } from "@/lib/read-all-pages";
import { readFailed } from "@/lib/reader-failure";
import { marketQuery } from "@/lib/schemas/primitives";

/**
 * INC-263 — THE PUBLIC CATEGORY TREE, VERSION-KEYED.
 *
 *   GET /api/categories/tree[?market=] → { version, nodes, pointers }
 *
 * A node says `compare: true` where its category offers Compare (DEC-949):
 * category_compares answers which, by each category's own word or its filters.
 *
 * With a market (the wider-market plan, contract E2): the database's
 * category_market_view names what that market hides, also lists and puts
 * first; the route asks nothing else about a scope. With no market the body
 * is every market's, as before.
 *
 * Foundations turn 6 (INC-862 T2): on `defineRoute` with `auth: "anon"` (the
 * anon publishable client, RLS as anon — DEC-013 §10: no bearer, no session),
 * the one `versionCache` and the one `conditional()` responder.
 *
 * INC-265 — THE HOLD IS THE BODY, NEVER THE VERSION: ttl 0, so the version is
 * asked on EVERY request and the held body is reused only while that stamp is
 * unmoved; the browser holds the body sixty seconds and pays a 304. Bodies are
 * held by that version, not by the code asked: every code that is no market
 * answers one version, so it shares one body and costs one version read.
 *
 * INC-246 — EVERY SURFACING IS SERVED: the pointers come back whole.
 */

const PATH = "/api/categories/tree";
const CACHE = "public, max-age=60, stale-while-revalidate=300";

/** Bodies held at once, one for each version the door answers. */
const VERSIONS_HELD = 256;

/** The held value is the parsed body; conditional() serializes it. */
const TREE = versionCache<string, { body: unknown }>({
  ttlMs: 0,
  max: VERSIONS_HELD,
});

/** What category_market_view answers: category ids and nothing else. */
const MarketView = z
  .object({
    hidden: z.array(z.string()),
    also: z.array(z.string()),
    root_order: z.array(z.string()),
  })
  .strict();

const Compares = z.array(z.string());

/** Above every stored display_order: the step behind, or ahead of, them all. */
const ORDER_STEP = 1_000_000_000;

/** The ten columns the two readers need — a translated name is never served. */
const NODE_COLUMNS =
  "id,name_en,name_am,slug,icon,display_order,allow_listings,is_catchall,image_url,image_thumb_url";

/** The version of the tree as one market, or no market, is served it. */
async function treeVersion(supabase: Client, market: string | undefined): Promise<string> {
  const { data, error, status } = await supabase.rpc(
    "get_category_tree_version",
    market === undefined ? undefined : { p_market: market },
  );
  if (error) throw readFailed(error, status);
  const resolved = typeof data === "string" ? data : "";
  if (resolved === "") throw new Error("no category tree version");
  return resolved;
}

/** A door read that failed, typed with the status the mapping reads. */
/** F4 — a failed page read is a failure, never an empty tree. */
function pageFailed(error: unknown): never {
  throw readFailed(error, 500);
}

type Client = NonNullable<RouteContext["supabase"]>;

/** The categories that offer Compare; an answer of another shape is a failed read. */
async function comparing(supabase: Client): Promise<ReadonlySet<string>> {
  const { data, error, status } = await supabase.rpc("category_compares");
  if (error) throw readFailed(error, status);
  return new Set(Compares.parse(data));
}

/** One market's view; an answer of another shape is a failed read. */
async function marketView(supabase: Client, market: string) {
  const { data, error, status } = await supabase.rpc("category_market_view", {
    p_market: market,
  });
  if (error) throw readFailed(error, status);
  return MarketView.parse(data);
}

interface Ordered {
  display_order: number;
}

/**
 * Contract E2: the rows as one market is served them. Its hidden categories
 * and every pointer naming one are left out. Its order is written into the
 * served display_order values and nowhere else (buildTree reads them as
 * before): `root_order` first among the roots, and an `also` category behind
 * the market's own entries under the same parent.
 */
function forMarket<
  N extends Ordered & { id: string },
  P extends Ordered & { child_id: string; parent_id: string | null },
>(nodes: N[], pointers: P[], view: z.infer<typeof MarketView>) {
  const hidden = new Set(view.hidden);
  const also = new Set(view.also);
  const first = new Map(view.root_order.map((id, at) => [id, at - ORDER_STEP] as const));
  const placed = (id: string, order: number) => (also.has(id) ? order + ORDER_STEP : order);
  return {
    nodes: nodes
      .filter((node) => !hidden.has(node.id))
      .map((node) => ({
        ...node,
        display_order: first.get(node.id) ?? placed(node.id, node.display_order),
      })),
    pointers: pointers
      .filter(
        ({ child_id, parent_id }) =>
          !hidden.has(child_id) && (parent_id === null || !hidden.has(parent_id)),
      )
      .map((pointer) => {
        const { child_id, parent_id, display_order } = pointer;
        const root = parent_id === null ? first.get(child_id) : undefined;
        return {
          ...pointer,
          display_order: root ?? placed(child_id, display_order),
        };
      }),
  };
}

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof marketQuery>>,
): Promise<Response> {
  const supabase = ctx.supabase;
  if (supabase === null) throw new Error("anonymous client missing");
  const { market } = ctx.query;
  const scope = market === undefined ? "" : `${market}-`;
  const etagOf = (version: string) => `"cat-tree-${scope}${version}"`;
  try {
    const current = await treeVersion(supabase, market);
    const held = await TREE.get(
      current,
      async () => current,
      async (version) => {
        // A cold conditional hit: nothing is read and nothing is held.
        if (ctx.request.headers.get("If-None-Match") === etagOf(version)) return null;
        // INC-459 — both tables read page by page after the last id.
        const [allNodes, allPointers, view, compares] = await Promise.all([
          readAllPages(
            (after, limit) => {
              const query = supabase
                .from("categories")
                .select(NODE_COLUMNS)
                .eq("is_active", true)
                .order("id")
                .limit(limit);
              return after === null ? query : query.gt("id", after);
            },
            (row) => row.id,
          ).catch(pageFailed),
          // D33 — the pointer order is cat_primary_pointer's: display_order, then created_at.
          readAllPages(
            (after, limit) => {
              const query = supabase
                .from("category_tree_pointers")
                .select("id,child_id,parent_id,display_order,is_primary,created_at")
                .order("id")
                .limit(limit);
              return after === null ? query : query.gt("id", after);
            },
            (row) => row.id,
          ).catch(pageFailed),
          market === undefined ? null : marketView(supabase, market),
          comparing(supabase),
        ]);
        const { nodes, pointers } =
          view === null
            ? { nodes: allNodes, pointers: allPointers }
            : forMarket(allNodes, allPointers, view);
        return {
          body: {
            version,
            nodes: [...nodes]
              .sort((a, b) => a.display_order - b.display_order || compareCodes(a.id, b.id))
              .map((node) => (compares.has(node.id) ? { ...node, compare: true } : node)),
            pointers: [...pointers]
              .sort(
                (a, b) =>
                  a.display_order - b.display_order ||
                  compareCodes(a.created_at, b.created_at) ||
                  compareCodes(a.id, b.id),
              )
              .map(({ child_id, parent_id, display_order, is_primary }) => ({
                child_id,
                parent_id,
                display_order,
                is_primary,
              })),
          },
        };
      },
    );
    // build answers null only for the cold conditional hit (ruled, turn 6).
    if (held === null) return notModified(etagOf(current), CACHE);
    return conditional(ctx.request, {
      etag: etagOf(held.version),
      body: held.value.body,
      cache: CACHE,
    });
  } catch (error) {
    return readFailure(PATH, "category tree read", error);
  }
}

/** D234 S5 — the GET handler, also asked in-process by the server's first page (src/server/first-screen.ts). */
export const categoryTreeGet = defineRoute({
  path: PATH,
  auth: "anon",
  query: marketQuery,
  badShape: "clientError",
  handler,
});

export const Route = createFileRoute("/api/categories/tree")({
  server: { handlers: { GET: categoryTreeGet } },
});
