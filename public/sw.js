/*
 * REQ-039 (Lovable L7) — THE APP'S SERVICE WORKER, hand-written (G2: no package).
 * Registered by src/lib/sw-register.ts as `/sw.js?v=<the build's version>` (src/lib/app-version.ts),
 * so every cache below is named by the build and a deploy replaces them all.
 *  - At install: the offline page `/offline` (src/routes/offline.tsx) and the built files it names.
 *  - Built files (`/assets/`, hashed by the build): cache-first.
 *  - Pages (navigations): network-first, never stored; when the network fails, the offline page.
 *  - Never: our own routes' answers (`/api/`), anything but a GET of this origin, or any request
 *    carrying a sign-in header (Authorization). A signed-in page's data is never stored.
 * The census scripts/conformance/installable.test.ts runs this file against these rules.
 */
const VERSION = new URL(self.location.href).searchParams.get("v") || "none";
const PREFIX = "ethio-";
const SHELL_CACHE = PREFIX + "shell-" + VERSION;
const ASSET_CACHE = PREFIX + "assets-" + VERSION;
const OFFLINE_PATH = "/offline";
const ASSET_PREFIX = "/assets/";

function mayHandle(request) {
  if (request.method !== "GET") return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.startsWith("/api/")) return false;
  if (request.headers.has("authorization")) return false;
  return true;
}

function assetsNamedIn(html) {
  const found = new Set();
  const pattern = /["'(](\/assets\/[^"'()\s?#]+)/g;
  let match;
  while ((match = pattern.exec(html)) !== null) found.add(match[1]);
  return [...found];
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL_CACHE);
      const response = await fetch(OFFLINE_PATH, { credentials: "omit", cache: "no-store" });
      if (!response.ok) throw new Error("offline page answered " + response.status);
      const html = await response.clone().text();
      await shell.put(OFFLINE_PATH, response);
      const assets = await caches.open(ASSET_CACHE);
      await Promise.allSettled(assetsNamedIn(html).map((path) => assets.add(path)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(PREFIX) && name !== SHELL_CACHE && name !== ASSET_CACHE)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

async function assetFirst(request) {
  const cache = await caches.open(ASSET_CACHE);
  const kept = await cache.match(request);
  if (kept) return kept;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") await cache.put(request, response.clone());
  return response;
}

async function pageFirst(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const shell = await caches.open(SHELL_CACHE);
    const offline = await shell.match(OFFLINE_PATH);
    if (offline) return offline;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (!mayHandle(request)) return;
  const url = new URL(request.url);
  if (request.mode === "navigate") {
    event.respondWith(pageFirst(request));
    return;
  }
  if (url.pathname.startsWith(ASSET_PREFIX)) event.respondWith(assetFirst(request));
});
