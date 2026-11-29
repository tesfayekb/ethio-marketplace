import { AsyncLocalStorage } from "node:async_hooks";

import { REQUEST_STORE_KEY } from "@/lib/request-nonce";

/**
 * Cursor bundle C1, fixes E and A — THE REQUEST'S SCOPE. One id and one nonce per request, kept
 * for the length of the request with the runtime's own async store (the kind the framework
 * already uses for its start context), so every line the server writes while it answers can name
 * the request (src/server/log.ts) and the router can stamp the request's nonce on the scripts it
 * draws (src/router.tsx, through src/lib/request-nonce.ts).
 *
 * Both are made by `src/server.ts` (`crypto.randomUUID()` and 16 random bytes, never read from the
 * request): random, and they say nothing. Outside a request (a module's load, a unit test that
 * calls a handler directly) there is no scope and `currentRequestId` answers null.
 */
export type RequestScope = { readonly id: string; readonly nonce: string };

/** The one store of the runtime: found by key, so a module copied into two chunks shares it. */
function scopeStore(): AsyncLocalStorage<RequestScope> {
  const found: unknown = Reflect.get(globalThis, REQUEST_STORE_KEY);
  if (found instanceof AsyncLocalStorage) return found;
  const made = new AsyncLocalStorage<RequestScope>();
  Reflect.set(globalThis, REQUEST_STORE_KEY, made);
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

/** The nonce of the request being answered, or null outside one. */
export function currentRequestNonce(): string | null {
  return scopeStore().getStore()?.nonce ?? null;
}
