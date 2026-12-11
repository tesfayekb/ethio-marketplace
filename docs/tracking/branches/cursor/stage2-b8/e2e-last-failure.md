# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48764491053 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48764491053
- Commit: `df74e88ec7c10599a8f102467a2be9ab3233c7e0`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-7df3a70e0e1b… (0 read)
- Repeat: 31 of 65 tests repeated — specs directly changed 2/3, importers of a changed helper 0/0; budget 1043 s
- Measured lane spread (DEC-375 b): mean 537 s, largest 666 s (lane 7, +24 %); within the 25 % limit
- Written (UTC): 2026-12-11T10:55:47.080Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 5, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 14 |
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
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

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
| smoke | 2026-12-11T10:41:15.903Z | 6.0 min |
| email | 2026-12-11T10:41:21.504Z | 0.4 min |
| webkit | 2026-12-11T10:40:50.617Z | 11.2 min |
| shard 1 | 2026-12-11T10:41:08.181Z | 10.6 min |
| shard 2 | 2026-12-11T10:40:45.530Z | 9.5 min |
| shard 3 | 2026-12-11T10:45:07.237Z | 8.6 min |
| shard 4 | 2026-12-11T10:41:29.440Z | 9.1 min |
| shard 5 | 2026-12-11T10:40:56.154Z | 8.6 min |
| shard 6 | 2026-12-11T10:41:02.892Z | 8.2 min |
| shard 7 | 2026-12-11T10:41:54.209Z | 11.1 min |
| shard 8 | 2026-12-11T10:41:23.274Z | 7.6 min |
| shard 9 | 2026-12-11T10:40:41.184Z | 8.3 min |
| shard 10 | 2026-12-11T10:40:28.628Z | 7.5 min |
| shard 11 | 2026-12-11T10:41:48.980Z | 11.0 min |
| shard 12 | 2026-12-11T10:42:56.041Z | 8.7 min |
| shard 13 | 2026-12-11T10:41:35.971Z | 9.7 min |
| shard 14 | 2026-12-11T10:41:12.510Z | 7.9 min |
| shard 15 | 2026-12-11T10:42:46.376Z | 8.7 min |
| shard 16 | 2026-12-11T10:40:41.877Z | 8.2 min |
| repeat | 2026-12-11T10:41:38.307Z | 13.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 18.4 min | smoke, shard 8, repeat |
| `failure-crawl-admin-system.spec.ts` | 28 | 10.4 min | shard 1 |
| `shell.spec.ts` | 234 | 9.5 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.3 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.2 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 5 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 11 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 15 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 9 |
| `auth-signout.spec.ts` | 48 | 5.7 min | webkit, shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 13 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 5.0 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 15 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 9 |
| `failure-crawl-public.spec.ts` | 30 | 4.7 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.4 min | webkit, shard 8 |
| `choice-lists.spec.ts` | 96 | 4.2 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 6 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.7 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 15 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.4 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 5 |
| `posting-routes.spec.ts` | 80 | 2.2 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 8 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 2 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 11 |
| `screening-pipeline.spec.ts` | 68 | 2.1 min | smoke, shard 7 |
| `one-line-slots-admin.spec.ts` | 18 | 2.0 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 9 |
| `phone-frame.spec.ts` | 26 | 1.2 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `press.spec.ts` | 22 | 1.1 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 11 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 14 |
| `settings.spec.ts` | 16 | 0.8 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 11 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 8 |
| `ad-translation-jobs.spec.ts` | 42 | 0.6 min | smoke, shard 1, repeat |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 6 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 301.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 64.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 61.8 s |
