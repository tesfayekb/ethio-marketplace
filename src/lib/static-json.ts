import { CALL_DEADLINES_MS } from "@/lib/call-deadline";

/**
 * INC-1385 — the static-JSON read in its own module, off the shared shell every page downloads:
 * only the translations console reads it (use-translations.ts), so it rides that console's chunk.
 */

/** A same-origin static JSON file (INC-1142): a file the build writes beside the pages, never a route. */
export type StaticJsonPath = `/${string}.json`;
export type StaticAnswer<T> =
  | { kind: "answered"; status: number; ok: boolean; payload: T | null }
  | { kind: "unreachable"; reason: "network" | "timeout" | "aborted" };

/**
 * INC-1142 — THE ONE READ OF A SAME-ORIGIN STATIC JSON FILE. No session and no bearer (the file is
 * public build output); the read class's deadline (DEC-477); the same answered/unreachable shape as
 * `callRoute`; and the payload narrowed by the caller's guard, never cast — a body the guard
 * refuses, or one that does not parse, is an answer with no payload.
 */
export async function readStaticJson<T>(
  path: StaticJsonPath,
  guard: (value: unknown) => value is T,
  init: { signal?: AbortSignal } = {},
): Promise<StaticAnswer<T>> {
  const controller = new AbortController();
  let reason: "network" | "timeout" | "aborted" = "network";
  const abort = () => {
    if (controller.signal.aborted) return;
    reason = "aborted";
    controller.abort();
  };
  init.signal?.addEventListener("abort", abort, { once: true });
  if (init.signal?.aborted) abort();
  const timer = setTimeout(() => {
    if (controller.signal.aborted) return;
    reason = "timeout";
    controller.abort();
  }, CALL_DEADLINES_MS.read);
  try {
    const response = await fetch(path, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    let payload: T | null = null;
    if (response.ok) {
      try {
        const value: unknown = JSON.parse(await response.text());
        payload = guard(value) ? value : null;
      } catch {
        payload = null;
      }
    }
    return { kind: "answered", status: response.status, ok: response.ok, payload };
  } catch {
    return { kind: "unreachable", reason };
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener("abort", abort);
  }
}
