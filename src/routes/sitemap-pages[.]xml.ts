import { createFileRoute } from "@tanstack/react-router";

import { readFailure, notModified, xml } from "@/server/answer";
import { defineRoute, type RouteContext } from "@/server/route";
import { siteOrigin } from "@/server/site-origin";
import { categoryPath, FIXED_PAGES, urlSetXml } from "@/server/sitemap";
import { versionCache } from "@/server/version-cache";
import { readAllPages } from "@/lib/read-all-pages";
import { readFailed } from "@/lib/reader-failure";

/**
 * Cursor bundle C1, fix F (INC-848) — THE SITEMAP'S PAGES FILE, VERSION-KEYED.
 *
 *   GET /sitemap-pages.xml → <urlset>: `/`, `/terms`, `/privacy`, `/why-refused` and `/c/<slug>` of every
 *                             category the anonymous client reads as active
 *
 * The form of `src/routes/api/categories.tree.ts`: `defineRoute` with `auth: "anon"` (the
 * publishable client, RLS as anon — only rows a signed-out read returns), the one `versionCache`
 * on `get_category_tree_version` (ttl 0: the version is asked on every request and the held
 * slugs are reused only while it stands), `readAllPages` (keyset), and the conditional answer.
 * The held value is the slugs, never the document: every address is built on the site's origin
 * (`siteOrigin`: the request's own when its host is one of the site's, else the canonical one;
 * INC-1440). A failed read answers the boundary's error, never an empty file (F4). The ads' and the
 * sellers' files are not here: a signed-out read cannot list them (INC-848 stays open).
 */

const PATH = "/sitemap-pages.xml";
const CACHE = "public, max-age=3600, stale-while-revalidate=86400";

/** The held value: the active categories' slugs, in the order the keyset read gave them. */
const SLUGS = versionCache<"slugs", { slugs: string[] }>({ ttlMs: 0, max: 1 });

/** F4 — a failed page read is a failure, never a shorter file. */
function pageFailed(error: unknown): never {
  throw readFailed(error, 500);
}

async function handler(ctx: RouteContext): Promise<Response> {
  const supabase = ctx.supabase;
  if (supabase === null) throw new Error("anonymous client missing");
  const etagOf = (version: string) => `"sitemap-pages-${version}"`;
  let seen = "";
  try {
    const held = await SLUGS.get(
      "slugs",
      async () => {
        const { data, error, status } = await supabase.rpc("get_category_tree_version");
        if (error) throw readFailed(error, status);
        const resolved = typeof data === "string" ? data : "";
        if (resolved === "") throw new Error("no category tree version");
        seen = resolved;
        return resolved;
      },
      async (version) => {
        // A cold conditional hit: nothing is read and nothing is held.
        if (ctx.request.headers.get("If-None-Match") === etagOf(version)) return null;
        const rows = await readAllPages(
          (after, limit) => {
            const query = supabase
              .from("categories")
              .select("id,slug")
              .eq("is_active", true)
              .order("id")
              .limit(limit);
            return after === null ? query : query.gt("id", after);
          },
          (row) => row.id,
        ).catch(pageFailed);
        return { slugs: rows.map((row) => row.slug) };
      },
    );
    if (held === null) return notModified(etagOf(seen), CACHE);
    return xml(ctx.request, {
      etag: etagOf(held.version),
      body: urlSetXml(siteOrigin(ctx.request), [
        ...FIXED_PAGES,
        ...held.value.slugs.map(categoryPath),
      ]),
      cache: CACHE,
    });
  } catch (error) {
    return readFailure(PATH, "sitemap read", error);
  }
}

export const sitemapPagesGet = defineRoute({ path: PATH, auth: "anon", handler });

export const Route = createFileRoute("/sitemap-pages.xml")({
  server: { handlers: { GET: sitemapPagesGet } },
});
