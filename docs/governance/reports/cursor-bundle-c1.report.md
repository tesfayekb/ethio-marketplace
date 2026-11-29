# CURSOR BUNDLE C1 — security headers, one server log line, refusal codes, a staff page's declared act, the sitemap, three allowlist lines and the feed reserver — report
Base: a9ea020c4eafa1823ddd6034db81f660d0b80eef · Final commit: ea46d49 (the last code commit; the report commit follows it and changes records only) · Brief: docs/governance/briefs/cursor-bundle-c1.md (sha256 063c7f8d998cc302ba35fda78ba43b60b8f0d3acdbf182de4f46a950f0085dfa) · Ruling 1: docs/governance/briefs/cursor-bundle-c1-ruling-1.md (sha256 cf1af61650fd0bb10a3d276434405fa723dd09a1c1a73be6c923123e2a51662e) · Ruling 2: docs/governance/briefs/cursor-bundle-c1-ruling-2.md (sha256 e2bccb052d6ea8590317532f71a075cc92765c58716772cc04c7f2792d60c4ee) · Ruling 3: docs/governance/briefs/cursor-bundle-c1-ruling-3.md (sha256 6113f53316d99c188a2361b0919b681e2a9b8e75b685a46eee5ae3608cda46e5)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on ea46d49

CI at the start (rule 40): not re-read in this report; the base's evidence is in §11. The pull request is https://github.com/tesfayekb/ethio-marketplace/pull/131.

## 1. Done / not done, by part and step

