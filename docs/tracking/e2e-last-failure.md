# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51937728840 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51937728840
- Commit: `42fa03d2770e2f5c3480912bb7b7180780224774`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-68a411fe492c… (0 read)
- Repeat: 21 of 21 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1101 s; the time cap left 21 test runs
- Measured lane spread (DEC-375 b): mean 607 s, largest 729 s (lane 9, +20 %); within the 25 % limit
- Written (UTC): 2026-12-26T11:33:20.025Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): repeat (2)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1221s for the test suite to run
(no place given)
```

```text
Timed out waiting 1221s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 3, shard 8, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 1, shard 8, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 13, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 16 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 1 |
| `categories file too large` (quiet) | 2 | shard 16 |
| `categories nulByte` (quiet) | 2 | shard 16 |
| `categories unknownColumn` (quiet) | 2 | shard 16 |
| `countries badHeader` (quiet) | 2 | shard 16 |
| `countries nulByte` (quiet) | 2 | shard 16 |
| `countries tooManyRows` (quiet) | 2 | shard 16 |
| `countries unknownColumn` (quiet) | 2 | shard 16 |
| `countries wrongFile` (quiet) | 2 | shard 16 |
| `definitions nulByte` (quiet) | 2 | shard 16 |
| `definitions tooManyRows` (quiet) | 2 | shard 16 |
| `definitions unknownColumn` (quiet) | 2 | shard 16 |
| `links unknownColumn` (quiet) | 2 | shard 16 |
| `locations badHeader` (quiet) | 2 | shard 16 |
| `locations file too large` (quiet) | 2 | shard 16 |
| `locations nulByte` (quiet) | 2 | shard 16 |
| `locations unknownColumn` (quiet) | 2 | shard 16 |
| `locations wrongFile` (quiet) | 2 | shard 16 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 13 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 1 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 3, shard 8, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 1, shard 8, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-27 a leaf delete undoes with its Amharic name; a parent delete names its chil ×1 · ML-11 edit_my_listing: amounts and picked answers apply at once; words and a ref ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-26T11:12:31.375Z | 7.1 min |
| email | 2026-12-26T11:11:39.610Z | 0.4 min |
| webkit | 2026-12-26T11:14:16.869Z | 13.0 min |
| shard 1 | 2026-12-26T11:12:21.941Z | 10.3 min |
| shard 2 | 2026-12-26T11:11:06.677Z | 9.5 min |
| shard 3 | 2026-12-26T11:12:30.858Z | 9.6 min |
| shard 4 | 2026-12-26T11:11:50.095Z | 9.3 min |
| shard 5 | 2026-12-26T11:15:42.384Z | 9.5 min |
| shard 6 | 2026-12-26T11:11:38.341Z | 8.6 min |
| shard 7 | 2026-12-26T11:11:08.638Z | 9.0 min |
| shard 8 | 2026-12-26T11:12:18.049Z | 10.5 min |
| shard 9 | 2026-12-26T11:12:28.647Z | 12.1 min |
| shard 10 | 2026-12-26T11:11:57.110Z | 10.3 min |
| shard 11 | 2026-12-26T11:12:25.491Z | 11.4 min |
| shard 12 | 2026-12-26T11:11:56.560Z | 9.5 min |
| shard 13 | 2026-12-26T11:13:14.582Z | 11.2 min |
| shard 14 | 2026-12-26T11:16:30.948Z | 9.9 min |
| shard 15 | 2026-12-26T11:12:14.018Z | 11.7 min |
| shard 16 | 2026-12-26T11:12:00.311Z | 9.5 min |
| repeat | 2026-12-26T11:12:10.523Z | 20.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `exchange-rates.spec.ts` | 56 | 12.0 min | shard 7, repeat |
| `find-bar.spec.ts` | 98 | 10.7 min | shard 10, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 10.1 min | shard 1 |
| `shell.spec.ts` | 234 | 9.3 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.2 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 3 |
| `admin-services.spec.ts` | 48 | 8.8 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 15 |
| `admin-screening.spec.ts` | 64 | 6.8 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 5 |
| `admin-roles.spec.ts` | 32 | 6.7 min | shard 11 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.1 min | shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 6 |
| `ad-page.spec.ts` | 104 | 5.8 min | webkit, shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.7 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.4 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 11 |
| `admin-monetisation.spec.ts` | 34 | 5.1 min | smoke, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.8 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 13 |
| `failure-crawl-public.spec.ts` | 34 | 4.6 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 11 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 6 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 3 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 3.9 min | webkit, shard 2 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 3.8 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.6 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.6 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 3.3 min | webkit, shard 13 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 4 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 1 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 5 |
| `admin-guides.spec.ts` | 26 | 2.8 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 22 | 2.6 min | shard 16 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 7 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 7 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 12 |
| `phone-frame.spec.ts` | 30 | 2.1 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 13 |
| `press.spec.ts` | 22 | 1.5 min | shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 14 |
| `staff-gate.spec.ts` | 6 | 1.3 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 11 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 12 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `search.spec.ts` | 140 | 1.1 min | shard 9, repeat |
| `house-style.spec.ts` | 18 | 1.0 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 16 |
| `settings.spec.ts` | 16 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 11 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 6 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 13 |
| `find.spec.ts` | 24 | 0.5 min | shard 10 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 13 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 14 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 4 |
| `feed-index.spec.ts` | 30 | 0.4 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-caller-gates.spec.ts` | 8 | 0.3 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 5 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 10 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 12 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 14 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 16 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 14 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `shops.spec.ts` | 6 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 2 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 13 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 127.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 79.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 67.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.4 s |
