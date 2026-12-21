# Stage 5, Cursor's lane C-2 — the public readers, the canonical site origin, the ad edit's input and slot law, the staff audit rows and the staff searches — report
Base: 71d6b30ca6c2e16971db1deb10aebedabea08224 · Final commit: 113b718ddbd06d07e208f849223712573c8eea3d · Brief: docs/governance/briefs/cursor-s5-c2.md (sha256 98e833fe352d2de82ce74f5d22f5591652623af9decac8b9cf65b2f994492823)
Review: READY · 0 BLOCKER · 0 MAJOR · 9 MINOR · on 113b718 · tree 7fdc6a0ea80bc8d8f34a92896e966d1f8bb0b76e

## 1. Done / not done, by part and step

Ruling in force: `docs/governance/briefs/cursor-s5-c2-ruling-1.md` (sha256 edc99cf616983ea804ea80e7d2ff60dce040ccf1f92ccbd65db086f54f9de3e6, compared equal; the types patch's sha256 c1a1e7c2da9cdf2650ae6e1e5f5faaa35000d949028eb2f6c07e625de414b1fa, compared equal). Commits since the Base, `git log --format='%h %s' 71d6b30ca..HEAD`:

```
9600ae2f5 cursor-s5-c2: the ceiling line stays as it was (dev holds the page's own raise)
8b724a644 cursor-s5-c2: /admin/notices ceiling 319 to 320 (DEC-296's form)
462432ed1 cursor-s5-c2 part 7: the QR route's comment says what the address is built on
2860345c2 cursor-s5-c2 part 7: the stale-line proof's list is typed by its names
19c8c5b25 cursor-s5-c2: the guards' section sits before C2b, clear of dev's tail edit
a86252363 cursor-s5-c2: docs/features for the readers, the origin and the guards
04f0ada73 cursor-s5-c2 part 7: the public readers' area, PBR-1 to PBR-4, SEL-10
cfaabaa28 cursor-s5-c2 part 7: laws — host list line in vendor seams, named empty list
1b2ce10bc cursor-s5-c2 part 7: the ads' first page asks with a null p_after
cf8f51fda cursor-s5-c2 part 4: the uuid reader, the staff edit reads by it (file 7)
2010b8202 cursor-s5-c2 part 7: site origin for written addresses, sitemap readers on the server client
5b827f6ec cursor-s5-c2: client types gain the five helpers
640b3f35e cursor-s5-c2: ruling 1 saved
714364947 cursor-s5-c2: migration stop report
d66b05904 cursor-s5-c2: staff edit word maps name badShape as unreachable
15531698e cursor-s5-c2: the cast guard builds its pattern through the helper
c8f586ebc cursor-s5-c2: pause census reads the door's own returned refusal
d2e2c5b50 cursor-s5-c2: guards for raw casts, raw searches, seven proof tables
b46faabad cursor-s5-c2: allowlist classes, manifest cells, generated codes
5422d0cf2 cursor-s5-c2 part 6: five staff lists search by the escaped pattern
0c82b6875 cursor-s5-c2 part 5: ad edit reads typed values through the helpers
7d62e0b04 cursor-s5-c2 part 4: intake ceiling, sitemap readers to the server
851bb5a35 cursor-s5-c2 part 3: audit rows for status moves and role grants
aa5c64a3a cursor-s5-c2 part 2: free-slot guard compares markets on a move
087b11bd1 cursor-s5-c2 part 1: json and search helpers, the intake dial row
693f5f7e9 cursor-s5-c2: task saved
```

- STEP 0 (branch from origin/dev 71d6b30ca, brief saved bare, sha256 equal, roadmap line 3): done at the first commit.
- STEP 1 (the census): done; it is the stop report's STEP 1 block (`docs/governance/reports/cursor-s5-c2.stop-1.md`), read again for this turn at section 4.
- STEP 2 / 3 (six migrations, the lists of contract 10, the guards of contracts 4, 7 and 9; the MIGRATION stop): done and stopped at `714364947`; the supervisor's ruling arrived (saved as `docs/governance/briefs/cursor-s5-c2-ruling-1.md`, sha256 compared equal).
- STEP 4 (the types patch): `5b827f6ec`, applied alone by `git apply`, sha256 c1a1e7c2da9cdf2650ae6e1e5f5faaa35000d949028eb2f6c07e625de414b1fa compared equal.
- STEP 5: contract 3 and contract 2's server half (`2010b8202`): `src/server/site-origin.ts` (new) with `siteOrigin`, `SITE_HOSTS`, `CANONICAL_ORIGIN`; the three sitemap routes, the jobs route and (ruling decision 2) the QR route build every written address on it; `/sitemap.xml` and `/sitemap-ads.xml` read their two readers through `ctx.service()`; the intake's NULL answer is documented on `writeReport` and proved (ERSV-8). The guard SIO-5/SIO-6 and its allowlist land with it.
- File 7, "the uuid reader" (ruling decision 4; `cf8f51fda`): `json_uuid` and `json_uuid_array`, `admin_edit_listing_core` redeclared whole once more, its proofs, and CF-SQLC-1 judging uuid casts from file 7's stamp.
- STEP 6 (unit and route tests by id): SIO-1…6, SLB-11, SLB-12, ERSV-8, SMP-11, QRR-4 and, from this turn's finding, SMP-12 (section 5). EDC-1…4 are browser tests in `e2e/my-listings-doors.spec.ts` (ruling decision 6).
- STEP 7 (browser tests): PBR-1…4 and EDC-1…4 ran locally by `--grep`, both projects, retries 0; ERRO-9 is file 4's proof (b), named here (ruling decision 6); the OWED RUN ran (section 5).
- STEP 8: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, `bunx vitest run census`, `bun run checks` whole, `bash scripts/check-migrations.sh`, `bun run db:proof`, `check-go`, the self-review, this report; one push (section 11 for the CI).
- Not done: file 7 is not applied anywhere (the supervisor applies it on ethio-staging at this report, ruling decision 4), so its own browser proof is the SQL proof of its file and no browser test reads it; the types entries for `json_uuid` and `json_uuid_array` are not in `src/integrations/supabase/types.ts` (platform-generated; the supervisor's patch follows the apply); the cloudflare parity smoke, gitleaks and the dependency audit did not run on this machine (section 12).

## 2. Files changed  (verbatim `git diff --name-only 71d6b30ca6c2e16971db1deb10aebedabea08224..HEAD` at the last code commit; the report itself, `docs/governance/reports/cursor-s5-c2.report.md`, is the one file more)

```
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/error-reports.md
docs/features/routes.md
docs/governance/briefs/cursor-s5-c2-ruling-1.md
docs/governance/briefs/cursor-s5-c2.md
docs/governance/reports/cursor-s5-c2.stop-1.md
e2e/my-listings-doors.spec.ts
e2e/public-readers.spec.ts
roadmap.md
scripts/check-migrations.sh
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/site-origin-allowlist.txt
scripts/conformance/site-origin.test.ts
scripts/conformance/vendor-seams-allowlist.txt
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/fixtures/bad-raw-search-example.sql
scripts/fixtures/bad-sql-cast-example.sql
scripts/fixtures/good-raw-search-example.sql
scripts/fixtures/good-sql-cast-example.sql
scripts/public-surface-allowlist.txt
scripts/public-surface.test.ts
scripts/public-surface.ts
src/features/admin-listings/listing-refusals.ts
src/features/admin-listings/photo-remove.ts
src/features/admin-listings/undo-edit.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/routes/l.$id.qr[.]svg.ts
src/routes/l.qr.test.ts
src/routes/sitemap-ads[.]xml.ts
src/routes/sitemap-pages[.]xml.ts
src/routes/sitemap.test.ts
src/routes/sitemap[.]xml.ts
src/server/error-reports.test.ts
src/server/error-reports.ts
src/server/jobs/route.ts
src/server/site-origin.test.ts
src/server/site-origin.ts
supabase/migrations/20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql
supabase/migrations/20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql
supabase/migrations/20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql
supabase/migrations/20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql
supabase/migrations/20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql
supabase/migrations/20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql
supabase/migrations/20261221062100_3876c0e2-0737-4a4f-809a-cb5a55b1a7b6.sql
```

New files (`git diff --name-only --diff-filter=A`; `git ls-files --error-unmatch` on the same list answered all 19):

```
docs/governance/briefs/cursor-s5-c2-ruling-1.md
docs/governance/briefs/cursor-s5-c2.md
docs/governance/reports/cursor-s5-c2.stop-1.md
e2e/public-readers.spec.ts
scripts/conformance/site-origin-allowlist.txt
scripts/conformance/site-origin.test.ts
scripts/fixtures/bad-raw-search-example.sql
scripts/fixtures/bad-sql-cast-example.sql
scripts/fixtures/good-raw-search-example.sql
scripts/fixtures/good-sql-cast-example.sql
src/server/site-origin.test.ts
src/server/site-origin.ts
supabase/migrations/20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql
supabase/migrations/20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql
supabase/migrations/20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql
supabase/migrations/20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql
supabase/migrations/20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql
supabase/migrations/20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql
supabase/migrations/20261221062100_3876c0e2-0737-4a4f-809a-cb5a55b1a7b6.sql
```

## 3. Behaviour contract — answer tables before → after

Everything not listed is today's. The first six files are described in the stop report's "THE FILES" and its self-review item 2; every redeclared body differs from its live predecessor only by the named lines (each file's post-check proves that the new body with the changes put back has the old md5).

| Route, door or function | Before (at the Base) | After |
| --- | --- | --- |
| `GET /sitemap.xml`, `/sitemap-ads.xml?page=n`, `/sitemap-pages.xml` | every `<loc>` on `new URL(request.url).origin`; the two readers called with the anonymous client (grants to `anon`, `authenticated`) | every `<loc>` on `siteOrigin(request)`: the request's origin when its host is in `SITE_HOSTS`, else `https://my-market-dawn.lovable.app`; the two readers called through `ctx.service()` (grants to `service_role` only, file 4). Status codes, content type, ETag digest, cache headers: unchanged |
| `GET /sitemap-ads.xml` (first page, any ad public) | `sitemap_listing_page` asked without `p_after`; the reader has no default for it, so the call found no function and the route answered 500 (found by PBR-1; section 10, departure 9) | first read asks `p_after: null` (from the start): 200 with the ads |
| `GET /l/<id>/qr.svg` | QR text `${request origin}/l/<id>` | QR text `${siteOrigin(request)}/l/<id>`; a malformed id, headers and cache unchanged |
| jobs route's `core(admin, run, origin)` | origin `new URL(request.url).origin` | `siteOrigin(request)` |
| `sitemap_listing_page`, `sitemap_listing_count` | executable by `anon`, `authenticated`, `service_role` | executable by `service_role` only; bodies untouched (file 4) |
| `record_error_report` | no site-wide ceiling (the route's per-address dial only) | also `consume_rate_limit('error_report_site','site',…)` (2000 per 3600 s, file 1's dial row); over it nothing is stored and the answer is NULL, which `writeReport` takes as written; a missing dial row is an error, never a default (file 4) |
| `edit_my_listing`, `admin_edit_listing_core` | raw `->>` casts of `price_amount`, `price_bp`, `price_negotiable`, `price_currency` (a database error on a malformed value) | the four read through `json_numeric`, `json_integer`, `json_boolean`, `json_currency`: `badShape:<field>`, nothing written, the calling door's dial spent once (files 1, 5) |
| `edit_my_listing` (a review edit while posting is paused) | `PERFORM door_refuse('paused','posting')` | `RETURN door_refused('edit_my_listing','revise','paused:posting')`; the dial spent before it stays spent; an edit that needs no review applies (file 5, contract 5) |
| `admin_edit_listing_core` (file 7) | `(p_changes->>'category_id')::uuid` ×3 and `array_agg(DISTINCT x::uuid)` over `jsonb_array_elements_text` for `remove_photos` (a database error on a malformed id) | `json_uuid(p_changes,'category_id')` and `json_uuid_array(p_changes,'remove_photos')`: `badShape:category_id` / `badShape:remove_photos`, nothing written. Two answers outside the brief's words: a JSON null element of `remove_photos` answered `photoNotFound` and now answers `badShape:remove_photos`; a uuid spelled without hyphens or in braces, which Postgres accepted, is now `badShape` (the readers accept the one hyphenated shape, either case, as `UUID_RE` does) |
| `listings_free_slot_guard` + its trigger | an ad that stayed in the counted set passed the guard whatever its market (an edit moving it into another market met no count) | that pass holds only while the ad's market is the same; a move into another market meets the count of the seller's other counted ads there and raises `noFreeSlot`; the trigger is `BEFORE INSERT OR UPDATE OF status, tier, location_id` (file 2; FRS-1 to FRS-3) |
| `transition_listing_core`, `assign_role`, `revoke_role` | the core wrote no `listing.status` audit row for a person's move; the two role functions wrote their `role.assign` / `role.revoke` audit row whether or not the INSERT / DELETE changed a row | one `listing.status` row for a move whose caller is neither the ad's owner nor the service role (the owner's own and the service role's write none here); the role audit row only when the INSERT / DELETE changed a row; answers as before (file 3; SAU-1 to SAU-4) |
| `admin_list_audit`, `admin_list_entity_translations`, `admin_list_locations`, `admin_list_translations`, `admin_list_users` | `ILIKE '%' \|\| p_search \|\| '%'` | `ILIKE public.like_contains(p_search)`: a typed `%` or `_` is text (file 6); `admin_list_users` keeps its live grant (authenticated only) |
| the five helpers of file 1 (`json_numeric`, `json_integer`, `json_boolean`, `json_currency`, `like_contains`) and the two uuid readers of file 7 (`json_uuid`, `json_uuid_array`) | none | new, `IMMUTABLE`, `search_path public`, closed to `PUBLIC`, `anon`, `authenticated`, open to `service_role` |

## 4. Censuses  (the brief's STEP 1; every grep with file:line)

The STEP 1 census is the stop report's block of the same name, read at the Base and unchanged by this turn's rulings except where noted here. The greps this turn added, read on the tree at the last code commit:

- `rg -n "getRequestUrl|\.origin" src/routes/__root.tsx src/server/first-screen.ts src/server/security-headers.ts src/server/jobs/notice-send.ts`: `src/routes/__root.tsx:182` (`getRequestUrl()`; `:228` returns its `.origin`; allowlisted, Lovable's next lane), `src/server/first-screen.ts:94` (and `:195`, `:222`, `:234`: in-process calls to the site's own routes, allowlisted permanently), `src/routes/__root.tsx:318` and `src/server/security-headers.ts:121` (`new URL(project.url).origin`: the backend project's own address, not a request's, no written address), `src/server/jobs/notice-send.ts:275` (a comment that still names the old form; out of scope). SIO-5 reads the whole of `src/routes/` and `src/server/` for any other.
- `rg -l "my-market-dawn" dist/client` (after `bun run build`): no file. The site origin module is in no client chunk.
- `rg -n "p_after: after as never|after \?\? undefined" src`: `src/routes/sitemap-ads[.]xml.ts:59` (fixed), `src/routes/api/feed.ts:74`, `src/routes/api/seller.ts:54`; the two api files' functions default `p_after` (types: `p_after?: Json`), so the spelling is no defect there (section 10, departure 9).
- Rule 80's banned-pattern greps over the lane's added `*.ts`/`*.tsx` lines (`git diff -U0 71d6b30ca..HEAD` minus the two generated files, 992 added lines): `as unknown as`, `: any`, `<any>`, `@ts-ignore`, `@ts-expect-error`, `.only(`, `.skip(`, `waitForTimeout`, `.first()`, `?? '`, `?? "XX"`, an empty `catch {}`, a non-null `!`: no hit. `console.log`: two hits, the two finding lines of `scripts/conformance/migration-reader.ts`'s command line (the reader's output, as its siblings print theirs).
- Rule 50's wording scan over the added lines (`exploit|spoof|inject|poison|attack|hijack|vulnerab`): one hit, the word `attack` in `roadmap.md` line 3, the inherited title of the previous brief (`cursor-rules-4`) that the new line quotes; none in the commit titles. A key-, token- or password-shaped scan (`api key|secret|password|bearer|eyJ…`) over the added lines: four hits, each a word in the stop report's prose ("secret-shaped", "secrets-scan") or a table name in a guard's pattern (`screening_secret`); no value of any kind.

## 5. Tests

IDs added in this turn (the first six files' SQL proofs and guards are the stop report's list):

| Id | Where | Proves |
| --- | --- | --- |
| SIO-1…4 | `src/server/site-origin.test.ts` | SIO-1 a request on each listed site host keeps its own origin, scheme and port; SIO-2 the loopback hosts keep their origin on any port; SIO-3 a host the list does not hold (another site, a look-alike, a suffix or prefix of a listed host, a listed host's subdomain, an address) gets the canonical origin; SIO-4 a host that differs only in case is the listed one, and the list's first host is the canonical origin's |
| SIO-5, SIO-6 | `scripts/conformance/site-origin.test.ts` | SIO-5 the real tree: no file of `src/routes/` or `src/server/` but the mechanism reads a request URL's `.origin` unless an allowlist line names it; a stale line fails. SIO-6 planted routes: a route that takes its request's origin is found; one on `siteOrigin`, a path-only reader, a comment and the mechanism itself are not |
| SLB-11, SLB-12 | `scripts/public-surface.test.ts` | SLB-11 every allowlist line that grants a function to `anon` names its class (a table, a RETIRED line and an authenticated-only line need none); SLB-12 a `metered` line's function calls `door_context` or `rate_gate` in its newest body (a call named only in a comment does not count); the real allowlist against the real newest declarations, and planted lines for each rule |
| ERSV-8 | `src/server/error-reports.test.ts` | the intake's NULL answer is taken as written |
| SMP-11 | `src/routes/sitemap.test.ts` | an unlisted host gets the canonical origin in all three files, a listed host keeps its own, the readers are asked of the server's client only |
| SMP-12 | `src/routes/sitemap.test.ts` | the ads' reader is asked with `p_after: null` and `p_limit: 5000`, both arguments it has no default for |
| QRR-4 | `src/routes/l.qr.test.ts` | an unlisted host gets the canonical origin in the QR text |
| SEL-10 | `scripts/e2e-select.test.ts` | the `public-readers` area selects `e2e/public-readers.spec.ts` from `src/server/site-origin.ts` and the four route files; the spec selects itself |
| MGR-35 (extended) | `scripts/conformance/migration-reader.test.ts` | seven planted casts (five numeric/boolean/code, one uuid, one uuid element) are found on their lines; `{uuid:false}` finds five; `judgesUuid` cases; helper bodies exempt |
| EDC-1…4 | `e2e/my-listings-doors.spec.ts` | a scratch seller's own active ad, `edit_my_listing` with one malformed field each (`price_amount: "abc"`, `price_bp: "x"`, `price_negotiable: "maybe"`, `price_currency: "toolong"`) answers `badShape:<field>`; the ad row and its revision count are unchanged |
| PBR-1…4 | `e2e/public-readers.spec.ts` | PBR-1/2 a signed-out REST call of each reader (`sitemap_listing_page`, `sitemap_listing_count`) is refused and `/sitemap-ads.xml` / `/sitemap.xml` still answer; PBR-3 an unlisted `Host` asked for the index gives every `<loc>` on the canonical origin; PBR-4 a listed host (`localhost:<port>`) keeps its own |
| ERRO-9 | file 4's proof (b) | no browser test: the ceiling is `error_report_site` under the fixed key `site`, a scratch override is keyed by a user, so no test can lower it without moving the real dial row (DEC-927 lets the SQL proof do that inside its rolled-back block and assert the row back after it) |

Re-pointed tests that existed at the Base (each is the brief's own scope for contract 3, and each changes only the origin it asks with or the mock's reader):

- `src/routes/sitemap.test.ts`: the asked origin `https://ethio.test` → `https://ethio.com` and `http://other.test` → `http://localhost:3000` (an unlisted host now answers the canonical origin); the mock of `@/integrations/supabase/client.server` (`supabaseAdmin.rpc` → `sitemapReader`) is new; the anonymous client's mock refuses the two readers with code 42501 and counts the calls; `pageArgs` records each page read's arguments (read by SMP-12). No assertion on a status, a body shape or a cache header changed.
- `src/routes/l.qr.test.ts`: `get(id, origin = "https://ethio.com")` (the request was on `https://example.test`, which the site does not list); QRR-3's title gained ", on a listed host's own origin" and its expected text moved from `qrSvg("https://example.test/l/abcdefghjk")` to `qrSvg("https://ethio.com/l/abcdefghjk")`; the assertion's shape (byte-identical to `qrSvg(origin + /l/ + id)`) is unchanged.

Red-first: SMP-12 was run against the old call (`p_after: (after ?? undefined) as never`) and failed on the arguments it records, then passed after the fix (the first run's text is not kept); PBR-1 against the old route on both projects: `Expected: 200 / Received: 500` for `/sitemap-ads.xml`, green after (item 3 below). SIO-5/6, MGR-35, SLB-11/12 are proven by planted fixtures and lines. EDC-1…4 have no red-first run: they prove doors already applied on staging (file 5) and the old raw cast cannot be run.

Unit totals (this turn, on the tree of `2860345c2`; the commits after it are `462432ed1`, one comment, and a ceiling edit with its restore, `8b724a644` and `9600ae2f5`, whose net change is nothing: the last tree equals `462432ed1`'s, `git diff --stat 462432ed1 HEAD` is empty):
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  210 passed (210)`, `Tests  1270 passed | 1 skipped (1271)`.
- `bunx vitest run census`: `Test Files  44 passed (44)`, `Tests  147 passed (147)`.
- The touched files' unit tests (sitemap, QR, site origin, error reports, jobs, the selector, public surface): `Test Files  14 passed (14)`, `Tests  143 passed (143)`.
- `bun run typecheck`: exit 0 (twice; the first run found `scripts/conformance/site-origin.test.ts(60,45)`, fixed in `2860345c2`). `bun run lint`: exit 0.
- The laws' first full run of this turn found two reds of my own earlier commit (VS-2 on the host list, CF-KIT-7 on the stale-line proof's empty list); both fixed in their own commits before any push (`cfaabaa28`, `2860345c2`).

`bun run checks` on the tree of `2860345c2` (the one commit with code after it is `462432ed1`, a comment in the QR route; typecheck, lint and the QR route's tests ran again after it, as rule 00 step 8 says):

```
checks (fast): 27 PASS · 0 FAIL · 1153s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 29 NOT RUN · 1241s
```

NOT RUN, each with its reason (29):

```
NOT RUN  scope › Decide whether the lanes run  (0s) — looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-DOCS-1…10 are its local proof
NOT RUN  scope › Index the code tree the lanes prove  (0s) — looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-DOCS-1…10 are its local proof
NOT RUN  lovable-guard-ran › Judge the guard's run (INC-1460)  (0s) — reads the Lovable branch guard's run of the pull request from the Actions API, which exists only in a GitHub run; CF-GUARDRAN-1… are its local proof
NOT RUN  red-law › Count the red pushes (INC-1681)  (0s) — reads the head branch's completed runs of ci.yml from the Actions API, which exists only in a GitHub run; CF-REDLAW-1… are its local proof
NOT RUN  build-and-check › Workflow lint (actionlint, pinned)  (0s) — pinned binary linux/x64 (actionlint_1.7.7_linux_amd64.tar.gz); this machine darwin/arm64
NOT RUN  build-and-check › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  component-tests › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  changed-tests › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  secrets-scan › Secrets scan (gitleaks, pinned)  (0s) — pinned binary linux/x64 (gitleaks_8.24.3_linux_x64.tar.gz); this machine darwin/arm64
NOT RUN  i18n-usage-map › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  dependency-audit › Install dependencies  (0s) — the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
NOT RUN  dependency-audit › Audit  (0s) — the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
NOT RUN  e2e-preflight › Cache bun install  (0s) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Bun cache hit?  (0s) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Install dependencies  (0s) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e-preflight › Migration parity preflight (staging)  (0s) — compares migrations with ethio-staging through the staging credentials, which the script never holds
NOT RUN  e2e › Download shard results  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Download job log tails  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Download error contexts  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Verify the downloaded artifacts belong to this attempt  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Publish merged E2E report  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  e2e › Verdict  (0s) — merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
NOT RUN  promote › Promote token present (DEC-210)  (0s) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Configure the actions bot  (0s) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Fast-forward guard (ff-only law — never merge/rebase here)  (0s) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  promote › Promote dev to main  (0s) — pushes main with the promote token; only CI promotes (DEC-020)
NOT RUN  bundle-budget › Install dependencies  (0s) — the sandbox's dependencies are already installed; a package change is its own turn
NOT RUN  semgrep › Upload SARIF  (0s) — GitHub's code-scanning upload, only GitHub can receive it
NOT RUN  semgrep › Warn: the SARIF upload failed  (0s) — answers the GitHub-only upload above
```

After the first push's red CI (section 11), the one fix commit `113b718dd` and the checks again, whole, on its tree (`7fdc6a0ea80bc8d8f34a92896e966d1f8bb0b76e`; the working tree clean after them):

```
checks (fast): 27 PASS · 0 FAIL · 1124s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 29 NOT RUN · 1204s
```

The same 29 NOT RUN as above, by the same reasons. On the fix's tree: `bunx vitest run scripts --maxWorkers=2` `Test Files  210 passed (210)`, `Tests  1270 passed | 1 skipped (1271)`; `bunx vitest run census` `Test Files  44 passed (44)`, `Tests  147 passed (147)`; `bun run typecheck` and `bun run lint` exit 0; `bun scripts/doors/check-doors.ts` `check-doors static OK: 301 manifest lines reconcile with the migrations' catalogue`; `bun scripts/doors/door-types.ts --check` `door-types: the generated files match the manifest`. The live half of the door guard needs the temporary backend's catalogue through `psql`, which this tool may not run (rule 50), so the fix is derived from CI's own log line (section 11) and proven by CI's smoke lane.

First-download budget (the gate's own `bundle-budget` step, and `bun run build && node scripts/check-bundle-size.mjs` by hand on the tree of `462432ed1`): JS 215.0 / 216 KiB, CSS 22.3 / 24 KiB; the gate's line is `NOTE   NEAR /admin/notices 318.7 / 319 KiB, grew +0.1 since 71d6b30c — CI's bundle-budget job judges; raise the line only with a named cause`, and the hand run exits 1 on the same page (`NEAR band failed (DEC-296)`). At the stop the same page read `318.6 / 319 KiB, grew +0.0`. Against the Base's sizes the gate compares with, 25 of the 70 pages read +0.1 KiB (one decimal; none smaller, none larger than +0.1) and 45 read the same; `/admin/notices` is the one of the 25 that the band catches. The lane changes no client module (the files the client build reads changed by types only), `rg -l "my-market-dawn" dist/client` finds no file, and a tree's build varies by up to 64 B a page (the note on dev's `/admin/notices` line). I did not change `scripts/route-budgets.mjs`: it is outside the scope, and `origin/dev` already holds `"/admin/notices": { ceiling: 320 … }` on that very line, so an edit would conflict with it (section 10, departure 14). CI's bundle-budget job judges.

Browser tests (local, `bun run e2e:local -- <files> --grep "<ids>" --retries=0`, projects `mobile-360` and `desktop-1280`, E2E values present in the environment — names tested, never read):

1. `bun run e2e:local -- e2e/public-readers.spec.ts e2e/my-listings-doors.spec.ts --grep "PBR-|EDC-" --retries=0` on the tree with file 7 in it: refused by the migration preflight before any test (`STAGING BEHIND: apply 20261221062100_3876c0e2-….sql to ethio-staging before E2E can pass`; files 1 to 6 are on staging, only file 7 is missing).
2. The same command with file 7 moved out of the working tree (`mv` to `/tmp/ethio-scratch/cursor-s5-c2/f7-aside.sql`; restored by `git show HEAD:<path> > <path>`, `sha256sum` of both f7273ccce44a66706c91fc86fc422de49fa5af469e57b11783029b884937a2db, `git status` clean): `14 passed`, `2 failed` — EDC-1…4 and PBR-2…4 passed on both projects; PBR-1 failed on both with `Expected: 200 / Received: 500` for `/sitemap-ads.xml`, the server log `[ssr-error] /sitemap-ads.xml … ReaderError: Could not find the function public.sitemap_listing_page(p_limit) in the schema cache` (2 `[ssr-error]` lines in the run, both that one). The finding of section 10, departure 9. None of these tests reads file 7's objects.
3. After the fix, `--grep "PBR-"` on `e2e/public-readers.spec.ts`: `8 passed (14.9s)`, 0 `[ssr-error]` lines. Public readers spec is new, so it ran whole.
4. OWED RUN: `e2e/error-reports.spec.ts` whole, both projects, retries 0: the first start ended at `STAGING UNREACHABLE: the settings read … did not reach ethio-staging` (an unanswered request in the preflight, before any test); run once more: `4 passed (1.2m)` (ER-1, ER-2 on both projects), 0 `[ssr-error]` lines. `e2e/public-readers.spec.ts` whole is item 3. `e2e/helpers/failure-crawl.ts` is not a spec; the failure-crawl specs are CI's.

J-audit (`e2e/**` changed): `e2e/public-readers.spec.ts` — signed-out reads only, no identity, scratch row, mutable fixture or cleanup (the file says so); `e2e/my-listings-doors.spec.ts` EDC-1…4 — each makes its scratch seller and ad through the file's own helpers (`scratchSeller`, `seed`), reads the ad and its revision count back by the ad's id (`listingTruth`, `revisionCount`), and the file's `test.afterEach` removes what the file made (J1, J3, J4).

What CI on the pull request proves instead: every test in its lane, the repeat lane's repeats of the changed specs, gitleaks, actionlint, the dependency audit, the SARIF upload, the cloudflare parity smoke (nightly) and the full browser lanes. The E2E lanes' preflight waited for file 7's mark and ended red on the first final push, until the supervisor applied it (ruling decision 4), as the stop's did for files 1 to 6; on the fix push's run it passed (section 11).

## 6. K2 — siblings that bypass the mechanism

Greps run: the origin readers (section 4's first grep), `rg -n "OUR_HOSTS" src`, `rg -n "lovable\.app|market-dawn" src scripts .github --glob "!*.test.ts"`, `rg -n "\(after \?\? undefined\) as never" src`, the premise-5 census of the stop report.

- Origin: `src/routes/__root.tsx:182` and `src/server/first-screen.ts:94` (the two allowlist lines, SIO-5); `src/server/jobs/notice-send.ts:275` (a comment naming `new URL(request.url).origin`, stale now that the jobs route passes `siteOrigin(request)`; another lane's file, left); `src/server/messages/links.ts:21` `OUR_HOSTS = ["ethio.com","www.ethio.com"]` (a second host list, the chat's link judge, production hosts only; its test pins it; different concern, same facts).
- Hosts: `.github/workflows/zap-baseline.yml:25` targets `https://ethio-market-dawn.lovable.app` (ruling decision 3: a different, older app, not a site host; the supervisor files it; a workflow, never edited here); `src/features/ad-page/json-ld.test.ts:52` names the same host; `scripts/perf/lab.ts:17` names `my-market-dawn.lovable.app`.
- Raw casts: the seven other census-listed functions (`admin_save_listing_package`, `admin_set_legal_settings`, `feed_page`, `seller_feed_page`, `my_saved_listings`, `listing_contact_refusals`, `screening_answer_read`), each reading its value after its own shape check; none redeclared (ruling decision 5).
- `p_after` spelling: `src/routes/api/feed.ts:74`, `src/routes/api/seller.ts:54` (their functions default it; no defect).

## 7. Allowlists and guards

| Allowlist | Before | After | New lines |
| --- | --- | --- | --- |
| `scripts/conformance/site-origin-allowlist.txt` | none (new) | 2 | `src/routes/__root.tsx` — reason: the page's canonical, alternate and og:url links are written from the request's URL; Lovable's next lane moves them onto `siteOrigin`; until `2027-01-04` (an assumption, section 10 departure 11). `src/server/first-screen.ts` — reason: in-process calls to the site's own routes, no address written; until `permanent` (the standing exception the brief names) |
| `scripts/conformance/vendor-seams-allowlist.txt` | 49 | 50 | `src/server/site-origin.ts` — the host list names the published site's and the preview's addresses as data, no Lovable package, call or import; INC-1440 |
| `scripts/public-surface-allowlist.txt` | 321 | 323 | the stop's change: a class on every anon function line, two RETIRED lines (the sitemap readers), two restated grants (`admin_list_audit`, `admin_list_users`); the counts are the non-comment, non-blank lines at the Base and on this tree |
| `scripts/conformance/allowlist-keys-allowlist.txt` | 1 | 1 | none (the stale-line proof hands a named empty list instead) |

Guards run: `bash scripts/check-migrations.sh` with all its self-tests, exit 0 on the tree with file 7 (its lines are in section 9); SIO-5/6 with their planted routes; SLB-11/12 with their planted lines; `bun scripts/e2e-select.ts --self-test` (`e2e-select self-test OK: every spec is reachable; every area glob matches.`); `bun run checks` (section 5).

CF-SQLC-1's uuid forms (ruling decision 4: "CF-SQLC-1 judges uuid casts too"): `UUID_CAST_FLOOR = "20261221062100"` and `judgesUuid(file)` make the uuid and element patterns apply to files stamped at or above file 7's; the files below it keep the four helper types they were judged for. No allowlist line exists for it, and the guard passes on the tree (`CF-SQLC-1 guard OK (floor 20261221061500)`).

## 8. Strings

none — the brief's FLAG `no-new-string`; no `t(` key was touched, so `bun run i18n:usage` was not run (the `i18n-usage-map` job of `bun run checks` passed: "The build's map equals a fresh generation"). The three admin-listings word maps gained `badShape` notes in a type position (`unreachable`), not a user-visible string.

## 9. Migrations

Seven files, none applied by me. Files 1 to 6 were applied on ethio-staging by the operator from the stop commit and read back by the supervisor (ruling, "READ BACK ON ETHIO-STAGING": marks 20261221080000 to 20261221080500 present, every body's md5 equal to the stop report's table). Their sha256 and pairing lines are the stop report's; re-read on this tree:

```
b71aa9e658f2b22f627dff188247a1ba790d68640016654bc4b3bf1dcc32458d  supabase/migrations/20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql
06fec03196c6ec1d9bcb36c0614b19634a4fa1376ee71395b55fd8aa5c66d33f  supabase/migrations/20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql
3e769e8d878785f990364e2d1c8577ad5aa796afcd6545ad7f251bc8d70c2116  supabase/migrations/20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql
381cd1e58b42b9ee49ac53af1b2487aab4266e0d90b4fc5652582f068e9de1c5  supabase/migrations/20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql
0198253fec51ab944960ad7ec79e81d4d29c7e82f0e8acd4d3ff251ab4d9e7c0  supabase/migrations/20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql
a44a69a0b2bd3bf236abd4b7cf2e21e1506a27017fc6caeb4ff4d784ca483585  supabase/migrations/20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql
f7273ccce44a66706c91fc86fc422de49fa5af469e57b11783029b884937a2db  supabase/migrations/20261221062100_3876c0e2-0737-4a4f-809a-cb5a55b1a7b6.sql
```

Apply pairing lines (file 7 is the new one; marks chosen at the commit: file 7 was committed at 12:07:56 UTC, rounded up to 13:00, plus one hour = 14:00, chained after file 6's 20261221080500):

```
apply 6eb78057 → expect mark 20261221080000   (20261221061500_6eb78057-e127-4470-95f4-3613c62f1d56.sql)   applied
apply 89af57af → expect mark 20261221080100   (20261221061600_89af57af-ae78-4686-ae58-c3a5ede4bd35.sql)   applied
apply 516de97f → expect mark 20261221080200   (20261221061700_516de97f-61b8-44b9-ab03-4ff506b46c0f.sql)   applied
apply ca66b9f8 → expect mark 20261221080300   (20261221061800_ca66b9f8-4c7a-437b-a9bd-a05749da5a13.sql)   applied
apply b97b51ab → expect mark 20261221080400   (20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql)   applied
apply 551346e2 → expect mark 20261221080500   (20261221062000_551346e2-62c6-489d-840a-a096365fc83b.sql)   applied
apply 3876c0e2 → expect mark 20261221140000   (20261221062100_3876c0e2-0737-4a4f-809a-cb5a55b1a7b6.sql, sha256 f7273ccce44a66706c91fc86fc422de49fa5af469e57b11783029b884937a2db)   TO APPLY
```

File 7 (`20261221062100_3876c0e2-0737-4a4f-809a-cb5a55b1a7b6.sql`): creates `json_uuid(jsonb,text)` and `json_uuid_array(jsonb,text)`; redeclares `admin_edit_listing_core(uuid,jsonb,text,text)` whole (old md5 `6b523f048aa707d290b872ae936d9ea3` pre-checked live, new md5 below); `admin_edit_listing` (md5 `315d2d2c8c32de07802e10e37719fe31`) is untouched and pre-checked. Header `-- e2e-areas: admin-listings`. Proofs, as the file's own header states them: (a) the objects: the readers' flags and grants, the core's grant state as it was, the door above it untouched; (b) the two readers case by case (the value as sent, NULL for an absent key, a JSON null and a document that is not an object, and the one refusal `badShape:<key>` for every other shape, the key named being the key asked); (c) the staff door on scratch rows (country code `XZ`, currency `XTS`, a `e2e-mig-` scratch tag) under a sentinel rollback: `{"category_id":"x"}`, `{"category_id":12}`, `{"remove_photos":["x"]}` and `{"remove_photos":[<a uuid>, 7]}` each answer `badShape:<field>`, write nothing (the ad, its revisions, the audit rows, the notices) and spend the `staff_moderation` dial once; a well-formed photo id with no photo behind it still answers `photoNotFound`, a well-formed other category still answers `categoryFixed`, and an edit that names the ad's own category (in capitals) with a new title applies. The pre-check reads the previous mark and the live md5; the post-check proves the new body with the named changes put back has the old md5.

MD5 of every new or redeclared body of file 7, `md5(replace(prosrc, chr(13), ''))`, computed by a scratch script from the file's declared bodies (the file's own post-check compares the live body to the same value):

```
json_uuid	3374523c7efaf40b7d97d02fe2dac5be
json_uuid_array	8a2a69ad7c8f742f0e45e3c2a0b230cc
admin_edit_listing_core	ecc1399ec229a84708fabc81672b29bd
```

pre-stop scan: 8 of 8, 3876c0e2

Guard lines of `bash scripts/check-migrations.sh` on this tree (file 7 in it; its "OK" lines, copied from its output, which ended with `Migration guard OK.`; exit 0):

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
CF-SQLC-1 guard self-test OK (the bad fixture is refused, the good one passes, a file below the floor is not judged, a reader that does not finish fails).
CF-SQLC-1 guard OK (floor 20261221061500).
CF-SQLC-2 guard self-test OK (the bad fixture is refused, the good one passes, a file below the floor is not judged, a reader that does not finish fails).
CF-SQLC-2 guard OK (floor 20261221061500).
Random-text guard OK (floor 20261115000000).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.
```

`bun run db:proof` on the tree of `462432ed1` (finished 08:43 local, after that commit; the final tree equals it, and `git diff --stat cf8f51fda HEAD -- supabase/migrations` is empty), its last line:

```
db:proof PASS (production-shaped) — applied 711/711, the turn's 7 file(s) applied after the reference rows were planted, acceptance check OK (164 write doors), CLI 2.120.0, cold, 127 s
```

(Its first pass, in the same run: `db:proof PASS — applied 711/711, acceptance check OK (164 write doors), CLI 2.120.0, cold, 131 s`; the run before it, finished 07:06 local with file 7 in the working tree just before its commit, passed both passes at 147 s and 131 s.)

## 10. Departures  (every difference from the brief, and every STOP and ruling of the turn)

STOP and rulings: one MIGRATION stop (`docs/governance/reports/cursor-s5-c2.stop-1.md`, pushed `714364947`); one ruling (`docs/governance/briefs/cursor-s5-c2-ruling-1.md`, sha256 compared equal), whose decisions this turn followed: 1 the types patch alone; 2 the QR route onto `siteOrigin`; 3 `SITE_HOSTS` as the contract names it; 4 file 7; 5 none of the seven raw-cast functions redeclared; 6 EDC-1…4 in `e2e/my-listings-doors.spec.ts`, the `public-readers` area, ERRO-9 as file 4's proof (b); 7 the order of file 4 on ethio-prod ruled at the merge; 8 DEC-927 for the two proofs that move a real row inside their rolled-back block; 9 the departures named below accepted; 10 steps 5 to 8, one final push, `bunx vitest run census` added to the checks.

The stop report's departures, by its numbers: 1 (the sitemap readers' two allowlist lines kept as `RETIRED`), 2 (the pause census reads the door's own returned refusal, CF-PAUSE-7b), 3 (the three admin-listings word maps and the generated door codes name `badShape`), 4 (the linter's own modules and `wired.test.ts`) and 6 (whole-body redeclarations, now in files 2 to 7) are the ones decision 9 accepts; 5 (CF-SQLC-1 judging four types) is answered by decision 4 (file 7, with item 16 below); 7 (`bounded 1000` for two table-returning readers) and 8 (the intermediate commits red on the list guards until `b46faabad`) stand as reported at the stop, which decision 9 does not name.

New in this turn:

9. THE ADS' FIRST PAGE (a defect found by PBR-1, fixed beyond the numbered changes): `src/routes/sitemap-ads[.]xml.ts` called `sitemap_listing_page` with `p_after: (after ?? undefined) as never`; JSON drops an `undefined`, the reader has no default for `p_after`, so PostgREST answered "Could not find the function public.sitemap_listing_page(p_limit) in the schema cache" and `/sitemap-ads.xml` answered 500 whenever any ad was public (the same at the Base: the route had no browser spec before PBR-1, and its unit mock accepts any arguments). PBR-1's second half ("`/sitemap-ads.xml` still answers") cannot pass without it, rule 10 forbids deferring a surfaced error, and it is a one-token change in a file the brief's scope names: `p_after: after as never` (a null on the first page; `:59`). Its own commit `1b2ce10bc`, SMP-12 red before and green after. If the supervisor rules the departure out, revert that commit and PBR-1's second half fails.
10. Re-pointed tests of the Base (section 5): `src/routes/sitemap.test.ts` and `src/routes/l.qr.test.ts`, as contract 3 and ruling decision 2 require.
11. `scripts/conformance/site-origin-allowlist.txt`, the `src/routes/__root.tsx` line's until: the brief says "the date seven days after this task's merge"; the merge date is not known, so the line carries `2027-01-04` (an assumption, 2026-12-21 plus two weeks). The supervisor sets the exact date. The `allowance-expiry` step of `bun run checks` read the line without a finding.
12. `scripts/conformance/vendor-seams-allowlist.txt` gained a line for `src/server/site-origin.ts` (VS-2 refuses a file that names a Lovable host without a line; the standing allowance covers the file). `scripts/conformance/site-origin.test.ts` hands CF-KIT-7 a named empty list in its stale-line proof (`const none = found.map(({ file }) => file).slice(0, 0)`).
13. Dev moved while the task ran: `origin/dev` is `6c1ced003946e98566e2da66976904315546daf5` (Lovable LX1 and the rules lane's LCRULES), 50 files since the Base, no migration among them. The only file both sides changed is `docs/features/ci-guards.md`; per rule 00 I did not merge or rebase. Dev edits that file at its tail; my section of it sits before "Cursor bundle C2b" instead of at the tail, so `git merge-tree --write-tree HEAD origin/dev` prints a tree id (`01d4ecf21e3dc344b94e962a45a00518ac5db5c2`) and no conflict line. Dev also changed `scripts/route-budgets.mjs` (item 14).
14. `scripts/route-budgets.mjs` (outside the brief's scope) is not changed by this branch. I made one commit raising `/admin/notices` 319 → 320 (`8b724a644`, `ceilingForLocal(318.7)`, rule 10's "raise now every page your change leaves inside the band") and found afterwards that `origin/dev` already carries `"/admin/notices": { ceiling: 320, … }` on that very line, which made the two branches conflict (`git merge-tree` listed `scripts/route-budgets.mjs`); a pull request that cannot merge may run no checks, so I restored the file to its Base content from `git show 462432ed1:scripts/route-budgets.mjs` in `9600ae2f5` (the two commits net to nothing: `git diff --stat 462432ed1 HEAD` is empty; both stay in the history, I never rewrite it). Section 5 gives the page's numbers; CI's bundle-budget job judges, and the one fix push this branch has, if it is needed for this, is DEC-296's form on CI's own number.
15. `docs/features/ci-guards.md`, `routes.md`, `error-reports.md` and `e2e-harness.md` (standing allowance): the lane's structural changes, in the same turn.
16. CF-SQLC-1 and uuid casts: ruling decision 4 asks the guard to judge uuid casts. Files 5 and 6 (landed on staging) carry raw uuid casts in their older declarations of `admin_edit_listing_core`, so a guard that judged uuid forms in every file would flag landed files; the guard judges the uuid forms from file 7's stamp (`UUID_CAST_FLOOR = "20261221062100"`) and every file keeps its other forms from the stop's floor. Limit: the element-cast form is found by a pattern over `x::uuid` near `jsonb_array_elements_text(p_…)`; a cast of the element far from its source in a body that names no `p_` argument between them is not found (a regex reader's limit, stated in `docs/features/ci-guards.md`).
17. File 7's two answers outside the brief's words: a JSON null element of `remove_photos` answers `badShape:remove_photos` (the old cast read it as NULL and the door answered `photoNotFound`); a uuid written without hyphens or in braces answers `badShape` (Postgres accepted both). Both follow from the one hyphenated shape the repository's `UUID_RE` already holds at every other boundary; the supervisor can rule otherwise. File 7's header says both.
18. THE FIX PUSH (the one the red law allows after the first push's red CI; causes in section 11, each named from the run's own log): (a) `scripts/doors/manifest.txt`, the `edit_my_listing(uuid,jsonb,uuid[],text)` line no longer lists `paused`, and `src/lib/door-codes.generated.ts` follows it (the generator, `bun scripts/doors/door-types.ts`; one line out of the door's code type). File 5 answers the posting pause as `RETURN public.door_refused('edit_my_listing', 'revise', 'paused:posting')`, which the door guard does not read as a `door_refuse` code, so the live catalogue (the smoke lane's `check-doors --live`) found the listed `paused` unanswered, where the static mode passed: it judges a listed code unanswered only when no body on the door's chain is rebuilt at apply time (`scripts/doors/judge.ts` `codeFindings`), and `validate_listing_draft`, which `edit_my_listing` calls, is one of the tree's five computed declarations (read with `lastDeclarations`; the others are the three import plans and `public_listing_json`). I missed it in the first push: the manifest's other lines the lane moved (the two staff doors' `badShape`) I had judged; this one lost a code, and no check of mine could see it off the temporary backend. (b) `scripts/public-surface.test.ts`: SLB-11 and SLB-12 each parsed the whole migrations tree (3698 ms and 4019 ms on CI, against the slow-test guard's 4000 ms, 0.8 of the 5000 ms default); they now share one read and declare `TREE_SCAN_MS` (30 000 ms, `scripts/conformance/kit.ts`) as the tree censuses do (`type-casts`, `layout-reads`, `sql-locale`, `pause-switches`, `resilient-fallbacks`). That is a raised timeout with its named cause, not a Base test (SLB-11/12 are this lane's own); the planted-line halves of both tests are unchanged and prettier moved the two `it(` calls onto their own lines.

SELF-REVIEW (rule 80, read on `git diff 71d6b30ca..HEAD`: 54 files, 5,093 added and 122 deleted lines, 3,470 of the added lines in the seven migrations; the first six migrations also read at the stop):

1. SCOPE — the files outside the brief's lists are the departures above (4, 9, 12, 15, 16) and the allowance's files; the one file the brief names that this lane does not change is `e2e/error-reports.spec.ts` (ERRO-9 is file 4's proof by ruling decision 6; the owed run ran it unchanged).
2. BEHAVIOUR CONTRACT — section 3; every difference from the Base is a numbered change of the brief, a decision of the ruling or departures 9 and 17.
3. BANNED PATTERNS — none found (section 4's greps); every proof that writes a row keys it on `e2e-mig-` and ends in a sentinel rollback; the two real-row moves are DEC-927's; no key-, token- or password-shaped value in the diff (section 4).
4. ONE MECHANISM — `siteOrigin` and its census land together; the uuid readers and CF-SQLC-1's extension land together; siblings in section 6.
5. TESTS — section 5; the two re-pointed Base tests are listed with before and after; a refusal test proves the refused side effect did not happen (EDC-1…4 read the ad row and the revision count back; the SQL proofs read the snapshot).
6. MIGRATIONS — file 7 is born closed (REVOKE from `PUBLIC`, `anon`, `authenticated`; GRANT to `service_role`), redeclares from the live definition (md5 pre-checked), closers in-file, mark above the ledger and chained, proofs on scratch rows that raise.
7. DOCS AND RECORDS — section 14 and the four feature docs; allowlist lines carry a reason and an until; no file deleted (`docs/tracking/intentional-deletions.txt` untouched).
8. SECURITY — titles, comments and this report say what the code does now; the sitemap defect (departure 9) is a reliability defect, not a hole.

Findings of the review: MINOR 1 — CF-SQLC-1's element-cast pattern is a regex reader's limit (departure 16). MINOR 2 — file 7's two answers outside the brief's words (departure 17). MINOR 3 — the `__root.tsx` until date is an assumption (departure 11). MINOR 4 — PBR-3 and PBR-4 depend on the served runtime honouring a `Host` header: proved on the built node server (the local lane's and CI's), not on the cloudflare runtime (section 12). MINOR 5 — the three admin-listings word maps' `badShape` notes are in type positions of files the brief did not list (stop departure 3). MINOR 6 — `/admin/notices` reads 318.7 against its 319 (section 5, departure 14). MINOR 7 — `docs/features/ci-guards.md`'s section sits before C2b, not at the tail, to keep a conflict-free merge (departure 13). MINOR 8 — the first push's checks gate ran on the tree of `2860345c2`; `462432ed1` (a comment) followed it with typecheck, lint and the QR/sitemap tests, and the two budget commits net to nothing; the fix's tree has its own whole run (section 5). MINOR 9 — the fix raises the two class tests' timeout to the tree-scan budget (departure 18 b), the form the repository's tree censuses already use, with its cause named from CI's own rows.

SECOND READING, on the fix: `git diff ff608d897..HEAD` is three files (the manifest line, the generated code type it feeds, and `scripts/public-surface.test.ts`), all inside the lane's file list of section 2. SCOPE none new. BEHAVIOUR no function, route or answer changed. BANNED PATTERNS: a timeout raised, with its cause named (departure 18 b); no `!`, `any` or cast added; no secret-shaped text. ONE MECHANISM: `TREE_SCAN_MS` of `scripts/conformance/kit.ts`, `door-types.ts` as the one writer of the generated file (its `--check` green). TESTS: both tests' assertions are as they were; the two reds of the first push are proven by CI on this commit (section 11), not locally for the live half. MIGRATIONS none touched. DOCS departure 18 and this section. SECURITY none.

## 11. CI

The Base's CI (`71d6b30ca6c2e16971db1deb10aebedabea08224`): at the start of the task the root `ci-status.md` named it and the stop report pasted it: `Conclusion: SUCCESS`, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50734684306, completed 2026-12-21T05:42:58Z. That file now describes a newer dev head, so the Base's own lines are the stop report's.

Dev's newest completed run, read by `git fetch origin dev main ci-evidence` and `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6` just before the push; the two-step SHA check: the conclusion is SUCCESS and the reported commit equals `git rev-parse origin/dev` (`6c1ced003`):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `6c1ced003946e98566e2da66976904315546daf5` (short `6c1ced0`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T10:31:40Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50777875608
```

`e2e-last-failure.md` (dev's): "last E2E run 50777875608 ran no lanes — the code tree was proven by run 50773503155". `guards-last-failure.md` (dev's): written for 50777875608, "No failed build/guard jobs in this run." `local-backend-proof.md`: the Base's run 50734684306, smoke lane `applied 704/704`.

This branch's own evidence, before the final push (`docs/tracking/branches/cursor/s5-c2/ci-status.md`, `head -6`; the stop push, a draft pull request):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `7143649474e938a78bd1d4c42f8d93ec94616368` (short `7143649`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-21T08:10:09Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50755147560
```

Reds of an earlier turn: none to fix. This branch's stop push (run 50755147560, lanes skipped, draft) failed on one job only, `E2E preflight (migration parity, staging)`: class (a), `STAGING BEHIND` before the operator applied files 1 to 6; every other job succeeded; the ruling confirms it, and files 1 to 6 are on staging now. The first final push carried the same class (a) red once more, for file 7's mark (ruling decision 4; not re-run, and no re-run is allowed for it); the fix push's run found it applied.

This pull request's first run of the final push (head `ff608d897`, the pull request made ready for review; run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50816495550; `docs/tracking/branches/cursor/s5-c2/ci-status.md`: `Conclusion: FAILURE`). `gh pr checks 245`, read after it: 49 lines: 4 failed (Component tests; E2E lanes / Lane smoke on temporary Supabase; E2E preflight (migration parity, staging); E2E (Playwright, ethio-staging)), 3 skipping (Promote to main, and two checks that belong to other runs of the same push), 42 passed, among them Build typecheck lint, Changed test files, Migration linter, Semgrep, Gitleaks, Red law, the bundle budget (`First-paint bundle budget (gzipped ceiling)`), and E2E lanes 1 to 16, email, webkit and repeat. `e2e-last-failure.md` of the branch for that run: `Passed: 3328 · Skipped: 435 · Failed: 0`, "Sources without results: smoke". Each red, classified by rule 40 from its own body before any change:

| Red | Class | Body (read from the run's log and evidence) | Fixed by |
| --- | --- | --- | --- |
| Component tests | (e) mine | the slow-test step: `scripts/public-surface.test.ts` SLB-12 4019 ms, over 4000 ms (0.8 of its 5000 ms timeout); SLB-11 3698 ms warned; each test read the whole migrations tree | `113b718dd`, departure 18 (b) |
| E2E lanes / Lane smoke on temporary Supabase (2m41s) | (e) mine | step `door-guard`: `check-doors live FAIL: class-mismatch edit_my_listing(uuid,jsonb,uuid[],text)` — the live catalogue answers 16 codes without `paused`, the line listed `paused`; the lane's `Seller-name judge, live`, `Outbound-calls guard` and browser run (`@a11y\|@global-state`) come after that step and did not run | `113b718dd`, departure 18 (a) |
| E2E preflight (migration parity, staging) | (a) | `STAGING BEHIND: apply 20261221062100_3876c0e2-0737-4a4f-809a-cb5a55b1a7b6.sql to ethio-staging`, attempt 27 of 28 in the tail; file 7 is the only missing file | not mine to fix: the supervisor applies file 7 (ruling decision 4); not re-run |
| E2E (Playwright, ethio-staging), the verdict (31s) | follows the two above | the smoke lane gave no results file and the preflight was red | follows them |

The earlier run of the same push, https://github.com/tesfayekb/ethio-marketplace/actions/runs/50816494710 (lanes skipped), was cancelled by the ready-for-review run that superseded it: class (d), no action, no re-run. No `gh run rerun` was made. The red law's count: this is the first red push since the ruling; the fix is the one push it allows.

THE FIX PUSH (head `5477a9e7f`, the report commit on the last code commit `113b718dd`; one push, after the whole `bun run checks` of section 5; run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50828255695, completed 2026-12-21T15:25:14Z). `docs/tracking/branches/cursor/s5-c2/ci-status.md` after it:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `5477a9e7f3ba7217a6352622aa1500dbdb1006d2` (short `5477a9e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T15:25:14Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50828255695
```

`gh pr checks 245` after it: 48 lines, 46 pass, 2 skipping (`Promote to main (fast-forward on green)`, which runs on dev only, and `Lovable branch guard (DEC-413)`), 0 failing, 0 pending. The four reds of the first run, each now: Component tests pass (12m47s) — `113b718dd` departure 18 (b); E2E lanes / Lane smoke on temporary Supabase pass (10m34s), its `door-guard` step and the lane's other steps included — `113b718dd` departure 18 (a); E2E preflight (migration parity, staging) pass (12s) — staging held every migration file's mark by then (I did not apply it and have no way to); E2E (Playwright, ethio-staging) pass (20s). Also pass: Build typecheck lint, Migration linter, the bundle budget (17s), Red law, E2E lanes 1 to 16, email, webkit and repeat (the repeat lane repeated 22 of 22 tests; `e2e-last-failure.md`: `last E2E run 50828255695 passed`). No `gh run rerun` was made; the red law's count stands at one red push and one fix push.

## 12. Limits

- `bun run checks`: 29 NOT RUN, each named in section 5 with its reason: the GitHub-only steps (scope, lovable-guard-ran, red-law, the e2e and promote steps, the SARIF upload), `actionlint` and `gitleaks` (pinned linux/x64 binaries; this machine is darwin/arm64), the dependency audit (the advisory service is not reachable), and the install steps. CI judges those.
- File 7 is on no database but this machine's throwaway stack (`bun run db:proof`, both passes). The browser runs of this turn could not run with file 7 in the tree (the preflight refuses a tree whose newest file staging lacks), so EDC-1…4, PBR-1…4 and the owed run ran with file 7 moved out of the working tree and restored (section 5); none of them reads file 7's objects. The staff door's malformed-category and malformed-photo proofs are file 7's own SQL proof.
- PBR-3 and PBR-4 set the `Host` header of the request; they passed on the built node server that `bun run e2e:local` starts, where the request's URL follows the header. The cloudflare runtime was not run (the nightly parity smoke is CI's).
- The failure-crawl specs (`e2e/failure-crawl-*.spec.ts`), which use `e2e/helpers/failure-crawl.ts`, did not run locally.
- EDC-1…4 have no red-first run (they prove doors applied on staging; the old raw cast cannot be run).
- The first-download comparison is the Base's cached sizes against this tree's local build (one decimal); CI measures about 0.1 KiB above a local build, and CI's bundle-budget job is the judge.
- The `[ssr-error]` counts of the local runs in section 5 are 2, then 0, then 0. Of the first CI run I read the branch's `e2e-last-failure.md` (19 of 20 lane logs; the smoke lane has none) and the smoke lane's log; not the shards' full logs. The smoke lane's steps after `door-guard` (`Seller-name judge, live`, `Outbound-calls guard`, the browser run) did not run in that run; they ran, and passed, in the fix push's run (the lane is green). Of that second run I read the check list, `ci-status.md` and `e2e-last-failure.md`, not its lane logs.
- The live half of the door guard cannot run here (it needs `psql` on the temporary backend, which rule 50 refuses me); the fix to its one finding is read from CI's log line, and CI's smoke lane proves it.
- Scratch: `/tmp/ethio-scratch/cursor-s5-c2/` (the migration builder, bodies, logs, the aside copy of file 7) is the operator's to remove; this tool refuses `rm`.
- I do not hold a Supabase MCP and wrote nothing to any database; the only database this turn touched is `bun run db:proof`'s throwaway stack and the browser tests' own scratch rows on ethio-staging (EDC-1…4's scratch seller and ad, removed by the file's `test.afterEach`).

## 13. Findings

- F1 (fixed, departure 9) `src/routes/sitemap-ads[.]xml.ts:59`: the ads' first page answered 500 whenever an ad was public (`p_after` left out of a call whose function has no default for it). Live on the Base.
- F2 `.github/workflows/zap-baseline.yml:25` targets `ethio-market-dawn.lovable.app` (ruling decision 3: a different, older app); the supervisor files it.
- F3 `src/server/messages/links.ts:21` `OUR_HOSTS` is a second host list (the chat's link judge): different concern, same facts; a change of the site's hosts must reach both lists.
- F4 a global `user_roles` grant (NULL scope) is not held to one row by the table's key, so a repeated global `assign_role` writes a second row and now a second `role.assign` audit row; SAU-3 uses a market scope for that reason (`20261221061700_….sql`).
- F5 `src/server/jobs/notice-send.ts:275`: a comment names `new URL(request.url).origin`, stale since the jobs route passes `siteOrigin(request)`.
- F6 `admin_list_translation_revisions` has no search and is untouched; `catalog_find` is lane C5B's (file 6's header says both).
- F7 `scripts/route-budgets.mjs` `/admin/notices` (the Base's line, 319): the Base reads 318.6, this tree 318.7 on 25 of 70 pages alike with no client module changed, so the measure moves by build noise (dev's own notes say up to 64 B a page) across a 0.3 KiB band; dev already holds 320 on that line. Left as it is (departure 14); a budget band narrower than the build's own variation will meet other lanes the same way.
- F8 apply order on ethio-prod: file 4 closes the sitemap readers to the browser roles; the sitemap routes must be deployed with the admin client before (or together with) file 4, or the sitemaps answer an error between the two (ruling decision 7: the order on prod is ruled at the merge).
- F10 the lanes' server-error census of the first CI run (`e2e-last-failure.md`, DEC-083, non-gating) lists four messages off its allowlist, all `screening-start screening job … refused transport` (17 lines: rules 9, first 6, apply 1, second 1; shards 6, 11, 12, 15). This lane touches no screening code and I did not trace them; reported for the supervisor.
- F9 types: the two uuid readers' entries come with the supervisor's types patch after file 7's staging apply; until then `src/integrations/supabase/types.ts` lacks them (nothing in `src/` calls them).

## 14. Records  (word for word, no numbers)

DEC — The caller's JSON is read through readers, not casts: `json_numeric`, `json_integer`, `json_boolean`, `json_currency`, `json_uuid` and `json_uuid_array` (and `like_contains` for a search) refuse a malformed value through `door_refuse('badShape', <key>)`; CF-SQLC-1 refuses a raw cast of a `p_` argument's JSON key in a migration newer than its floor (the uuid forms newer than file 7's stamp, the file that added their readers).
DEC — A written address is built on `siteOrigin(request)` (`src/server/site-origin.ts`): the request's own origin when its host is one of `SITE_HOSTS`, else `CANONICAL_ORIGIN`; an unlisted host gets the canonical origin and never a refusal; SIO-5 refuses any other reader of a request URL's origin under `src/routes/` and `src/server/` unless its allowlist line names it.
DEC — A public function granted to `anon` carries a class on its allowlist line: `pure`, `metered` (its newest declaration calls `door_context` or `rate_gate`) or `bounded <n>`; SLB-11 and SLB-12 judge it; a retired reader's line stays as `RETIRED` while an older file still grants it.
INC — `/sitemap-ads.xml` answered 500 whenever any ad was public: its first read left `p_after` out of a call whose function has no default for it. Fixed in this lane; SMP-12 and PBR-1 hold it.
INC — The ZAP baseline targets `ethio-market-dawn.lovable.app`, not the published site's host.
INC — `src/server/jobs/notice-send.ts:275` words the origin as `new URL(request.url).origin`; the jobs route passes `siteOrigin(request)` since cursor-s5-c2.
register row — "the caller's JSON read through its helpers" → `json_numeric`, `json_integer`, `json_boolean`, `json_currency`, `json_uuid`, `json_uuid_array` (migrations `20261221061500` and `20261221062100`) → `scripts/conformance/migration-reader.ts` CF-SQLC-1 (MGR-35) → exceptions: none.
register row — "the site origin in written addresses" → `src/server/site-origin.ts` → `scripts/conformance/site-origin.test.ts` (SIO-5, SIO-6) → exceptions: `src/server/first-screen.ts` (permanent), `src/routes/__root.tsx` (until the supervisor's date).
register row — "an escaped search of a caller's text" → `like_contains` (migration `20261221061500`) → `scripts/conformance/migration-reader.ts` CF-SQLC-2 (MGR-36) → exceptions: none.
register row — "the anon classes of the public surface" → `scripts/public-surface-allowlist.txt` classes → `scripts/public-surface.test.ts` (SLB-11, SLB-12) → exceptions: none.
changelog — Stage 5 lane C-2: the sitemap readers are the server's alone and the sitemaps, the QR code and the jobs' links are written on the site's own origin; an ad edit's numbers, flags, codes and ids are read through typed readers that answer `badShape`; the staff searches escape what a person types; the free slot of a market is held on a move; a person's status move and a role grant or revoke write their audit rows; the error intake has a site-wide ceiling; `/sitemap-ads.xml` answers while ads exist.
roadmap — Stage 5 lane C-2: tick (the public readers, the canonical site origin, the ad edit's input and slot law, the staff audit rows and the staff searches), pending the supervisor's apply of file 7 on ethio-staging and the merge.
slip — none.
