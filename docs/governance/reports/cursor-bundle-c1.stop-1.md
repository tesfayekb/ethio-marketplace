STOP — cursor-bundle-c1 part F: the root-segment law refuses both sitemap routes
DONE: parts G-H, E, A, B, C, F (each committed); step 7 (docs); step 8 in part: typecheck, lint, `bunx vitest run scripts` (see below), `bun run checks` (fast line below), each changed test file alone, CSP-1…3 on the final tree in mobile-360 and desktop-1280 (6 passed, 0 retries), AL-35 red on the base's admin.tsx and green on the tree (both projects), check-go with --at a9ea020c4 ("no finding"), the first-download check on the final tree against the base (see below)
LEFT: part F's address ruling (below), then step 8's `bun run checks` whole again with Build, Bundle report and bundle-budget (they were NOT RUN: "an earlier step failed (Root route names)"), the self-review (rule 80), steps 9 and 10 (the push, `gh pr ready`, CI, the report)
CI: not yet run
FILES:
docs/features/admin-shell.md
docs/features/ci-guards.md
docs/features/rbac-client-seam.md
docs/features/routes.md
docs/governance/briefs/cursor-bundle-c1.md
e2e/admin-listings-detail.spec.ts
e2e/security-headers.spec.ts
public/robots.txt
roadmap.md
scripts/ci/lane-weights.json
scripts/conformance/allowlist-keys-allowlist.txt
scripts/conformance/error-text-allowlist.txt
scripts/conformance/fonts-allowlist.txt
scripts/conformance/holds-its-box-allowlist.txt
scripts/conformance/holds-its-box.test.ts
scripts/conformance/route-acts-allowlist.txt
scripts/conformance/route-acts.test.ts
scripts/conformance/security-headers.test.ts
scripts/conformance/server-log.test.ts
scripts/conformance/wired.test.ts
scripts/e2e-select.test.ts
scripts/e2e-select.ts
src/features/permissions/route-acts.test.ts
src/features/permissions/route-acts.ts
src/lib/error-page.ts
src/lib/request-nonce.ts
src/routeTree.gen.ts
src/router.test.ts
src/router.tsx
src/routes/admin.listings_.$listingId_.edit.tsx
src/routes/admin.test.tsx
src/routes/admin.tsx
src/routes/api/admin/categories/generate-image.test.ts
src/routes/api/admin/categories/generate-image.ts
src/routes/api/admin/categories/suggest-icon.ts
src/routes/api/feed.ts
src/routes/api/listings/draft.test.ts
src/routes/api/listings/draft.ts
src/routes/api/map/tiles.ts
src/routes/api/seller.ts
src/routes/api/translate.route.test.ts
src/routes/api/translate.ts
src/routes/sitemap.test.ts
src/routes/sitemap[.]xml.ts
src/routes/sitemaps.pages[.]xml.ts
src/server.test.ts
src/server.ts
src/server/ad-page.ts
src/server/ad-view.ts
src/server/ai/gateway.census.test.ts
src/server/answer.test.ts
src/server/answer.ts
src/server/catalog-find.server.ts
src/server/category-images/suggest-icon-route.test.ts
src/server/error-reports.ts
src/server/first-screen.ts
src/server/geo/guess.ts
src/server/imports/gate.ts
src/server/jobs/route.ts
src/server/legal-page.ts
src/server/log.test.ts
src/server/log.ts
src/server/request-scope.ts
src/server/route.test.ts
src/server/security-headers.test.ts
src/server/security-headers.ts
src/server/seller-page.ts
src/server/sitemap.ts
src/server/supabase/user-client.ts
src/server/upstream.ts

