/**
 * INC-556 (DEC-176, bundle 11 turn C8) — what the browser loads before paint,
 * measured as the entry chunk's STATIC IMPORT CLOSURE.
 *
 * The build emits no HTML (the pages are rendered on the server), so the budget
 * guard used to count the chunks whose file NAME starts with client, entry,
 * index, main or styles. That read 173 KiB where the entry's closure was
 * 307 KiB, and it jumped by 57 KiB when the bundler happened to name the shared
 * Supabase chunk "client-…". Here the entry is followed through every static
 * `import … from "./x.js"` / `import "./x.js"` (each chunk the browser must
 * fetch before the entry can run); a dynamic `import("./x.js")` is loaded on
 * demand and is left out. Used by scripts/check-bundle-size.mjs; tested by
 * scripts/bundle-closure.test.ts.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ceilingFor } from "./budget-band.mjs";
import { CLIENT_RECORD } from "./client-record.mjs";

// `import "./x.js"`, `import { a } from "./x.js"` and `export … from "./x.js"`;
// a dynamic `import("./x.js")` has a parenthesis before its quote and never matches.
const STATIC = /(?:\bfrom\s*|\bimport\s*)["'](\.\/[^"']+\.js)["']/g;

/** The chunk files one chunk imports statically (names in the same folder). */
export function staticImportsOf(source) {
  return [...new Set([...source.matchAll(STATIC)].map((m) => m[1].slice(2)))];
}

/** Every chunk reached from `entries` through static imports, entries included. */
export function staticClosure(dir, entries) {
  const seen = new Set();
  const stack = [...entries];
  while (stack.length > 0) {
    const name = stack.pop();
    if (seen.has(name)) continue;
    const path = join(dir, name);
    if (!existsSync(path)) throw new Error(`bundle closure: ${name} is imported but not in ${dir}`);
    seen.add(name);
    for (const next of staticImportsOf(readFileSync(path, "utf8"))) stack.push(next);
  }
  return [...seen].sort();
}

/** The client entry chunks: the JS files named entry-, index- or main- (never a shared chunk). */
export function entryChunks(names) {
  return names.filter((n) => /^(entry|index|main)[.-][^/]*\.js$/.test(n));
}

/**
 * INC-864 (Foundations turn 1) — chunks that must NEVER reach the first paint,
 * by file-name prefix. A page-only module that drifts into the entry's static
 * closure fails the budget guard with its name, whatever the total weight.
 */
export const MUST_STAY_LAZY = [
  "reader-failure",
  "legal-page-data",
  "zod",
  "posting-service",
  // Foundations turn 31 (DEC-259) — the tooltip's and the menu's code arrives on demand.
  "overlays-impl",
];

/**
 * DEC-261 (Foundations turn 34) — WHAT NO FIRST DOWNLOAD MAY CARRY, found by its text:
 * the bundler names a shared chunk after any module grouped into it, so a name prefix
 * cannot find the Supabase client; its auth class's name survives minification.
 */
export const MUST_NOT_CARRY = ["GoTrueClient"];

/** The first chunk of `closureNames` whose text (`textOf(name)`) carries a marker, or null. */
export function carriedViolation(closureNames, textOf, markers = MUST_NOT_CARRY) {
  for (const name of closureNames) {
    const text = textOf(name);
    const marker = markers.find((candidate) => text.includes(candidate));
    if (marker !== undefined) return { name, marker };
  }
  return null;
}

/** The first closure chunk name that must stay lazy, or null. */
export function mustStayLazyViolation(closureNames) {
  return (
    closureNames.find((name) => MUST_STAY_LAZY.some((prefix) => name.startsWith(prefix))) ?? null
  );
}

/**
 * D234 speed turn S1 — WHAT A PAGE DOWNLOADS BEFORE IT CAN RUN. The entry's
 * closure is only the shell; a page also needs its route's chunks, which the
 * server render names as modulepreload links. TanStack Start writes them to the
 * build's route manifest (dist/server/_tanstack-start-manifest_v-*.mjs, a
 * module with no imports that exports `tsrStartManifest()`): each route lists
 * its own `preloads` and its parent in `children`. A route's first download is
 * the static closure of its chain's preloads; the entry is the root's.
 */
