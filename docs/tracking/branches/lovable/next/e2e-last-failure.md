# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52478424770
- Commit: `6c3e91a5e556ae8d4c9eb550a13aa5509f05d2aa`
- Attempt: 2
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-eb1488c7a1ff… (0 read)
- Repeat: 25 of 25 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1187 s
- Measured lane spread (DEC-375 b): mean 631 s, largest 757 s (lane 3, +20 %); within the 25 % limit
- Written (UTC): 2026-12-29T09:13:08.124Z
- Passed: 3518 · Skipped: 479 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-35 /legal/accept as member: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: /legal/accept rpc saved_state (network): the read failed and the screen said nothing (no failure notice)
/legal/accept rpc saved_state (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/legal/accept rpc saved_state (network): the read failed and the screen said nothing (no failure notice)",
+   "/legal/accept rpc saved_state (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /legal/accept rpc saved_state (network): the read failed and the screen said nothing (no failure notice)
/legal/accept rpc saved_state (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/legal/accept rpc saved_state (network): the read failed and the screen said nothing (no failure notice)",
+   "/legal/accept rpc saved_state (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - heading "All listings" [level=1] [ref=e198]:
            - heading "We couldn't load listings" [level=2] [ref=e213]
          - alert [ref=e211]:
            - paragraph [ref=e214]: Something went wrong on our side. Try again.
            - button "Retry" [ref=e215] [cursor=pointer]
      - main [ref=e195]:
        - generic [ref=e196]:
          - generic [ref=e197]:
              - generic [ref=e200]: All listings
            - button "Guide" [ref=e201] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e204]:
            - button "Filters" [ref=e205] [cursor=pointer]:
              - img
              - generic [ref=e206]: Filters
            - 'button "Sort: Recommended" [ref=e207] [cursor=pointer]':
              - img
              - generic [ref=e208]: "Sort: Recommended"
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 3` · search.spec.ts › SEARCH ROUTE › SRCH-7 an ad is found by its place's names beside its own word; an everyday word and a phrase of its category answer it, and once an ad of the category writes the word that ad alone does — Error: expect(received).toMatchObject(expected)

## Flaky bodies (DEC-078)

### search.spec.ts › SEARCH ROUTE › SRCH-7 an ad is found by its place's names beside its own word; an everyday word and a phrase of its category answer it, and once an ad of the category writes the word that ad alone does

- Source: `shard 3`
- Project: `desktop-1280`

```text
Error: expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

@@ -1,11 +1,11 @@
  Object {
    "corrected": null,
-   "relaxed": false,
+   "relaxed": true,
    "words": Array [
      Object {
-       "kind": "category",
+       "kind": "none",
      },
      Object {
        "kind": "exact",
        "typed": "plcutkjnd",
      },
--- further error 1 ---
Error: expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

@@ -1,11 +1,11 @@
  Object {
    "corrected": null,
-   "relaxed": false,
+   "relaxed": true,
    "words": Array [
      Object {
-       "kind": "category",
+       "kind": "none",
      },
      Object {
        "kind": "exact",
        "typed": "plcutkjnd",
      },

```

Context: context file not found for `search-SEARCH-ROUTE-SRCH-7-an-ad-is-found-by-its-place-s-names-beside-its-own-word-an-everyday-word-and-a-phrase-of-its-category-answer-it-and-once-an-ad-of-the-category-writes-the-word-that-ad-alone-does-desktop-1280` — Playwright's name `search-SEARCH-ROUTE-SRCH-7-b3156-the-word-that-ad-alone-does-desktop-1280`; this run carried 2 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 9, shard 11 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 1, shard 2, shard 9 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 1, shard 2 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 7 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 1 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 9, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · FS-19 a sign-in ended in another tab lands the listings page on Home with the no ×1 · NTC-7 paging: three notices page by two with a next, the next page holds the thi ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 1, shard 2, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 1, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LS-4 a closed market is not guessed ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-27 an edited read-only cell is ignored while the row's real change applies ×1 · AT-4 card picker: two ranked attributes clear the amber flag ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LS-9 coordinates far from every metro stop at the market ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 210 of 210

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-29T08:11:34.136Z | 6.9 min |
| email | 2026-12-29T08:21:16.874Z | 0.3 min |
| webkit | 2026-12-29T08:25:13.505Z | 14.9 min |
| shard 1 | 2026-12-29T08:10:50.245Z | 10.9 min |
| shard 2 | 2026-12-29T08:11:45.601Z | 11.6 min |
| shard 3 | 2026-12-29T08:11:36.859Z | 12.6 min |
| shard 4 | 2026-12-29T09:02:52.497Z | 9.1 min |
| shard 5 | 2026-12-29T08:12:39.615Z | 11.5 min |
| shard 6 | 2026-12-29T08:11:36.385Z | 10.8 min |
| shard 7 | 2026-12-29T08:23:34.454Z | 12.4 min |
| shard 8 | 2026-12-29T08:13:38.082Z | 11.3 min |
| shard 9 | 2026-12-29T08:11:04.920Z | 9.5 min |
| shard 10 | 2026-12-29T08:10:48.448Z | 9.6 min |
| shard 11 | 2026-12-29T08:11:14.601Z | 11.4 min |
| shard 12 | 2026-12-29T08:10:48.213Z | 9.4 min |
| shard 13 | 2026-12-29T08:17:28.318Z | 9.5 min |
| shard 14 | 2026-12-29T08:10:39.338Z | 9.7 min |
| shard 15 | 2026-12-29T08:10:33.984Z | 9.9 min |
| shard 16 | 2026-12-29T08:10:15.499Z | 8.9 min |
| repeat | 2026-12-29T08:11:04.910Z | 12.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-console.spec.ts` | 150 | 19.7 min | smoke, shard 8, repeat |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.3 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.8 min | shard 3 |
| `shell.spec.ts` | 234 | 9.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.8 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 7 |
| `dialogs.spec.ts` | 36 | 7.3 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 5 |
| `admin-services.spec.ts` | 48 | 6.8 min | smoke, shard 13 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 6 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 15 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 10 |
| `admin-categories-console.spec.ts` | 36 | 5.4 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 13 |
| `failure-crawl-public.spec.ts` | 36 | 5.3 min | shard 8 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 5 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 3 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 14 |
| `admin-translations-governance.spec.ts` | 36 | 4.8 min | smoke, shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 7 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 26 | 4.1 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 2 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 38 | 3.9 min | shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.8 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.6 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 1 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 15 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 9 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 9 |
| `admin-attributes-import.spec.ts` | 44 | 3.2 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 3.0 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 3.0 min | webkit, shard 8 |
| `admin-guides.spec.ts` | 28 | 2.9 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 10 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 5 |
| `search-rules.spec.ts` | 14 | 2.3 min | shard 1 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.9 min | smoke, webkit, shard 9 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 12 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 13 |
| `house-style.spec.ts` | 18 | 1.4 min | shard 7 |
| `search.spec.ts` | 42 | 1.3 min | webkit, shard 3 |
| `saved-searches.spec.ts` | 22 | 1.3 min | shard 6 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 9 |
| `press.spec.ts` | 22 | 1.2 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 13 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 5 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 2 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 14 |
| `posting-routes-catalog.spec.ts` | 32 | 1.0 min | shard 16 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 1 |
| `settings.spec.ts` | 16 | 1.0 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 16 |
| `layout.spec.ts` | 18 | 0.8 min | webkit, shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 10 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 7 |
| `find.spec.ts` | 26 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 10 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 15 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 13 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 9 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 9 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 16 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 5 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 11 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 12 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 11 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `shops.spec.ts` | 6 | 0.1 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 1 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `offline.spec.ts` | 2 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 4 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 13 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 84.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 81.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 79.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 64.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52478424770-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52478424770-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52478424770-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 65 (pool 4, fresh 61)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 52478424770-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 50 (pool 3, fresh 47)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 52478424770-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 68 (pool 4, fresh 64)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 69 user(s) owned by process 52478424770-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 3, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52478424770-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 72 (pool 4, fresh 68)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 105 user(s) owned by process 52478424770-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 3, fresh 27)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 52478424770-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52478424770-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 52478424770-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 67 user(s) owned by process 52478424770-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 65 user(s) owned by process 52478424770-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 48 (pool 4, fresh 44)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 52478424770-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 4, fresh 37)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 52478424770-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 31 (pool 4, fresh 27)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 52478424770-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 52478424770-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 52478424770-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52478424770-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 1, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 52478424770-local-repeat
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 52478424770-local-repeat
```

## Server errors: shard 4

No `[ssr-error]` lines in the `shard 4` log (or no log was uploaded).

## Client errors: shard 4

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/saved_state ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: [save-error] saved_state Database connection error.
[client-error] console.error: [feed] first page failed Error: malformed feed page at readPage (http://127.0.0.1:4173/assets/feed-D3S49g6E.js:317:27)
[client-error] request failed: POST /rest/v1/rpc/my_unseen (net::ERR_ABORTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/saved_state (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [feed] first page failed ReaderError: network at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-DCWP5rjM.js:236:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-D6_9lgcK.js:1915:49) at async readPage (http://127.0.0.1:4173/assets/feed-D3S49g6E.js:315:54)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/feed ({"error":"upstream unavailable"})
[client-error] console.error: [feed] first page failed ReaderError: upstream unavailable at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-DCWP5rjM.js:236:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-D6_9lgcK.js:1921:14) at async readPage (http://127.0.0.1:4173/assets/feed-D3S49g6E.js:315:54)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [save-error] saved_state TypeError: Failed to fetch
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/saved_state ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: [save-error] saved_state Database connection error.
[client-error] console.error: [feed] first page failed Error: malformed feed page at readPage (http://127.0.0.1:4173/assets/feed-D3S49g6E.js:317:27)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/saved_state (net::ERR_INTERNET_DISCONNECTED)
```
