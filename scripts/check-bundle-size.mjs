#!/usr/bin/env node
/**
 * First-paint BUNDLE BUDGET guard.
 *
 * The weight guard (check-marketplace-imports.mjs) answers "did a forbidden
 * library reach the first-paint graph?". It cannot answer "did the first-paint
 * graph quietly get twice as heavy?" — a hundred small additions cost the same
 * as one banned chart library to a user on expensive mobile data.
 *
 * So this measures the built client bundle and fails when the eagerly loaded
 * JS or CSS crosses a declared ceiling. The budget is a RATCHET: when a real
 * feature needs more room, the number is raised deliberately, in a commit that
 * says why — it never drifts silently.
 *
 * Measured GZIPPED, because that is what the phone actually downloads.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { basename, dirname, join, extname } from "node:path";
import { gzipSync } from "node:zlib";
import { CLIENT_RECORD } from "./client-record.mjs";

import {
  closureListViolations,
  entryAdminModules,
  entryAdminViolations,
  entryLazyModules,
  entryLazyViolations,
  entryChunks,
  judgeRouteBudgets,
  moduleCensus,
  readChunkModules,
  carriedViolation,
  mustStayLazyViolation,
  pageRouteIds,
  PUBLIC_MUST_STAY_LAZY,
  readRouteManifest,
  routePreloads,
  staticClosure,
} from "./bundle-closure.mjs";
import { judgedSize, exceedsCeiling, nearFindings } from "./budget-band.mjs";
import {
  ENTRY_CLOSURE,
  RATCHET_SLACK_KIB,
  ROUTE_BUDGETS_KIB,
  SHARED_SHELL_MODULES,
  tierFlagViolations,
} from "./route-budgets.mjs";
import { readAllowlist } from "./conformance/kit.ts";

/** Ceilings in KiB, gzipped, for everything the browser loads before paint. */
const BUDGET_KIB = {
  // DEC-231 (2026-10-21): the admin strings left the first paint (320.0 → 296.8 KiB in the supervisor's build of the split); the ceiling follows to 305.
  // 2026-10-24: the agreement sentences carry link tokens (D235) and the publishing page its sections; 305.x measured
  // D234 speed turn S1 (2026-10-25): the category glyph map left the first paint (302.2 → 289.9 measured; 3 KiB of build-to-build room, as every page's line in route-budgets.mjs).
  // D234 speed turn S3 (2026-10-25): the admin user and role crumbs left it too (289.9 → 287.3 measured).
  // DEC-258 (Foundations turn 30, 2026-10-25): the member strings left it (287.9 → 280.2 measured); the ceiling follows to 284.
  // DEC-259 (Foundations turn 31, 2026-10-25): the tooltip's and the dropdown menu's code left it (280.2 → 260.0 measured); the ceiling follows to 263.
  // DEC-260 (Foundations turn 32, 2026-10-26): the dialog's and the alert dialog's code left it (260.0 → 254.1 measured); the ceiling follows to 257.
  // DEC-261 (Foundations turn 34, 2026-10-26): the Supabase client left it (254.0 → 203.6 measured); the ceiling follows to 207.
  // DEC-288 (Foundations turn R1b, 2026-10-30): the sub-menu mechanism's first-paint half joined it (206.6865 → 207.1758 measured, +0.4893); DEC-296's form from a local size (local 207.1758 + 0.1, then floor(size + 0.3) + 1) takes the ceiling to 208.
  // INC-1021 (turn SAGE-S1): CI measured 208.0 KiB on 2a953151 (SAGE-S0); S1's Sage shell classes (the one tile, the control look, the bar's pill and disc) add +0.3 KiB (207.9 → 208.2 local); DEC-296's form from CI's size plus the measured growth (208.0 + 0.3 = 208.3, then floor(size + 0.3) + 1) takes the ceiling to 209.
  // DEC-296 (turn A): local 208.706 + 0.1 = 208.8 KiB sat inside the NEAR band (CI's evidence prints no entry size for a green run); 209 → 210 = floor(208.8 + 0.3) + 1.
  // DEC-296 (turn C1): local 210.2 KiB, over 210 — press.ts (the one press listener, D263/D270) and the PRESSED classes in the root, on every page; 210 → 211 = floor(210.2 + 0.3) + 1.
  // DEC-296 (turn C2): local 210.9 KiB, over 211 — the tap tick and its switch store (press.ts), the release fade, useMenuAt on the router's state, and the bottom bar's rule, all in the root; 211 → 212 = floor(210.9 + 0.3) + 1.
  // DEC-296 (turn S6-3): local 211.6 + 0.1 KiB sat inside the NEAR band of 212 — the popover joins the overlay facade (row 48): its closed state and the click replayed once in overlay-facade.tsx, on every page, while Radix's popover leaves the staff toolbars' first download; 212 → 213 = ceilingForLocal(211.6).
  // DEC-296 (turn P-1c): the fourth strings layer, guide — the loaders in the provider's chunk and the gate's layers prop; +0.13 KiB on every page (local 212.6 + 0.1 KiB sat inside the NEAR band of 213); 213 → 214 = ceilingForLocal(212.6).
  // DEC-296 (turn P-1c b): local 213.6 + 0.1 KiB sat inside the NEAR band of 214 — the Guide on the pages people use: the entry's dependency map names the new chunks (page-guide, guide-spec, guide-sheet, the split spinner and on-demand-notice) and the six prim.guide.* keys join the base catalogue (CF-SL-1); +1.0 on base eb72f3bd's 212.6, while index.js itself is 0.6 smaller; 214 → 215 = ceilingForLocal(213.6).
  // ratchet housekeeping-1b (206.0 KiB local; DEC-362): the closure is chunked by a rule, 215 → 207 = ceilingForLocal(206.0); was 215.
  // ratchet housekeeping-4 (204.4 KiB local; INC-1042: the admin navigation off the entry): 207 → 205 = ceilingForLocal(204.4); was 207.
  // DEC-296 (tests-ci-2, the ratchet, INC-1198): JS local 201.7 KiB; 205 → 203 = ceilingForLocal(201.7); was 205. CSS local 22.54 KiB; 40 → 23 = ceilingForLocal(22.54); was 40.
  // DEC-296 (cursor-bundle-3, ruling 3, measured on dev with Lovable bundle 3 and this lane): CSS local 22.65 KiB sat inside the NEAR band of 23 — seven classes of the tables' filter rows (the switch row's track and thumb: bg-input, translate-x-0, translate-x-4, rtl:-translate-x-4; the list's height: max-h-77, md:pointer-fine:max-h-63; the dates' placeholder row: md:pointer-fine:h-22), +0.06 on the base's 22.59; 23 → 24 = ceilingForLocal(22.65); was 23.
  // DEC-296 (Lovable bundle 10a-2, ruling 4, measured on dev db0b43c9c with this bundle): JS local 206.725 KiB, over 203 — the one failure notice and its reading in the entry every page downloads (DEC-464; Lovable 10a, ruling 1 decision 2: not lazy, so a network failure still shows its words): index.js +3.6 KiB (failure-notice.tsx, failure-reason.ts, sign-in-return.ts, sign-in-link.tsx and the readers they need: src/lib/door-codes.ts, format.ts, refusal.ts, relative-time.ts) and shared-shell.js +0.9 KiB (the notice's base words in en-base.ts, location-data.ts's typed failure, category-tree.ts); a page's own chunk is smaller where it already carried format.ts, refusal.ts or relative-time.ts; +4.545 on base db0b43c9c's 202.180; 203 → 208 = ceilingForLocal(206.725); was 203.
  // DEC-296 (cursor bundle 7b): local 208.4 KiB on base 996b9b2e3's 206.9 (+1.5), over 208 — the deadline of every call (DEC-477: src/lib/call-deadline.ts, the generated client's and the route client's) and the offline line, the retry rule and the typed failure from a route in the shared shell (+0.9 shared-shell.js: call-deadline.ts, offline-line.tsx, use-offline-paused.ts, session-query-client.ts's reading, route-client.ts's routeFailure), two react-query modules split from the read path (+0.7: onlineManager.js, QueryClientProvider.js), useQuery.js −0.2; 208 → 209 = ceilingForLocal(208.4); was 208.
  // DEC-296 (cursor bundle 8b): local 208.6 KiB on base 07162fd7a's 208.4 (+0.2) — the error reporter's trigger on the first paint (src/lib/error-report.ts: the root's crash report, the notice's report, the client entry's two listeners; its sender, cleaner and shape on demand, DEC-474 Part F); 208.6 + 0.1 sat inside the NEAR band; 209 → 210 = ceilingForLocal(208.6).
  // DEC-296 (Lovable L5, ruling 2, measured on the supervisor's build of lovable/next 812db0280 with ruling 2's edits merged with dev b14c5eaa4 and cursor/bundle-c2b f98bf690c, against that merge without L5): JS local 209.747 KiB, base 209.571 (+0.176); 209.747 + 0.1 sat inside the NEAR band of 210 — index.js +116 B (the Operations route in the entry every page downloads: its stub, page head and the route tree's entry) and shared-shell.js +64 B (the section's title and body among the base words, src/i18n/locales/en-base.ts); 210 → 211 = ceilingForLocal(209.747); was 210.
  // DEC-296 (Stage 2 screens A, ruling 6, measured on the supervisor's build of lovable/next 9f5a0c53b with ruling 6's Amharic, against dev 4c1f91454): JS local 211.090 KiB (the larger of two builds of this tree), base 210.438 (+0.652), over 211 — in the entry every page downloads, index.js +577 B (the four new pages' route files with their heads, their route-tree lines, formatNumber's percent style) and shared-shell.js +90 B (the two new sections' base words); 211 → 212 = ceilingForLocal(211.090); was 211.
  // DEC-296 (Stage 2 screens B, ruling 7, measured on the supervisor's build of lovable/next c06f2d8ee with ruling 7's edits, against 79f79ca0b with ruling 6's C1 and C2): JS local 211.901 KiB, base 211.646 (+0.255), over 212 with the local allowance — in the entry every page downloads, index.js +206 B (the decision log's route: its stub, page head and route-tree lines) and shared-shell.js +56 B (the section's title, body and tab words among the base words, src/i18n/locales/en-base.ts); 212 → 213 = ceilingForLocal(211.901); was 212.
  // DEC-296 (Lovable LB, ruling 3, measured on two builds of lovable/next 794112424, against dev 19119fe40): JS local 213.062 KiB (the larger of two builds of this tree), base 212.301 (+0.761), over 213 with the local allowance — in the entry every page downloads, index.js +780 B: the notices bell in the header (src/components/shell/app-header.tsx), the phone's dot (src/components/shell/bottom-bar.tsx), the one unseen read and its store (src/features/notices/use-unseen-notices.ts, notice-keys.ts) and the tab's title mark (src/lib/title-mark.ts, src/i18n/provider.tsx); the entry's chunk list unchanged; 213 → 214 = ceilingForLocal(213.062); was 213.
  // DEC-296 (Lovable LS3A, rulings 2 and 4, measured on two builds of the supervisor's worktree of f7bbe1f99 merged with dev 73ffefdde with ruling 4's Amharic, against a build of dev 73ffefdde): JS local 214.9 KiB, base 213.4 (+1.5), over 214 — in the entry every page downloads, index.js +823 B and shared-shell.js +78 B: each panel's red dot and count in place of the bell (src/components/shell/panel-dot.tsx, use-panel-dots.ts, src/features/notices/notice-panels.ts, the three counts in use-unseen-notices.ts, the Seller panel's Notifications row in src/config/panels.ts and the two shell.panelUnseen keys of the base catalogue) and the two new routes' entries; and admin-nav-layer.js 603 B: the admin menu marks' words (INC-1598) left index.js for a chunk of their own that the entry's closure still holds (src/components/shell/admin-nav-layer.ts); the unseen read stays on demand after the first paint and no notice word is in the entry (CF-SL-1); 214 → 216 = ceilingForLocal(214.9); was 214.
  // DEC-296 (Lovable LX1 part 2, ruling 2, measured on two builds of lovable/next c2bd12419 with ruling 2's edits, against dev 4c9cb1231): JS local 215.743 KiB (the larger of the two), base 215.591 (+0.152); 215.743 + 0.1 sat inside the NEAR band of 216 — in the entry every page downloads, index.js +166 B: the unread messages counted beside the notices in each panel's mark, the title and the rail (src/features/notices/use-unseen-notices.ts, src/components/shell/use-panel-dots.ts, src/components/shell/app-rail.tsx, src/config/panels.ts) and three new chunks' names in its list; 216 → 217 = ceilingForLocal(215.743); was 216.
  // DEC-296 (Lovable LX2 part 1, ruling 2, measured on a build of lovable/next 3ffe40d99 with ruling 2's edits, against dev fedff2491): JS local 216.706 KiB, base 216.459 (+0.247); 216.706 + 0.1 sat inside the NEAR band of 217 — in the entry every page downloads, index.js: the Questions view's address (`view=questions`, src/routes/my-listings_.messages.tsx) and one new chunk's name in its list, and shared-shell.js +120 B: the nine sentences the public ad page says about messages and questions (src/i18n/locales/en-base.ts); 217 → 218 = ceilingForLocal(216.706); was 217.
  // DEC-296 (Lovable LX2 parts 2 and 3, the lane's last rulings, measured on two builds of lovable/next b62ef69f3 merged with dev f374e4bb7, with ruling 2's edits, against dev f374e4bb7): JS local 219.309 KiB, base 216.676 (+2.633), over 218 — in the entry every page downloads, index.js +2340 B: nine routes (the five staff Inbox pages, Contact and its confirmation, My requests, Shop: stubs, page heads, preload lists and their addresses' readers), and shared-shell.js +351 B: their names in the shell (src/i18n/locales/en-base.ts); 218 → 220 = ceilingForLocal(219.309); was 218.
  // DEC-296 (Lovable LX5, measured on two builds of lovable-lx5's files on dev 42fa03d27, against dev 42fa03d27): JS local 219.611 KiB (the larger of the two), base 219.571 (+0.040); 219.611 + 0.1 sat inside the NEAR band of 220 — in the entry every page downloads, index.js +43 B: a failed staff action's one note beside the failure notice's own report (src/components/shell/failure-reason.ts, INC-1946); 220 → 221 = ceilingForLocal(219.611); was 220.
  // DEC-296 (Lovable L5B3, measured on two builds of the supervisor's worktree of dev 9c4ad7f92 with this lane's files, against that dev): JS local 220.625 KiB, base 220.236 (+0.389), inside the NEAR band of 221 — in the entry every page downloads, index.js +348 B: the header's search box gains its Search button and fetches its matches on demand (DEC-859), and shared-shell.js +48 B: the box's new words; 221 → 222 = ceilingForLocal(220.625); was 221.
  // DEC-296 (LX7: drafted answers, Suggested, Notes, measured on two builds of lovable-lx7 merged with dev 468766b88, against that dev): JS local 221.907 KiB (the larger), base 221.520 (+0.387); 221.907 + 0.1 sat inside the NEAR band of 222 — in the entry every page downloads, index.js +352 B: the new staff page's name and address, and shared-shell.js +45 B: the menu's entry; 222 → 223 = ceilingForLocal(221.907); was 222.
  // DEC-296 (Lovable L5C, measured on two builds of the supervisor's worktree of dev 4c4c59a40 with this lane's files, against that dev): JS local 222.632 KiB, base 222.256 (+0.376), inside the NEAR band of 223 — in the entry every page downloads, index.js +315 B: the page of saved searches joins the pages the panels know (src/config/panels.ts, src/routes/account_.saved-searches.tsx), and shared-shell.js +70 B: its name and the hearts' words; 223 → 224 = ceilingForLocal(222.632); was 223.
  // DEC-296 (LX10: a control's name drawn apart in Help, measured on two builds of lovable-lx10 on dev e0f211e2a, against that dev): JS local 223.616 KiB (the larger of the two), base 223.569 (+0.047); 223.616 + 0.1 sat inside the NEAR band of 224 — in the entry every page downloads, index.js +50 B: the address of the new chunk control-names (src/lib/control-names.ts), which Help and Admin's Help answers share, in three pages' lists; 224 → 225 = ceilingForLocal(223.616); was 224.
  js: 225,
  css: 24,
};

