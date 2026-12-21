# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50828255695 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50828255695
- Commit: `98579c75876cc8ecd14eb360c11e0c2f5fab5cae`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-25d7b504e0e0… (0 read)
- Repeat: 22 of 22 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1099 s
- Measured lane spread (DEC-375 b): mean 545 s, largest 611 s (lane 1, +12 %); within the 25 % limit
- Written (UTC): 2026-12-21T15:25:06.120Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 6, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 4 |
| `definitions wrongFile` (quiet) | 4 | shard 4 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 11 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 11 |
| `categories file too large` (quiet) | 2 | shard 4 |
| `categories nulByte` (quiet) | 2 | shard 4 |
| `categories unknownColumn` (quiet) | 2 | shard 4 |
| `countries badHeader` (quiet) | 2 | shard 4 |
| `countries nulByte` (quiet) | 2 | shard 4 |
| `countries tooManyRows` (quiet) | 2 | shard 4 |
| `countries unknownColumn` (quiet) | 2 | shard 4 |
| `countries wrongFile` (quiet) | 2 | shard 4 |
| `definitions nulByte` (quiet) | 2 | shard 4 |
| `definitions tooManyRows` (quiet) | 2 | shard 4 |
| `definitions unknownColumn` (quiet) | 2 | shard 4 |
| `links unknownColumn` (quiet) | 2 | shard 4 |
| `locations badHeader` (quiet) | 2 | shard 4 |
| `locations file too large` (quiet) | 2 | shard 4 |
| `locations nulByte` (quiet) | 2 | shard 4 |
| `locations unknownColumn` (quiet) | 2 | shard 4 |
| `locations wrongFile` (quiet) | 2 | shard 4 |
| `strings badHeader` (quiet) | 2 | shard 4 |
| `strings emptyFile` (quiet) | 2 | shard 4 |
| `strings nulByte` (quiet) | 2 | shard 4 |
| `strings tooManyRows` (quiet) | 2 | shard 4 |
| `strings unknownColumn` (quiet) | 2 | shard 4 |
| `strings wrongFile` (quiet) | 2 | shard 4 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 6, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PW-114 a second phone appears on request and is stored as phone2 ×2 · PW-149 a save refused for another reason shows a message at Next and can be retr ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FCR-94 /account/notifications as member: loads clean and says every failed read ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-21T15:09:21.057Z | 6.4 min |
| email | 2026-12-21T15:06:57.214Z | 0.4 min |
| webkit | 2026-12-21T15:11:08.859Z | 13.2 min |
| shard 1 | 2026-12-21T15:08:10.962Z | 10.2 min |
| shard 2 | 2026-12-21T15:06:46.130Z | 9.4 min |
| shard 3 | 2026-12-21T15:07:42.588Z | 9.7 min |
| shard 4 | 2026-12-21T15:10:11.173Z | 7.9 min |
| shard 5 | 2026-12-21T15:08:16.827Z | 8.9 min |
| shard 6 | 2026-12-21T15:07:20.098Z | 7.3 min |
| shard 7 | 2026-12-21T15:08:56.230Z | 9.4 min |
| shard 8 | 2026-12-21T15:08:17.579Z | 8.9 min |
| shard 9 | 2026-12-21T15:07:43.675Z | 8.4 min |
| shard 10 | 2026-12-21T15:10:37.794Z | 8.9 min |
| shard 11 | 2026-12-21T15:08:47.367Z | 10.1 min |
| shard 12 | 2026-12-21T15:10:09.761Z | 9.9 min |
| shard 13 | 2026-12-21T15:09:25.268Z | 9.0 min |
| shard 14 | 2026-12-21T15:08:32.391Z | 8.1 min |
| shard 15 | 2026-12-21T15:09:47.098Z | 9.4 min |
| shard 16 | 2026-12-21T15:09:05.522Z | 9.9 min |
| repeat | 2026-12-21T15:08:03.315Z | 3.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.6 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 12 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 9 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 3 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 16 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 5.7 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 6 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 4 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 3 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 2 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 4 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 15 |
| `admin-translations-governance.spec.ts` | 32 | 4.0 min | smoke, shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 14 |
| `my-listings-doors.spec.ts` | 252 | 3.5 min | shard 5, repeat |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 5 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 3.3 min | webkit, shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.1 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 9 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 13 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 1 |
| `admin-guides.spec.ts` | 24 | 2.4 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 20 | 2.4 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 14 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 1 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 2 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 6 |
| `press.spec.ts` | 22 | 1.2 min | shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 2 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 1 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 11 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 9 |
| `user-guides.spec.ts` | 20 | 0.8 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 4 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 16 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 14 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 4 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 2 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 14 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 16 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `public-readers.spec.ts` | 56 | 0.1 min | shard 7, repeat |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.0 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 62.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 61.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.5 s |
