import { currentRequestId } from "@/server/request-scope";

/**
 * Cursor bundle C1, fix E — THE ONE SERVER LOG WRITER. Every line the server writes goes through
 * here, level for level. Inside a request the writer puts `[req <id>]` before what the caller
 * wrote; every tag (`[ssr-error]`, `[slow-rpc]`, `[client-aborted]`, `[upstream]`, …) and
 * everything after it stays byte for byte, so the readers of the tags (the failure reporter finds
 * a tag by `includes` and reads the message after it) change no count. Outside a request (a
 * module's load, a unit test that calls a handler directly) the line is written exactly as the
 * caller wrote it, with no prefix, and is never dropped.
 *
 * No secret, request body or personal datum enters a line (rule 50); the id is random.
 * scripts/conformance/server-log.test.ts refuses a console call elsewhere in src/server/,
 * src/routes/api/, src/server.ts and the root route's server functions (src/routes/__root.tsx,
 * which imports this writer inside each handler so it never enters a browser chunk).
 */
type Level = "error" | "warn" | "info";

function write(level: Level, parts: unknown[]): void {
  const id = currentRequestId();
  // The console is read at the call, never captured at load, so a spy or a runtime's own
  // replacement of it is honoured.
  if (id === null) console[level](...parts);
  else console[level](`[req ${id}]`, ...parts);
}

export const log = {
  error: (...parts: unknown[]): void => write("error", parts),
  warn: (...parts: unknown[]): void => write("warn", parts),
  info: (...parts: unknown[]): void => write("info", parts),
};
