/**
 * cursor-stage3-x2 (contract 17, INC-1711) — THE BROWSER TESTS' REQUESTS HAVE A DEADLINE. Every
 * `fetch` a test or helper makes from Node goes through `deadlineFetch`: one deadline over the
 * answer and its body, and a failure that names the door or address and the time waited. A fetch
 * inside the page (page.evaluate) cannot import this module and carries
 * `signal: AbortSignal.timeout(20_000)` itself. CF-E2E-DEADLINE-1
 * (scripts/conformance/e2e-deadline.test.ts) holds both.
 */
export const FETCH_DEADLINE_MS = 20_000;

const NO_BODY = new Set([101, 204, 205, 304]);

export async function deadlineFetch(
  url: string,
  init: RequestInit = {},
  deadlineMs: number = FETCH_DEADLINE_MS,
): Promise<Response> {
  const started = Date.now();
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(deadlineMs) });
    const body = await response.arrayBuffer();
    return new Response(NO_BODY.has(response.status) ? null : body, response);
  } catch (error) {
    if (!(error instanceof DOMException) || error.name !== "TimeoutError") throw error;
    const waited = ((Date.now() - started) / 1000).toFixed(1);
    const where = url.split("?")[0] ?? url;
    throw new Error(`[e2e:deadline] ${where} did not answer: waited ${waited} s`, {
      cause: error,
    });
  }
}
