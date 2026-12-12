# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49005730962 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49005730962
- Commit: `a8e070986427149abd18fdc1ae558c6370270efd`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e7d307b4e17d… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 565 s, largest 730 s (lane 1, +29 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-12T18:06:54.468Z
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
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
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

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 160 of 160

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-12T17:49:42.640Z | 6.1 min |
| email | 2026-12-12T17:49:40.679Z | 0.3 min |
| webkit | 2026-12-12T17:50:36.581Z | 15.5 min |
| shard 1 | 2026-12-12T17:49:37.092Z | 12.2 min |
| shard 2 | 2026-12-12T17:49:43.730Z | 9.9 min |
| shard 3 | 2026-12-12T17:50:23.266Z | 9.3 min |
| shard 4 | 2026-12-12T17:49:58.357Z | 8.3 min |
| shard 5 | 2026-12-12T17:50:19.409Z | 8.7 min |
| shard 6 | 2026-12-12T17:52:49.815Z | 8.3 min |
| shard 7 | 2026-12-12T17:50:42.117Z | 10.7 min |
| shard 8 | 2026-12-12T17:50:12.391Z | 9.8 min |
| shard 9 | 2026-12-12T17:49:59.454Z | 9.7 min |
| shard 10 | 2026-12-12T17:50:08.589Z | 9.6 min |
| shard 11 | 2026-12-12T17:50:18.551Z | 9.5 min |
| shard 12 | 2026-12-12T17:53:45.550Z | 7.6 min |
| shard 13 | 2026-12-12T17:49:28.531Z | 8.8 min |
| shard 14 | 2026-12-12T17:53:30.018Z | 10.1 min |
| shard 15 | 2026-12-12T17:49:57.435Z | 9.1 min |
| shard 16 | 2026-12-12T17:52:16.661Z | 9.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 28 | 10.7 min | shard 1 |
| `shell.spec.ts` | 234 | 9.6 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.0 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 4 |
| `dialogs.spec.ts` | 36 | 7.7 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 7 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 6.4 min | shard 14 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 5.9 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.8 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 8 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.1 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 3 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 12 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.2 min | smoke, shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 4 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 6 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 18 | 2.5 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 13 |
| `screening-pipeline.spec.ts` | 68 | 1.9 min | smoke, shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 16 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 1.2 min | smoke, shard 7 |
| `phone-frame.spec.ts` | 26 | 1.1 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 2 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 13 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 5 |
| `press.spec.ts` | 22 | 1.0 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.8 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 10 |
| `screening-judge.spec.ts` | 20 | 0.7 min | shard 11 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 5 |
| `settings.spec.ts` | 16 | 0.6 min | shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 6 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 86.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 59.5 s |
