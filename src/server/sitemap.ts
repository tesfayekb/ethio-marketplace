import { createHash } from "node:crypto";

import { listingPath } from "@/features/ad-page/address";
import { siteHref } from "@/lib/safe-href";

/**
 * Cursor bundle C1, fix F (INC-848) — THE SITEMAP'S TEXT. Three routes answer it
 * (`/sitemap.xml`, the index; `/sitemap-pages.xml`, the pages file; `/sitemap-ads.xml?page=<n>`,
 * the ads' files, cursor bundle C2a) and all build their XML here, so an address is made, escaped and absolute in one place. Every address is on the
 * request's own origin (as the pages' preferred addresses are, src/routes/__root.tsx) and goes
 * through `siteHref`, which refuses a path that is not a single-slash local one.
 */

/** The sitemaps.org namespace both documents declare. */
const NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9";

/** The pages every visitor may be sent to, whatever the catalogue holds. */
export const FIXED_PAGES: readonly string[] = [
  "/",
  "/terms",
  "/privacy",
  "/why-refused",
  "/contact",
];

/** The pages file the index names (one row of the index per file). */
export const SITEMAP_FILES: readonly string[] = ["/sitemap-pages.xml"];

/** The ads' file (cursor bundle C2a): one file per `ADS_PER_FILE` addresses, `?page=<n>`. */
export const ADS_FILE = "/sitemap-ads.xml";

/** The sitemaps.org ceiling on a file's addresses. */
export const ADS_PER_FILE = 50_000;

/** The ads one read of `sitemap_listing_page` returns at most (its own ceiling). */
export const ADS_READ_SIZE = 5000;

/** How many ads' files hold `count` addresses: at least one, so the first address always answers. */
export function adsFileCount(count: number): number {
  return Math.max(1, Math.ceil(count / ADS_PER_FILE));
}

/** The ads' files the index names for `count` addresses: `/sitemap-ads.xml?page=1` … `?page=<n>`. */
export function adsFiles(count: number): string[] {
  return Array.from(
    { length: count > 0 ? adsFileCount(count) : 0 },
    (_, at) => `${ADS_FILE}?page=${at + 1}`,
  );
}

/** An address of the ads' file: the ad's own path, and when it last changed. */
export type AdEntry = { title: string; publicId: string; updatedAt: string };

/** XML text: the five characters that cannot stand in an element's text. */
export function xmlEscape(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** A category's page address. The slug is a path segment, never a path. */
export function categoryPath(slug: string): string {
  return `/c/${encodeURIComponent(slug)}`;
}

function location(origin: string, path: string): string {
  const href = siteHref(origin, path);
  if (href === null) throw new Error("sitemap address outside the request's origin");
  return xmlEscape(href);
}

function locations(origin: string, paths: readonly string[]): string[] {
  return paths.map((path) => location(origin, path));
}

const HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n';

/** The sitemap index: one `<sitemap>` per file. */
export function sitemapIndexXml(origin: string, files: readonly string[] = SITEMAP_FILES): string {
  const rows = locations(origin, files).map((loc) => `  <sitemap><loc>${loc}</loc></sitemap>\n`);
  return `${HEAD}<sitemapindex xmlns="${NAMESPACE}">\n${rows.join("")}</sitemapindex>\n`;
}

/** A pages file: one `<url>` per address. */
export function urlSetXml(origin: string, paths: readonly string[]): string {
  const rows = locations(origin, paths).map((loc) => `  <url><loc>${loc}</loc></url>\n`);
  return `${HEAD}<urlset xmlns="${NAMESPACE}">\n${rows.join("")}</urlset>\n`;
}

/** The W3C datetime of a stored timestamp; an unreadable one is a failure, never a missing date. */
function lastmodOf(updatedAt: string): string {
  const at = new Date(updatedAt);
  if (!Number.isFinite(at.getTime())) throw new Error("sitemap: an ad's updated_at is unreadable");
  return at.toISOString();
}

/** An ads' file: one `<url>` per ad, at `listingPath`, with `<lastmod>` from its `updated_at`. */
export function adsUrlSetXml(origin: string, ads: readonly AdEntry[]): string {
  const rows = ads.map((ad) => {
    const loc = location(origin, listingPath(ad.title, ad.publicId));
    return `  <url><loc>${loc}</loc><lastmod>${lastmodOf(ad.updatedAt)}</lastmod></url>\n`;
  });
  return `${HEAD}<urlset xmlns="${NAMESPACE}">\n${rows.join("")}</urlset>\n`;
}

/** A strong validator for a document that depends on nothing but its own text. */
export function digestEtag(prefix: string, text: string): string {
  return `"${prefix}-${createHash("sha256").update(text).digest("hex").slice(0, 16)}"`;
}
