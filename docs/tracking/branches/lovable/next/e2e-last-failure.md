# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52122755049
- Commit: `b0c2894d699a54504b5b4cedc847e853f44af2cd`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e4805a0a6839… (0 read)
- Repeat: 36 of 126 tests repeated — specs directly changed 2/2, importers of a changed helper 4/12; budget 1154 s
- Measured lane spread (DEC-375 b): mean 652 s, largest 790 s (lane 2, +21 %); within the 25 % limit
- Written (UTC): 2026-12-27T14:49:55.130Z
- Passed: 3487 · Skipped: 482 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### failure-crawl-admin-people.spec.ts › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-102 /admin/inbox as staff: loads clean and says every failed read

- Source: `shard 2`
- Project: `mobile-360`

```text
Error: /admin/inbox rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)
/admin/inbox rpc admin_help_topics (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/inbox rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/inbox rpc admin_help_topics (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/inbox rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)
/admin/inbox rpc admin_help_topics (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/inbox rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/inbox rpc admin_help_topics (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
          - heading "Help requests" [level=1] [ref=e475]
            - alert [ref=e506]:
              - generic [ref=e507]: The requests could not be read.
              - paragraph [ref=e508]: Something went wrong on our side. Try again.
              - button "Retry" [ref=e509] [cursor=pointer]
      - main [ref=e471]:
        - generic [ref=e473]:
          - paragraph [ref=e476]: Help requests from people. Take one, answer it, close it.
          - navigation "Help pages" [ref=e477]:
            - list [ref=e478]:
              - listitem [ref=e479]:
                - link "Help requests" [ref=e480] [cursor=pointer]:
                  - /url: /admin/inbox
              - listitem [ref=e481]:
                - link "Help answers" [ref=e482] [cursor=pointer]:
                  - /url: /admin/inbox/answers
              - listitem [ref=e483]:
                - link "Notifications" [ref=e484] [cursor=pointer]:
                  - /url: /admin/safety/notices
          - generic [ref=e485]:
```

### failure-crawl-admin-people.spec.ts › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-106 /admin/inbox/answers as staff: loads clean and says every failed read

- Source: `shard 2`
- Project: `mobile-360`