const CANDIDATE_DIRS = [
  ".output/public/_build",
  "dist/client/_build",
  ".output/public",
  "dist/client",
];

function findBuildDir() {
  for (const dir of CANDIDATE_DIRS) {
    if (existsSync(dir) && statSync(dir).isDirectory()) return dir;
  }
  return null;
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const buildDir = findBuildDir();
if (!buildDir) {
  console.error(
    "Bundle budget: no client build output found. Run the app build before this guard.",
  );
  process.exit(1);
}

const files = walk(buildDir);

/**
 * Eager = what the entry pulls in without a user interaction. Vite emits
 * lazily imported route/feature chunks as separate files that the entry only
 * fetches on demand, so the budget covers the ENTRY chunks: the assets the
 * generated HTML references directly.
 */
const html = files.filter((f) => extname(f) === ".html");
const referenced = new Set();
for (const file of html) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
    referenced.add(match[1].split("/").pop());
  }
}
// No prerendered HTML (SSR-only output): fall back to the entry-named chunks.
const isEntry = (f) => {
  const base = f.split("/").pop();
  return referenced.size > 0
    ? referenced.has(base)
    : /^(client|entry|index|main|styles)[.-]/.test(base);
};

/**
 * INC-556 (DEC-176, bundle 11 turn C8) — JS is the entry chunk's STATIC IMPORT
 * CLOSURE (scripts/bundle-closure.mjs): every chunk the browser must fetch
 * before the entry runs, whatever its file name. The name rule above stays for
 * CSS only. With prerendered HTML, its script tags name the entries.
 */
