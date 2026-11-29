import { errorStack, errorText } from "@/lib/error-text";
import { gateRefusal, readerFailure } from "@/lib/reader-failure";
import type { Refusal } from "@/lib/refusal";
import {
  doorAnswer,
  logRouteError,
  routeJson,
  upstreamFailed,
  upstreamUnavailable,
} from "@/server/supabase/user-client";
import { log } from "@/server/log";

/**
 * Foundations turn 2 (DEC-237) — THE TWO ENVELOPES (B2). A route on
 * `defineRoute` answers with one of these and nothing else: never raw
 * Postgres or provider text in a body (INC-447's class, closed structurally).
 * The door-answer helpers stay implemented in user-client.ts and are
 * re-exported here so a route imports its answers from one module.
 */

/** Success: JSON out, never cached unless the route declares a cache. */
export function ok(
  body: unknown,
  init?: { status?: number; cache?: string; headers?: Record<string, string> },
): Response {
  const response = routeJson(body, init?.status ?? 200);
  if (init?.cache !== undefined) response.headers.set("Cache-Control", init.cache);
  for (const [name, value] of Object.entries(init?.headers ?? {}))
    response.headers.set(name, value);
  return response;
}

/** Whether the request's `If-None-Match` (a comma-separated list, compared tag by tag) holds `etag`. */
function holdsTag(request: Request, etag: string): boolean {
  const tags =
    request.headers
      .get("If-None-Match")
      ?.split(",")
      .map((tag) => tag.trim()) ?? [];
  return tags.includes(etag);
}

/** The one strong-ETag answer; a comma-separated list is compared tag by tag. */
export function conditional(
  request: Request,
  init: { etag: string; body: unknown; cache: string; vary?: string },
): Response {
  if (holdsTag(request, init.etag)) return notModified(init.etag, init.cache, init.vary);
  return ok(init.body, {
    cache: init.cache,
    headers: { ETag: init.etag, Vary: init.vary ?? "Accept-Encoding" },
  });
}

/**
 * Cursor bundle C1, fix F (INC-848) — THE ONE XML ANSWER: a document as `application/xml`, with
 * the strong ETag, the cache line and the variation `conditional` carries, and the same 304 for a
 * matching `If-None-Match`. Nosniff, as the other text answers.
 */
export function xml(
  request: Request,
  init: { etag: string; body: string; cache: string; vary?: string },
): Response {
  if (holdsTag(request, init.etag)) return notModified(init.etag, init.cache, init.vary);
  return new Response(init.body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": init.cache,
      ETag: init.etag,
      Vary: init.vary ?? "Accept-Encoding",
    },
  });
}

/** A conditional hit carries no body, with the same cache and variation metadata. */
export function notModified(etag: string, cache: string, vary?: string): Response {
  return new Response(null, {
    status: 304,
    headers: { ETag: etag, "Cache-Control": cache, Vary: vary ?? "Accept-Encoding" },
  });
}

/** Only an absolute HTTPS URL or a single-slash local path may redirect. */
export function redirect(
  location: string,
  init: { status?: 301 | 302 | 303 | 307 | 308; cache?: string; headers?: Record<string, string> },
): Response {
  // Backslashes and control characters can turn a local path into a foreign authority.
  if (
    [...location].some(
      (character) =>
        character === "\\" || character.charCodeAt(0) <= 32 || character.charCodeAt(0) === 127,
    )
  )
    throw new Error("invalid redirect location");
  const local = location.startsWith("/") && !location.startsWith("//");
  if (!local) {
    const parsed = new URL(location);
    if (!location.startsWith("https://") || parsed.protocol !== "https:" || !parsed.hostname)
      throw new Error("invalid redirect location");
  }
  const headers = new Headers(init.headers ?? {});
  headers.set("Location", location);
  headers.set("Cache-Control", init.cache ?? "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(null, { status: init.status ?? 302, headers });
}

/** The public QR/photo readers' text answer, never cached unless declared. */
export function plain(text: string, status: number, init?: { cache?: string }): Response {
  return new Response(text, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": init?.cache ?? "no-store",
    },
  });
}

