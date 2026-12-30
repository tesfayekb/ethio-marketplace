# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52693978738
- Commit: `a67999a8859c7986aa15698eb3e8f77dab361be1`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3d0ea5d4df78… (0 read)
- Repeat: 38 of 101 tests repeated — specs directly changed 4/5, importers of a changed helper 0/0; budget 1157 s
- Measured lane spread (DEC-375 b): mean 652 s, largest 776 s (lane 16, +19 %); within the 25 % limit
- Written (UTC): 2026-12-30T06:54:20.407Z
- Passed: 3589 · Skipped: 481 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: none
- Errors outside any test (INC-589): repeat (2)

## Gating failures

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-50 /admin/categories as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:69 stale allowance: read /admin/categories rest countries GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:69 stale allowance: read /admin/categories rest countries GET",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:69 stale allowance: read /admin/categories rest countries GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:69 stale allowance: read /admin/categories rest countries GET",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
  45 |     },
  46 |   };
```

Context:

```text
            - heading "Categories" [level=1] [ref=e484]
            - alert [ref=e524]:
              - alert [ref=e526]: Categories could not be loaded.
              - paragraph [ref=e527]: We couldn't connect. Check your connection and try again.
              - button "Retry" [ref=e528] [cursor=pointer]
      - main [ref=e480]:
        - generic [ref=e482]:
          - generic [ref=e483]:
            - generic [ref=e485]:
              - button "Generate missing" [ref=e487] [cursor=pointer]:
                - generic [ref=e488]:
                  - img
                - generic [ref=e489]: Generate missing
              - generic [ref=e490]:
                - button "Export categories" [ref=e492] [cursor=pointer]:
                  - generic [ref=e493]:
                    - img
                  - generic [ref=e494]: Export categories
                - button "Import categories" [ref=e496] [cursor=pointer]:
                  - generic [ref=e497]:
```

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1277s for the test suite to run
(no place given)
```

