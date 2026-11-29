import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Cursor bundle C1, fix E — THE REQUEST'S SCOPE. One id per request, kept for the length of the
 * request with the runtime's own async store (the kind the framework already uses for its start
 * context), so every line the server writes while it answers can name the request
 * (src/server/log.ts).
 *
 * The id is made by `src/server.ts` (`crypto.randomUUID()`, never read from the request): random,
 * and it says nothing. Outside a request (a module's load, a unit test that calls a handler
 * directly) there is no scope and `currentRequestId` answers null.
 */
export type RequestScope = { readonly id: string };

/** The one store of the runtime: found by key, so a module copied into two chunks shares it. */
const STORE_KEY = Symbol.for("ethio:request-scope");

function scopeStore(): AsyncLocalStorage<RequestScope> {
  const found: unknown = Reflect.get(globalThis, STORE_KEY);
  if (found instanceof AsyncLocalStorage) return found;
  const made = new AsyncLocalStorage<RequestScope>();
  Reflect.set(globalThis, STORE_KEY, made);
  return made;
}

/** Runs `work` (and everything it awaits) inside the scope of one request. */
export function runInRequestScope<T>(scope: RequestScope, work: () => T): T {
  return scopeStore().run(scope, work);
}

/** The id of the request being answered, or null outside one. */
export function currentRequestId(): string | null {
  return scopeStore().getStore()?.id ?? null;
}
