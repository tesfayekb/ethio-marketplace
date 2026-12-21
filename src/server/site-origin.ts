/**
 * Cursor stage 5, lane C-2 (contract 3, INC-1440) — THE SITE ORIGIN.
 *
 * Every absolute address the server writes into an answer (a sitemap's `<loc>`, a mail's link, a
 * QR code's text) is built on one origin: the request's own when its host is one of the site's
 * (`SITE_HOSTS`), otherwise `CANONICAL_ORIGIN`. A host header a request carries is a claim, not a
 * fact, so a host the list does not hold never reaches an answer; the list is code, not
 * configuration a request can change. An unlisted host is never refused: a crawler always gets a
 * valid file, on the canonical origin.
 *
 * Server only. The domain cutover changes `CANONICAL_HOST` (the list's first line) and nothing
 * else. `scripts/conformance/site-origin.test.ts` (SIO-5, SIO-6) holds every other place under
 * `src/routes/` and `src/server/` from reading a request's origin to write an address.
 */

/** The published site's host until the domain cutover; the first line of `SITE_HOSTS`. */
const CANONICAL_HOST = "my-market-dawn.lovable.app";

/**
 * The hosts that may appear in a written address, lower-case as `URL.hostname` writes them: the
 * published site, the production domain with and without `www`, the editor's preview, and the
 * loopback hosts (any port; a port is not part of a hostname).
 */
export const SITE_HOSTS: readonly string[] = [
  CANONICAL_HOST,
  "ethio.com",
  "www.ethio.com",
  "id-preview--b0521dfa-0e8c-4bc6-a635-16d3246b540f.lovable.app",
  "localhost",
  "127.0.0.1",
  "[::1]",
];

/** The origin an unlisted host gets. */
export const CANONICAL_ORIGIN = `https://${CANONICAL_HOST}`;

const LISTED: ReadonlySet<string> = new Set(SITE_HOSTS);

/**
 * The origin a written address is built on: `request`'s own origin (scheme, host and port as the
 * request carries them) when its host is on `SITE_HOSTS`, else `CANONICAL_ORIGIN`. The URL parser
 * lower-cases a host, so a host that differs only in case is the listed one.
 */
export function siteOrigin(request: Request): string {
  const url = new URL(request.url);
  return LISTED.has(url.hostname) ? url.origin : CANONICAL_ORIGIN;
}