```text
Error: /admin/inbox/answers rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)
/admin/inbox/answers rpc admin_help_topics (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/inbox/answers rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/inbox/answers rpc admin_help_topics (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/inbox/answers rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)
/admin/inbox/answers rpc admin_help_topics (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/inbox/answers rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/inbox/answers rpc admin_help_topics (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - heading "Help answers" [level=1] [ref=e475]
            - alert [ref=e514]:
              - generic [ref=e515]: The answers could not be read.
              - paragraph [ref=e516]: Something went wrong on our side. Try again.
              - button "Retry" [ref=e517] [cursor=pointer]
      - main [ref=e471]:
        - generic [ref=e473]:
          - generic [ref=e474]:
            - button "New answer" [ref=e478] [cursor=pointer]:
              - generic [ref=e479]:
                - img
              - generic [ref=e480]: New answer
          - paragraph [ref=e481]: Help answers and topics, in every language of the site.
          - navigation "Help pages" [ref=e482]:
            - list [ref=e483]:
              - listitem [ref=e484]:
                - link "Help requests" [ref=e485] [cursor=pointer]:
                  - /url: /admin/inbox
              - listitem [ref=e486]:
                - link "Help answers" [ref=e487] [cursor=pointer]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

86 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 9 | shard 2, shard 12, shard 13 |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 6 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 4 | shard 11 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
| `categories file too large` (quiet) | 2 | shard 15 |
| `categories nulByte` (quiet) | 2 | shard 15 |
| `categories unknownColumn` (quiet) | 2 | shard 15 |
| `countries badHeader` (quiet) | 2 | shard 15 |
| `countries nulByte` (quiet) | 2 | shard 15 |
| `countries tooManyRows` (quiet) | 2 | shard 15 |
| `countries unknownColumn` (quiet) | 2 | shard 15 |
| `countries wrongFile` (quiet) | 2 | shard 15 |
| `definitions nulByte` (quiet) | 2 | shard 15 |
| `definitions tooManyRows` (quiet) | 2 | shard 15 |
| `definitions unknownColumn` (quiet) | 2 | shard 15 |
| `links unknownColumn` (quiet) | 2 | shard 15 |
| `locations badHeader` (quiet) | 2 | shard 15 |
| `locations file too large` (quiet) | 2 | shard 15 |
| `locations nulByte` (quiet) | 2 | shard 15 |
| `locations unknownColumn` (quiet) | 2 | shard 15 |
| `locations wrongFile` (quiet) | 2 | shard 15 |
| `screening-start screening job [account id] second refused transport` | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 9 · Sources: shard 2, shard 12, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 4 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): ML-11 edit_my_listing: amounts and picked answers apply at once; words and a ref ×2 · CT-26 imported Amharic names land pending, and undo removes them ×1 · CT-27 a leaf delete undoes with its Amharic name; a parent delete names its chil ×1 · CT-30 an order edit lands as the file's sequence, a created row takes its place, ×1 · ML-10 The renew setting: signed-in users read its two values; only listings:enfo ×1 · ML-5 The price applies at once; Price reduced only for a real drop on a price th ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · ASF-2 a staff member with no screening permission sees neither menu item and all ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-27T14:32:03.350Z | 6.4 min |
| email | 2026-12-27T14:31:55.060Z | 0.3 min |
| webkit | 2026-12-27T14:34:50.829Z | 12.5 min |
| shard 1 | 2026-12-27T14:31:42.406Z | 10.2 min |
| shard 2 | 2026-12-27T14:32:48.096Z | 13.2 min |
| shard 3 | 2026-12-27T14:32:20.385Z | 11.5 min |
| shard 4 | 2026-12-27T14:31:53.027Z | 9.5 min |
| shard 5 | 2026-12-27T14:33:46.126Z | 9.3 min |
| shard 6 | 2026-12-27T14:33:09.593Z | 11.2 min |
| shard 7 | 2026-12-27T14:35:17.464Z | 10.0 min |
| shard 8 | 2026-12-27T14:32:11.417Z | 10.1 min |
| shard 9 | 2026-12-27T14:31:57.776Z | 9.1 min |
| shard 10 | 2026-12-27T14:33:05.200Z | 9.7 min |
| shard 11 | 2026-12-27T14:37:09.863Z | 11.9 min |
| shard 12 | 2026-12-27T14:33:06.488Z | 12.9 min |
| shard 13 | 2026-12-27T14:32:47.861Z | 12.4 min |
| shard 14 | 2026-12-27T14:34:56.907Z | 10.1 min |
| shard 15 | 2026-12-27T14:31:55.950Z | 10.2 min |
| shard 16 | 2026-12-27T14:33:36.529Z | 12.6 min |
| repeat | 2026-12-27T14:32:15.781Z | 15.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 20.4 min | smoke, shard 12, repeat |
| `failure-crawl-admin-people.spec.ts` | 36 | 13.2 min | shard 2, repeat |
| `shell.spec.ts` | 234 | 10.0 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 9.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.2 min | shard 13 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.7 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 6.6 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 6.6 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 6.4 min | webkit, shard 14 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.9 min | shard 16 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.9 min | shard 11 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 5.8 min | shard 5 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.8 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.7 min | shard 11 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 7 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 10 |
| `failure-crawl-public.spec.ts` | 38 | 5.1 min | shard 14, repeat |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.4 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 13 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 6 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 4 |
| `admin-guides.spec.ts` | 26 | 4.0 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.9 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 15 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 24 | 3.5 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 22 | 3.4 min | shard 5, repeat |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 4 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 9 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 10 |
| `search-rules.spec.ts` | 10 | 2.2 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 2 |
| `find-bar.spec.ts` | 14 | 2.0 min | shard 8 |
| `exchange-rates.spec.ts` | 8 | 2.0 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 9 |
| `breadcrumbs.spec.ts` | 24 | 1.5 min | shard 16, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 1.2 min | smoke, shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 6 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 4 |
| `press.spec.ts` | 22 | 1.2 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 9 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 5 |
| `search.spec.ts` | 34 | 0.9 min | shard 10 |
| `my-listings-doors.spec.ts` | 36 | 0.9 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 7 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 16 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 6 |
| `settings.spec.ts` | 16 | 0.6 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 1 |
| `find.spec.ts` | 26 | 0.6 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 5 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 15 |
| `help-page.spec.ts` | 24 | 0.6 min | shard 14, repeat |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.6 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 7 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 8 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 3 |
| `shops-deny.spec.ts` | 8 | 0.4 min | shard 6 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 11 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 11 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `shops.spec.ts` | 6 | 0.2 min | shard 10 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 2 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 12 |
| `admin-ai-providers.spec.ts` | 10 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 7 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 10 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 115.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 90.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 83.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-106 /admin/inbox/answers as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.9 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52122755049-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52122755049-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52122755049-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 58 (pool 4, fresh 54)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 52122755049-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 52122755049-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 65 (pool 4, fresh 61)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 52122755049-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 3, fresh 23)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 52122755049-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 52122755049-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 45 (pool 4, fresh 41)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 52122755049-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 56 (pool 4, fresh 52)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 69 user(s) owned by process 52122755049-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52122755049-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 53 (pool 4, fresh 49)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 71 user(s) owned by process 52122755049-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 52122755049-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 60 (pool 3, fresh 57)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 69 user(s) owned by process 52122755049-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 52 (pool 4, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 67 user(s) owned by process 52122755049-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 40 (pool 4, fresh 36)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 52122755049-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 60 (pool 4, fresh 56)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 52122755049-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 52122755049-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 2, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 52122755049-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 43 (pool 2, fresh 41)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 54 user(s) owned by process 52122755049-local-repeat
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 52122755049-local-repeat
```

## Server errors: shard 2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×3
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×3
```

## Client errors: shard 2

```text
[client-error] request failed: POST /rest/v1/rpc/admin_help_topics (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/admin_desk_answers (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_help_topics ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_desk_answers ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/useQueries-eJVHP-4f.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/staff-factor-gate-C-bPMiiJ.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-DphLR0lz.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-YtGrfIz6.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/input-Ql4NJqA_.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/mfa-refusals-Bzj0MLFj.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/guide-spec-vwR8UXkJ.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_help_topics (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/admin_desk_answers (net::ERR_INTERNET_DISCONNECTED)
```
