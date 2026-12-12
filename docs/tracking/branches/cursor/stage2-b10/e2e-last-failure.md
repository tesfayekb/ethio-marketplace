# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48960813298 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48960813298
- Commit: `9fea6a5fcd0fea24a31a363418e544d7fb4f2118`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-cfd402e75a16… (0 read)
- Repeat: 10 of 10 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1050 s
- Measured lane spread (DEC-375 b): mean 566 s, largest 706 s (lane 1, +25 %); within the 25 % limit
- Written (UTC): 2026-12-12T10:23:01.424Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 8, shard 10 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 10 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 10 |
| `categories file too large` (quiet) | 2 | shard 8 |
| `categories nulByte` (quiet) | 2 | shard 8 |
| `categories unknownColumn` (quiet) | 2 | shard 8 |
| `countries badHeader` (quiet) | 2 | shard 8 |
| `countries nulByte` (quiet) | 2 | shard 8 |
| `countries tooManyRows` (quiet) | 2 | shard 8 |
| `countries unknownColumn` (quiet) | 2 | shard 8 |
| `countries wrongFile` (quiet) | 2 | shard 8 |
| `definitions nulByte` (quiet) | 2 | shard 8 |
| `definitions tooManyRows` (quiet) | 2 | shard 8 |
| `definitions unknownColumn` (quiet) | 2 | shard 8 |
| `links unknownColumn` (quiet) | 2 | shard 8 |
| `locations badHeader` (quiet) | 2 | shard 8 |
| `locations file too large` (quiet) | 2 | shard 8 |
| `locations nulByte` (quiet) | 2 | shard 8 |
| `locations unknownColumn` (quiet) | 2 | shard 8 |
| `locations wrongFile` (quiet) | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 160 of 160

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-12T10:05:55.177Z | 6.9 min |
| email | 2026-12-12T10:05:36.581Z | 0.3 min |
| webkit | 2026-12-12T10:06:42.924Z | 15.4 min |
| shard 1 | 2026-12-12T10:07:33.727Z | 11.8 min |
| shard 2 | 2026-12-12T10:06:23.739Z | 10.7 min |
| shard 3 | 2026-12-12T10:05:25.954Z | 8.5 min |
| shard 4 | 2026-12-12T10:05:39.106Z | 8.3 min |
| shard 5 | 2026-12-12T10:05:31.718Z | 8.3 min |
| shard 6 | 2026-12-12T10:05:24.191Z | 8.1 min |
| shard 7 | 2026-12-12T10:05:34.175Z | 9.2 min |
| shard 8 | 2026-12-12T10:06:21.663Z | 8.8 min |
| shard 9 | 2026-12-12T10:06:17.297Z | 10.0 min |
| shard 10 | 2026-12-12T10:05:30.940Z | 7.4 min |
| shard 11 | 2026-12-12T10:06:12.606Z | 11.1 min |
| shard 12 | 2026-12-12T10:06:09.669Z | 9.3 min |
| shard 13 | 2026-12-12T10:08:10.046Z | 9.9 min |
| shard 14 | 2026-12-12T10:06:38.789Z | 8.9 min |
| shard 15 | 2026-12-12T10:10:05.538Z | 10.5 min |
| shard 16 | 2026-12-12T10:05:57.510Z | 10.1 min |
| repeat | 2026-12-12T10:07:52.004Z | 2.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 28 | 11.6 min | shard 1 |
| `shell.spec.ts` | 234 | 11.5 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 8.5 min | webkit, shard 9 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 6 |
| `admin-services.spec.ts` | 48 | 7.1 min | smoke, shard 15 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 4 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 13 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 8 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 14 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 4.4 min | shard 11 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 12 |
| `choice-lists.spec.ts` | 96 | 4.2 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 1 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 2 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 4 |
| `one-line-slots-admin.spec.ts` | 18 | 2.9 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 16 |
| `admin-guides.spec.ts` | 24 | 2.8 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 6 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.5 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 2.4 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 14 |
| `notifications-core.spec.ts` | 140 | 2.2 min | shard 15, repeat |
| `screening-pipeline.spec.ts` | 68 | 2.1 min | smoke, shard 9 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 1.8 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 10 |
| `phone-frame.spec.ts` | 26 | 1.5 min | shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 7 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 1.1 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 11 |
| `press.spec.ts` | 22 | 1.0 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 10 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 14 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 2 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 14 |
| `settings.spec.ts` | 16 | 0.7 min | shard 7 |
| `screening-judge.spec.ts` | 20 | 0.7 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 4 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 6 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.6 min | smoke, shard 2 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 9 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 8 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `ad-translation-counts.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.0 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 79.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 62.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.3 s |