export async function readRouteManifest(serverDir) {
  const name = existsSync(serverDir)
    ? readdirSync(serverDir).find((file) => /^_tanstack-start-manifest.*\.mjs$/.test(file))
    : undefined;
  if (name === undefined) {
    throw new Error(`route manifest: no _tanstack-start-manifest*.mjs in ${serverDir}`);
  }
  const module = await import(pathToFileURL(resolve(serverDir, name)).href);
  const routes = module.tsrStartManifest?.().routes;
  if (routes === undefined || routes === null || typeof routes !== "object") {
    throw new Error(`route manifest: ${name} exports no routes`);
  }
  return routes;
}

/**
 * The chunk file names a route preloads: its own and every ancestor's, root included.
 * Route ids come from a build file, so the manifest is read as its own entries only
 * (a Map; the own-key rule — never `routes[id]`), and a cycle cannot loop.
 */
export function routePreloads(routes, routeId) {
  const table = new Map(Object.entries(routes));
  if (!table.has(routeId)) throw new Error(`route manifest: no route ${routeId}`);
  const parent = new Map();
  for (const [id, route] of table) {
    for (const child of route.children ?? []) parent.set(child, id);
  }
  const names = new Set();
  const seen = new Set();
  for (let id = routeId; id !== undefined && !seen.has(id); id = parent.get(id)) {
    seen.add(id);
    for (const path of table.get(id)?.preloads ?? []) names.add(path.split("/").pop());
  }
  return [...names].sort();
}

/**
 * D234 S1 — chunks that must never reach a PUBLIC page's first download (a page a
 * visitor opens signed out: home, category, ad, seller, sign-in, legal). The
 * posting doors, the schema library, the calendar, the category glyph map and the
 * map library load only where their feature is used; the strings layers (DEC-258)
 * load only where a route declares them.
 */
export const PUBLIC_MUST_STAY_LAZY = [
  "posting-service",
  "zod",
  "category-glyphs",
  "date-calendar",
  "leaflet",
  "en-member",
  "am-member",
  "en-admin",
  "am-admin",
  "overlays-impl",
];

/** The first chunk name in a closure that starts with one of `prefixes`, or null. */
export function firstLazyViolation(closureNames, prefixes) {
  return closureNames.find((name) => prefixes.some((prefix) => name.startsWith(prefix))) ?? null;
}

/** The routes that are pages: every manifest route but the root and the server routes under /api/. */
export function pageRouteIds(routes) {
  return Object.keys(routes)
    .filter((id) => id !== "__root__" && !id.startsWith("/api/"))
    .sort();
}

/**
 * D234 S1 — judge every page against its ceiling. `measure(id)` answers the
 * page's first download as `{ kib, closure }`. A page with no ceiling, a ceiling
 * with no page, a page over its ceiling, a page `slack` KiB or more under it (the
 * ratchet: lower it), a public page holding a must-stay-lazy chunk, and a public page
 * whose chunks carry a MUST_NOT_CARRY marker (`carries(closure)`, DEC-261) each fail.
 * The ratchet names DEC-296's ceiling for the size (INC-1198): `measure` answers the judged
 * size (budget-band.mjs's judgedSize, the local allowance added off CI), so `ceilingFor` of
 * it is the ceiling the rule sets.
 */
export function judgeRouteBudgets({ routeIds, budgets, measure, slack, publicLazy, carries }) {
  // Page ids come from the build's manifest: the ceilings are read as own entries only.
  const ceilings = new Map(Object.entries(budgets));
  const rows = [];
  const failures = [];
  for (const id of routeIds) {
    const budget = ceilings.get(id);
    if (budget === undefined) {
      failures.push(
        `${id}: no ceiling in scripts/route-budgets.mjs (every page declares its first download)`,
      );
      continue;
    }
    const { kib, closure } = measure(id);
    rows.push({ id, kib, ceiling: budget.ceiling });
    if (kib > budget.ceiling) {
      failures.push(`${id}: ${kib.toFixed(1)} KiB, over its ceiling of ${budget.ceiling} KiB`);
    } else if (budget.ceiling - kib >= slack) {
      failures.push(
        `${id}: ${kib.toFixed(1)} KiB, ${slack} KiB or more under its ceiling of ${budget.ceiling} KiB (ratchet, DEC-296: lower it to ceilingFor(size) = ${ceilingFor(kib)})`,
      );
    }
    if (budget.public) {
      const lazy = firstLazyViolation(closure, publicLazy);
      if (lazy) failures.push(`${id}: ${lazy} must stay lazy on a public page (D234)`);
      const carried = carries === undefined ? null : carries(closure);
      if (carried)
        failures.push(
          `${id}: ${carried.name} carries ${carried.marker} on a public page (DEC-261)`,
        );
    }
  }
  for (const id of ceilings.keys()) {
    if (!routeIds.includes(id))
      failures.push(`${id}: a ceiling for a page the build does not have`);
  }
  return { rows, failures };
}

