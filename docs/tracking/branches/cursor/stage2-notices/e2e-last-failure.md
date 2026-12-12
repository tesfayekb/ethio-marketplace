# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49002906372 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49002906372
- Commit: `c61799a652df46d0ec175f41c893cc6854468ecd`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-98ec04951b0a… (0 read)
- Repeat: 23 of 117 tests repeated — specs directly changed 2/2, importers of a changed helper 2/10; budget 1007 s
- Measured lane spread (DEC-375 b): mean 582 s, largest 706 s (lane 8, +21 %); within the 25 % limit
- Written (UTC): 2026-12-12T17:38:44.825Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 10` · failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-30 /account as member: loads clean and says every failed read — Error: /account rpc my_notices (malformed): page error TypeError: Failed to fetch

## Flaky bodies (DEC-078)

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-30 /account as member: loads clean and says every failed read

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: /account rpc my_notices (malformed): page error TypeError: Failed to fetch
/account rpc my_notices (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/account rpc my_notices (malformed): page error TypeError: Failed to fetch",
+   "/account rpc my_notices (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /account rpc my_notices (malformed): page error TypeError: Failed to fetch
/account rpc my_notices (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/account rpc my_notices (malformed): page error TypeError: Failed to fetch",
+   "/account rpc my_notices (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notices ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-cIia8a4T.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-BzdQ4tbq.js:12:19) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-OBjR7Jsg.js:88:40
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_seller_line ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: [seller-review] my_seller_line ReaderError: Database connection error. at readFailed (http://127.0.0.1:4173/assets/reader-failure-cIia8a4T.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-BzdQ4tbq.js:12:19) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-OBjR7Jsg.js:88:40
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] pageerror: ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-cIia8a4T.js:218:9) at readMyListings (http://127.0.0.1:4173/assets/my-listings-1aJW5ktD.js:173:19) at async Promise.all (index 1) at async http://127.0.0.1:4173/assets/account-OBjR7Jsg.js:88:40
[client-error] request failed: GET /assets/dist-BzkfFYFV.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-DF6RmRXF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-DgrWkJVh.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-DEI1eeea.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-D9V6RVnC.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notices (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_seller_line (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_listings (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e164]: Contact
      - navigation "Help" [ref=e165]:
        - heading "Help" [level=2] [ref=e166]
        - list [ref=e167]:
          - listitem [ref=e168]:
            - generic [ref=e169]: Safety
          - listitem [ref=e170]:
            - link "Why ads are refused" [ref=e171] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e172]:
        - heading "Legal" [level=2] [ref=e173]
        - list [ref=e174]:
          - listitem [ref=e175]:
            - link "Terms" [ref=e176] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e177]:
            - link "Privacy" [ref=e178] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e180]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 8, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 15 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 174 of 174

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-12T17:23:23.130Z | 7.1 min |
| email | 2026-12-12T17:22:52.671Z | 0.3 min |
| webkit | 2026-12-12T17:22:45.978Z | 12.0 min |
| shard 1 | 2026-12-12T17:22:38.889Z | 11.5 min |
| shard 2 | 2026-12-12T17:25:01.401Z | 9.2 min |
| shard 3 | 2026-12-12T17:23:18.319Z | 10.7 min |
| shard 4 | 2026-12-12T17:23:26.706Z | 9.2 min |
| shard 5 | 2026-12-12T17:23:13.324Z | 9.2 min |
| shard 6 | 2026-12-12T17:22:51.821Z | 8.5 min |
| shard 7 | 2026-12-12T17:25:19.124Z | 10.6 min |
| shard 8 | 2026-12-12T17:23:19.196Z | 11.8 min |
| shard 9 | 2026-12-12T17:27:24.414Z | 8.8 min |
| shard 10 | 2026-12-12T17:22:44.272Z | 8.6 min |
| shard 11 | 2026-12-12T17:22:52.176Z | 8.4 min |
| shard 12 | 2026-12-12T17:23:13.006Z | 9.3 min |
| shard 13 | 2026-12-12T17:22:43.102Z | 7.9 min |
| shard 14 | 2026-12-12T17:23:29.493Z | 11.0 min |
| shard 15 | 2026-12-12T17:22:33.687Z | 9.6 min |
| shard 16 | 2026-12-12T17:26:00.073Z | 10.9 min |
| repeat | 2026-12-12T17:23:13.313Z | 14.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 34 | 11.9 min | shard 1, repeat |
| `shell.spec.ts` | 234 | 9.4 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 24 | 9.1 min | shard 15, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.1 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 7.1 min | shard 7 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 6 |
| `admin-services.spec.ts` | 48 | 7.1 min | smoke, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 7.1 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 6.8 min | webkit, shard 14 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 15 |
| `admin-guides.spec.ts` | 72 | 6.4 min | shard 1, repeat |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 15 |
| `admin-shell.spec.ts` | 36 | 6.1 min | shard 14, repeat |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 10 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 5 |
| `admin-categories-console.spec.ts` | 34 | 5.8 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 11 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 4.5 min | smoke, shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 7 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.2 min | smoke, shard 11 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 3 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 2 |
| `one-line-slots-admin.spec.ts` | 18 | 2.9 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.6 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.6 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 4 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 4 |
| `phone-frame.spec.ts` | 28 | 2.1 min | shard 7 |
| `screening-pipeline.spec.ts` | 68 | 2.1 min | smoke, shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 1.4 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 1.2 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 8 |
| `press.spec.ts` | 22 | 1.1 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 4 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 3 |
| `settings.spec.ts` | 16 | 0.9 min | shard 16 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 14 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 7 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 1 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 12 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 1 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 5 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 15 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 2 |
| `offline.spec.ts` | 2 | 0.0 min | shard 13 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 127.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 87.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.3 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 69.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.2 s |
