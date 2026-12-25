# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51811859285 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51811859285
- Commit: `12749b4acd65b08e7e1437fb5e2748023533c142`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-faed24da2ed5… (0 read)
- Repeat: 35 of 153 tests repeated — specs directly changed 4/5, importers of a changed helper 2/12; budget 1095 s
- Measured lane spread (DEC-375 b): mean 605 s, largest 722 s (lane 14, +19 %); within the 25 % limit
- Written (UTC): 2026-12-25T16:33:36.269Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 2, shard 9 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 2, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 11 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 8 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 2, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 2, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LT-5 delete guard: a parent is refused, then the chain deletes deepest-first wit ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 198 of 198

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T16:11:28.256Z | 7.0 min |
| email | 2026-12-25T16:11:32.362Z | 0.3 min |
| webkit | 2026-12-25T16:11:37.610Z | 12.9 min |
| shard 1 | 2026-12-25T16:10:22.613Z | 9.2 min |
| shard 2 | 2026-12-25T16:13:55.283Z | 11.6 min |
| shard 3 | 2026-12-25T16:15:48.821Z | 10.1 min |
| shard 4 | 2026-12-25T16:11:06.136Z | 11.3 min |
| shard 5 | 2026-12-25T16:11:06.687Z | 9.2 min |
| shard 6 | 2026-12-25T16:10:51.140Z | 9.9 min |
| shard 7 | 2026-12-25T16:10:58.517Z | 10.0 min |
| shard 8 | 2026-12-25T16:11:05.669Z | 8.9 min |
| shard 9 | 2026-12-25T16:11:54.180Z | 9.9 min |
| shard 10 | 2026-12-25T16:11:00.045Z | 10.2 min |
| shard 11 | 2026-12-25T16:10:38.735Z | 8.4 min |
| shard 12 | 2026-12-25T16:11:18.372Z | 11.3 min |
| shard 13 | 2026-12-25T16:10:29.091Z | 9.5 min |
| shard 14 | 2026-12-25T16:20:43.531Z | 12.0 min |
| shard 15 | 2026-12-25T16:11:34.789Z | 10.7 min |
| shard 16 | 2026-12-25T16:12:00.958Z | 9.0 min |
| repeat | 2026-12-25T16:12:36.495Z | 13.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 19.1 min | smoke, shard 7, repeat |
| `shell.spec.ts` | 234 | 10.6 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.8 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.8 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.9 min | shard 14 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 6 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 8 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 9 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 12 |
| `ad-page.spec.ts` | 104 | 6.1 min | webkit, shard 12 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 13 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.8 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 15 |
| `admin-translations-governance.spec.ts` | 40 | 5.4 min | smoke, shard 9, repeat |
| `post-wizard-where.spec.ts` | 32 | 5.4 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 16 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 3 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 14 |
| `failure-crawl-public.spec.ts` | 38 | 4.7 min | shard 13, repeat |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 11 |
| `import-security.spec.ts` | 36 | 4.4 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 26 | 3.9 min | shard 4, repeat |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 2 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.5 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 3.3 min | webkit, shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 22 | 3.2 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 16 |
| `admin-guides.spec.ts` | 26 | 3.1 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 12 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 15 |
| `phone-frame.spec.ts` | 30 | 2.3 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 6 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 7 |
| `press.spec.ts` | 22 | 1.3 min | shard 6 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 4 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 2 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 13 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 16 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 3 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 6 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.7 min | shard 14 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 3 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 5 |
| `find.spec.ts` | 24 | 0.4 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 5 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 8 |
| `admin-ai-providers.spec.ts` | 30 | 0.3 min | shard 14, repeat |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 16 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `seller-profile.spec.ts` | 18 | 0.3 min | shard 4, repeat |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 6 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 15 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 13 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 3 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `shops.spec.ts` | 6 | 0.2 min | shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 121.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 86.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 62.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 62.2 s |
