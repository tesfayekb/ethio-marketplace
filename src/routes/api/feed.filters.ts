import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { readFailed } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";
import { uuid } from "@/lib/schemas/primitives";
import { clientError, conditional, readFailure, serverError } from "@/server/answer";
import { log } from "@/server/log";
import { defineRoute, type RouteContext } from "@/server/route";

/**
 * Cursor stage 5 (C5A, contract 11)
 *
 *   GET /api/feed/filters[?category=<uuid>] → { filters, price, version }
 *
 * A category's filter panel (`find_filters`), read with the anon client. It is catalogue data: held
 * five minutes, and keyed by its version, so an unchanged panel answers 304.
 */

const PATH = "/api/feed/filters";
const FiltersQuery = z.object({ category: uuid.optional() });

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof FiltersQuery>>,
): Promise<Response> {
  const supabase = ctx.supabase;
  if (supabase === null) throw new Error("anonymous client missing");
  const started = Date.now();
  const { data, error, status } = await supabase.rpc("find_filters", {
    p_category_id: ctx.query.category ?? null,
  } as never);
  const took = Date.now() - started;
  if (took > 5000) log.warn("[slow-rpc]", "find_filters", took);

  if (error) {
    if (refusalCode(error) === "unknownCategory") return clientError("unknownCategory", 404);
    return readFailure(PATH, "filters read", readFailed(error, status));
  }
  const panel = data as { filters?: unknown; price?: unknown; version?: unknown } | null;
  if (
    panel === null ||
    typeof panel !== "object" ||
    !Array.isArray(panel.filters) ||
    typeof panel.version !== "string"
  ) {
    return serverError(PATH, new Error("find_filters returned no panel"));
  }
  return conditional(ctx.request, {
    etag: `"${panel.version}"`,
    body: panel,
    cache: "public, max-age=300",
  });
}

export const filtersGet = defineRoute({
  path: PATH,
  auth: "anon",
  query: FiltersQuery,
  badShape: () => clientError("badCategory", 400),
  handler,
});

export const Route = createFileRoute("/api/feed/filters")({
  server: { handlers: { GET: filtersGet } },
});
