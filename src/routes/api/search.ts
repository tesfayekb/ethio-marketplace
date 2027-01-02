import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { errorText } from "@/lib/error-text";
import { readFailed } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";
import { cursor } from "@/lib/schemas/cursor";
import { uuid } from "@/lib/schemas/primitives";
import { clientError, readFailure, serverError } from "@/server/answer";
import { log } from "@/server/log";
import { defineRoute, type RouteContext } from "@/server/route";

import { badFindShape, FIND_PARAMS, findOf, findRefusal, WORDS } from "./-find-query";
import { addressKey } from "@/server/visitor-key";

import { pageAnswer, pageOf } from "./-page-answer";

/**
 * Cursor stage 5 (C5B, contract 4) — THE SEARCH.
 *
 *   GET /api/search?q=<words>&category=<uuid>&place=<uuid>&size=<1..50>&after=<cursor>&for=typing&<the find parameters>
 *     → the feed's page with `find`, and { words, corrected, usedQuery, relaxed }
 *
 * A word that nothing holds is counted for the nightly reading (`search_miss_note`, DEC-861), from a search a
 * person pressed for, its first page alone; a count that fails changes nothing for the buyer.
 *
 * `search_page` read by the service client under the address's `searchAddress` dial; a read with
 * `for=typing` (the matches under the box) is counted by `suggestAddress` alone (INC-2010). Public: no bearer, no
 * session. The words are never written to a log line: the server log holds the route, the status and the time.
 */

const PATH = "/api/search";
const SearchQuery = z.object({
  q: WORDS,
  category: uuid.optional(),
  place: uuid.optional(),
  size: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(50))
    .optional(),
  after: cursor(z.record(z.string(), z.unknown())).optional(),
  for: z.literal("typing").optional(),
  ...FIND_PARAMS,
});

/** What the search did with the words, beside the page. */
const Reading = z.object({
  // `category`: an everyday word of a category, answered by that category's ads (C5W)
  words: z.array(
    z.object({
      typed: z.string(),
      kind: z.enum(["exact", "fuzzy", "prefix", "category", "none"]),
    }),
  ),
  corrected: z.string().nullable(),
  usedQuery: z.string(),
  relaxed: z.boolean(),
});

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof SearchQuery>>,
): Promise<Response> {
  const { q, category, place, after, size = 20 } = ctx.query;
  const supabase = ctx.supabase;
  if (supabase === null) throw new Error("anonymous client missing");
  const service = await ctx.service();
  const started = Date.now();
  const { data, error, status } = await service.rpc("search_page", {
    p_q: q,
    p_category_id: category ?? null,
    p_location_id: place ?? null,
    p_find: findOf(ctx.query) ?? {},
    p_after: after ?? null,
    p_size: size,
  } as never);
  const took = Date.now() - started;
  if (took > 5000) log.warn("[slow-rpc]", "search_page", took);

  if (error) {
    return (
      findRefusal(refusalCode(error)) ?? readFailure(PATH, "search read", readFailed(error, status))
    );
  }
  const page = pageOf(data, true);
  const reading = Reading.safeParse(data);
  if (page === null || !reading.success) {
    return serverError(PATH, new Error("search_page returned no page"));
  }
  // an e-mail address is made of letters too: a search that holds one counts none of its words
  if (ctx.query.for === undefined && after === undefined && !q.includes("@")) {
    const missed = reading.data.words.filter((word) => word.kind === "none").map((w) => w.typed);
    if (missed.length > 0) {
      const noted = await service.rpc("search_miss_note", {
        p_words: missed,
        p_who: addressKey(ctx.request),
      });
      if (noted.error) log.warn("[search-miss]", errorText(noted.error.message));
    }
  }
  return pageAnswer(PATH, supabase, page, { find: page.find, ...reading.data });
}

export const searchGet = defineRoute({
  path: PATH,
  auth: "anon",
  query: SearchQuery,
  rate: [
    {
      dial: DIALS.searchAddress,
      key: "visitor",
      challenge: true,
      only: (query) => query.for === undefined,
    },
    {
      dial: DIALS.suggestAddress,
      key: "visitor",
      challenge: true,
      only: (query) => query.for === "typing",
    },
  ],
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

export const Route = createFileRoute("/api/search")({
  server: { handlers: { GET: searchGet } },
});
