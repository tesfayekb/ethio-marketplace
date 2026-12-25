# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51829684571
- Commit: `171c97b589f839a8b0c28201b5a952a7f1c93698`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f7ffe6e532dd… (0 read)
- Repeat: 32 of 121 tests repeated — specs directly changed 1/1, importers of a changed helper 3/12; budget 1078 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 5 recorded no results
- Written (UTC): 2026-12-25T18:51:10.665Z
- Passed: 3027 · Skipped: 465 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: shard 5
- Errors outside any test (INC-589): none

## Gating failures

### failure-crawl-member-listings.spec.ts › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-111 /my-listings/shop as member: loads clean and says every failed read

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: /my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop rpc my_listing (network): the read failed and the screen said nothing (no failure notice)
/my-listings/shop rpc my_listing (server): the read failed and the screen said nothing (no failure notice)
/my-listings/shop rpc my_listing (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 11

- Array []
+ Array [
+   "/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/shop rpc my_listing (network): the read failed and the screen said nothing (no failure notice)",
+   "/my-listings/shop rpc my_listing (server): the read failed and the screen said nothing (no failure notice)",
+   "/my-listings/shop rpc my_listing (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop rpc my_listing (network): the read failed and the screen said nothing (no failure notice)
/my-listings/shop rpc my_listing (server): the read failed and the screen said nothing (no failure notice)
/my-listings/shop rpc my_listing (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 11

- Array []
+ Array [
+   "/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
```

Context:

```text
            - heading "Shop" [level=1] [ref=e115]
            - heading "Join a shop" [level=2] [ref=e120]
      - main [ref=e111]:
        - main [ref=e112]:
          - generic [ref=e113]:
            - button "Guide" [ref=e117] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e119]:
            - paragraph [ref=e121]: Get a code and give it to the shop's owner. The owner adds you with it.
            - button "Get a code" [ref=e123] [cursor=pointer]
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (18 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

78 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 8, shard 9 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 5, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 5 |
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
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 8, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PGH-E2 picks re-title without changing the URL or calling route server functions ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 5, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AUM-1 after a starter's answer the seller's unread count is 1 ×1 · AWN-1 listing_messaging answers the away end ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · TR-33 an empty filter leaves export enabled and downloads the language ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PLT-4 a visitor and a signed-in member cannot execute the translation helper; th ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: shard 5

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T18:36:53.572Z | 6.6 min |
| email | 2026-12-25T18:35:38.062Z | 0.3 min |
| webkit | 2026-12-25T18:36:26.684Z | 10.9 min |
| shard 1 | 2026-12-25T18:36:42.297Z | 12.8 min |
| shard 2 | 2026-12-25T18:36:08.954Z | 9.5 min |
| shard 3 | 2026-12-25T18:36:06.776Z | 12.6 min |
| shard 4 | 2026-12-25T18:37:47.462Z | 10.4 min |
| shard 6 | 2026-12-25T18:36:05.423Z | 7.9 min |
| shard 7 | 2026-12-25T18:36:44.211Z | 10.5 min |
| shard 8 | 2026-12-25T18:35:51.558Z | 9.7 min |
| shard 9 | 2026-12-25T18:36:51.791Z | 10.8 min |
| shard 10 | 2026-12-25T18:35:36.339Z | 8.3 min |
| shard 11 | 2026-12-25T18:36:42.915Z | 9.7 min |
| shard 12 | 2026-12-25T18:38:02.180Z | 11.0 min |
| shard 13 | 2026-12-25T18:35:39.952Z | 9.0 min |
| shard 14 | 2026-12-25T18:40:19.262Z | 8.8 min |
| shard 15 | 2026-12-25T18:36:17.690Z | 10.1 min |
| shard 16 | 2026-12-25T18:36:03.712Z | 8.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.4 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.5 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.2 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 7.9 min | webkit, shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 8 |
| `admin-services.spec.ts` | 48 | 6.8 min | smoke, shard 15 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 11 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 6.1 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 5.1 min | shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 16 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 4.8 min | shard 1 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 10 |
| `admin-translations-governance.spec.ts` | 36 | 4.6 min | smoke, shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 7 |
| `failure-crawl-public.spec.ts` | 34 | 4.4 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 3 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 14 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 2 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.4 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.1 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 10 |
| `one-line-slots-admin.spec.ts` | 22 | 2.8 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 10 |
| `admin-guides.spec.ts` | 26 | 2.7 min | shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 2 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 14 |
| `phone-frame.spec.ts` | 30 | 2.1 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 3 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 13 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 6 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 2 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 12 |
| `settings.spec.ts` | 16 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 3 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 7 |
| `admin-countries.spec.ts` | 2 | 0.5 min | smoke |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 9 |
| `find.spec.ts` | 24 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 10 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 12 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 16 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 12 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `shops.spec.ts` | 6 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 13 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `admin-translations-console.spec.ts` | 2 | 0.1 min | smoke |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 12 | 0.1 min | smoke |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 13 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `menu-rows.spec.ts` | 4 | 0.0 min | smoke |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-111 /my-listings/shop as member: loads clean and says every failed read | mobile-360 | 106.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.0 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 51829684571-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51829684571-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 51829684571-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 51829684571-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 2, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 51829684571-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 51829684571-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 3, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 51829684571-local-4
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 48 (pool 4, fresh 44)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 51829684571-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51829684571-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 43 (pool 4, fresh 39)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 51829684571-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51829684571-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 60 (pool 4, fresh 56)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 51829684571-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 3, fresh 31)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 51829684571-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 4, fresh 37)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 39 user(s) owned by process 51829684571-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 51829684571-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 90 (pool 4, fresh 86)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 87 user(s) owned by process 51829684571-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 56 (pool 4, fresh 52)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 51829684571-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 32 (pool 4, fresh 28)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 51829684571-local-16
```

## Server errors: shard 3

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## Client errors: shard 3

```text
[client-error] request failed: GET /assets/overlays-impl-CBhHaEdE.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_my_permissions (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DODfuEAe.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_shops (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_listing (net::ERR_INTERNET_DISCONNECTED) ×4
Error: /my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 () ×2
/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 () ×2
+   "/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
+   "/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
+   "/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
Error: /my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 () ×2
/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 () ×2
+   "/my-listings/shop at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
+   "/my-listings/shop at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
+   "/my-listings/shop at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
```

## Server errors: shard 5

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Client errors: shard 5

No `[client-error]` lines in the `shard 5` log (or no log was uploaded).

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓  218 [desktop-1280] › e2e/legal-certify.spec.ts:1431:3 › Legal certification › LGC-8 Publish refused for an owed acceptance goes to the acceptance with the draft as next; back on the draft, a second Publish sends it to review uf:S7s8.9 (4.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  220 [desktop-1280] › e2e/legal-certify.spec.ts:1458:3 › Legal certification › LG-34 a scratch market holding a scratch document with one published version is removed by destroyCountry alone: the country, the document and the version read absent (281ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[e2e:pool] staff e2e-pool-slocal5a-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```
