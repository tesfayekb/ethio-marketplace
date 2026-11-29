# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46209678737 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46209678737
- Commit: `f543f172f40cb369c04f8ec869c9772817b54489`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a59002238423… (0 read)
- Repeat: 39 of 1542 tests repeated — specs directly changed 10/24, importers of a changed helper 1/105; budget 866 s
- Measured lane spread (DEC-375 b): mean 489 s, largest 617 s (lane 15, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-29T01:29:04.757Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 15` · failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-34 /settings as member: loads clean and says every failed read — Error: /settings rpc has_password (malformed): the read failed and the screen said nothing (no failure notice)

## Flaky bodies (DEC-078)

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-34 /settings as member: loads clean and says every failed read

- Source: `shard 15`
- Project: `mobile-360`

```text
Error: /settings rpc has_password (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/settings rpc has_password (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /settings rpc has_password (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/settings rpc has_password (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
  45 |     },
  46 |   };
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/has_password ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 GET https://127.0.0.1:31321/auth/v1/user ({"code":"unexpected_failure","message":"Unexpected failure, please check server logs for more information"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 GET https://127.0.0.1:31321/auth/v1/user ({"code":"unexpected_failure","message":"Unexpected failure, please check server logs for more information"})
[client-error] HTTP 500 GET https://127.0.0.1:31321/auth/v1/user ({"code":"unexpected_failure","message":"Unexpected failure, please check server logs for more information"})
[client-error] request failed: GET /assets/negotiable-badge-CAKPicIY.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/invite-card-D3rNmW-Y.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/page-card-Cfxzzi5X.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-card-photos-_Qi4A_r6.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/useQueries-eJVHP-4f.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/has_password (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /auth/v1/user (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /auth/v1/user (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /auth/v1/user (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
          - listitem [ref=e279]:
            - generic [ref=e280]: About
          - listitem [ref=e281]:
            - generic [ref=e282]: Contact
      - navigation "Help" [ref=e283]:
        - heading "Help" [level=2] [ref=e284]
        - list [ref=e285]:
          - listitem [ref=e286]:
            - generic [ref=e287]: Safety
      - navigation "Legal" [ref=e288]:
        - heading "Legal" [level=2] [ref=e289]
        - list [ref=e290]:
          - listitem [ref=e291]:
            - link "Terms" [ref=e292] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e293]:
            - link "Privacy" [ref=e294] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e296]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 10, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 14 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-29T01:11:26.850Z | 5.7 min |
| email | 2026-11-29T01:11:00.837Z | 0.3 min |
| webkit | 2026-11-29T01:11:38.298Z | 9.7 min |
| shard 1 | 2026-11-29T01:14:04.280Z | 9.6 min |
| shard 2 | 2026-11-29T01:11:14.328Z | 8.2 min |
| shard 3 | 2026-11-29T01:11:22.340Z | 7.6 min |
| shard 4 | 2026-11-29T01:11:18.544Z | 7.3 min |
| shard 5 | 2026-11-29T01:11:36.322Z | 8.4 min |
| shard 6 | 2026-11-29T01:11:18.928Z | 7.0 min |
| shard 7 | 2026-11-29T01:20:22.639Z | 7.6 min |
| shard 8 | 2026-11-29T01:10:49.866Z | 7.1 min |
| shard 9 | 2026-11-29T01:13:33.979Z | 8.7 min |
| shard 10 | 2026-11-29T01:12:29.098Z | 8.9 min |
| shard 11 | 2026-11-29T01:12:33.872Z | 7.7 min |
| shard 12 | 2026-11-29T01:11:24.711Z | 8.0 min |
| shard 13 | 2026-11-29T01:15:04.360Z | 9.0 min |
| shard 14 | 2026-11-29T01:10:43.492Z | 6.8 min |
| shard 15 | 2026-11-29T01:13:32.948Z | 10.3 min |
| shard 16 | 2026-11-29T01:11:14.520Z | 8.3 min |
| repeat | 2026-11-29T01:11:44.814Z | 16.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.4 min | shard 1 |
| `shell.spec.ts` | 234 | 9.4 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.7 min | shard 5 |
| `admin-translations-console.spec.ts` | 52 | 7.5 min | smoke, shard 8, repeat |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 3 |
| `admin-countries.spec.ts` | 60 | 7.3 min | smoke, shard 3, repeat |
| `admin-roles.spec.ts` | 34 | 7.2 min | shard 9, repeat |
| `failure-crawl-admin-people.spec.ts` | 14 | 6.8 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 15 |
| `admin-audit.spec.ts` | 54 | 6.2 min | shard 16, repeat |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 7 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 6 |
| `admin-locations.spec.ts` | 50 | 6.0 min | shard 11, repeat |
| `admin-listings.spec.ts` | 82 | 5.5 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 10 |
| `dialogs.spec.ts` | 36 | 5.2 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 16 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 12 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 6 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 7 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 4.0 min | shard 5 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 14 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 9 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 3 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 8 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 4 |
| `admin-screening-reject.spec.ts` | 30 | 2.7 min | shard 9, repeat |
| `failure-crawl-public.spec.ts` | 26 | 2.7 min | shard 2 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.5 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 15 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 11 |
| `admin-services.spec.ts` | 36 | 2.1 min | shard 15, repeat |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 4 |
| `admin-listings-detail.spec.ts` | 12 | 1.7 min | shard 11, repeat |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 13 |
| `legal-certify.spec.ts` | 48 | 1.6 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.5 min | smoke, webkit, shard 4 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 9 |
| `phone-frame.spec.ts` | 18 | 1.2 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 10 | 1.1 min | shard 7 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `press.spec.ts` | 22 | 1.0 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 2 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.7 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 15 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 6 |
| `settings.spec.ts` | 16 | 0.6 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 13, repeat |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `auth-reset.spec.ts` | 9 | 0.3 min | shard 11, repeat |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 12 | 0.0 min | shard 9, repeat |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 280.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 123.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 65.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 60.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 58.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 56.1 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 53.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 52.4 s |
