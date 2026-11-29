import { createFileRoute } from "@tanstack/react-router";

import { readFailure, xml } from "@/server/answer";
import { defineRoute, type RouteContext } from "@/server/route";
import { adsFiles, digestEtag, SITEMAP_FILES, sitemapIndexXml } from "@/server/sitemap";
import { readFailed } from "@/lib/reader-failure";

/**
 * Cursor bundle C1, fix F (INC-848); the ads' files by cursor bundle C2a — THE SITEMAP INDEX.
 *
 *   GET /sitemap.xml → <sitemapindex> naming the pages file (`/sitemap-pages.xml`) and one ads
 *                      file (`/sitemap-ads.xml?page=<n>`) per 50,000 ads a signed-out visitor
 *                      can open
 *
 * On `defineRoute` with `auth: "anon"`, as the category tree is. The one read is
 * `sitemap_listing_count` (a number); the files are named on the request's own origin and the
 * body is held by its own text (the ETag is a digest of it), so a new file is one row of
 * `SITEMAP_FILES`, never a new address. A failed count answers the boundary's error, never an
 * index without the ads' files (F4). `public/robots.txt` names this address. The sellers' file
 * is not built: no public seller page exists (INC-848 stays open for it).
 */

const PATH = "/sitemap.xml";
const CACHE = "public, max-age=3600, stale-while-revalidate=86400";

async function handler(ctx: RouteContext): Promise<Response> {
  const supabase = ctx.supabase;
  if (supabase === null) throw new Error("anonymous client missing");
  try {
    const counted = await supabase.rpc("sitemap_listing_count");
    if (counted.error) throw readFailed(counted.error, counted.status);
    if (typeof counted.data !== "number")
      throw new Error("sitemap_listing_count answered no number");
    const origin = new URL(ctx.request.url).origin;
    const body = sitemapIndexXml(origin, [...SITEMAP_FILES, ...adsFiles(counted.data)]);
    return xml(ctx.request, { etag: digestEtag("sitemap-index", body), body, cache: CACHE });
  } catch (error) {
    return readFailure(PATH, "sitemap index read", error);
  }
}

export const sitemapIndexGet = defineRoute({ path: PATH, auth: "anon", handler });

export const Route = createFileRoute("/sitemap.xml")({
  server: { handlers: { GET: sitemapIndexGet } },
});
