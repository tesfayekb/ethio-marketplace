# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51631698464 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51631698464
- Commit: `a536443916634af26f566fc8eb69e6067bb5acb1`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-97b00937f752… (0 read)
- Repeat: 35 of 68 tests repeated — specs directly changed 2/4, importers of a changed helper 0/0; budget 1138 s
- Measured lane spread (DEC-375 b): mean 578 s, largest 714 s (lane 12, +24 %); within the 25 % limit
- Written (UTC): 2026-12-24T17:45:11.540Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 3, shard 10 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 10 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 7 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 7 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 10 |
| `categories file too large` (quiet) | 2 | shard 7 |
| `categories nulByte` (quiet) | 2 | shard 7 |
| `categories unknownColumn` (quiet) | 2 | shard 7 |
| `countries badHeader` (quiet) | 2 | shard 7 |
| `countries nulByte` (quiet) | 2 | shard 7 |
| `countries tooManyRows` (quiet) | 2 | shard 7 |
| `countries unknownColumn` (quiet) | 2 | shard 7 |
| `countries wrongFile` (quiet) | 2 | shard 7 |
| `definitions nulByte` (quiet) | 2 | shard 7 |
| `definitions tooManyRows` (quiet) | 2 | shard 7 |
| `definitions unknownColumn` (quiet) | 2 | shard 7 |
| `links unknownColumn` (quiet) | 2 | shard 7 |
| `locations badHeader` (quiet) | 2 | shard 7 |
| `locations file too large` (quiet) | 2 | shard 7 |
| `locations nulByte` (quiet) | 2 | shard 7 |
| `locations unknownColumn` (quiet) | 2 | shard 7 |
| `locations wrongFile` (quiet) | 2 | shard 7 |
| `strings badHeader` (quiet) | 2 | shard 7 |
| `strings emptyFile` (quiet) | 2 | shard 7 |
| `strings nulByte` (quiet) | 2 | shard 7 |
| `strings tooManyRows` (quiet) | 2 | shard 7 |
| `strings unknownColumn` (quiet) | 2 | shard 7 |
| `strings wrongFile` (quiet) | 2 | shard 7 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 1 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 3, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · LG-29 taking an ad down is never held: while an acceptance is owed the seller ma ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×2 · CT-32 a reactivate row carries its cell changes through commit and undo, and an  ×1 · FS-15 the card's ribbon and the old price (D173, D175 1, D180) @webkit ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · PR-2 an incomplete step is the door's own refusal, at status 200 ×1 · SGS-5 the bottom bar and the raised Post disc (390, light) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-24T17:15:58.607Z | 6.6 min |
| email | 2026-12-24T17:15:03.209Z | 0.4 min |
| webkit | 2026-12-24T17:15:58.174Z | 12.1 min |
| shard 1 | 2026-12-24T17:14:40.332Z | 9.1 min |
| shard 2 | 2026-12-24T17:14:58.523Z | 9.3 min |
| shard 3 | 2026-12-24T17:14:35.958Z | 9.0 min |
| shard 4 | 2026-12-24T17:14:56.620Z | 9.2 min |
| shard 5 | 2026-12-24T17:14:59.541Z | 8.9 min |
| shard 6 | 2026-12-24T17:16:12.623Z | 8.8 min |
| shard 7 | 2026-12-24T17:16:54.909Z | 9.5 min |
| shard 8 | 2026-12-24T17:14:51.111Z | 9.3 min |
| shard 9 | 2026-12-24T17:21:11.684Z | 9.2 min |
| shard 10 | 2026-12-24T17:15:40.629Z | 11.3 min |
| shard 11 | 2026-12-24T17:15:23.541Z | 11.1 min |
| shard 12 | 2026-12-24T17:15:23.275Z | 11.9 min |
| shard 13 | 2026-12-24T17:14:38.640Z | 9.5 min |
| shard 14 | 2026-12-24T17:14:56.387Z | 9.2 min |
| shard 15 | 2026-12-24T17:17:44.301Z | 9.7 min |
| shard 16 | 2026-12-24T17:19:11.079Z | 9.0 min |
| repeat | 2026-12-24T17:27:13.492Z | 17.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-links.spec.ts` | 102 | 13.8 min | shard 16, repeat |
| `admin-attributes-editor.spec.ts` | 108 | 12.2 min | shard 7, repeat |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.7 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 7.9 min | webkit, shard 11 |
| `admin-services.spec.ts` | 48 | 7.7 min | smoke, shard 12 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 12 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 3 |
| `ad-page.spec.ts` | 104 | 6.0 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 16 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 10 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 7 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 4.6 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 4.1 min | shard 9 |
| `admin-translations-governance.spec.ts` | 32 | 4.0 min | smoke, shard 6 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 3.6 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 6 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 3.4 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 3 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 14 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.9 min | shard 2 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 20 | 2.6 min | shard 15 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 7 |
| `press.spec.ts` | 22 | 1.4 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 1.4 min | shard 10 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 11 |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 2 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 11 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 13 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 16 |
| `user-guides.spec.ts` | 20 | 0.8 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 8 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 16 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `settings.spec.ts` | 16 | 0.6 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 1 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `find.spec.ts` | 24 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 12 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 16 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 7 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 10 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 14 |
| `messages-seller-tools.spec.ts` | 18 | 0.3 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.2 s |
