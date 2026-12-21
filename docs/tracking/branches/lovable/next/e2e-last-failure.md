# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50722285333 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50722285333
- Commit: `e6a86175ab98ea6d1ad0b8b3ecaefdf92d4adbe0`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d2b0b621ea17… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 557 s, largest 685 s (lane 1, +23 %); within the 25 % limit
- Written (UTC): 2026-12-21T04:02:34.211Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 3, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 3, shard 6 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 14 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 3, shard 6 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 6 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 3, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 3, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 3, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · SPD-3 a holder of screening:mark marks a second-judge refusal wrong on Readings  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): ASF-3 Dials draws every real-door row read only, unsealed values as Not set and  ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-21T03:46:20.980Z | 6.3 min |
| email | 2026-12-21T03:46:31.652Z | 0.3 min |
| webkit | 2026-12-21T03:45:27.768Z | 12.5 min |
| shard 1 | 2026-12-21T03:46:04.999Z | 11.4 min |
| shard 2 | 2026-12-21T03:45:12.814Z | 8.4 min |
| shard 3 | 2026-12-21T03:46:08.037Z | 10.4 min |
| shard 4 | 2026-12-21T03:51:06.302Z | 10.6 min |
| shard 5 | 2026-12-21T03:49:29.537Z | 7.4 min |
| shard 6 | 2026-12-21T03:45:11.680Z | 8.9 min |
| shard 7 | 2026-12-21T03:45:53.124Z | 10.1 min |
| shard 8 | 2026-12-21T03:47:32.088Z | 8.6 min |
| shard 9 | 2026-12-21T03:46:35.063Z | 10.4 min |
| shard 10 | 2026-12-21T03:46:35.204Z | 7.9 min |
| shard 11 | 2026-12-21T03:49:02.598Z | 8.4 min |
| shard 12 | 2026-12-21T03:46:14.541Z | 9.3 min |
| shard 13 | 2026-12-21T03:45:33.394Z | 8.3 min |
| shard 14 | 2026-12-21T03:45:39.622Z | 9.8 min |
| shard 15 | 2026-12-21T03:46:12.562Z | 8.7 min |
| shard 16 | 2026-12-21T03:47:03.275Z | 10.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.8 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 14 | 9.2 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.1 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 9 |
| `dialogs.spec.ts` | 36 | 6.7 min | webkit, shard 9 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 5 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 12 |
| `admin-services.spec.ts` | 48 | 6.0 min | smoke, shard 6 |
| `photo-pipeline.spec.ts` | 74 | 5.9 min | webkit, shard 16 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 15 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 9 |
| `ad-page.spec.ts` | 104 | 4.5 min | webkit, shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 16 |
| `failure-crawl-public.spec.ts` | 30 | 4.5 min | shard 4 |
| `post-wizard-specs.spec.ts` | 82 | 4.3 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 4.2 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 4 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 10 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 3.9 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.1 min | shard 1 |
| `sage-ad-page.spec.ts` | 34 | 3.0 min | webkit, shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 20 | 2.9 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 2 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 6 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 3 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 2 |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 5 |
| `press.spec.ts` | 22 | 1.2 min | shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 13 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 3 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 5 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 1 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 9 |
| `settings.spec.ts` | 16 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.4 min | smoke, shard 16 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 13 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 308.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 83.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 71.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 63.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.0 s |
