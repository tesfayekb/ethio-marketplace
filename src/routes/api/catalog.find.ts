import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { COUNTRY_CODE } from "@/lib/locale";
import { langCodeLoose } from "@/lib/schemas/primitives";
import { clientError, ok } from "@/server/answer";
import { catalogSearch, CATALOG_FIND_TTL_MS } from "@/server/catalog-find.server";
import { defineRoute, type RouteContext } from "@/server/route";

/**
 * GET /api/catalog/find?q=<2–64 characters>&lang=<2–3 letters>&market=<two capitals>&for=typing → { ok:true, results }
 *
 * `market` (C5W): the country looked at, whose own everyday words answer beside every market's.
 * `for=typing` (INC-2010): the matches under a search box, counted apart from the finder's other reads.
 *
 * Foundations turn 10 (INC-862): on `defineRoute` (`auth: "anon"`); the q and
 * lang rules as before (`langCodeLoose` capped at three characters is exactly
 * `^[a-z]{2,3}$`); a bad shape is 400 `badQuery`, a spent dial 429 `rateLimited`.
 */

const PATH = "/api/catalog/find";
const FindQuery = z.object({
  q: z.string().trim().min(2).max(64),
  lang: langCodeLoose.pipe(z.string().max(3)).default("en"),
  market: z.string().regex(COUNTRY_CODE).optional(),
  for: z.literal("typing").optional(),
});

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof FindQuery>>,
): Promise<Response> {
  const answer = await catalogSearch(ctx.request, ctx.query.q, ctx.query.lang, {
    market: ctx.query.market,
    typing: ctx.query.for === "typing",
  });
  if (answer === null) return clientError("rateLimited", 429);
  // One call carries rate + version + rows, so one stage is timed; rebuild is
  // always 0 because a search never rebuilds (INC-273).
  const timing = [`search;dur=${answer.timing.find.toFixed(1)}`, `rebuild;dur=0.0`].join(", ");
  return ok(
    { ok: true, results: answer.rows },
    {
      cache: `public, max-age=${CATALOG_FIND_TTL_MS / 1000}`,
      headers: { "Server-Timing": timing },
    },
  );
}

export const Route = createFileRoute("/api/catalog/find")({
  server: {
    handlers: {
      GET: defineRoute({
        path: PATH,
        auth: "anon",
        query: FindQuery,
        badShape: () => clientError("badQuery", 400),
        handler,
      }),
    },
  },
});
