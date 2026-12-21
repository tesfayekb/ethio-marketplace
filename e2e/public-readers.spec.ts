import { CANONICAL_ORIGIN } from "../src/server/site-origin";
import { expect, test } from "./fixtures";
import { asAnonymous } from "./helpers/door-callers";

/**
 * CURSOR STAGE 5, LANE C-2 (INC-846, INC-1439, INC-1440) — THE PUBLIC READERS (PBR-1..PBR-4).
 *
 * The two sitemap readers belong to the server alone: a signed-out call of either through the REST
 * API is refused, and the ads' file and the index still answer, because their routes read through
 * the server's own client (PBR-1, PBR-2). Every address a sitemap writes is built on the site's own
 * origin: a request that names a host the list does not hold gets the canonical origin, and a
 * request that names a listed host gets that host (PBR-3, PBR-4).
 *
 * J-audit: signed-out reads only; no identity, scratch row, mutable fixture or cleanup is needed.
 * The two readers are called with the publishable key alone and never write.
 */

/** The host the list holds, asked from this machine; the port is the served application's own. */
const LISTED_HOST = "localhost";
/** A host the list does not hold, and one the dev server still lets through (`*.localhost`). */
const UNLISTED_HOST = "unlisted.localhost";

/** Every `<loc>` of a sitemap document, in order. */
function locsOf(body: string): string[] {
  return [...body.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1] ?? "");
}

test.describe("PUBLIC READERS", () => {
  test("PBR-1 a signed-out call of the ads' reader is refused, and the ads' file still answers", async ({
    request,
  }) => {
    const anonymous = await asAnonymous();
    const refused = await anonymous.rpc("sitemap_listing_page", { p_limit: 1 });
    expect(refused.data).toBeNull();
    expect(refused.error, "the browser roles hold no grant of the reader").toContain(
      "sitemap_listing_page",
    );

    const response = await request.get("/sitemap-ads.xml");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/xml/);
    expect(await response.text()).toContain("<urlset");
  });

  test("PBR-2 a signed-out call of the count reader is refused, and the index still answers", async ({
    request,
  }) => {
    const anonymous = await asAnonymous();
    const refused = await anonymous.rpc("sitemap_listing_count");
    expect(refused.data).toBeNull();
    expect(refused.error, "the browser roles hold no grant of the reader").toContain(
      "sitemap_listing_count",
    );

    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/xml/);
    const body = await response.text();
    expect(body).toContain("<sitemapindex");
    expect(locsOf(body).length).toBeGreaterThan(0);
  });

  test("PBR-3 an unlisted host asked for the index gets every address on the canonical origin", async ({
    request,
    baseURL,
  }) => {
    const port = new URL(baseURL ?? "").port;
    const response = await request.get("/sitemap.xml", {
      headers: { Host: `${UNLISTED_HOST}:${port}` },
    });
    expect(response.status()).toBe(200);
    const locs = locsOf(await response.text());
    expect(locs.length).toBeGreaterThan(0);
    for (const loc of locs) expect(loc.startsWith(`${CANONICAL_ORIGIN}/`), loc).toBe(true);
  });

  test("PBR-4 a listed host asked for the index gets every address on that host", async ({
    request,
    baseURL,
  }) => {
    const port = new URL(baseURL ?? "").port;
    const response = await request.get("/sitemap.xml", {
      headers: { Host: `${LISTED_HOST}:${port}` },
    });
    expect(response.status()).toBe(200);
    const locs = locsOf(await response.text());
    expect(locs.length).toBeGreaterThan(0);
    for (const loc of locs)
      expect(loc.startsWith(`http://${LISTED_HOST}:${port}/`), loc).toBe(true);
  });
});
