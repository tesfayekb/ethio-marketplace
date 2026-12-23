# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51439372211 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51439372211
- Commit: `a346ae6dcf27a8b2fed213816af17fe47a46511f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ef9f6cf56b62… (0 read)
- Repeat: 25 of 25 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1128 s
- Measured lane spread (DEC-375 b): mean 563 s, largest 698 s (lane 4, +24 %); within the 25 % limit
- Written (UTC): 2026-12-23T21:35:44.781Z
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
| `screening-start screening job [account id] rules refused transport` | 8 | shard 3 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 3, shard 11, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 1, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 1, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 15 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 11, shard 13 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 1 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 3, shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · AT-13 a scratch attribute appears in the Data scope roster as pending ×1 · FS-9 four listings in the chosen place: no card after them until the list ends,  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FCR-8 /auth as visitor: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-23T21:22:31.678Z | 5.7 min |
| email | 2026-12-23T21:17:41.981Z | 0.4 min |
| webkit | 2026-12-23T21:17:16.518Z | 11.8 min |
| shard 1 | 2026-12-23T21:17:58.978Z | 10.4 min |
| shard 2 | 2026-12-23T21:17:20.443Z | 9.2 min |
| shard 3 | 2026-12-23T21:17:44.892Z | 9.1 min |
| shard 4 | 2026-12-23T21:19:55.174Z | 11.6 min |
| shard 5 | 2026-12-23T21:17:06.990Z | 8.7 min |
| shard 6 | 2026-12-23T21:17:41.334Z | 8.3 min |
| shard 7 | 2026-12-23T21:17:01.144Z | 8.6 min |
| shard 8 | 2026-12-23T21:25:55.685Z | 8.9 min |
| shard 9 | 2026-12-23T21:17:41.707Z | 8.6 min |
| shard 10 | 2026-12-23T21:19:33.605Z | 8.1 min |
| shard 11 | 2026-12-23T21:18:07.002Z | 9.7 min |
| shard 12 | 2026-12-23T21:19:35.384Z | 9.8 min |
| shard 13 | 2026-12-23T21:17:52.388Z | 9.9 min |
| shard 14 | 2026-12-23T21:17:28.840Z | 9.0 min |
| shard 15 | 2026-12-23T21:18:01.661Z | 10.4 min |
| shard 16 | 2026-12-23T21:20:54.782Z | 9.6 min |
| repeat | 2026-12-23T21:19:38.973Z | 2.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.7 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.4 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.3 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 13 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 9 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 6 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 7 |
| `import-security.spec.ts` | 36 | 6.0 min | shard 15 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 3 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 14 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 1 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 4.3 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 12 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.3 min | smoke, shard 2 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.0 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 2.9 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 9 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 14 |
| `one-line-slots-admin.spec.ts` | 20 | 2.1 min | shard 2 |
| `phone-frame.spec.ts` | 28 | 2.1 min | shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 3 |
| `feed-index.spec.ts` | 210 | 1.7 min | shard 8, repeat |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 16 |
| `press.spec.ts` | 22 | 1.2 min | shard 5 |
| `find.spec.ts` | 140 | 1.2 min | shard 1, repeat |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 7 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 13 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 12 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 2 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 3 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 6 |
| `settings.spec.ts` | 16 | 0.7 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 16 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 10 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 12 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 13 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 3 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 6 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `messages-seller-tools.spec.ts` | 18 | 0.3 min | shard 1 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 14 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 116.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 62.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.2 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-83 /admin/safety as staff: loads clean and says every failed read | mobile-360 | 60.0 s |