/** A refusal the client renders: the one shape, in `src/lib/refusal.ts` (DEC-339). */
export type { Refusal };

/** The posting contract: refusals at 200, `ok: false`. */
export function verdict(refusals: Refusal[], status = 200): Response {
  return routeJson({ ok: false, refusals }, status);
}

/** The readers' contract: a machine code and its status, never a sentence. */
export function clientError(
  code: string,
  status: 400 | 401 | 403 | 404 | 409 | 413 | 415 | 429,
  extra?: Record<string, string | number>,
): Response {
  return routeJson({ error: code, ...extra }, status);
}

/**
 * Foundations turn A1 (INC-886) — THE WORDED REFUSAL BEYOND THE CLIENT'S OWN: a request the
 * route understood but cannot serve (422 — the provider does not offer it), an outside answer
 * that failed (502) or a service not reachable or switched off (503). The same `{ error, …extra }`
 * shape clientError answers; no route sends a status of 400 or more through `ok` (RFL-1).
 */
export function refused(
  code: string,
  status: 422 | 502 | 503,
  extra?: Record<string, string | number>,
): Response {
  return routeJson({ error: code, ...extra }, status);
}

/**
 * Foundations turn A1 (INC-886) — a model provider's own 4xx, worded once for every AI route:
 * 400/422 the model refused the request, 401/403 the key refused, 429 rate limited; any other
 * 4xx is an outside answer that failed (502).
 */
export function providerRefusal(status: number, extra?: Record<string, string | number>): Response {
  if (status === 400) return clientError("modelRefused", 400, extra);
  if (status === 422) return refused("modelRefused", 422, extra);
  if (status === 401 || status === 403) return clientError("modelKeyRefused", status, extra);
  if (status === 429) return clientError("modelRateLimited", 429, extra);
  return refused("modelCallFailed", 502, extra);
}

/**
 * Foundations turn 12 — the step-up answer every staff door gives (428, P0009). DEC-465: a staff
 * route answers the same, carrying the sentence the door raises for the same case — `noFactor`
 * for an account with no verified factor (`step-up required: no verified factor`), otherwise
 * `step-up required`.
 */
export function stepUpRequired(noFactor = false): Response {
  return routeJson(
    {
      error: noFactor ? "step-up required: no verified factor" : "step-up required",
      code: "P0009",
    },
    428,
  );
}

/**
 * INC-871 — THE ONE ABANDONED-REQUEST ANSWER. A request whose client has gone
 * (a navigation, a closed tab, a cancelled fetch) is not a server failure: one
 * `[client-aborted]` line and an empty 499 — no incident, no `[ssr-error]`.
 * Keyed on the request's own signal, never on an error's message text. Null on
 * a live request.
 */
export function clientAborted(request: Request): Response | null {
  if (!request.signal.aborted) return null;
  log.error("[client-aborted]", request.method, new URL(request.url).pathname);
  return new Response(null, { status: 499 });
}

/**
 * DEC-474 Part F — THE SERVER'S ONE REPORT TRIGGER: a failure it answered is reported
 * (src/server/error-reports.ts, loaded on demand) and never awaited, so the answer goes out
 * whatever the report does. A failed load is logged once, never reported.
 */
export function reportFailureLater(kind: "route" | "upstream", path: string, error: unknown): void {
  void import("@/server/error-reports")
    .then((reports) => reports.reportServerFailure(kind, path, error))
    .catch((failure: unknown) => log.error("[error-report] write failed", errorText(failure)));
}

/**
 * A throw the route did not declare: the client gets a generic line and an
 * incident id; the log gets the full stack under the SAME id — never the
 * error's message in the body.
 */
export function serverError(path: string, error: unknown): Response {
  const incident = crypto.randomUUID();
  // INC-1215 — what is not an Error (a database error object, a string) is read through `errorText`,
  // never templated whole (`[object Object]`).
  // INC-815 — the stack is wanted when it exists.
  const text = errorStack(error) || errorText(error);
  logRouteError(path, `[incident ${incident}] ${text}`);
  // DEC-474 Part F — every 500 is reported (cleaned, grouped); the report never holds the answer.
  reportFailureLater("route", path, error);
  return routeJson({ error: "server error", incident }, 500);
}