const jsEntries = files.filter(
  (f) =>
    extname(f) === ".js" &&
    (referenced.size > 0 ? referenced.has(basename(f)) : entryChunks([basename(f)]).length === 1),
);
const eager = new Set();
const closureNames = [];
for (const entry of jsEntries) {
  const closure = staticClosure(dirname(entry), [basename(entry)]);
  closureNames.push(...closure);
  // INC-864: a must-stay-lazy chunk in the first-paint closure fails here,
  // with its name, whatever the total weight — the same exit path as the ceiling.
  const lazy = mustStayLazyViolation(closure);
  if (lazy) {
    console.error(
      `Bundle budget: ${lazy} must stay lazy (INC-864) but sits in the first-paint closure of ${basename(entry)}.`,
    );
    process.exit(1);
  }
  // DEC-261: the Supabase client never rides the first download, whatever its chunk is named.
  const carried = carriedViolation(closure, (name) =>
    readFileSync(join(dirname(entry), name), "utf8"),
  );
  if (carried) {
    console.error(
      `Bundle budget: ${carried.name} carries ${carried.marker} (the Supabase client, DEC-261) in the first-paint closure of ${basename(entry)}.`,
    );
    process.exit(1);
  }
  // DEC-362: the entry's closure is a law — a chunk that joins or leaves it fails, by name.
  const listFailures = closureListViolations(closure, ENTRY_CLOSURE);
  if (listFailures.length > 0) {
    console.error(
      `Bundle budget: the first-paint closure of ${basename(entry)} no longer matches ENTRY_CLOSURE (scripts/route-budgets.mjs, DEC-362):`,
    );
    for (const line of listFailures) console.error(`  ${line}`);
    process.exit(1);
  }
  for (const name of closure) eager.add(join(dirname(entry), name));
}
// DEC-362: the shared-shell group's modules are one list; the build's own record of which
// modules each chunk holds (scripts/chunk-modules-plugin.mjs, beside — never inside — the
// client output) is checked against it, both ways.
const chunkModules = readChunkModules();
if (chunkModules === null) {
  console.error(
    `Bundle budget: ${CLIENT_RECORD} is missing — the build's chunk-modules plugin writes it; the module census (DEC-362) cannot run.`,
  );
  process.exit(1);
}
const censusFailures = moduleCensus({
  record: chunkModules,
  listed: SHARED_SHELL_MODULES.map(([path]) => path),
  exists: (path) => existsSync(path),
});
if (censusFailures.length > 0) {
  console.error("Bundle budget: SHARED_SHELL_MODULES and the build disagree (DEC-362):");
  for (const line of censusFailures) console.error(`  ${line}`);
  process.exit(1);
}
// BC-16 (INC-1042): no admin module in the entry's closure but an allowlisted one. A stale,
// expired or malformed allowlist line throws here, by its file and line (the kit's grammar).
const entryAdmin = entryAdminModules(chunkModules, closureNames);
const adminAllowed = readAllowlist(
  "scripts/conformance/entry-admin-allowlist.txt",
  entryAdmin.map(({ module }) => module),
);
const adminFailures = entryAdminViolations(entryAdmin, adminAllowed);
if (adminFailures.length > 0) {
  console.error("Bundle budget: admin code in the first download (BC-16):");
  for (const line of adminFailures) console.error(`  ${line}`);
  process.exit(1);
}
// BC-17 (INC-1289): the must-stay-lazy check by module — a folded module fails whatever its chunk is named.
const lazyFailures = entryLazyViolations(entryLazyModules(chunkModules, closureNames));
if (lazyFailures.length > 0) {
  console.error("Bundle budget: a must-stay-lazy module in the first download (BC-17):");
  for (const line of lazyFailures) console.error(`  ${line}`);
  process.exit(1);
}
for (const file of files) {
  if (extname(file) === ".css" && isEntry(file)) eager.add(file);
}

