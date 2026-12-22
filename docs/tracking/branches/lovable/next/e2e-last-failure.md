# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51018950273 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51018950273
- Commit: `c39225abaa5676397697838e94e88794afdaa5b3`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-aabfaef9193a… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 571 s, largest 710 s (lane 13, +24 %); within the 25 % limit
- Written (UTC): 2026-12-22T09:30:23.905Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 9, shard 13 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 11, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 11 |
| `screening-start screening job [account id] second refused transport` | 2 | shard 11, shard 13 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 9, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · FS-17 a complete list across places ends with the one invitation (D215) ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MSJ-5 two delivered messages of one conversation write one notice for the receiv ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FS-15 the card's ribbon and the old price (D173, D175 1, D180) @webkit ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-22T09:15:14.465Z | 6.4 min |
| email | 2026-12-22T09:15:04.923Z | 0.3 min |
| webkit | 2026-12-22T09:16:38.892Z | 12.8 min |
| shard 1 | 2026-12-22T09:16:26.271Z | 9.7 min |
| shard 2 | 2026-12-22T09:15:20.170Z | 10.4 min |
| shard 3 | 2026-12-22T09:15:44.015Z | 9.8 min |
| shard 4 | 2026-12-22T09:16:10.636Z | 9.9 min |
| shard 5 | 2026-12-22T09:15:46.417Z | 8.1 min |
| shard 6 | 2026-12-22T09:15:46.288Z | 9.6 min |
| shard 7 | 2026-12-22T09:16:12.416Z | 9.7 min |
| shard 8 | 2026-12-22T09:18:04.843Z | 8.6 min |
| shard 9 | 2026-12-22T09:18:49.165Z | 9.8 min |
| shard 10 | 2026-12-22T09:15:01.353Z | 7.8 min |
| shard 11 | 2026-12-22T09:15:41.615Z | 9.4 min |
| shard 12 | 2026-12-22T09:15:34.653Z | 9.1 min |
| shard 13 | 2026-12-22T09:16:08.342Z | 11.8 min |
| shard 14 | 2026-12-22T09:15:57.654Z | 10.7 min |
| shard 15 | 2026-12-22T09:15:16.463Z | 8.2 min |
| shard 16 | 2026-12-22T09:16:43.387Z | 9.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.8 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.7 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.1 min | shard 6 |
| `admin-services.spec.ts` | 48 | 7.3 min | smoke, shard 7 |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 4 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.5 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 5 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 13 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 15 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 14 |
| `admin-roles.spec.ts` | 32 | 5.7 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 4 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 16 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 14 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 2 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 10 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.8 min | webkit, shard 1 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 8 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 12 |
| `posting-routes.spec.ts` | 80 | 3.7 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.5 min | shard 4 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 20 | 3.3 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 5 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 11 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.8 min | shard 2 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 6 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 9 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 11 |
| `phone-frame.spec.ts` | 28 | 1.6 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 4 |
| `press.spec.ts` | 22 | 1.6 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 13 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 15 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 9 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 10 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 8 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 7 |
| `settings.spec.ts` | 16 | 0.6 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 13 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 3 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 8 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 16 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 4 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 2 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 11 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 11 |
| `screening-photos.spec.ts` | 8 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 94.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 83.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.9 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 63.7 s |
