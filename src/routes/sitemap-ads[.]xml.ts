import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { clientError, readFailure, xml } from "@/server/answer";
import { defineRoute, type RouteContext } from "@/server/route";
import { siteOrigin } from "@/server/site-origin";
import {
  adsFileCount,
  adsUrlSetXml,
  ADS_PER_FILE,
  ADS_READ_SIZE,
  digestEtag,
  type AdEntry,
} from "@/server/sitemap";
import { versionCache } from "@/server/version-cache";
import { readFailed } from "@/lib/reader-failure";

/**
 * Cursor bundle C2a (INC-848) — THE SITEMAP'S ADS FILE.
 *
 *   GET /sitemap-ads.xml?page=<n> → <urlset>: one `<url>` (address by `listingPath`, `<lastmod>`
 *                                    from `updated_at`) per ad a signed-out visitor can open,
 *                                    50,000 a page (the sitemaps.org limit), in `id` order
 *
 * The form of `/sitemap-pages.xml`: `defineRoute` with `auth: "anon"`, the keyset read in pages of
 * 5000 (`ADS_READ_SIZE`) of `sitemap_listing_page` (only the ads the public ad page opens), made
 * with the server's own client — the browser roles hold no grant on the two readers (INC-846) —
 * and every address built on the site's origin (`siteOrigin`; INC-1440). `page` is a strict
 * shape, 1 or more (absent reads as 1); a page past the last answers `noSuchPage` 404. The
 * pages before the asked one are walked for their last id only, so a file is the same rows
 * whichever file is asked first. A failed read answers the boundary's error, never a shorter
 * file (F4). The index (`/sitemap.xml`) names one file per 50,000 from `sitemap_listing_count`.
 * The sellers' file is not built: no public seller page exists (INC-848 stays open for it).
 */

const PATH = "/sitemap-ads.xml";
const CACHE = "public, max-age=3600, stale-while-revalidate=86400";

const AdsQuery = z
  .object({
    page: z
      .string()
      .regex(/^[1-9]\d{0,5}$/)
      .transform(Number)
      .optional(),
  })
  .strict();

type AdRow = { id: string; public_id: string; title: string; updated_at: string };

/** One keyset read of `sitemap_listing_page` after `after` (null: from the start). */
async function readAds(
  admin: Awaited<ReturnType<RouteContext["service"]>>,
  after: string | null,
): Promise<AdRow[]> {
  const read = await admin.rpc("sitemap_listing_page", {
    // The reader has no default for `p_after`: a call that leaves it out finds no function. The first
    // page asks from the start with a JSON null (the function reads NULL as "from the start").
    p_after: after as never,
    p_limit: ADS_READ_SIZE,
  });
  if (read.error) throw readFailed(read.error, read.status);
  if (!Array.isArray(read.data)) throw new Error("sitemap_listing_page answered no list");
  return read.data;
}

/**
 * INC-1392 — the held pages (public-path database work is version-cached). No ads version exists in
 * the database, so a page's version is the window it was read in: one read of the count and of the
 * page's keyset walk per page per window, however many crawlers ask. The held value is the entries,
 * never the document: every address is built on the request's own origin. A page past the last is
 * never held (the count answers it each time), a failed read is never held (versionCache drops it),
 * and four pages bound the memory (50,000 entries each).
 */
const WINDOW_MS = 300_000;
const HELD = versionCache<number, { ads: AdEntry[] }>({ ttlMs: 0, max: 4 });

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof AdsQuery>>,
): Promise<Response> {
  const page = ctx.query.page ?? 1;
  let beyond = false;
  try {
    const held = await HELD.get(
      page,
      async () => String(Math.floor(Date.now() / WINDOW_MS)),
      async () => {
        const admin = await ctx.service();
        const counted = await admin.rpc("sitemap_listing_count");
        if (counted.error) throw readFailed(counted.error, counted.status);
        if (typeof counted.data !== "number")
          throw new Error("sitemap_listing_count answered no number");
        if (page > adsFileCount(counted.data)) {
          beyond = true;
          return null;
        }
        const first = (page - 1) * ADS_PER_FILE;
        const last = first + ADS_PER_FILE;
        const ads: AdEntry[] = [];
        let after: string | null = null;
        // The count bounds the walk, so no read comes back empty.
        for (let seen = 0; seen < Math.min(last, counted.data); seen += ADS_READ_SIZE) {
          const rows: AdRow[] = await readAds(admin, after);
          for (const [at, row] of rows.entries())
            if (seen + at >= first)
              ads.push({ title: row.title, publicId: row.public_id, updatedAt: row.updated_at });
          const tail = rows[rows.length - 1];
          if (tail === undefined || rows.length < ADS_READ_SIZE) break;
          after = tail.id;
        }
        return { ads };
      },
    );
    if (held === null) {
      if (beyond) return clientError("noSuchPage", 404);
      throw new Error("the held ads page answered nothing");
    }
    const body = adsUrlSetXml(siteOrigin(ctx.request), held.value.ads);
    return xml(ctx.request, { etag: digestEtag("sitemap-ads", body), body, cache: CACHE });
  } catch (error) {
    return readFailure(PATH, "sitemap ads read", error);
  }
}

export const sitemapAdsGet = defineRoute({
  path: PATH,
  auth: "anon",
  query: AdsQuery,
  badShape: () => clientError("badPage", 400),
  handler,
});

export const Route = createFileRoute("/sitemap-ads.xml")({
  server: { handlers: { GET: sitemapAdsGet } },
});