const totals = { js: 0, css: 0 };
const counted = [];
for (const file of eager) {
  const ext = extname(file).slice(1);
  const size = gzipSync(readFileSync(file)).length;
  totals[ext] += size;
  counted.push({ file, size });
}
if (jsEntries.length === 0) {
  console.error(
    "Bundle budget: found no entry chunk (index-, entry- or main-) — failing instead of passing vacuously.",
  );
  process.exit(1);
}

if (counted.length === 0) {
  console.error(
    "Bundle budget: matched no entry assets — the guard would pass vacuously. Failing instead.",
  );
  process.exit(1);
}

const kib = (bytes) => (bytes / 1024).toFixed(1);
console.log(`Bundle budget — the entry's static import closure under ${buildDir} (gzipped):`);
for (const { file, size } of counted.sort((a, b) => b.size - a.size)) {
  console.log(`  ${kib(size).padStart(8)} KiB  ${file}`);
}

let failed = false;
for (const kind of ["js", "css"]) {
  const used = totals[kind] / 1024;
  const budget = BUDGET_KIB[kind];
  const verdict = exceedsCeiling(used, budget) ? "OVER BUDGET" : "ok";
  console.log(`${kind.toUpperCase()}: ${used.toFixed(1)} KiB / ${budget} KiB — ${verdict}`);
  if (exceedsCeiling(used, budget)) failed = true;
}
console.log(
  `Admin code in the entry's closure: ${entryAdmin.length} module(s), each allowlisted (BC-16) — ok`,
);

