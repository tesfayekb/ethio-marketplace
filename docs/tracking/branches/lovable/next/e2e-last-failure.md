# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52816387226 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52816387226
- Commit: `6ea825504490ecbd79033a82a47d3f7711df0799`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-193878d01d31… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 644 s, largest 770 s (lane 16, +20 %); within the 25 % limit
- Written (UTC): 2026-12-30T19:08:31.834Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read — Error: /admin/listings/$listingId at 1280px: [client-error] Failed to load resource: net::ERR_FAILED

## Flaky bodies (DEC-078)

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: /admin/listings/$listingId at 1280px: [client-error] Failed to load resource: net::ERR_FAILED
/admin/listings/$listingId at 1280px: [client-error] [posting] schema read failed: TypeError: Failed to fetch

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/listings/$listingId at 1280px: [client-error] Failed to load resource: net::ERR_FAILED",
+   "/admin/listings/$listingId at 1280px: [client-error] [posting] schema read failed: TypeError: Failed to fetch",
+ ]
--- further error 1 ---
Error: /admin/listings/$listingId at 1280px: [client-error] Failed to load resource: net::ERR_FAILED
/admin/listings/$listingId at 1280px: [client-error] [posting] schema read failed: TypeError: Failed to fetch

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/listings/$listingId at 1280px: [client-error] Failed to load resource: net::ERR_FAILED",
+   "/admin/listings/$listingId at 1280px: [client-error] [posting] schema read failed: TypeError: Failed to fetch",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_listing_photos ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_listing_photos ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_listing_photos ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_listing_photos ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_listing_detail ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_listing_certifications ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/locations/ET ({"error":"upstream unavailable"})
[client-error] request failed: POST /rest/v1/rpc/get_posting_schema (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/admin_listing_reports (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/admin_listing_reports (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/admin_listing_reports (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
              - heading "E2E ad page local-x bjsdlhsd" [level=1] [ref=e494]
            - heading "As buyers see it" [level=2] [ref=e503]
                      - heading "E2E ad page local-x bjsdlhsd" [level=2] [ref=e521]
                    - heading "Description" [level=3] [ref=e533]
                    - heading "Meet, inspect, then pay — no deposit, no payment link, no code" [level=3] [ref=e536]
            - heading "Reports" [level=2] [ref=e543]
              - heading "Details" [level=2] [ref=e547]
              - heading "History" [level=2] [ref=e599]
              - heading "Certifications" [level=2] [ref=e602]
                      - alert [ref=e525]:
                        - paragraph [ref=e526]: Something went wrong on our side. Try again.
                        - button "Retry" [ref=e527] [cursor=pointer]
      - main [ref=e486]:
        - generic [ref=e488]:
          - link "All listings" [ref=e489] [cursor=pointer]:
            - /url: /admin/listings
            - img [ref=e490]
            - text: All listings
          - generic [ref=e492]:
            - generic [ref=e493]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 9, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 14 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 9, shard 14 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 9, shard 14 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 2, shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 9, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · AT-34 an attributes:view-only operator cannot set a dependency ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 9, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · FCR-80 /admin/errors/$group as staff: loads clean and says every failed read ×1 · IG-1 locations-locations: malformed, foreign, oversized and unreadable files are ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 9, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 2, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): IG-2 locations-locations: dangerous cells refuse their own row and name the reas ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-32 an import creates a parent and its dependent in one pass ×1 · PR-5 assist answers from the facts alone, within the field caps ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-30T18:51:47.676Z | 6.7 min |
| email | 2026-12-30T18:51:51.857Z | 0.4 min |
| webkit | 2026-12-30T18:52:02.773Z | 13.0 min |
| shard 1 | 2026-12-30T18:52:24.831Z | 11.5 min |
| shard 2 | 2026-12-30T18:51:38.491Z | 11.4 min |
| shard 3 | 2026-12-30T18:51:38.911Z | 11.8 min |
| shard 4 | 2026-12-30T18:51:18.663Z | 11.1 min |
| shard 5 | 2026-12-30T18:51:42.876Z | 11.0 min |
| shard 6 | 2026-12-30T18:51:16.033Z | 9.6 min |
| shard 7 | 2026-12-30T18:51:37.169Z | 8.9 min |
| shard 8 | 2026-12-30T18:51:39.549Z | 9.6 min |
| shard 9 | 2026-12-30T18:52:17.930Z | 10.3 min |
| shard 10 | 2026-12-30T18:52:40.036Z | 9.9 min |
| shard 11 | 2026-12-30T18:52:23.625Z | 12.0 min |
| shard 12 | 2026-12-30T18:55:56.259Z | 9.7 min |
| shard 13 | 2026-12-30T18:51:58.797Z | 9.7 min |
| shard 14 | 2026-12-30T18:51:06.461Z | 9.8 min |
| shard 15 | 2026-12-30T18:55:08.883Z | 12.5 min |
| shard 16 | 2026-12-30T18:52:52.555Z | 12.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.5 min | shard 3 |
| `shell.spec.ts` | 234 | 10.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.0 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 9.8 min | shard 4 |
| `admin-services.spec.ts` | 48 | 7.8 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.8 min | shard 11 |
| `auth-signout.spec.ts` | 48 | 7.1 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 50 | 6.7 min | smoke, shard 10 |
| `admin-categories-console.spec.ts` | 36 | 6.6 min | shard 15 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 6.1 min | webkit, shard 16 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.9 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.8 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 5.2 min | smoke, shard 16 |
| `post-wizard-where.spec.ts` | 32 | 5.1 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 6 |
| `failure-crawl-public.spec.ts` | 38 | 4.8 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.7 min | shard 1 |
| `admin-attributes-editor.spec.ts` | 38 | 4.7 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 15 |
| `post-wizard-category.spec.ts` | 54 | 4.5 min | webkit, shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.4 min | webkit, shard 7 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 3 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 5 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 26 | 3.7 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.6 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.2 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 6 |
| `exchange-rates.spec.ts` | 10 | 2.8 min | shard 11 |
| `admin-guides.spec.ts` | 28 | 2.8 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 3 |
| `phone-frame.spec.ts` | 30 | 2.5 min | shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 1 |
| `admin-attributes-import.spec.ts` | 44 | 2.5 min | shard 2 |
| `search-rules.spec.ts` | 14 | 2.3 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 12 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 14 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 8 |
| `posting-routes-catalog.spec.ts` | 32 | 1.9 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 10 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 5 |
| `saved-searches.spec.ts` | 32 | 1.4 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 14 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 1 |
| `press.spec.ts` | 22 | 1.2 min | shard 3 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 2 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 1.1 min | shard 13 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 11 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 7 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.8 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `find.spec.ts` | 32 | 0.6 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 13 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 16 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.6 min | shard 11 |
| `screening-words.spec.ts` | 8 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 3 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 15 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 3 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 15 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 4 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 2 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `help-page.spec.ts` | 8 | 0.3 min | shard 5 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 8 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 15 |
| `shops.spec.ts` | 6 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 1 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 6 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 1 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 12 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 125.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 86.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.0 s |
