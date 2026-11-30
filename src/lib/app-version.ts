/**
 * ACT-034 (Lovable L7) — THE BUILD'S ONE VERSION, as vite.config.ts defines it (the commit when
 * the builder exposes one, else the build's UTC time stamp). Read by the error-report sender
 * (`appVersion`) and by the service worker's registration (`/sw.js?v=<version>`), which names
 * its caches by it so a deploy replaces them. A value that does not meet the report's rule
 * (src/lib/schemas/error-report.ts) is null — never invented.
 */
const VERSION_RULE = /^[0-9A-Za-z._-]{1,40}$/;

export function appVersionOf(raw: unknown): string | null {
  return typeof raw === "string" && VERSION_RULE.test(raw) ? raw : null;
}

export const APP_VERSION: string | null = appVersionOf(import.meta.env["VITE_APP_VERSION"]);
