# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51803339946 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51803339946
- Commit: `7bc7f621a8ed3d62ba9d0233f52b3dc30536bdd9`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-229a54f98ae5… (0 read)
- Repeat: 30 of 116 tests repeated — specs directly changed 1/1, importers of a changed helper 1/12; budget 1057 s
- Measured lane spread (DEC-375 b): mean 583 s, largest 652 s (lane 1, +12 %); within the 25 % limit
- Written (UTC): 2026-12-25T15:31:36.278Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

83 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 14, shard 15 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 2, shard 6, shard 15 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 2, shard 6 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 16 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 14, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · CT-29 every ratified category renders its own glyph, not the fallback ×1 · CT-35 an imported category name is in the name table after commit and gone after ×1 · CT-8 every verb is reachable from the editor with no horizontal scroll ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 2, shard 6, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · CT-29 every ratified category renders its own glyph, not the fallback ×1 · FCR-24 /legal/$kind as member: loads clean and says every failed read ×1 · FCR-51 /admin/attributes as staff: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 2, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-34 a scratch market holding a scratch document with one published version is  ×2 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×2 · FCR-23 /l/$slug as member: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 186 of 186

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T15:11:23.013Z | 6.8 min |
| email | 2026-12-25T15:11:59.514Z | 0.3 min |
| webkit | 2026-12-25T15:15:05.271Z | 14.8 min |
| shard 1 | 2026-12-25T15:13:09.543Z | 10.9 min |
| shard 2 | 2026-12-25T15:11:25.308Z | 10.8 min |
| shard 3 | 2026-12-25T15:12:31.598Z | 9.3 min |
| shard 4 | 2026-12-25T15:11:00.739Z | 10.5 min |
| shard 5 | 2026-12-25T15:09:31.677Z | 8.8 min |
| shard 6 | 2026-12-25T15:10:26.339Z | 10.6 min |
| shard 7 | 2026-12-25T15:14:28.688Z | 10.3 min |
| shard 8 | 2026-12-25T15:11:51.086Z | 10.0 min |
| shard 9 | 2026-12-25T15:13:15.819Z | 8.5 min |
| shard 10 | 2026-12-25T15:11:24.426Z | 10.5 min |
| shard 11 | 2026-12-25T15:13:59.103Z | 8.4 min |
| shard 12 | 2026-12-25T15:11:43.706Z | 8.4 min |
| shard 13 | 2026-12-25T15:16:16.653Z | 10.2 min |
| shard 14 | 2026-12-25T15:10:38.189Z | 9.8 min |
| shard 15 | 2026-12-25T15:13:54.919Z | 8.2 min |
| shard 16 | 2026-12-25T15:11:55.806Z | 10.4 min |
| repeat | 2026-12-25T15:15:56.041Z | 15.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 18.9 min | smoke, shard 8, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 10.1 min | shard 2 |
| `shell.spec.ts` | 234 | 10.1 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.5 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.8 min | shard 3 |
| `admin-roles.spec.ts` | 32 | 7.1 min | shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 7 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 5 |
| `admin-locations.spec.ts` | 46 | 6.5 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 6.2 min | webkit, shard 6 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 9 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 11 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 16 |
| `admin-shell.spec.ts` | 36 | 5.4 min | shard 7, repeat |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 13 |
| `failure-crawl-public.spec.ts` | 30 | 4.7 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 2 |
| `admin-translations-governance.spec.ts` | 34 | 4.3 min | smoke, shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 3 |
| `choice-lists.spec.ts` | 96 | 3.8 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 1 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 9 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 4 |
| `legal-certify.spec.ts` | 50 | 3.0 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 4 |
| `one-line-slots-admin.spec.ts` | 22 | 2.9 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.7 min | shard 12 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 15 |
| `admin-guides.spec.ts` | 26 | 2.5 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 3 |
| `screening-pipeline.spec.ts` | 46 | 1.7 min | smoke, shard 10 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 3 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 2 |
| `press.spec.ts` | 22 | 1.2 min | shard 5 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 13 |
| `settings.spec.ts` | 16 | 1.0 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 16 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 9 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 2 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `find.spec.ts` | 24 | 0.5 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 7 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 9 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 4 |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 10 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 5 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 11 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 11 |
| `shops.spec.ts` | 6 | 0.1 min | shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 88.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 81.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