```text
Timed out waiting 1277s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 1, shard 16 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 1, shard 7, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 12 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 2 | shard 1, shard 7 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 7 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 1, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 1, shard 7, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 2 · Sources: shard 1, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-40 the import dialog reaches Applied and undoes ×1 · AT-70 a direct rank held twice in the end state is refused as rankClash ×1 · SC-20 Preview as buyer lists the ad's photos view-only and links to the ad's pag ×1 · TR-34 the Data roster names each row's identity and changes nothing else ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · SC-25 Edit from the preview opens the wizard; the reviewer corrects a waiting ad ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LF-E1 an Amharic account sees the full Amharic month on My listings ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-30T06:26:47.496Z | 6.5 min |
| email | 2026-12-30T06:26:52.258Z | 0.4 min |
| webkit | 2026-12-30T06:27:37.852Z | 14.1 min |
| shard 1 | 2026-12-30T06:26:25.665Z | 12.3 min |
| shard 2 | 2026-12-30T06:27:23.589Z | 12.3 min |
| shard 3 | 2026-12-30T06:25:58.192Z | 10.4 min |
| shard 4 | 2026-12-30T06:26:58.231Z | 12.0 min |
| shard 5 | 2026-12-30T06:27:21.272Z | 10.5 min |
| shard 6 | 2026-12-30T06:26:13.322Z | 9.4 min |
| shard 7 | 2026-12-30T06:26:16.242Z | 9.5 min |
| shard 8 | 2026-12-30T06:26:03.871Z | 10.0 min |
| shard 9 | 2026-12-30T06:26:04.867Z | 9.4 min |
| shard 10 | 2026-12-30T06:26:15.956Z | 10.0 min |
| shard 11 | 2026-12-30T06:26:58.504Z | 9.5 min |
| shard 12 | 2026-12-30T06:29:31.847Z | 12.0 min |
| shard 13 | 2026-12-30T06:25:55.876Z | 9.7 min |
| shard 14 | 2026-12-30T06:27:25.578Z | 12.4 min |
| shard 15 | 2026-12-30T06:29:06.607Z | 11.5 min |
| shard 16 | 2026-12-30T06:29:08.033Z | 12.9 min |
| repeat | 2026-12-30T06:32:07.299Z | 21.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-links.spec.ts` | 102 | 14.9 min | shard 7, repeat |
| `admin-attributes-editor.spec.ts` | 114 | 12.5 min | shard 3, repeat |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.8 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.0 min | shard 1 |
| `shell.spec.ts` | 234 | 10.4 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 3 |
| `import-security.spec.ts` | 36 | 9.0 min | shard 12 |
| `admin-services.spec.ts` | 48 | 8.1 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 46 | 8.0 min | shard 8, repeat |
| `admin-categories-console.spec.ts` | 40 | 7.6 min | shard 16, repeat |
| `post-wizard-specs.spec.ts` | 82 | 7.1 min | shard 14 |
| `auth-signout.spec.ts` | 48 | 7.0 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 7.0 min | webkit, shard 5 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 10 |
| `admin-translations-console.spec.ts` | 50 | 6.7 min | smoke, shard 6 |
| `ad-page.spec.ts` | 104 | 6.7 min | webkit, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.0 min | shard 14 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 11 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.8 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 7 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 10 |
| `failure-crawl-public.spec.ts` | 38 | 4.8 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.7 min | smoke, shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 9 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 15 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 10 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 11 |
| `admin-guides.spec.ts` | 28 | 4.0 min | shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.9 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 7 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 26 | 3.1 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.1 min | shard 9 |
| `search-rules.spec.ts` | 14 | 3.0 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 16 |
| `admin-shell.spec.ts` | 12 | 2.7 min | shard 12 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 3 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 7 |
| `admin-attributes-import.spec.ts` | 44 | 2.1 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 2 |
| `posting-routes-catalog.spec.ts` | 32 | 1.4 min | shard 12 |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 1.4 min | shard 14 |
| `saved-searches.spec.ts` | 30 | 1.3 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 9 |
| `press.spec.ts` | 22 | 1.1 min | shard 8 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 16 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 15 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 3 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 11 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 4 |
| `post-wizard-market.spec.ts` | 4 | 0.9 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 2 |
| `settings.spec.ts` | 16 | 0.7 min | shard 9 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 14 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 8 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 14 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `find.spec.ts` | 30 | 0.6 min | shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 10 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 13 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 4 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 16 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 12 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 2 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 7 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 11 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 14 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 16 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 16 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 3 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 5 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `shops.spec.ts` | 6 | 0.2 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 15 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 16 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 6 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 8 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-50 /admin/categories as staff: loads clean and says every failed read | mobile-360 | 98.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 97.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 91.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 84.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 81.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 81.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.7 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | desktop-1280 | 65.2 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52693978738-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52693978738-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52693978738-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 3, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 52693978738-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 47 (pool 3, fresh 44)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 52693978738-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 80 (pool 4, fresh 76)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 77 user(s) owned by process 52693978738-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 52693978738-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 58 (pool 4, fresh 54)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 52693978738-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 78 (pool 4, fresh 74)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 77 user(s) owned by process 52693978738-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 52693978738-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 49 (pool 4, fresh 45)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 52693978738-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 52693978738-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 52693978738-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 51 (pool 4, fresh 47)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 52693978738-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 74 (pool 4, fresh 70)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 91 user(s) owned by process 52693978738-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 52693978738-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52693978738-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 52693978738-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 52693978738-local-16
```

## Server errors: shard 1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
```

## Client errors: shard 1

```text
[client-error] request failed: GET /assets/field-DQtqGy5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-kqH1ROY0.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_list_categories (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_categories?order=id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_categories?order=id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_categories?order=id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_categories?order=id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/impersonation-service-CFmZt8p5.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/page-head-client-CHkA3n49.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_case_counts (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-B_OKH8_1.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/useMutation-B8dXmlq2.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_list_categories (net::ERR_INTERNET_DISCONNECTED) ×4
```
