import { createFileRoute } from "@tanstack/react-router";

import { xml } from "@/server/answer";
import { defineRoute } from "@/server/route";
import { digestEtag, sitemapIndexXml } from "@/server/sitemap";

/**
 * Cursor bundle C1, fix F (INC-848) — THE SITEMAP INDEX.
 *
 *   GET /sitemap.xml → <sitemapindex> naming the pages file (`/sitemaps/pages.xml`)
 *
 * On `defineRoute` with `auth: "anon"`, as the category tree is. The index reads nothing from the
 * database: it names files, on the request's own origin, so its body is held by its own text
 * (the ETag is a digest of it) and a new file is one row of `SITEMAP_FILES`, never a new address.
 * `public/robots.txt` names this address. The ads' and the sellers' files are not built: the
 * signed-out read they need does not exist (INC-848 stays open for them).
 */

const PATH = "/sitemap.xml";
const CACHE = "public, max-age=3600, stale-while-revalidate=86400";

export const sitemapIndexGet = defineRoute({
  path: PATH,
  auth: "anon",
  handler: async ({ request }) => {
    const body = sitemapIndexXml(new URL(request.url).origin);
    return xml(request, { etag: digestEtag("sitemap-index", body), body, cache: CACHE });
  },
});

export const Route = createFileRoute("/sitemap.xml")({
  server: { handlers: { GET: sitemapIndexGet } },
});
