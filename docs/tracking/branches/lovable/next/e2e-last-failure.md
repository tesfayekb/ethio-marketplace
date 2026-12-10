# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48471325267 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48471325267
- Commit: `746ec63ec692439e5e8ebc2a64886904eef4f827`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-2f9d1dc70a0b… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 557 s, largest 724 s (lane 16, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-10T04:41:38.627Z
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
| `definitions badHeader` (quiet) | 4 | shard 7, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 16 |
| `categories file too large` (quiet) | 2 | shard 16 |
| `categories nulByte` (quiet) | 2 | shard 16 |
| `categories unknownColumn` (quiet) | 2 | shard 16 |
| `countries badHeader` (quiet) | 2 | shard 16 |
| `countries nulByte` (quiet) | 2 | shard 16 |
| `countries tooManyRows` (quiet) | 2 | shard 16 |
| `countries unknownColumn` (quiet) | 2 | shard 16 |
| `countries wrongFile` (quiet) | 2 | shard 16 |
| `definitions nulByte` (quiet) | 2 | shard 16 |
| `definitions tooManyRows` (quiet) | 2 | shard 16 |
| `definitions unknownColumn` (quiet) | 2 | shard 16 |
| `links unknownColumn` (quiet) | 2 | shard 16 |
| `locations badHeader` (quiet) | 2 | shard 16 |
| `locations file too large` (quiet) | 2 | shard 16 |
| `locations nulByte` (quiet) | 2 | shard 16 |
| `locations unknownColumn` (quiet) | 2 | shard 16 |
| `locations wrongFile` (quiet) | 2 | shard 16 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 156 of 156

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-10T04:24:58.356Z | 5.8 min |
| email | 2026-12-10T04:24:57.583Z | 0.3 min |
| webkit | 2026-12-10T04:25:47.346Z | 14.8 min |
| shard 1 | 2026-12-10T04:25:41.714Z | 10.0 min |
| shard 2 | 2026-12-10T04:27:59.585Z | 9.1 min |
| shard 3 | 2026-12-10T04:25:48.835Z | 8.2 min |
| shard 4 | 2026-12-10T04:25:08.835Z | 8.7 min |
| shard 5 | 2026-12-10T04:27:36.194Z | 8.8 min |
| shard 6 | 2026-12-10T04:26:00.314Z | 9.7 min |
| shard 7 | 2026-12-10T04:25:32.973Z | 8.4 min |
| shard 8 | 2026-12-10T04:25:35.544Z | 8.6 min |
| shard 9 | 2026-12-10T04:26:14.547Z | 10.3 min |
| shard 10 | 2026-12-10T04:26:06.897Z | 9.2 min |
| shard 11 | 2026-12-10T04:26:03.952Z | 10.1 min |
| shard 12 | 2026-12-10T04:25:53.368Z | 7.6 min |
| shard 13 | 2026-12-10T04:25:07.110Z | 8.5 min |
| shard 14 | 2026-12-10T04:28:22.915Z | 10.7 min |
| shard 15 | 2026-12-10T04:25:14.075Z | 8.5 min |
| shard 16 | 2026-12-10T04:25:46.014Z | 12.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.8 min | shard 2 |
| `failure-crawl-admin-system.spec.ts` | 24 | 9.6 min | shard 1 |
| `import-security.spec.ts` | 36 | 8.4 min | shard 16 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.8 min | smoke, shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 5 |
| `dialogs.spec.ts` | 36 | 7.6 min | webkit, shard 14 |
| `admin-screening.spec.ts` | 64 | 7.2 min | webkit, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 7.1 min | shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.5 min | shard 16 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 7 |
| `admin-services.spec.ts` | 48 | 5.9 min | smoke, shard 13 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 14 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 7 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.4 min | webkit, shard 4 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 4.3 min | smoke, shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 4.1 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 3 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 3.5 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 2 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 9 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.7 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 4 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 16 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 14 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 8 |
| `admin-guides.spec.ts` | 22 | 2.1 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 7 |
| `screening-pipeline.spec.ts` | 62 | 1.9 min | smoke, shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 14 |
| `one-line-slots-admin.spec.ts` | 16 | 1.8 min | shard 15 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 1.3 min | shard 9 |
| `phone-frame.spec.ts` | 26 | 1.3 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 6 |
| `press.spec.ts` | 22 | 1.1 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 7 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 1 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 10 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 12 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 8 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 9 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.0 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 59.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 58.5 s |
