import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { uuid } from "@/lib/schemas/primitives";
import { cursor } from "@/lib/schemas/cursor";
import { readFailed } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";
import { clientError, readFailure, serverError, upstreamUnavailable } from "@/server/answer";
import { clientAddress, hashAddress } from "@/server/catalog-find.server";
import { spend } from "@/server/dials";
import { defineRoute, type RouteContext } from "@/server/route";
import { log } from "@/server/log";

import { badFindShape, FIND_PARAMS, findOf, findRefusal } from "./-find-query";
import { pageAnswer, pageOf } from "./-page-answer";

/**
 * Bundle 10 E2b — THE PUBLIC FEED'S READ DOOR.
 *
 *   GET /api/feed?category=<uuid>&place=<uuid>&size=<1..50>&after=<cursor>
 *     → { cards, ladder, steps, next }
 *
 * One page of cards from `feed_page` (D108 order, the widening ladder, paging
 * after the last card). `next` is base64url of the function's cursor JSON.
 *
 * Cursor stage 5 (C5A, contract 11) — A FIND REQUEST carries any of sort, here,
 * photos, pmin, pmax, cur, per or f: the page is `find_page`'s, read by the
 * service client under the address's `findAddress` dial, and the answer adds
 * `find`, the description the database normalised. A request with none of them
 * takes the plain path.
 *
 * DEC-013 §10 — THE PUBLIC PATH CARRIES NO AUTHORITY: no bearer, no session, no
 * `has_permission`. The anon publishable client is built INSIDE the handler
 * because workerd injects bindings per request (F1). No in-process cache: the
 * answer depends on fresh listings; the browser and edge hold it for a minute.
 *
 * I4 — every throw and every deliberate 5xx logs one `[ssr-error]` line.
 */

const PATH = "/api/feed";
const FeedQuery = z.object({
  category: uuid.optional(),
  place: uuid.optional(),
  size: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(50))
    .optional(),
  after: cursor(z.record(z.string(), z.unknown())).optional(),
  ...FIND_PARAMS,
});

type FeedContext = RouteContext<unknown, unknown, z.infer<typeof FeedQuery>>;

/** One page from the reader the request asks, or the route's own answer. */
async function readPage(ctx: FeedContext, supabase: NonNullable<FeedContext["supabase"]>) {
  const { category, place, after, size = 20 } = ctx.query;
  const find = findOf(ctx.query);
  const reader = find === null ? "feed_page" : "find_page";
  if (find !== null) {
    let spent;
    try {
      spent = await spend(DIALS.findAddress, hashAddress(clientAddress(ctx.request)));
    } catch {
      return upstreamUnavailable(PATH, `rate limit ${DIALS.findAddress.action}`, 0);
    }
    if (!spent.allowed) {
      return clientError(
        "rateLimited",
        429,
        spent.resetsAt !== null ? { resetsAt: spent.resetsAt } : undefined,
      );
    }
  }
  const client = find === null ? supabase : await ctx.service();
  const args = {
    p_category_id: category ?? undefined,
    p_location_id: place ?? undefined,
    p_after: after ?? undefined,
    p_size: size,
  };
  const started = Date.now();
  const { data, error, status } = await (find === null
    ? client.rpc("feed_page", args as never)
    : client.rpc("find_page", {
        p_category_id: category ?? null,
        p_location_id: place ?? null,
        p_find: find,
        p_after: after ?? null,
        p_size: size,
      } as never));
  const took = Date.now() - started;
  if (took > 5000) log.warn("[slow-rpc]", reader, took);

  if (error) {
    return (
      findRefusal(refusalCode(error)) ?? readFailure(PATH, "feed read", readFailed(error, status))
    );
  }
  // E3a.6 / F4 — an answer without data and without an error is a failure,
  // never an empty page.
  const page = pageOf(data, find !== null);
  if (page === null) return serverError(PATH, new Error(`${reader} returned no page`));
  return { page, found: find !== null };
}

async function handler(ctx: FeedContext): Promise<Response> {
  const supabase = ctx.supabase;
  if (supabase === null) throw new Error("anonymous client missing");
  const read = await readPage(ctx, supabase);
  if (read instanceof Response) return read;
  const { page, found } = read;
  return pageAnswer(PATH, supabase, page, found ? { find: page.find } : {});
}

/** D234 S5 — the GET handler, also asked in-process by the server's first page (src/server/first-screen.ts). */
export const feedGet = defineRoute({
  path: PATH,
  auth: "anon",
  query: FeedQuery,
  badShape: (issue) =>
    clientError(
      issue.path === "size"
        ? "badSize"
        : issue.path === "after"
          ? "badCursor"
          : badFindShape(issue.path),
      400,
    ),
  handler,
});

export const Route = createFileRoute("/api/feed")({
  server: { handlers: { GET: feedGet } },
});
