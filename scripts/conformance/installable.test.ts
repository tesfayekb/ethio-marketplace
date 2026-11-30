import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

/**
 * REQ-039 (Lovable L7) — THE INSTALLABLE APP'S GUARD. It reads public/ (so it lives here, not under
 * src/) and fails when:
 *  SWC-1 the manifest names an icon file that does not exist under public/, or lacks a field the
 *        install needs (name, short_name, start_url "/", display "standalone", both colours);
 *  SWC-2 the manifest's colours or the root's theme-color meta differ from the hex in the
 *        tokens' own comments (`--primary`, `--background`, src/styles.css's first :root);
 *  SWC-3 a cache public/sw.js opens is not named by the version it was registered with
 *        (`/sw.js?v=<version>`, the build's version, src/lib/app-version.ts), or activate keeps
 *        another version's cache;
 *  SWC-4 the worker would answer (and so could store) a request to our own routes (`/api/`), a
 *        request with a sign-in header, a write or another origin.
 * How it measures: the worker's text runs in a node vm with a stand-in `self`, `caches` and
 * `fetch`; each rule is judged by what the worker does, never by grepping its text.
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

type Manifest = {
  name?: string;
  short_name?: string;
  start_url?: string;
  display?: string;
  theme_color?: string;
  background_color?: string;
  icons?: { src: string; sizes: string; purpose?: string }[];
};

function tokenHex(css: string, token: string): string | null {
  const line = new RegExp(`^\\s*--${token}:[^;]*;\\s*/\\*\\s*(#[0-9A-Fa-f]{6})`, "m").exec(css);
  return line?.[1]?.toUpperCase() ?? null;
}

type Handler = (event: Record<string, unknown>) => void;

function loadWorker(version: string, network: (url: string) => Promise<Response>) {
  const handlers = new Map<string, Handler>();
  const stores = new Map<string, Map<string, Response>>();
  const opened: string[] = [];
  const cacheOf = (name: string) => {
    opened.push(name);
    let store = stores.get(name);
    if (!store) {
      store = new Map();
      stores.set(name, store);
    }
    const keyOf = (request: Request | string) =>
      new URL(typeof request === "string" ? request : request.url, "https://ethio.test").pathname;
    return {
      put: async (request: Request | string, response: Response) => {
        store.set(keyOf(request), response);
      },
      add: async (path: string) => {
        store.set(keyOf(path), await network(path));
      },
      match: async (request: Request | string) => store.get(keyOf(request))?.clone(),
    };
  };
  const self = {
    location: new URL(`https://ethio.test/sw.js?v=${version}`),
    addEventListener: (type: string, handler: Handler) => handlers.set(type, handler),
    skipWaiting: async () => undefined,
    clients: { claim: async () => undefined },
  };
  const caches = {
    open: async (name: string) => cacheOf(name),
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
  };
  const fetchStub = (input: Request | string) =>
    network(new URL(typeof input === "string" ? input : input.url, "https://ethio.test").pathname);
  runInNewContext(read("public/sw.js"), {
    self,
    caches,
    fetch: fetchStub,
    URL,
    Set,
    Promise,
    Error,
  });
  return { handlers, stores, opened };
}

async function settle(event: { waits: Promise<unknown>[] }) {
  await Promise.all(event.waits);
}

function lifecycle(type: "install" | "activate") {
  const event = {
    waits: [] as Promise<unknown>[],
    waitUntil: (p: Promise<unknown>) => event.waits.push(p),
  };
  return { type, event };
}

function fetchEvent(url: string, init: RequestInit & { mode?: string } = {}) {
  const { mode = "cors", ...rest } = init;
  const request = new Request(`https://ethio.test${url}`, rest);
  const answered: Promise<Response>[] = [];
  const event = {
    request: { method: request.method, url: request.url, headers: request.headers, mode },
    respondWith: (answer: Promise<Response>) => answered.push(answer),
  };
  return { event, answered };
}

const OFFLINE_HTML = '<html><script src="/assets/index-abc.js"></script></html>';
const online = async (path: string) =>
  path === "/offline"
    ? new Response(OFFLINE_HTML, { status: 200 })
    : new Response(`body of ${path}`, { status: 200 });

