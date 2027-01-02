import { createHash } from "node:crypto";

import { RELOAD_HANDLER } from "@/lib/error-page";
import { projectEnv } from "@/lib/supabase-door";
import { RAIL_INIT_SCRIPT } from "@/providers/rail-state";
import { rebuilt } from "@/server/answer";
import type { RequestScope } from "@/server/request-scope";

/**
 * Cursor bundle C1, fix A — EVERY RESPONSE CARRIES THE SECURITY HEADERS (OWASP ASVS V14.4, to the
 * OWASP Secure Headers Project's recommendations). One module builds them; `src/server.ts` applies
 * them at the one place every response passes (each `return` of its `fetch`;
 * scripts/conformance/security-headers.test.ts judges that), and a new outside host a browser
 * reads is one line in this file.
 *
 * ON EVERY ANSWER, in every build: `X-Content-Type-Options: nosniff`; `Referrer-Policy:
 * strict-origin-when-cross-origin`; `Strict-Transport-Security: max-age=31536000` (no
 * `includeSubDomains`, no `preload`: both are the operator's word later); `Permissions-Policy`
 * (the one thing the app asks the device for is the position, for its own pages); `X-Request-Id`
 * (the id src/server/log.ts puts on every line of the request).
 *
 * ON A BUILT SERVER ONLY (never a dev server, whose own tooling needs inline scripts and a
 * socket): `X-Frame-Options: DENY` and `Content-Security-Policy` — for an answer that is not HTML
 * `default-src 'none'; frame-ancestors 'none'`; for an HTML answer the page's own sources below.
 *
 * Never `*`, never `'unsafe-eval'`, never `'unsafe-inline'` in `script-src` (cursor bundle C1,
 * ruling 1, DEC-521; `style-src` keeps it, by design). Server-only hosts (the translation, model,
 * photo and geocoding providers) are not a browser's sources and stay out.
 */

/**
 * The map's tile hosts (the three src/routes/api/map/tiles.ts names): the browser draws the tiles
 * from them (`img-src`) and reads a failed tile's status from them (`connect-src`,
 * src/features/posting/map/leaflet.ts, `watchTiles`).
 */
export const TILE_ORIGINS: readonly string[] = [
  "https://static-map-tiles-api.arcgis.com",
  "https://ibasemaps-api.arcgis.com",
  "https://tile.openstreetmap.org",
];

/**
 * The robot check's origin (Stage 5 R5T, DEC-880; DEC-010): the box a screen draws loads Cloudflare
 * Turnstile's script from it (`script-src`) and shows the check in a frame of it (`frame-src`); the
 * script's address is src/lib/robot-check.ts's. No other frame is allowed.
 */
export const ROBOT_CHECK_ORIGIN = "https://challenges.cloudflare.com";

/**
 * The root error page's one inline handler (src/lib/error-page.ts: the Try again button). The
 * page is its own dependency-free document (DEC-517) and cannot take a nonce, so the policy
 * allows exactly this handler text by its hash (`'unsafe-hashes'`), nothing else inline.
 */
export const ERROR_PAGE_HANDLER = RELOAD_HANDLER;

/** The base64 SHA-256 of a script's or handler's text, as a CSP hash source. */
function hashSource(text: string): string {
  return `'sha256-${createHash("sha256").update(text).digest("base64")}'`;
}

/** The hash of the rail's pre-paint script, which app-shell draws inline (it takes no nonce). */
export const RAIL_SCRIPT_HASH = hashSource(RAIL_INIT_SCRIPT);
const ERROR_HANDLER_HASH = hashSource(ERROR_PAGE_HANDLER);

/** The four facts one answer's headers depend on. */
export type SecurityFacts = {
  /** Whether the answer is an HTML document. */
  html: boolean;
  /** The request's nonce (stamped on the framework's scripts by the router). */
  nonce: string;
  /** The database's origin (`https://<project>.supabase.co`), or null when none is configured. */
  databaseOrigin: string | null;
  /** Whether this is a dev server (`import.meta.env.DEV`). */
  dev: boolean;
};

/** The socket origin beside an http(s) origin: the database's realtime address. */
function socketOrigin(origin: string): string {
  return origin.replace(/^http/, "ws");
}

/** The policy of an HTML answer, directive by directive. */
function pagePolicy(nonce: string, databaseOrigin: string | null): string {
  const database = databaseOrigin === null ? [] : [databaseOrigin];
  const directives: Array<[string, string[]]> = [
    ["default-src", ["'self'"]],
    [
      "script-src",
      [
        "'self'",
        `'nonce-${nonce}'`,
        RAIL_SCRIPT_HASH,
        "'unsafe-hashes'",
        ERROR_HANDLER_HASH,
        ROBOT_CHECK_ORIGIN,
      ],
    ],
    ["style-src", ["'self'", "'unsafe-inline'"]],
    ["img-src", ["'self'", "data:", "blob:", ...database, ...TILE_ORIGINS]],
    ["font-src", ["'self'"]],
    ["connect-src", ["'self'", ...database, ...database.map(socketOrigin), ...TILE_ORIGINS]],
    ["media-src", ["'self'", "blob:"]],
    ["worker-src", ["'self'", "blob:"]],
    ["manifest-src", ["'self'"]],
    ["frame-src", [ROBOT_CHECK_ORIGIN]],
    ["object-src", ["'none'"]],
    ["base-uri", ["'self'"]],
    ["form-action", ["'self'"]],
    ["frame-ancestors", ["'none'"]],
  ];
  return directives.map(([name, sources]) => `${name} ${sources.join(" ")}`).join("; ");
}

/** The headers of one answer, from its four facts. Pure. */
export function securityHeaders(facts: SecurityFacts): Record<string, string> {
  const headers: Record<string, string> = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Strict-Transport-Security": "max-age=31536000",
    "Permissions-Policy": "geolocation=(self), camera=(), microphone=(), payment=(), usb=()",
  };
  if (facts.dev) return headers;
  headers["X-Frame-Options"] = "DENY";
  headers["Content-Security-Policy"] = facts.html
    ? pagePolicy(facts.nonce, facts.databaseOrigin)
    : "default-src 'none'; frame-ancestors 'none'";
  return headers;
}

/** The database's origin from the one env reader (CF-PROJECT-1), or null when unset or unparsable. */
function databaseOrigin(): string | null {
  const project = projectEnv();
  if (project === null) return null;
  try {
    return new URL(project.url).origin;
  } catch {
    return null;
  }
}

/**
 * The answer with the security headers and the request's id, rebuilt by `rebuilt`
 * (src/server/answer.ts: a stream is passed on unread, a bodiless answer stays bodiless, a socket
 * upgrade passes untouched).
 */
export function withSecurityHeaders(response: Response, scope: RequestScope): Response {
  if (response.status === 101) return response;
  const contentType = response.headers.get("content-type") ?? "";
  const facts: SecurityFacts = {
    html: /^\s*text\/html\b/i.test(contentType),
    nonce: scope.nonce,
    databaseOrigin: databaseOrigin(),
    dev: import.meta.env.DEV,
  };
  return rebuilt(response, { ...securityHeaders(facts), "X-Request-Id": scope.id });
}