/** A chunk file's name with its content hash stripped: `useMatch-i8-xg83V.js` → `useMatch`. */
export function chunkBaseName(file) {
  return file.replace(/-[A-Za-z0-9_-]{8}\.js$/, "");
}

/**
 * DEC-362 (housekeeping turn 1b) — THE ENTRY'S CLOSURE IS A LAW. `listed` is ENTRY_CLOSURE
 * (scripts/route-budgets.mjs): a chunk name (hash stripped) → one reason per occurrence.
 * The closure's names are compared as a multiset; a chunk that joined the first download, or
 * one that left it, fails with its name — so a move that re-chunks the closure is a red with
 * a cause, never a silent kilobyte.
 */
export function closureListViolations(closureNames, listed) {
  const own = new Map(Object.entries(listed));
  const found = new Map();
  for (const name of closureNames) {
    const base = chunkBaseName(name);
    found.set(base, (found.get(base) ?? 0) + 1);
  }
  const failures = [];
  for (const [base, count] of [...found].sort(([a], [b]) => a.localeCompare(b))) {
    const reasons = own.get(base)?.length ?? 0;
    if (count > reasons)
      failures.push(
        `${base}: ${count} in the entry's closure, ENTRY_CLOSURE lists ${reasons} (a chunk joined the first download, DEC-362)`,
      );
  }
  for (const [base, reasons] of [...own].sort(([a], [b]) => a.localeCompare(b))) {
    const count = found.get(base) ?? 0;
    if (count < reasons.length)
      failures.push(
        `${base}: ENTRY_CLOSURE lists ${reasons.length}, the entry's closure holds ${count} (a chunk left the first download, DEC-362)`,
      );
  }
  return failures;
}

/** The build's chunk → modules record (scripts/chunk-modules-plugin.mjs), read as its own shape or refused. */
export function parseChunkModules(text) {
  const record = JSON.parse(text);
  const shaped =
    record !== null &&
    typeof record === "object" &&
    !Array.isArray(record) &&
    Object.values(record).every(
      (modules) => Array.isArray(modules) && modules.every((module) => typeof module === "string"),
    );
  if (!shaped) throw new Error("chunk-modules record: not an object of module-key lists");
  return record;
}

/** The client record at its one path (client-record.mjs), parsed; null when the build did not write it. */
export function readChunkModules(root = ".") {
  const file = join(root, CLIENT_RECORD);
  return existsSync(file) ? parseChunkModules(readFileSync(file, "utf8")) : null;
}

/**
 * DEC-362 — THE MODULE CENSUS of the shared-shell group. `listed` is the paths of
 * SHARED_SHELL_MODULES, `record` the build's chunk → module keys, `exists(path)` whether
 * the tree has the file. A listed module missing from the tree, or absent from the group's
 * chunk, fails by its path; a module the group's chunk holds that the list does not name
 * fails by its name — the two sides of one list.
 */
export function moduleCensus({ record, listed, exists, group = "shared-shell" }) {
  const chunks = Object.entries(record).filter(([file]) => chunkBaseName(file) === group);
  if (chunks.length !== 1)
    return [
      `${group}: the build has ${chunks.length} chunks of that name, one is expected (DEC-362)`,
    ];
  const [file, held] = chunks[0];
  const heldSet = new Set(held);
  const where = new Map();
  for (const [chunk, modules] of Object.entries(record))
    for (const module of modules) where.set(module, chunk);
  const failures = [];
  const seen = new Set();
  for (const path of listed) {
    if (seen.has(path)) failures.push(`${path}: listed twice in SHARED_SHELL_MODULES`);
    seen.add(path);
    if (!exists(path)) failures.push(`${path}: listed in SHARED_SHELL_MODULES but not in the tree`);
    else if (!heldSet.has(path))
      failures.push(
        `${path}: listed in SHARED_SHELL_MODULES but not in ${file} (${where.has(path) ? `it is in ${where.get(path)}` : "no chunk holds it"})`,
      );
  }
  for (const module of held)
    if (!seen.has(module))
      failures.push(`${module}: in ${file} but SHARED_SHELL_MODULES does not name it`);
  return failures;
}