- STEP 0 done: branch `cursor/bundle-c1` from origin/dev at the Base commit (dev had not moved); the brief saved by scripted copy and its sha256 proved; line 3 of `roadmap.md` written; `check-go` on the brief at the Base: `no finding`.
- STEP 1 (census, no stop): confirmed on the tree, §4. No premise was wrong.
- STEP 2 part G-H: the patch applied (sha256 proved, the six files checked by `shasum -a 256 -c`); commit 4281b2f84.
- STEP 3 part E (one server log line, commit 36f174d1c) and part A (security headers, commit 03404fbfa): done.
- STEP 4 part B (INC-1361 codes, INC-965 deadline): done, commit 620c32e30.
- STEP 5 part C (INC-1363): done, commit 46476908a.
- STEP 6 part F (the sitemap, INC-848): done, commit 58c3fb92d; its address then moved by ruling 1 (below).
- STEP 7 docs: commit 62f9c4944 (and routes.md again in the ruling's commit).
- STOP 3 (`docs/governance/reports/cursor-bundle-c1.stop-3.md`): the pull request's CI builds the merge with dev (L2's pull request #132 had merged), and four staff pages sat inside the budget's NEAR band; ruling 3 gave the text of seven ceilings, landed by this lane in ea46d49 (§10).
- STOP 2 at part A (PW-97 under the policy, `docs/governance/reports/cursor-bundle-c1.stop-2.md`) after the first CI run that ran lanes; ruling 2 answered it; its two items are built (§10).
- STOP 1 at part F: `docs/governance/reports/cursor-bundle-c1.stop-1.md` (the root-segment law refused both sitemap routes). Ruling 1 answered it; its six items are built (§10).
- STEP 8 done on the final tree (ea46d49): see §5. STEP 9: the pushes and `gh pr ready 131` (history in §10 and §11). STEP 10: this report.
- Not done, by the brief's own LEFT lines: INC-848's ads' and sellers' sitemap files (a database read is owed, a migration), INC-1167 (a migration), INC-1370 (a product decision).

## 2. Files changed

`git diff --name-only a9ea020c4` (verbatim, at ea46d49, 79 paths; this report is added by its own commit):

```
docs/features/admin-shell.md
docs/features/ci-guards.md
docs/features/rbac-client-seam.md
docs/features/routes.md
docs/governance/briefs/cursor-bundle-c1-ruling-1.md
docs/governance/briefs/cursor-bundle-c1-ruling-2.md
docs/governance/briefs/cursor-bundle-c1-ruling-3.md
docs/governance/briefs/cursor-bundle-c1.md
docs/governance/reports/cursor-bundle-c1.stop-1.md
docs/governance/reports/cursor-bundle-c1.stop-2.md
docs/governance/reports/cursor-bundle-c1.stop-3.md
e2e/admin-listings-detail.spec.ts
e2e/post-wizard-where.spec.ts
e2e/security-headers.spec.ts
public/robots.txt
roadmap.md
scripts/check-root-routes.ts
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
scripts/route-budgets.mjs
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
src/routes/sitemap-pages[.]xml.ts
src/routes/sitemap.test.ts
src/routes/sitemap[.]xml.ts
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
```

New files (all present in `git ls-files`): `src/lib/request-nonce.ts`, `src/server/request-scope.ts`, `src/server/log.ts`, `src/server/log.test.ts`, `src/server/security-headers.ts`, `src/server/security-headers.test.ts`, `src/features/permissions/route-acts.ts`, `src/features/permissions/route-acts.test.ts`, `src/routes/sitemap[.]xml.ts`, `src/routes/sitemap-pages[.]xml.ts` (git records the move of `src/routes/sitemaps.pages[.]xml.ts` as a rename, similarity 94 %, so no deletion is declared: `bash scripts/check-deletions.sh 055126745 HEAD` → "No files deleted"), `src/routes/sitemap.test.ts`, `e2e/security-headers.spec.ts`, `scripts/conformance/{security-headers,server-log,route-acts}.test.ts`, `scripts/conformance/route-acts-allowlist.txt`, the four briefs' files (the brief and three rulings), the three stop reports.

Every path is in SCOPE, the standing allowance, ruling 3's `scripts/route-budgets.mjs` (the seven lines only), the six files of the patch, ruling 1's one added file (`scripts/check-root-routes.ts`) or ruling 2's (`e2e/post-wizard-where.spec.ts`, PW-97 only). The `console.` call sites of Fix E are the files under `src/server/` and `src/routes/api/` listed above (that call only). The one line in `src/routes/admin.listings_.$listingId_.edit.tsx` is the declaration `staticData: { acts: [{ door: "admin_edit_listing" }] }`.

Census (STEP 1), commands run on the tree (Base counts from `git grep … a9ea020c4`):
- Fix A, definition: `rg -n "return " src/server.ts` → the `fetch` returns are `src/server.ts:107`, `:113`, `:115` (each through `withSecurityHeaders`); CF-SHD-1 judges them.
- Fix E, definition: `rg -n "console\." src/server src/routes/api src/server.ts --glob '!*.test.*'` → 0 on the tree; `git grep -n "console\." a9ea020c4 -- src/server src/routes/api src/server.ts ':!*.test.*'` → 46 at the Base. They all moved onto `src/server/log.ts`, level for level (CF-LOG-1/2).
- Fix E, second readers: `rg -ln "ssr-error|slow-rpc|client-aborted" scripts e2e` → `e2e/helpers/ui.ts`, `e2e/fixtures.ts`, `scripts/e2e-failure-report.ts` and its test, two fixtures, `scripts/conformance/server-log.test.ts`; the reporter reads the message after the tag (`normaliseSsr`), and its own tests pass unchanged.
- Fix C, definition: `ls src/routes | rg "edit\.tsx"` → `admin.legal_.edit.tsx` (allowlisted, INC-1370), `admin.listings_.$listingId_.edit.tsx` (declares its act), `my-listings_.$listingId_.edit.tsx` (not an `/admin` route).
- Fix C, gate-reach: `rg -n "admin/listings/.*edit|/edit" e2e` → `e2e/admin-listings-detail.spec.ts:163` (AL-35, rewritten), `e2e/breadcrumbs.spec.ts:208` (BR-3 signs in the job super-admin, who holds every permission), `e2e/admin-listings.spec.ts:1379,1484,1547,1607`, `e2e/admin-screening.spec.ts:1353,1424`, `e2e/helpers/crawl-pages.ts:115` (FCR page list) and `e2e/helpers/crawl-fixtures.ts:124`. I read the identity only of AL-35 and BR-3 in this session; see §12.
- Fix F: `public/robots.txt` had no Sitemap line and no sitemap route existed under `src/routes/` at the Base.
- Fix A, sources: tile hosts `src/routes/api/map/tiles.ts`, `src/features/posting/map/leaflet.ts`; inline scripts: `src/routes/__root.tsx` (`<Scripts />`), `src/providers/rail-state.ts` (`RAIL_INIT_SCRIPT`), `src/lib/error-page.ts` (the error page's one handler).
- Tests' ids: free on the Base (checked at STEP 1; the laws pass, including the id-uniqueness laws).

## 3. Behaviour contract — answer tables before → after

**Fix A — headers (every answer).** Before: `X-Content-Type-Options` only on `answer.ts` answers and the QR route; no other security header.
After, on every answer in every build: `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Strict-Transport-Security: max-age=31536000`; `Permissions-Policy: geolocation=(self), camera=(), microphone=(), payment=(), usb=()`; `X-Request-Id: <the request's uuid>`.
On a built server only: `X-Frame-Options: DENY`; `Content-Security-Policy`:
- not HTML: `default-src 'none'; frame-ancestors 'none'`;
- HTML: `default-src 'self'; script-src 'self' 'nonce-<request nonce>' 'sha256-<RAIL_INIT_SCRIPT>' 'unsafe-hashes' 'sha256-<the error page's handler>'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: <database origin> https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org; font-src 'self'; connect-src 'self' <database origin> <its wss form> <the three tile hosts> (ruling 2, item 2); media-src 'self' blob:; worker-src 'self' blob:; manifest-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`.
A dev server sends no policy and no framing rule. A bodiless answer (204, 205, 304) stays bodiless, a 101 passes untouched, a stream is passed on unread.
`script-src` never holds `'unsafe-inline'`, `'unsafe-eval'` or `*` (ruling 1, item 3: SHD-6 judges all three).

**Fix E — server log lines.** Inside a request: `[req <uuid>] ` before the line; every tag and everything after it byte for byte as before. Outside a request: the line exactly as before. `X-Request-Id` carries the same id.

**Fix B — the three routes' refusals (INC-1361).**

| route / case | Base body | now |
|---|---|---|
| `POST /api/translate`, switch off or over budget | 409 the sentence "machine translation is switched off (<reason>)" | 409 `{ error: "featureOff", why: <staff\|budget> }` |
| `POST /api/translate`, switch unreadable | 503 `the same sentence` | 503 `{ error: "providerUnavailable", why: "unavailable" }` |
| generate-image (`category_images`) | 409 / 503 with the sentence `AI feature category_images is off (<reason>)` and `stage: "switched-off"` | 409 `{ error: "featureOff", stage: "switched-off", why }` / 503 `{ error: "providerUnavailable", stage: "switched-off", why }` |
| suggest-icon (`category_icons`) | the sentence `AI feature category_icons is off (<reason>)` with `stage` | the same two codes, `stage: "switched-off"` and `why` |

**Fix B — `POST /api/listings/draft` (INC-965).** Before: the residency write had no deadline. After: it ends at `RESIDENCY_DEADLINE_MS` = 3000; a write that failed or ran out is logged and the door decides as before; when it failed AND the door answers `residencyUnknown`, the answer is 503 `upstreamUnavailable` (cause `residency`), which the clients retry. Every other answer is the door's, unchanged.

**Fix C — the editor's address by permission (INC-1363).**

| viewer | Base | now |
|---|---|---|
| staff holding `listings:view` and `listings:enforce` | the editor opens | the editor opens (ADG-6) |
| staff holding `listings:view` and not `listings:enforce` | the editor opens (every save refused by the door) | no flash; back to `/admin` with `admin-access-notice` reading `admin.accessDenied` (AL-35, ADG-5) |
| staff whose permission read failed | n/a | the failure notice with Retry, never "no access" (ADG-7, INC-1345) |

**Fix F — the sitemap (INC-848).**
- `GET /sitemap.xml` → `application/xml; charset=utf-8`, strong ETag, `<sitemapindex>` naming `https://<origin>/sitemap-pages.xml`.
- `GET /sitemap-pages.xml` → `<urlset>`: `/`, `/terms`, `/privacy` and `/c/<slug>` of every category the anonymous client reads as active; absolute on the request's origin; XML-escaped; held by `versionCache` on `get_category_tree_version`; a conditional hit is a 304; a failed read is the boundary's error, never an empty file.
- `public/robots.txt` gains `Sitemap: https://ethio.com/sitemap.xml` after a blank line.
- Base: neither route nor the line existed.

**Fix G/H.** Allowlist keys and `RESERVERS` as the patch states (counts in §7).

## 4. Censuses

See §2 (the commands and their results, with `file:line` where a place is named). Additional greps on the final tree:
- `rg -n "/sitemaps/" src docs/features e2e public` → none (after ruling 1).
- `rg -n "sitemaps.pages" src docs/features e2e public` → none.
- `rg -n "unsafe-inline" src/server/security-headers.ts` → `:79` only, in `style-src` (by design, §13).
- `rg -n "console\." src/routes/__root.tsx` → `:140`, `:157`, `:181`, `:201`, `:204`, `:291` (INC-1376, not this lane, §13).
- `bun run scripts/check-root-routes.ts` → `[root-routes] 73 entries; every root segment is safe.`; its self-test → `15 allowed, 6 refused`.
- Diff of the added lines for `as unknown as`, `: any`, `@ts-ignore`, `@ts-expect-error`, `?? '<literal>'` → none. One existing `supabase!.rpc("submit_listing", …)` stands where it stood (the call moved inside a closure; the file's `!` count is unchanged and CF-NN-1 passes).

## 5. Tests

Ids added (all new, each beside its file): SHD-1…SHD-6 (`src/server/security-headers.test.ts`), SHD-7…SHD-8 (`src/server.test.ts`), SHD-9 (`src/router.test.ts`), CF-SHD-1/2, CSP-1…3 (`e2e/security-headers.spec.ts`), RQS-1…4 (`src/server/log.test.ts`), CF-LOG-1/2, DRT-7/DRT-8 (`src/routes/api/listings/draft.test.ts`), ADG-5…7 (`src/routes/admin.test.tsx`), RAC-1/2 (`src/features/permissions/route-acts.test.ts`), CF-RAC-1/2, SMP-1…5 (`src/routes/sitemap.test.ts`). Changed: TRR-3, CIR-3, AIM-5 (expected bodies, §3), RT-23 (its three lines gone), ABT-1/2 (a tag read one place later), AL-35 (rewritten, new title per the brief), the admin client's mock in `draft.test.ts` (shape only; DRT-4 and DRT-6 keep their assertions), HB-1's `RESERVERS` (patch). Ruling 2: SHD-1's `connect-src` list and SHD-5's two gain `...TILE_ORIGINS` (no new id); PW-97's two stand-in lines (`e2e/post-wizard-where.spec.ts:677`, `:689`) name `https://static-map-tiles-api.arcgis.com/e2e-tiles` in place of `https://e2e-tiles.invalid`, every assertion byte for byte (Prettier re-wrapped the plan object). Ruling 1: SHD-6 gains one expectation (no `'unsafe-inline'` in `script-src`); SMP-1…5 follow the address `/sitemap-pages.xml`; `check-root-routes.ts`'s self-test gains four entries.

Red first (own runs, earlier in this turn): RT-23 fails on the Base's three routes; DRT-7 and DRT-8 fail on the Base's `draft.ts`; ADG-5 fails on the Base's `admin.tsx`; AL-35 (rewritten) fails in both Chromium projects on the Base's `admin.tsx` and passes on the tree; CF-RAC-2 and CF-SHD-2 are planted proofs; SMP-1 has no route on the Base. Logs under `/tmp/ethio-scratch/cursor-bundle-c1/`.

Final tree ea46d49. `bun run checks` on that tree (the gate, whole, ruling 3 item 5): fast line `checks (fast): 25 PASS · 0 FAIL · 684s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`; last line `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 763s`; its Build, Bundle report, bundle-budget (`0 NEAR`) and Root route names steps PASS; the 26 NOT RUN are the same 26 named below (log `/tmp/ethio-scratch/cursor-bundle-c1/checks-r3.log`). `bunx vitest run scripts/route-budgets.test.ts scripts/bundle-closure.test.ts` → 20 passed. The earlier whole run, on 56f71d215, is the one the next paragraph describes; its fast and last lines were `25 PASS · 0 FAIL · 681s` and `36 PASS · 0 FAIL · 26 NOT RUN · 757s`.

The seven ceilings (ruling 3, item 1: measured by the supervisor on the merge of 78dfbce5a with dev 4c288b0a1, to three decimals, against dev itself; `node …/apply-ceilings.mjs` run from the root printed `a75302f03f902e80b1ca5f354594945a6f7ba269c6317752f37a0521561df8c2  scripts/route-budgets.mjs`, the sha256 the ruling states; prettier clean; no other line of the file changed):

| page | dev | merge | growth | ceiling |
|---|---|---|---|---|
| /admin/countries | 320.589 | 320.743 | +0.154 | 321 → 322 |
| /admin/legal_/edit | 295.571 | 295.708 | +0.137 | 296 → 297 |
| /admin/listings_/$listingId | 341.467 | 341.620 | +0.153 | 342 → 343 |
| /admin/monetisation | 324.554 | 324.707 | +0.153 | 325 → 326 |
| /admin/roles | 304.562 | 304.702 | +0.140 | 305 → 306 |
| /admin/users | 302.532 | 302.675 | +0.143 | 303 → 304 |
| /my-listings_/$listingId | 326.582 | 326.603 | +0.021 | 327 → 328 |

The growth is this lane's own (ruling 3): `admin.js` +130 B (INC-1363's act reader in the /admin layout: `src/features/permissions/route-acts.ts` and `src/routes/admin.tsx`) and `index.js` +8 B (the edit page's acts declaration and the router's nonce option); the rest is renamed chunk addresses. These figures are the supervisor's measurements; I did not build the merge myself (rule 00 §Git). On my own tree alone (CI's run on 246d6cf, before dev moved) the four pages CI flags measured 320.5, 295.5, 324.4 and 304.4 KiB and the check was green.

Runs before that, on 56f71d215:
- `bun run typecheck`: pass (both configs). `bun run lint`: pass, `--max-warnings 0`.
- `bunx vitest run src/routes/sitemap.test.ts src/server/security-headers.test.ts scripts/conformance --maxWorkers=2` → `Test Files 114 passed (114) · Tests 573 passed (573)`. After the comment's wrapping: `src/server/security-headers.test.ts` and `scripts/conformance/security-headers.test.ts` → 8 passed.
- `bun run checks` on 56f71d215 (the tree before the comment's wrapping): fast line `checks (fast): 25 PASS · 0 FAIL · 681s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`; last line: `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 757s`. NOT RUN, each with the runner's reason: scope › Decide whether the lanes run and Index the code tree (GitHub's Actions artifacts); build-and-check › Workflow lint (pinned binary linux/x64, this machine is darwin/arm64) and Install dependencies (installed; a package change is its own turn); component-tests, i18n-usage-map, bundle-budget › Install dependencies (same); secrets-scan › Secrets scan (pinned binary linux/x64); dependency-audit › Install dependencies and Audit (the advisory service is not reachable from the sandbox); e2e-preflight (four steps: staging credentials the script never holds); e2e (six steps: GitHub's artifacts, the lanes need the temporary backend and browsers); promote (four steps: only CI promotes); semgrep › Upload SARIF and its warning step (GitHub only). The whole line is in `/tmp/ethio-scratch/cursor-bundle-c1/checks-final.log`.
- The first-download check (below) and `bun run scripts/check-root-routes.ts` are inside that run: Build, Bundle report, bundle-budget (`0 NEAR`) and Root route names passed.
- Browser runs (`bun run e2e:local`, 0 retries) on the tree before the comment's wrapping: `e2e/security-headers.spec.ts` whole (new) in `mobile-360` and `desktop-1280`: `6 passed (29.6s)`; `e2e/admin-listings-detail.spec.ts --grep "AL-35"` in both projects: `2 passed (18.4s)`. `[ssr-error]` lines in those two logs: 0. The J-audit: `e2e/**` changed only in the new spec and AL-35; the laws that audit the e2e tree (CF-HELPERS, J-laws) pass inside `scripts/conformance`.
- After ruling 2 (246d6cf): `bun run typecheck` and `bun run lint` pass; `bunx vitest run src/server/security-headers.test.ts src/server.test.ts scripts/conformance/security-headers.test.ts` → 18 passed; `bunx vitest run scripts --maxWorkers=2` → `Test Files 158 passed · Tests 903 passed | 1 skipped`; browser, `bun run e2e:local`, 0 retries: `e2e/post-wizard-where.spec.ts --grep "PW-97"` → `2 passed (17.7s)` (mobile-360 and desktop-1280; the same command on 399446d59 failed in both, with `[client-error] request failed: GET /14/…png (csp)` for each tile: the red-first run), `e2e/security-headers.spec.ts` whole → `6 passed (28.4s)`. `[ssr-error]` lines in both logs: 0. The CodeQL regexp (`/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi`) is inside that CSP run.
- One local failure was not caught by name: the first run of `bunx vitest run <the touched tests> scripts/conformance` at default workers printed `Test Files 1 failed | 113 passed`, and `rg` over a second default-workers run found no `FAIL`; the third run at `--maxWorkers=2` and the laws step of `bun run checks` passed whole. I did not keep the first run's log, so I cannot name the test (§12).
- First download, Base a9ea020c4 (built under `/tmp/ethio-scratch/cursor-bundle-c1/base`, the operator's to remove) against the tree, `bun run build && node scripts/check-bundle-size.mjs` → "Bundle budget OK." on both. Changed client chunks: `admin-*.js` 7537 → 7770 bytes (part C: the layout's act reader and `route-acts.ts`); `index-*.js` 496447 → 496495 bytes (`src/lib/error-page.ts`: the reload handler's text is a named constant the server's policy hashes); `shared-shell-*.js` 32309 → 32311 gzipped bytes (its hash moved with the index). 27 of 52 pages moved by at most 0.1 KiB; no page's headroom is under 0.3 KiB on either (minimum 1.0 KiB; `0 NEAR`), so `scripts/route-budgets.mjs` and `scripts/check-bundle-size.mjs` are untouched. No server module (request scope, headers, log writer, sitemap, `node:crypto`) is in `dist/client`. Ruling 1's commit changes no client chunk: the per-page lines of `size-r1.log` equal the previous final run's.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c1.md --at a9ea020c4` → `no finding`. On the ruling: `check-go … cursor-bundle-c1-ruling-1.md --at 055126745` → one finding, `CF-BRIEF-7 …ruling-1.md:38 calls SHD-6 new or free; the tree already uses it` (the ruling's CHECKED line says "SHD-6's new check"; the id is not new; it is a wording match, not a change to make; named in §10 as a departure of the ruling's text, not of the build).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "console\." src/routes/__root.tsx src/integrations`; `rg -n "new Response" src --glob '!*.test.*'`; `rg -n "nosniff" src`; `rg -n "unsafe-inline" src`.
- `src/routes/__root.tsx:140,157,181,201,204,291` — `console.warn` / `console.error` calls on the server's render path; they bypass `src/server/log.ts` (outside the three trees the brief names). INC-1376 (ruling 1). Not touched.
- `src/integrations/supabase/client.server.ts` — the platform's generated file keeps its two bare lines, never edited (the brief's named exception).
- `src/routes/l.$id.qr[.]svg.ts` keeps its own `X-Content-Type-Options` line (the same value `withSecurityHeaders` sets); `src/server/answer.ts` keeps its `nosniff` lines (the brief says so).
- `new Response(…)` in `src/server.ts` (the catastrophic-answer repair and the error page) stays: `src/server.ts` is the file ESLint allows it in, and both returns pass through `withSecurityHeaders`.
- The ads' and sellers' sitemap files do not exist (the brief's LEFT line); when built they take the form `/sitemap-<name>.xml` at the root (ruling 1, item 1).

## 7. Allowlists and guards

Counts (non-comment lines, Base → tree): `allowlist-keys-allowlist.txt` 2 → 1 (the gateway census's line goes: its argument is named `found`); `error-text-allowlist.txt` 8 → 8 (`src/lib/error-page.ts` keyed to DEC-517); `fonts-allowlist.txt` 1 → 1 (`src/lib/error-page.ts (2)` keyed to DEC-517); `holds-its-box-allowlist.txt` 16 → 14 (the two feed lines of INC-945 go; `FeedFallback` joins `RESERVERS`); `route-acts-allowlist.txt` 0 → 1 (new).
New line: `src/routes/admin.legal_.edit.tsx | two acts by two permissions (save a draft, publish); which opens the page is a product decision (INC-1370) | INC-1370`.
New guards, each proven on a planted bypass and wired in `scripts/conformance/wired.test.ts`: CF-SHD-1/2 (`security-headers.test.ts`: every `return` of `fetch` passes through `withSecurityHeaders`; planted on the Base's `fetch`), CF-LOG-1/2 (`server-log.test.ts`: no `console.` in the three trees outside the writer; planted on `logRouteError`'s Base body), CF-RAC-1/2 (`route-acts.test.ts`: every `/admin` `.edit.tsx` declares acts or has a line; planted on the editor route's Base text). `scripts/ci/lane-weights.json` gains the new browser spec's entry and `scripts/e2e-select.ts` / its test learn the spec. Self-tests run: `check-root-routes.ts --self-test` (15 allowed, 6 refused); the `bun run checks` laws step runs the three censuses' proofs.

## 8. Strings

None. FLAG `no-new-string`: no locale file is touched, no key is added or changed (`git diff --name-only a9ea020c4 | rg "i18n/locales"` → none). The notice AL-35 reads is the existing `admin.accessDenied`.

## 9. Migrations

None (FLAG `no-migration`; `git diff --name-only a9ea020c4 | rg "^supabase/"` → none). Ruling 1 chose the address `/sitemap-pages.xml` so that no site word and no migration is needed (`scripts/site-words.txt` unchanged).

## 10. Departures

Decisions the brief left to me (DECIDE-AND-NAME):
- How the nonce travels: `src/server.ts` makes it with the request's id and keeps both in an `AsyncLocalStorage` scope (`src/server/request-scope.ts`) registered on `globalThis` under `Symbol.for("ethio:request-scope")`; the router reads it through `src/lib/request-nonce.ts`, which the browser can reach without importing a server module (so the first download carries no server code). `src/router.tsx` passes it as the router's `ssr: { nonce }` option on the server only.
- `rebuilt` in `src/server/answer.ts` (new): the one rebuild of an answer with headers set (ESLint bans `new Response` outside `answer.ts` and `server.ts`); `holdsTag` is `conditional`'s tag test, extracted so `xml` (new, the one `application/xml` answer) shares it. `conditional`'s behaviour is unchanged (its tests pass).
- The error page's handler (`src/lib/error-page.ts`): its inline `location.reload` handler is a named constant `RELOAD_HANDLER`; the policy allows exactly that text by `'unsafe-hashes'` and its sha256 (`ERROR_PAGE_HANDLER` in the headers module), because the page is its own dependency-free document (DEC-517) and cannot take a nonce. This is the cause CF-STALE-1 forced the extraction (it refuses `location.reload` named in a server module).
- The rail's pre-paint script (`RAIL_INIT_SCRIPT`, drawn by the app shell) takes no nonce; the policy names it by its hash computed from the constant.
- `src/routes/sitemap.test.ts` reads each route's handler through a shape reader (CF-CAST-1 refused a double cast); the pages file's body is built by `src/server/sitemap.ts` (`urlSetXml`, `sitemapIndexXml`, `digestEtag`).
- The four laws that failed along the way and were fixed at their roots: CF-HELPERS (the new spec names `expectPicturesFit`), CF-STALE-1 (above), PROVERR-1 (`draft.test.ts` uses the provider fixture's error messages), CF-CAST-1 (above).

Rulings and STOP:
- STOP 1 (stop report) at part F; RULING 1 (`docs/governance/briefs/cursor-bundle-c1-ruling-1.md`):
  1. The address: the index stays `/sitemap.xml`; the pages file moved with `git mv` to `src/routes/sitemap-pages[.]xml.ts` (`/sitemap-pages.xml`); `SITEMAP_FILES`, SMP-1…5, `src/routeTree.gen.ts` (regenerated by `bun run build`) and `docs/features/routes.md` follow; `public/robots.txt` unchanged.
  2. Scope gained `scripts/check-root-routes.ts`: `firstSegment` reads `[.]` as an address dot and judges the name before it; the self-test gains `admin[.]xml.ts`, `help-pages[.]xml.ts`, `l.$id.photo[.]jpg.ts` (allowed) and `abebephones[.]xml.ts` (refused); `segmentRefusal` and `scripts/site-words.txt` unchanged.
  3. THE FALLBACK IS WITHDRAWN by this ruling (DEC-521): the brief's paragraph "THE FALLBACK, decided in advance" and its OPEN line for Fix A are void. `script-src` never holds `'unsafe-inline'`; I did not need it: every inline script on the pages CSP-2 opens carries the nonce or a named hash. SHD-6 expects it (no new id).
  4. The four findings are in §13.
  5. INC-1377: no command listing processes with their environment or printing an environment was run after the ruling; this report names INC-1377 by its number only. The browser runs of §5 used the harness's environment as it stood and passed; no step was NOT RUN for the key.
  6. Steps 8 to 10 as the brief.
- The ruling's CHECKED line calls SHD-6's check "new"; the id exists (the check inside it is new). `check-go` reports that as CF-BRIEF-7 on the ruling at its base (§5). No change made.
- STOP 2 and RULING 2 (`docs/governance/briefs/cursor-bundle-c1-ruling-2.md`), both items built:
  1. PW-97's stand-in tiles moved from `https://e2e-tiles.invalid` to `https://static-map-tiles-api.arcgis.com/e2e-tiles/**` (the route pattern and the plan's url, `e2e/post-wizard-where.spec.ts:677`, `:689`); the test fakes the Esri plan, so its stand-in sits on an Esri host the policy allows; the route still fulfils every request. Cause as the stop found it: the page's `img-src` refused the fake host, so each tile failed and the map fell back to OSM.
  2. `connect-src` gains `...TILE_ORIGINS` after the database's two origins (`src/server/security-headers.ts:83`): `watchTiles` (`src/features/posting/map/leaflet.ts:177`) reads a failed tile's status with `fetch` to choose the backup map on 401, 403 or 429; without the sources that read was refused and the fallback waited for three errors in a row. `TILE_ORIGINS`' comment names both uses.
- STOP 3 and RULING 3 (`docs/governance/briefs/cursor-bundle-c1-ruling-3.md`), items 1 to 5:
  1. Seven page ceilings landed by this lane (the table in §5; the lines are the supervisor's text, applied by his script, sha256 proved) in the commit `cursor-bundle-c1: seven ceilings measured on the merge with dev` (ea46d49), alone, as the ruling orders. The records turn does not carry them.
  2. No merge of dev (rule 00 §Git). `git merge-tree --write-tree HEAD origin/dev` (dev at 4c288b0a1): no conflict. A later move of dev is judged by the run on the new merge.
  3. No change to the act reader (the layout's chunk carries it on every staff page; moving it is a design change the brief does not ask for).
  4. The lanes' time spread (+26 %, over the 25 % limit) is named in §13 as a finding of the merged tree, given by the supervisor to C3's test-and-CI part; no change here.
  5. §5, §10, §11, §12 written from this ruling; `bun run checks` on the final tree, its last line in §5; the ceilings commit and the report commit pushed together.
- Two defects of mine that CI's CodeQL found on the new spec (`e2e/security-headers.spec.ts:61`, `js/bad-tag-filter`), fixed in 7850380 (flag `i`), then 399446d59 (end tag `</script\s*>`), then 583a24a, where CSP-1's finder reads the page with the browser's own parser (`DOMParser`) instead of a pattern, after CodeQL named a third form of end tag; the finder was proven able to fail by planting a policy that names no script (it then reports the page's inline scripts) and restoring it. Not a departure from the brief; named so §11 is complete.
- The first CI run on this pull request (run 46229070273, commit 3ba0e96) ran no lanes: the push preceded `gh pr ready` and the run read the pull request as a draft ("skipped: draft pull request"). After stop 2 I ran `gh pr ready 131` and then pushed, so the run on 246d6cf judged a non-draft pull request. The pull request was set to draft again at each stop (stop 2, stop 3), as the protocol's stop form asks.
- Self-review's MINOR findings (rule 80), each listed here:
  1. The first default-workers run of the touched tests printed one failed file I did not capture (§5, §12); the fix is a log I did not keep, so none can be made; three later runs, including the checks' own, pass.
  2. `src/server/security-headers.ts`'s header comment had a line over the file's width after ruling 1's sentence; wrapped in 3ba0e96 (comment only; typecheck, lint and its tests re-run).
  3. Gate-reach (§2) names the editor specs; I read two identities' permissions (AL-35's viewer, BR-3's job super-admin); the rest are judged by CI's lanes (§12).

## 11. CI

The base's CI: `ci-status.md` at the root of `ci-evidence`, read at the start of this turn for dev a9ea020c4 → run 46216844084, conclusion SUCCESS (completed 2026-11-29T02:49:07Z). The same file read again before this report: dev 4c288b0a1 (L2's merge), run 46233343641, SUCCESS, completed 2026-11-29T06:36:08Z. Pull request: https://github.com/tesfayekb/ethio-marketplace/pull/131.

Reds of earlier turns fixed: none. Reds of this pull request's own runs, each read before touching code:
- Run 46229070273 (3ba0e96): CodeQL `js/bad-tag-filter` on `e2e/security-headers.spec.ts:61` (mine; class (e), a guard: fixed at its root, never re-run). The E2E lanes were skipped ("skipped: draft pull request": my push preceded `gh pr ready`); no verdict on the lanes.
- Run 46230272604 (7850380): the lanes ran. CodeQL again (the end tag `</script >`; mine, fixed). Lane 10, PW-97 in `mobile-360` and `desktop-1280` (class (e); cause: the policy's `img-src` refused the test's fake tile host `e2e-tiles.invalid`; reproduced locally with the `(csp)` lines; STOP 2; fixed by ruling 2). 2811 passed, 421 skipped, 1 flaky (UG-9 passed on retry).
- Run 46232572480 (246d6cf): every check green except CodeQL (a third form of end tag; mine; fixed in 583a24a by the parser). One flaky pass: AG-1 (`admin-guides.spec.ts`, `desktop-1280`, `shard 16`; passed on retry; not mine to fix; the flake ledger reads it).
- Run 46234601928 (583a24a): every lane and job green except "First-paint bundle budget" (class (e), a guard, "NEAR band failed (DEC-296)" on four pages; cause: dev moved (L2's pull request #132) and the merge of both lanes crossed the band; STOP 3; fixed by ruling 3's seven ceilings). The operator's "re-run failed" of that job failed the same way (it is a deterministic guard, not infrastructure). The run's evidence line: "Measured lane spread (DEC-375 b): mean 515 s, largest 648 s (lane 15, +26 %); finding: over the 25 % limit" (§13).
- The run on the last code commit ea46d49 (and the report commit riding with it, pushed together as ruling 3 item 5 orders): its verdict is the pull request's check list; the sentence "Every check green on <sha>" goes into the pull request's comment, not here (rule 40), after a completed run on ea46d49.
No run was re-run by me. The first six lines of `branches/cursor/bundle-c1/ci-status.md` for the last read run (583a24a): commit `583a24af981208c0e352bd7faa612cfbcc861d92`, conclusion FAILURE (first-paint budget only), completed 2026-11-29T07:01:26Z, run 46234601928.

## 12. Limits

- The browser runs were by test id on the staging backend with the environment as the harness found it (names set, values never read); CI's lanes are the full proof, including the accessibility roster and the failure crawl under the policy (the brief's whole-app-calls item). The published site's headers, and the merged tree with Lovable's L2, are the operator's and supervisor's walk (the brief's LIMITS TO STATE).
- The browser runs of §5 (CSP-1…3, AL-35, PW-97) ran on trees up to 246d6cf and 583a24a (CSP spec whole after the parser change, 6 passed); ea46d49 changes only `scripts/route-budgets.mjs` and the bundle check, which `bun run checks` ran on that tree. CI's lanes are the proof on the pushed tree.
- The seven ceilings' figures are the supervisor's measurements of a merge I did not build; I confirmed only that the file's sha256 equals the ruling's, that `scripts/route-budgets.test.ts` and `scripts/bundle-closure.test.ts` pass and that `bun run checks`' bundle-budget step reports `0 NEAR` on my own tree.
- The CI logs of the base's first-paint job (dev run 46216844084) returned no text through `gh`, so I give no CI figure for the base's pages.
- I did not keep the log of the one failed file in the first default-workers vitest run (§5, §10); `bun run checks`' own laws and component steps passed.
- Gate-reach: I traced two staff identities of the editor specs (§2); the others are proved by CI.
- NOT RUN in `bun run checks`: the 26 named in §5.
- Logs not read: the CI logs of the run on ea46d49 (it completes after this report is written); the first-paint job's base log (above).

## 13. Findings

- The editor's preview under the framing rule: no change. That preview is the platform's development server and the brief sends the framing rule from a built server only; the supervisor read this (ruling 1, item 4).
- The QR picture opened by itself: no change. `src/server/qr.ts` writes no `style` (read on a9ea020c4), so `default-src 'none'` takes nothing from its drawing (ruling 1, item 4).
- `style-src 'unsafe-inline'` stays, by design (`src/server/security-headers.ts:79`): a styles-only allowance (ruling 1, item 4); `script-src` holds no inline source.
- The `console.` calls in `src/routes/__root.tsx` (`:140`, `:157`, `:181`, `:201`, `:204`, `:291`) are INC-1376, not this lane (ruling 1, item 4).
- INC-1377 (ruling 1, item 5): named by its number only; the operator's.
- The first-download numbers (§5) show the new client code is 233 + 48 + 2 bytes; nothing else moved.
- The lanes' time spread on the merged tree: `Measured lane spread (DEC-375 b): mean 515 s, largest 648 s (lane 15, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights` (run 46234601928, the previous run +24 %). A finding of the merged tree, not of this lane (ruling 3, item 4); the supervisor gives it to C3's test-and-CI part, which re-weights the lanes from their measured times. No change here.
- A pull request's CI builds the merge with the moved dev, so a ceiling can be crossed by two lanes together (stop 3): the pull request's merged-tree measure is the supervisor's, and this lane's own tree is green alone.
- Semgrep warnings (non-gating, counts only) on files this lane added: `src/server/log.ts:22-23` (a level read as a method name from the closed set `error|warn|info`), `src/server/sitemap.ts:49,55` (XML text built by a template; every interpolated value passes `xmlEscape`). Both are by design; the warnings' ids are `unsafe-dynamic-method` and `html-in-template-string`.
- Nothing else beyond the task: the reads for it were §6's greps.

## 14. Records

DEC — the security headers are one module, `src/server/security-headers.ts`, applied at each `return` of `src/server.ts`'s `fetch` (CF-SHD-1/2) and read by `e2e/security-headers.spec.ts` on a built server; `script-src` is `'self'`, the request's nonce, the rail script's hash and the error page's one handler by `'unsafe-hashes'`, never `'unsafe-inline'`, `'unsafe-eval'` or `*` (the supervisor's DEC-521 withdrew the fallback); `style-src` keeps `'unsafe-inline'` by design; a dev server sends no policy.
DEC — the request's id and nonce live in one `AsyncLocalStorage` scope (`src/server/request-scope.ts`), and every server line is written by `src/server/log.ts` with `[req <id>]` before the tag (CF-LOG-1/2).
DEC — an address a sitemap file takes is at the root, `/sitemap-<name>.xml`, so a root file may list every page and no site word is needed (ruling 1); the ads' and sellers' files take the same form.
DEC — `check-root-routes.ts` reads `[.]` in a route file's name as an address dot, not a path step (ruling 1).
INC — INC-1370 (the supervisor's text): "the legal editor (`src/routes/admin.legal_.edit.tsx`) opens for any holder of `legal:view`; its page has two acts by two permissions (save a draft, publish), so which of them opens it is a product decision. Class: INC-1363's (mechanism: the layout's declared acts). Status: OPEN — the before-launch list."
INC — INC-1361: fixed. A switch that is off or out of budget answers `clientError("featureOff", 409, …)`; one that could not be read answers `refused("providerUnavailable", 503, …)`; the sentence's detail travels as `why`; `generate-image` and `suggest-icon` keep `stage: "switched-off"`; RT-23's three lines are gone. Cause as found: three routes passed a sentence as `word`.
INC — INC-965: fixed. The residency write carries `RESIDENCY_DEADLINE_MS` (3000); a failed or late write is logged and the door decides; when that write failed and the door refuses `residencyUnknown`, the route answers `upstreamUnavailable` (503). Cause as found: the write had no deadline.
INC — INC-1363: fixed. A staff page declares its acts (`staticData.acts`, `src/features/permissions/route-acts.ts`); the `/admin` layout turns a viewer who may call none of them back to `/admin` with `admin-access-notice`; a failed permission read stays the failure notice; the listing editor declares `admin_edit_listing`. Cause as found: the editor drew for any holder of `listings:view`.
INC — INC-848: the route, the index and the pages file are built (`/sitemap.xml`, `/sitemap-pages.xml`, `robots.txt` names the index); OPEN for the ads' and the sellers' files (a database read, a migration, is owed).
INC — INC-945: its census line closed (the feed's placeholder is a reserver; the two lines left `holds-its-box-allowlist.txt`).
INC — INC-1376 and INC-1377: the supervisor's, named by number only (ruling 1, items 4 and 5).
register row — "security headers" → `src/server/security-headers.ts` → CF-SHD-1/2 and `e2e/security-headers.spec.ts` (CSP-1…3) → exceptions: none.
register row — "server log line" → `src/server/log.ts` with `src/server/request-scope.ts` → CF-LOG-1/2 → exceptions: none in the three trees (`src/integrations/supabase/client.server.ts` is the platform's generated file; `src/routes/__root.tsx` is INC-1376).
register row — "sitemap" → `src/routes/sitemap[.]xml.ts`, `src/routes/sitemap-pages[.]xml.ts`, `src/server/sitemap.ts` → the routes census and SMP-1…5 → exceptions: none.
register row — the routes row amended: refusal codes `featureOff` and `providerUnavailable` for a switch (INC-1361); the draft route's residency deadline (INC-965); `xml` and `rebuilt` in `answer.ts`.
register row — the permission readers' row amended: a route's declared acts, read by the `/admin` layout (INC-1363); CF-RAC-1/2.
register row 60 — amended: allowlist lines keyed to DEC-517 (the error page's two lines), the gateway census's line gone, the two feed lines gone.
changelog — Cursor bundle C1: every response carries the security headers (one module, a nonce per request, a CI census and a browser spec), every server line names its request, three switch refusals carry codes (INC-1361), the draft's residency write has a deadline (INC-965), a staff page opens only for staff who may do what it does (INC-1363), `/sitemap.xml` and `/sitemap-pages.xml` exist (INC-848), the feed's placeholder is a reserver (INC-945).
roadmap — tick the C1 line: headers, log line, INC-1361, INC-965, INC-1363, INC-848 (the index and the pages file), INC-945.
changelog — (ceilings) the seven staff-page ceilings of `scripts/route-budgets.mjs` moved by one KiB each by DEC-296's form, measured on the merge of Cursor C1 with dev 4c288b0a1 (ruling 3).
slip — none.
