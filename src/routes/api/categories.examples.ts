import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import { conditional, readFailure } from "@/server/answer";
import { defineRoute, type RouteContext } from "@/server/route";
import { versionCache } from "@/server/version-cache";
import { readFailed } from "@/lib/reader-failure";
import { marketQuery } from "@/lib/schemas/primitives";

/**
 * THE CATEGORY'S LINE OF EXAMPLES, for one market or for none.
 *
 *   GET /api/categories/examples[?market=] → { version, lines }
 *
 * The database's category_examples_view answers both members: a category's
 * line is two to four answers of its leading question, by category id. The
 * route asks nothing else. A market's answer is held sixty seconds; then the
 * view is asked once and its `version` decides whether the held body stays.
 */

const PATH = "/api/categories/examples";
const CACHE = "public, max-age=60, stale-while-revalidate=300";

/** A market's lines are served this long before the view is asked again. */
const HOLD_MS = 60_000;

/** Bodies held at once: above the count of country codes, and "no market". */
const MARKETS_HELD = 256;

const Label = z.string().nullable();

/** What category_examples_view answers: labels by category id. */
const Examples = z
  .object({
    version: z.string().min(1),
    lines: z.record(z.string(), z.array(z.object({ label_en: Label, label_am: Label }).strict())),
  })
  .strict();

type Examples = z.infer<typeof Examples>;

const LINES = versionCache<string, Examples>({ ttlMs: HOLD_MS, max: MARKETS_HELD });

type Client = NonNullable<RouteContext["supabase"]>;
type ViewArgs = Database["public"]["Functions"]["category_examples_view"]["Args"];

/** One read of the view; an answer of another shape is a failed read. */
async function examplesView(supabase: Client, market: string | undefined): Promise<Examples> {
  // The generator types the argument non-null; the view takes NULL for no market.
  const args: { [K in keyof ViewArgs]: ViewArgs[K] | null } = { p_market: market ?? null };
  const { data, error, status } = await supabase.rpc("category_examples_view", args as ViewArgs);
  if (error) throw readFailed(error, status);
  return Examples.parse(data);
}

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof marketQuery>>,
): Promise<Response> {
  const supabase = ctx.supabase;
  if (supabase === null) throw new Error("anonymous client missing");
  const { market } = ctx.query;
  const scope = market === undefined ? "" : `${market}-`;
  try {
    let asked: Examples | null = null;
    const held = await LINES.get(
      market ?? "",
      async () => {
        asked = await examplesView(supabase, market);
        return asked.version;
      },
      // The read above is the build: one view call, never two.
      async () => asked,
    );
    if (held === null) throw new Error("no category examples answer");
    return conditional(ctx.request, {
      etag: `"cat-examples-${scope}${held.version}"`,
      body: held.value,
      cache: CACHE,
    });
  } catch (error) {
    return readFailure(PATH, "category examples read", error);
  }
}

export const categoryExamplesGet = defineRoute({
  path: PATH,
  auth: "anon",
  query: marketQuery,
  badShape: "clientError",
  handler,
});

export const Route = createFileRoute("/api/categories/examples")({
  server: { handlers: { GET: categoryExamplesGet } },
});
