import { errorText } from "@/lib/error-text";
import { log } from "@/server/log";
import { currentAfterHook } from "@/server/request-scope";

/**
 * Cursor stage 2 B3, Part A — THE ONE WAY TO RUN WORK AFTER A REQUEST'S ANSWER. A route that has
 * answered its caller may start work that must not make the caller wait (a judgement of the ad
 * just published); it hands that work to `afterAnswer`, and nothing the route answers waits for it.
 *
 * - Inside a request whose platform gave a hook (the execution context's `waitUntil`, read by
 *   src/server.ts into the request's scope), the work's promise is handed to the hook, so the
 *   platform keeps the request alive until it ends.
 * - Outside a request, or on a platform that gave no hook (the Node preview, a unit test), the
 *   work runs at once in the background, with no one waiting for it.
 *
 * The promise the work becomes never rejects: a thrown error (or a rejection) is one line through
 * the one server writer, which names the request; an error from the hook itself is one line too.
 * No caller reads what the work answers, and none can. The census CF-AFT-1 holds that nothing but
 * this file and the server entry reads the platform's hook.
 */
export function afterAnswer(work: () => Promise<void>): void {
  const settled: Promise<void> = (async () => {
    try {
      await work();
    } catch (error) {
      log.error("[after-answer]", errorText(error));
    }
  })();
  const hook = currentAfterHook();
  if (hook === null) return;
  try {
    hook(settled);
  } catch (error) {
    // The work is already running; only the platform's promise to wait for it is lost.
    log.error("[after-answer] the platform's hook refused:", errorText(error));
  }
}
