import { createHash } from "node:crypto";

import { siteHref } from "@/lib/safe-href";

/**
 * Cursor bundle C1, fix F (INC-848) — THE SITEMAP'S TEXT. Two routes answer it
 * (`/sitemap.xml`, the index; `/sitemaps/pages.xml`, the pages file) and both build their XML
 * here, so an address is made, escaped and absolute in one place. Every address is on the
 * request's own origin (as the pages' preferred addresses are, src/routes/__root.tsx) and goes
 * through `siteHref`, which refuses a path that is not a single-slash local one.
 */

/** The sitemaps.org namespace both documents declare. */
const NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9";

/** The pages every visitor may be sent to, whatever the catalogue holds. */
export const FIXED_PAGES: readonly string[] = ["/", "/terms", "/privacy"];

/** The pages file the index names (one row of the index per file). */
export const SITEMAP_FILES: readonly string[] = ["/sitemaps/pages.xml"];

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

function locations(origin: string, paths: readonly string[]): string[] {
  return paths.map((path) => {
    const href = siteHref(origin, path);
    if (href === null) throw new Error("sitemap address outside the request's origin");
    return xmlEscape(href);
  });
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

/** A strong validator for a document that depends on nothing but its own text. */
export function digestEtag(prefix: string, text: string): string {
  return `"${prefix}-${createHash("sha256").update(text).digest("hex").slice(0, 16)}"`;
}
