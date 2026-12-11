# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48863595246 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48863595246
- Commit: `4bc1ff237d3f83f7048d25dfc54fd1e7120729f5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0e801c780585… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 552 s, largest 706 s (lane 11, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-11T20:16:47.475Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 12, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 15 |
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
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 160 of 160

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-11T20:04:09.605Z | 7.5 min |
| email | 2026-12-11T20:02:13.516Z | 0.4 min |
| webkit | 2026-12-11T20:01:40.956Z | 14.3 min |
| shard 1 | 2026-12-11T20:01:22.091Z | 11.7 min |
| shard 2 | 2026-12-11T20:03:44.396Z | 9.8 min |
| shard 3 | 2026-12-11T20:02:00.346Z | 8.9 min |
| shard 4 | 2026-12-11T20:01:07.935Z | 8.5 min |
| shard 5 | 2026-12-11T20:01:43.304Z | 9.3 min |
| shard 6 | 2026-12-11T20:01:07.799Z | 8.2 min |
| shard 7 | 2026-12-11T20:01:28.948Z | 9.1 min |
| shard 8 | 2026-12-11T20:01:34.025Z | 9.6 min |
| shard 9 | 2026-12-11T20:01:12.893Z | 7.9 min |
| shard 10 | 2026-12-11T20:01:15.120Z | 8.6 min |
| shard 11 | 2026-12-11T20:01:57.618Z | 11.8 min |
| shard 12 | 2026-12-11T20:03:12.807Z | 8.4 min |
| shard 13 | 2026-12-11T20:04:50.152Z | 9.0 min |
| shard 14 | 2026-12-11T20:00:47.807Z | 8.1 min |
| shard 15 | 2026-12-11T20:01:01.291Z | 8.6 min |
| shard 16 | 2026-12-11T20:01:36.218Z | 9.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 28 | 11.6 min | shard 1 |
| `shell.spec.ts` | 234 | 10.0 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.5 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.0 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 8 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 16 |
| `dialogs.spec.ts` | 36 | 6.7 min | webkit, shard 13 |
| `admin-services.spec.ts` | 48 | 6.5 min | smoke, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 11 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 9 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 4.9 min | smoke, shard 8 |
| `choice-lists.spec.ts` | 96 | 4.6 min | shard 11 |
| `admin-categories-console.spec.ts` | 34 | 4.5 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 8 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 4.5 min | smoke, shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 9 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.8 min | webkit, shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 14 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 5 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.6 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.5 min | webkit, shard 16 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 6 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 4 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 10 |
| `phone-frame.spec.ts` | 26 | 2.1 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 18 | 2.0 min | shard 12 |
| `screening-pipeline.spec.ts` | 68 | 1.9 min | smoke, shard 8 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 14 |
| `press.spec.ts` | 22 | 1.3 min | shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 16 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 9 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 1 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 1 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 1 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 13 |
| `screening-judge.spec.ts` | 20 | 0.7 min | shard 16 |
| `settings.spec.ts` | 16 | 0.7 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 9 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 3 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 14 | 0.2 min | smoke, shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.0 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 81.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.3 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 65.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 64.2 s |
