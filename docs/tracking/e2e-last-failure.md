# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49008874347 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49008874347
- Commit: `005076d66393d718297c1d1e5142ce7628003363`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-49ed50169047… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 572 s, largest 849 s (lane 1, +48 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-12T18:36:41.851Z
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
| `categories badHeader` (quiet) | 4 | shard 8, shard 9 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 9 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 9 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 9 |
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

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-12T18:20:15.637Z | 6.1 min |
| email | 2026-12-12T18:19:58.027Z | 0.3 min |
| webkit | 2026-12-12T18:20:21.326Z | 11.1 min |
| shard 1 | 2026-12-12T18:21:33.325Z | 14.2 min |
| shard 2 | 2026-12-12T18:21:02.625Z | 11.4 min |
| shard 3 | 2026-12-12T18:20:39.260Z | 9.4 min |
| shard 4 | 2026-12-12T18:21:00.164Z | 9.2 min |
| shard 5 | 2026-12-12T18:21:09.431Z | 9.7 min |
| shard 6 | 2026-12-12T18:21:22.931Z | 8.7 min |
| shard 7 | 2026-12-12T18:20:22.739Z | 8.0 min |
| shard 8 | 2026-12-12T18:20:44.328Z | 8.4 min |
| shard 9 | 2026-12-12T18:22:55.789Z | 9.3 min |
| shard 10 | 2026-12-12T18:21:10.742Z | 9.5 min |
| shard 11 | 2026-12-12T18:21:27.604Z | 8.8 min |
| shard 12 | 2026-12-12T18:23:32.204Z | 10.5 min |
| shard 13 | 2026-12-12T18:21:50.154Z | 8.5 min |
| shard 14 | 2026-12-12T18:20:04.024Z | 7.8 min |
| shard 15 | 2026-12-12T18:20:30.252Z | 9.9 min |
| shard 16 | 2026-12-12T18:20:14.550Z | 9.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 30 | 12.4 min | shard 1 |
| `shell.spec.ts` | 234 | 10.9 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.8 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.3 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.1 min | shard 11 |
| `admin-services.spec.ts` | 48 | 6.9 min | smoke, shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 7 |
| `admin-listings.spec.ts` | 82 | 6.2 min | webkit, shard 14 |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 15 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 6 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 5.4 min | webkit, shard 16 |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 2 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 15 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.0 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 5.0 min | smoke, shard 1 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 15 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.5 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 1 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 9 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 4 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 16 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 18 | 2.5 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.4 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 14 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 7 |
| `screening-pipeline.spec.ts` | 68 | 1.8 min | smoke, shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 15 |
| `phone-frame.spec.ts` | 28 | 1.6 min | shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 10 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 9 |
| `press.spec.ts` | 22 | 1.1 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 7 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 11 |
| `screening-judge.spec.ts` | 20 | 0.7 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 4 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 7 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 1 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 9 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 12 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `ad-translation-counts.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 5 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 82.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 69.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.8 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 63.2 s |