describe("REQ-039 the installable app", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest")) as Manifest;

  it("SWC-1 the manifest's icons exist and its install fields are set", () => {
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    const icons = manifest.icons ?? [];
    expect(icons.length).toBeGreaterThan(0);
    const missing = icons.filter((icon) => !existsSync(join(ROOT, "public", icon.src)));
    expect(missing.map((icon) => icon.src)).toEqual([]);
    expect(icons.some((icon) => icon.purpose === "maskable")).toBe(true);
  });

  it("SWC-2 the colours are the tokens' own hex, in the manifest and the root's theme-color", () => {
    const css = read("src/styles.css");
    const primary = tokenHex(css, "primary");
    const background = tokenHex(css, "background");
    expect(primary).not.toBeNull();
    expect(background).not.toBeNull();
    expect(manifest.theme_color?.toUpperCase()).toBe(primary);
    expect(manifest.background_color?.toUpperCase()).toBe(background);
    expect(read("src/routes/__root.tsx")).toMatch(
      /name:\s*"theme-color",\s*content:\s*BRAND_GREEN\b/,
    );
    const brand = /export const BRAND_GREEN = "(#[0-9A-Fa-f]{6})"/.exec(
      read("src/lib/brand-mark.ts"),
    );
    expect(brand?.[1]?.toUpperCase()).toBe(primary);
  });

  it("SWC-3 every cache the worker opens is named by its build's version; activate drops the rest", async () => {
    const worker = loadWorker("build42", online);
    const install = lifecycle("install");
    worker.handlers.get("install")?.(install.event);
    await settle(install.event);
    expect(worker.opened.length).toBeGreaterThan(0);
    expect(worker.opened.filter((name) => !name.endsWith("build42"))).toEqual([]);
    const shell = [...worker.stores.entries()].find(([, store]) => store.has("/offline"));
    expect(shell).toBeDefined();
    // A cache of an older build is dropped at activate; this build's stay.
    worker.stores.set("ethio-shell-build41", new Map());
    const activate = lifecycle("activate");
    worker.handlers.get("activate")?.(activate.event);
    await settle(activate.event);
    expect([...worker.stores.keys()].sort()).toEqual(
      ["ethio-assets-build42", "ethio-shell-build42"].sort(),
    );
  });

  it("SWC-4 the worker never answers /api/, a sign-in header, a write or another origin", async () => {
    const worker = loadWorker("build42", online);
    const fetchHandler = worker.handlers.get("fetch");
    expect(fetchHandler).toBeDefined();
    const refused = [
      fetchEvent("/api/feed", { mode: "navigate" }),
      fetchEvent("/api/feed"),
      fetchEvent("/assets/a.js", { headers: { Authorization: "Bearer x" } }),
      fetchEvent("/my-listings", { mode: "navigate", headers: { Authorization: "Bearer x" } }),
      fetchEvent("/assets/a.js", { method: "POST", body: "x" }),
    ];
    for (const { event } of refused) fetchHandler?.(event);
    expect(refused.map(({ answered }) => answered.length)).toEqual([0, 0, 0, 0, 0]);
    const other = fetchEvent("/assets/a.js");
    Object.assign(other.event.request, { url: "https://elsewhere.test/assets/a.js" });
    fetchHandler?.(other.event);
    expect(other.answered.length).toBe(0);
  });

  it("SWC-5 a page whose network fails gets the offline page; a page is never stored", async () => {
    let up = true;
    const worker = loadWorker("build42", async (path) => {
      if (!up) throw new TypeError("offline");
      return online(path);
    });
    const install = lifecycle("install");
    worker.handlers.get("install")?.(install.event);
    await settle(install.event);
    const first = fetchEvent("/settings", { mode: "navigate" });
    worker.handlers.get("fetch")?.(first.event);
    expect(await (await first.answered[0])?.text()).toBe("body of /settings");
    const stored = [...worker.stores.values()].some((store) => store.has("/settings"));
    expect(stored).toBe(false);
    up = false;
    const second = fetchEvent("/settings", { mode: "navigate" });
    worker.handlers.get("fetch")?.(second.event);
    expect(await (await second.answered[0])?.text()).toBe(OFFLINE_HTML);
  });
});