/**
 * The modules of the admin features, by their module key: src/features/admin/ and every sibling
 * folder whose name begins `admin-` (admin-errors, admin-users, …) — INC-1330, BC-18. The staff
 * code of a feature the layout does not own is admin code too; a folder that only starts with the
 * letters (`administrative/`) is not one.
 */
const ADMIN_MODULE = /^src\/features\/admin(?:-[a-z0-9][a-z0-9-]*)?\//;

/**
 * BC-16 (housekeeping turn 4, INC-1042) — THE PUBLIC FIRST DOWNLOAD CARRIES NO ADMIN CODE.
 * `record` is the build's chunk → module keys, `closureNames` the entry's closure (file
 * names). Answers every module under src/features/admin/ or src/features/admin-<name>/ that a
 * chunk of the closure holds, with its chunk, sorted by module.
 */
export function entryAdminModules(record, closureNames) {
  const closure = new Set(closureNames);
  const found = [];
  for (const [chunk, modules] of Object.entries(record)) {
    if (!closure.has(chunk)) continue;
    for (const module of modules) if (ADMIN_MODULE.test(module)) found.push({ module, chunk });
  }
  return found.sort((a, b) => a.module.localeCompare(b.module));
}

/**
 * BC-16 — each admin module in the entry's closure that `allowed` (the keys of
 * scripts/conformance/entry-admin-allowlist.txt, read through the kit's readAllowlist,
 * which fails a stale or expired line) does not name fails by its path.
 */
export function entryAdminViolations(found, allowed) {
  return found
    .filter(({ module }) => !allowed.has(module))
    .map(
      ({ module, chunk }) =>
        `${module}: in ${chunk}, in the entry's closure — the public first download carries no admin code (BC-16, INC-1042)`,
    );
}

/**
 * BC-17 (cursor bundle 7b, INC-1289) — THE MUST-STAY-LAZY CHECK BY MODULE. MUST_STAY_LAZY
 * judges a chunk's file name, and the bundler names a chunk after the module it began with:
 * a must-stay-lazy module folded into the entry chunk (index-*.js) passed unseen. These are
 * the module keys of the same concern (a trailing "/" names a folder of a dependency),
 * judged against the build's chunk → module record. The name rule stays beside it.
 */
export const MUST_STAY_LAZY_MODULES = [
  "src/lib/reader-failure.ts",
  "src/features/legal/legal-page-data.ts",
  "src/features/posting/posting-service.ts",
  // cursor bundle 7c Part 3 (INC-1281): each door's and route's permission, admin chunks only.
  "src/features/permissions/door-permissions.generated.ts",
  "src/components/ui/overlays-impl.ts",
  "src/components/ui/alert-dialog-impl.ts",
  "src/components/ui/dialog-impl.ts",
  "src/components/ui/dropdown-menu-impl.tsx",
  "src/components/ui/tooltip-impl.tsx",
  "node_modules/zod/",
];

/**
 * Every must-stay-lazy module a chunk of the entry's closure holds, with its chunk, sorted
 * by module. `record` is the build's chunk → module keys, `closureNames` the closure's file names.
 */
export function entryLazyModules(record, closureNames, lazy = MUST_STAY_LAZY_MODULES) {
  const closure = new Set(closureNames);
  const found = [];
  for (const [chunk, modules] of Object.entries(record)) {
    if (!closure.has(chunk)) continue;
    for (const module of modules)
      if (lazy.some((key) => (key.endsWith("/") ? module.startsWith(key) : module === key)))
        found.push({ module, chunk });
  }
  return found.sort((a, b) => a.module.localeCompare(b.module));
}

/** BC-17 — each such module fails by its path and the chunk that carries it. */
export function entryLazyViolations(found) {
  return found.map(
    ({ module, chunk }) =>
      `${module}: in ${chunk}, in the entry's closure — a must-stay-lazy module folded into the first download, whatever its chunk is named (BC-17, INC-1289)`,
  );
}