if (failed) {
  console.error(
    "\nFirst-paint budget exceeded. Either code-split the addition behind a dynamic import,\n" +
      "or raise the ceiling in scripts/check-bundle-size.mjs in a commit that states why.",
  );
  process.exit(1);
}

/**
 * D234 speed turn S1 — EVERY PAGE'S FIRST DOWNLOAD: the entry's closure plus the
 * page's own chunks, read from the build's route manifest (scripts/bundle-closure.mjs),
 * judged against scripts/route-budgets.mjs.
 */
const assetsDir = dirname(jsEntries[0]);
const serverDir = buildDir.startsWith(".output") ? ".output/server" : "dist/server";
const routes = await readRouteManifest(serverDir);
const sizeCache = new Map();
const gz = (name) => {
  if (!sizeCache.has(name))
    sizeCache.set(name, gzipSync(readFileSync(join(assetsDir, name))).length);
  return sizeCache.get(name);
};
const { rows, failures } = judgeRouteBudgets({
  routeIds: pageRouteIds(routes),
  budgets: ROUTE_BUDGETS_KIB,
  slack: RATCHET_SLACK_KIB,
  publicLazy: PUBLIC_MUST_STAY_LAZY,
  carries: (closure) =>
    carriedViolation(closure, (name) => readFileSync(join(assetsDir, name), "utf8")),
  measure: (id) => {
    const closure = staticClosure(assetsDir, routePreloads(routes, id));
    return { kib: judgedSize(closure.reduce((sum, name) => sum + gz(name), 0) / 1024), closure };
  },
});
console.log("\nPer-page first download (entry + the page's chunks, gzipped):");
for (const { id, kib, ceiling } of rows) {
  console.log(
    `  ${(kib - judgedSize(0)).toFixed(1).padStart(7)} / ${String(ceiling).padStart(3)} KiB  ${id}`,
  );
}
/** Turn SAGE-S4 (ruling 1, CF-TIER-3): the tier flag's drawing rides card pages only. */
const flagFailures = tierFlagViolations(
  pageRouteIds(routes).map((id) => ({
    id,
    closure: staticClosure(assetsDir, routePreloads(routes, id)),
  })),
  (name) => readFileSync(join(assetsDir, name), "utf8"),
);
if (flagFailures.length > 0) {
  console.error("\nTier flag off card pages failed (CF-TIER-3):");
  for (const line of flagFailures) console.error(`  ${line}`);
  process.exit(1);
}
console.log("Tier flag: card pages only (CF-TIER-3) — ok");
if (failures.length > 0) {
  console.error("\nPer-page budget failed (D234):");
  for (const line of failures) console.error(`  ${line}`);
  console.error(
    "\nCode-split the addition behind a dynamic import, or change the page's line in\n" +
      "scripts/route-budgets.mjs in a commit that states why (a saving lowers it).",
  );
  process.exit(1);
}
/**
 * DEC-296 (turn A) — THE NEAR BAND: a ceiling standing less than NEAR_KIB above
 * the size it measures fails, for the entry, the stylesheet and every page alike
 * (scripts/budget-band.mjs; INC-1003, INC-1021 and the 398a5859 red).
 */
const near = nearFindings([
  ...["js", "css"].map((kind) => ({
    label: kind === "js" ? "entry JS" : "stylesheet",
    kib: totals[kind] / 1024,
    ceiling: BUDGET_KIB[kind],
  })),
  ...rows.map(({ id, kib, ceiling }) => ({ label: id, kib: kib - judgedSize(0), ceiling })),
]);
if (near.length > 0) {
  console.error("\nNEAR band failed (DEC-296):");
  for (const line of near) console.error(`  ${line}`);
  process.exit(1);
}
console.log("Bundle budget OK.");
