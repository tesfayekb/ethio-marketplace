import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { readFailed } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";
import { uuid } from "@/lib/schemas/primitives";
import { clientError, ok, readFailure, serverError } from "@/server/answer";
import { log } from "@/server/log";
import { defineRoute, type RouteContext } from "@/server/route";

import { badFindShape, FIND_PARAMS, findOf, findRefusal, WORDS } from "./-find-query";

/**
 * Cursor stage 5 (C5A, contract 11)
 *
 *   GET /api/feed/count?category=<uuid>&place=<uuid>&q=<words>&<the feed's find parameters>
 *     → { count, capped, place }
 *
 * `find_count` read by the service client under the address's `findCountAddress` dial: the panel
 * asks it as the buyer changes a filter. Public: no bearer, no session.
 */

const PATH = "/api/feed/count";
const CountQuery = z.object({
  category: uuid.optional(),
  place: uuid.optional(),
  q: WORDS.optional(),
  ...FIND_PARAMS,
});

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof CountQuery>>,
): Promise<Response> {
  const { category, place, q } = ctx.query;
  const service = await ctx.service();
  const started = Date.now();
  const { data, error, status } = await service.rpc("find_count", {
    p_category_id: category ?? null,
    p_location_id: place ?? null,
    // C5B — the words of a search are one filter more, so the panel's count holds on the results too
    p_find: { ...findOf(ctx.query), ...(q === undefined ? {} : { q }) },
  } as never);
  const took = Date.now() - started;
  if (took > 5000) log.warn("[slow-rpc]", "find_count", took);

  if (error) {
    return (
      findRefusal(refusalCode(error)) ?? readFailure(PATH, "count read", readFailed(error, status))
    );
  }
  const answer = data as { count?: unknown; capped?: unknown; place?: unknown } | null;
  if (
    answer === null ||
    typeof answer !== "object" ||
    !(answer.count === null || typeof answer.count === "number") ||
    typeof answer.capped !== "boolean"
  ) {
    return serverError(PATH, new Error("find_count returned no count"));
  }
  return ok(
    { count: answer.count, capped: answer.capped, place: answer.place ?? null },
    { cache: "public, max-age=30", headers: { Vary: "Accept-Encoding" } },
  );
}

export const countGet = defineRoute({
  path: PATH,
  auth: "anon",
  query: CountQuery,
  rate: [{ dial: DIALS.findCountAddress, key: "visitor", challenge: true }],
  badShape: (issue) => clientError(badFindShape(issue.path), 400),
  handler,
});

export const Route = createFileRoute("/api/feed/count")({
  server: { handlers: { GET: countGet } },
});