/**
 * Foundations turn 3 — THE ONE BINARY ANSWER: the bytes, their content type,
 * never cached unless a Cache-Control is given. No route builds its own
 * `new Response` for bytes.
 */
export function bytes(
  body: Uint8Array | ArrayBuffer,
  contentType: string,
  init?: { status?: number; headers?: Record<string, string> },
): Response {
  // A fresh ArrayBuffer-backed copy: the answer owns its bytes.
  const source = body instanceof ArrayBuffer ? new Uint8Array(body) : body;
  const copy = new Uint8Array(source.byteLength);
  copy.set(source);
  const headers = new Headers(init?.headers ?? {});
  headers.set("Content-Type", contentType);
  if (!headers.has("Cache-Control")) headers.set("Cache-Control", "no-store");
  return new Response(copy, { status: init?.status ?? 200, headers });
}

/**
 * Cursor bundle C1, fix A — THE ONE REBUILD OF AN ANSWER WITH HEADERS SET. An answer's own headers
 * can be immutable (a redirect, a fetched response), so the answer is built again with the new
 * headers over the old ones. The body is handed on as it is and never read (a stream stays a
 * stream); a status that carries no body (204, 205, 304) stays bodiless; a socket upgrade (101)
 * cannot be built again and is returned untouched.
 */
export function rebuilt(response: Response, headers: Record<string, string>): Response {
  if (response.status === 101) return response;
  const next = new Headers(response.headers);
  for (const [name, value] of Object.entries(headers)) next.set(name, value);
  const bodiless = response.status === 204 || response.status === 205 || response.status === 304;
  return new Response(bodiless ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: next,
  });
}

/**
 * Foundations turn 11 (DEC-237) — THE ONE DOWNLOAD ANSWER. UTF-8 bytes, an
 * RFC 6266 attachment with the RFC 5987 `filename*` form, nosniff, never
 * cached. A filename carrying `"`, `\`, `/` or a control character throws: the
 * header cannot be injected, and callers build names from format-checked parts.
 */
export function download(text: string, init: { filename: string; contentType: string }): Response {
  const name = init.filename;
  if (
    name === "" ||
    [...name].some((character) => {
      const code = character.charCodeAt(0);
      return (
        character === '"' || character === "\\" || character === "/" || code < 32 || code === 127
      );
    })
  )
    throw new Error("invalid download filename");
  const ascii = [...name]
    .map((character) => (character.charCodeAt(0) > 126 ? "_" : character))
    .join("");
  const encoded = encodeURIComponent(name).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return new Response(new TextEncoder().encode(text), {
    status: 200,
    headers: {
      "Content-Type": init.contentType,
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}

export { doorAnswer, upstreamFailed, upstreamUnavailable };

/**
 * The client statuses a reader's refusal answers at (the one table's, `refusalStatus`): the
 * gate's, GONE 404 and CHANGED 409 (cursor-bundle-7a, INC-1287).
 */
function refusalAnswerStatus(status: number): 400 | 401 | 403 | 404 | 409 | 429 | null {
  return status === 400 ||
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 409 ||
    status === 429
    ? status
    : null;
}

/**
 * The one database-read failure answer, never exposing diagnostic text. F1-7d (INC-1221) — a
 * reader's refusal (`gateRefusal`) answers its code at the status the one table gives it, a
 * step-up the one 428, never a 500 with an incident.
 */
export function readFailure(path: string, what: string, error: unknown): Response {
  const refused = gateRefusal(error);
  if (refused !== null) {
    if (refused.status === 428) return stepUpRequired();
    const answerStatus = refusalAnswerStatus(refused.status);
    if (answerStatus !== null)
      return clientError(
        refused.code,
        answerStatus,
        refused.detail === undefined ? undefined : { detail: refused.detail },
      );
  }
  const failure = readerFailure(error);
  const status = failure.status ?? 500;
  return upstreamFailed({ message: failure.message }, status)
    ? upstreamUnavailable(path, what, status)
    : serverError(path, error);
}
