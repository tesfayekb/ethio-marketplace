/**
 * Cursor bundle C1, fix A — THE REQUEST'S NONCE, READ BY THE ROUTER. The server makes one random
 * nonce per request (src/server.ts) and keeps it with the request's scope
 * (src/server/request-scope.ts, a server module the browser build never carries). The router is
 * built by browser code too, so it reads the scope through this file, which holds only the
 * store's key and a reader that imports nothing: the store is found on the runtime's global by
 * key, and a browser — or a server outside a request — finds none.
 */

/** The key the server registers its request store under (read here, written by request-scope.ts). */
export const REQUEST_STORE_KEY = Symbol.for("ethio:request-scope");

/** The nonce of the request being drawn on the server; undefined in a browser or outside one. */
export function requestNonce(): string | undefined {
  const store: unknown = Reflect.get(globalThis, REQUEST_STORE_KEY);
  if (typeof store !== "object" || store === null) return undefined;
  const read: unknown = Reflect.get(store, "getStore");
  if (typeof read !== "function") return undefined;
  const scope: unknown = Reflect.apply(read, store, []);
  if (typeof scope !== "object" || scope === null) return undefined;
  const nonce: unknown = Reflect.get(scope, "nonce");
  return typeof nonce === "string" && nonce !== "" ? nonce : undefined;
}