THE CONFLICT. `bun run checks` ran 33 PASS · 1 FAIL · 28 NOT RUN (762 s); its fast line: `checks (fast): 24 PASS · 1 FAIL · 681 s`. The one FAIL is CI's step "Root route names (with self-test)" (`bun run scripts/check-root-routes.ts`, DEC-108: no root page may look like a seller name — a first path segment of five or more characters with no hyphen must be a word in scripts/site-words.txt). Its output on the tree:

  [root-routes] sitemaps.pages[.]xml.ts → /sitemaps: five or more characters, no hyphen, not a site word
  [root-routes] sitemap[.]xml.ts → /sitemap[: five or more characters, no hyphen, not a site word

Two causes, neither anticipated by the brief, both outside my scope:
1. `firstSegment` in scripts/check-root-routes.ts cuts a file name at the first `.`, so the escaped dot of `sitemap[.]xml.ts` leaves the head `sitemap[` (a site word is `sitemap`, scripts/site-words.txt line 262). `l.$id.photo[.]jpg.ts` passes only because its head is `l`. The script and its self-test are not in SCOPE.
2. `/sitemaps` (the brief's address for the pages file) is not a site word. Adding it to scripts/site-words.txt is not a scripts-only change: the list is mirrored in `public.site_words`, and supabase/migrations/20261004011235_18556a32-8f3e-4da5-a645-e73223e74e13.sql:1154 asserts `md5(string_agg(word …)) = '620e4c6692ecc9d74ff9dad4d1213a50'` against scripts/site-words.txt (and src/features/posting/alias-rules.test.ts reads the file). A new word needs a migration, which FLAGS: no-migration forbids, and a seller named `sitemaps` is refused only by that table.

The rule I would break to go on: rule 00 §Scope (A1: a file outside scope is a STOP naming the file and why) and FLAGS no-migration. I changed nothing in scripts/check-root-routes.ts, scripts/site-words.txt or supabase/.

WHAT I NEED (a numbered ruling). The pages file's address and the guard:
 (a) keep `/sitemap.xml` and move the pages file to `/sitemap/pages.xml` (file `sitemap.pages[.]xml.ts`; the first segment `sitemap` is already a site word), and widen this lane's scope to scripts/check-root-routes.ts (and its self-test) for the escaped-dot reading of `firstSegment`; robots.txt, the index's `SITEMAP_FILES`, SMP-1…5 and docs follow the address; or
 (b) keep both addresses, widen the scope to scripts/check-root-routes.ts (escaped-dot reading) and open a migration turn for the site word `sitemaps` (the allowlist cannot carry it: the script has none); this lane then waits for that migration; or
 (c) another address of the supervisor's choosing under the same two conditions.
My recommendation is (a): one segment already refused as a seller name, no migration, one small guard fix.

EVIDENCE FOR THE REST (own commands, this tree, last code commit before this report):
- Laws: `bun run checks`' laws-first step ("scripts/ tests first", 143 s) and "changed folders' unit tests" (41 s) PASS on the final tree; along the way four laws found and I fixed at the root (each rerun alone green): CF-HELPERS (a picture screen named without `expectPicturesFit`, e2e/security-headers.spec.ts), CF-STALE-1 (`location.reload` named in src/server/security-headers.ts; the handler text is now read from src/lib/error-page.ts's `RELOAD_HANDLER`), PROVERR-1 (invented error messages in src/routes/api/listings/draft.test.ts; now the provider fixture's) and CF-CAST-1 (a double cast in src/routes/sitemap.test.ts; now a shape reader).
- Each of the 20 test files the turn changed or added, run alone: all pass (e.g. src/routes/api/listings/draft.test.ts 8, src/routes/sitemap.test.ts 5, src/server/security-headers.test.ts 6, scripts/conformance/route-acts.test.ts 2).
- Red first: RT-23 (src/server/route.test.ts, its three lines gone) fails on the base's three routes; DRT-7 and DRT-8 fail on the base's draft.ts (DRT-4/6 pass on both, their assertions untouched); ADG-5 fails on the base's admin.tsx; AL-35 (rewritten) fails in both projects on the base's admin.tsx and passes with the tree's; CF-RAC-2 and CF-SHD-2 are planted. SMP-1 has no route on the base.
- First download, base a9ea020c4 (built under /tmp/ethio-scratch/cursor-bundle-c1/base, the operator's to remove) against the final tree, `bun run build && node scripts/check-bundle-size.mjs`: "Bundle budget OK." on both. Changed client chunks: `admin-*.js` 7537 → 7770 bytes (part C: the layout's act reader and route-acts.ts), `index-*.js` 496447 → 496495 bytes (src/lib/error-page.ts: the reload handler's text is a named constant the server's policy hashes), `shared-shell-*.js` 32309 → 32311 gzipped bytes (its hash moved with the index). 27 of 52 pages moved by at most 0.1 KiB (displayed to one decimal); no page's headroom is under 0.3 KiB on the tree or the base (minimum 1.0 KiB), so scripts/route-budgets.mjs and scripts/check-bundle-size.mjs are untouched. No server module (request-scope, security-headers, sitemap, node:crypto) is in dist/client.
- The browser runs and the red-first runs above wrote their logs under /tmp/ethio-scratch/cursor-bundle-c1/.
