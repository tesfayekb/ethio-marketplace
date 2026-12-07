import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { errorText } from "@/lib/error-text";
import { clientAborted } from "@/server/answer";
import { log } from "@/server/log";
import { afterHookOf, runInRequestScope, type RequestScope } from "@/server/request-scope";
import { withSecurityHeaders } from "@/server/security-headers";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;
/** Whether the first request has reported the after-answer hook (Stage 2 B3, Part A). */
let hookReported = false;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// INC-085(c) — the flake family's face. Every path that serves the error page
// first logs [ssr-error] with the request and the true exception, so the shard
// log tails our reporter quotes on job failure carry the cause.
function logSsrError(request: Request, error: unknown) {
  let where = request.url;
  try {
    where = new URL(request.url).pathname;
  } catch {
    // Keep the raw URL; a malformed one is itself evidence.
  }
  // INC-625 — one rule for a caught error's text (src/lib/error-text.ts).
  // eslint-disable-next-line no-restricted-syntax -- the line names the Error's name
  const message = error instanceof Error ? `${error.name}: ${errorText(error)}` : errorText(error);
  const stack =
    // eslint-disable-next-line no-restricted-syntax -- only an Error has a stack
    error instanceof Error ? (error.stack ?? "").split("\n").slice(1, 4).join("\n") : "";
  log.error("[ssr-error]", where, message, stack);
  log.error(error);
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
//
// INC-421 — READ THE ORIGINAL, RETURN A FRESH RESPONSE. This function must
// read the body to recognise the swallowed shape, and in this stack reading
// a CLONE (`response.clone().text()`) leaves the ORIGINAL body disturbed:
// the wire answer then went out with `Content-Length: 0` and every 5xx JSON
// answer (56 call sites) reached the client empty. Reading the original and
// re-creating the Response with the same bytes, status and headers keeps
// every route's 5xx body intact — no route's status changes.
export async function normalizeCatastrophicSsrResponse(
  request: Request,
  response: Response,
): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.text();
  if (!isH3SwallowedErrorBody(body)) {
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }

  const error = consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`);
  const gone = clientAborted(request);
  if (gone) return gone;
  logSsrError(request, error);
  return new Response(renderErrorPage(error), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

/** 16 random bytes as base64: the request's nonce for the scripts the router draws (fix A). */
function newNonce(): string {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Fix E — one id per request, made here and never read from the request; every line the
    // server writes while this request is answered names it (src/server/log.ts). Fix A — and one
    // nonce, which the router stamps on the scripts it draws and the policy names.
    // Stage 2 B3, Part A — and the platform's hook for work after the answer, when its context
    // gives one (a function named `waitUntil`): read here and nowhere else (CF-AFT-1).
    const scope: RequestScope = {
      id: crypto.randomUUID(),
      nonce: newNonce(),
      after: afterHookOf(ctx),
    };
    return runInRequestScope(scope, async () => {
      // One line at the first request: which path this deployment runs for work after the answer.
      if (!hookReported) {
        hookReported = true;
        log.info(scope.after === null ? "after-answer hook: none" : "after-answer hook: platform");
      }
      try {
        const handler = await getServerEntry();
        const response = await handler.fetch(request, env, ctx);
        return withSecurityHeaders(
          await normalizeCatastrophicSsrResponse(request, response),
          scope,
        );
      } catch (error) {
        const gone = clientAborted(request);
        if (gone) return withSecurityHeaders(gone, scope);
        logSsrError(request, error);
        return withSecurityHeaders(
          new Response(renderErrorPage(error), {
            status: 500,
            headers: { "content-type": "text/html; charset=utf-8" },
          }),
          scope,
        );
      }
    });
  },
};
