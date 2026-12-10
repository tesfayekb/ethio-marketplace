# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48673642938 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48673642938
- Commit: `be0bace5f6c933c8da0caf40a5e5e54d3221086a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-907aa1e6ecb6… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 558 s, largest 752 s (lane 1, +35 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-10T23:52:34.003Z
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
| `categories badHeader` (quiet) | 4 | shard 4, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 12 |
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
| smoke | 2026-12-10T23:38:31.412Z | 6.0 min |
| email | 2026-12-10T23:38:32.048Z | 0.4 min |
| webkit | 2026-12-10T23:37:56.269Z | 11.3 min |
| shard 1 | 2026-12-10T23:39:09.617Z | 12.5 min |
| shard 2 | 2026-12-10T23:38:06.745Z | 9.4 min |
| shard 3 | 2026-12-10T23:40:33.133Z | 8.3 min |
| shard 4 | 2026-12-10T23:38:25.266Z | 8.1 min |
| shard 5 | 2026-12-10T23:42:16.312Z | 9.1 min |
| shard 6 | 2026-12-10T23:37:53.126Z | 9.1 min |
| shard 7 | 2026-12-10T23:38:22.575Z | 7.2 min |
| shard 8 | 2026-12-10T23:41:36.374Z | 7.4 min |
| shard 9 | 2026-12-10T23:38:18.449Z | 8.4 min |
| shard 10 | 2026-12-10T23:38:53.073Z | 10.1 min |
| shard 11 | 2026-12-10T23:38:35.447Z | 8.6 min |
| shard 12 | 2026-12-10T23:38:42.502Z | 10.6 min |
| shard 13 | 2026-12-10T23:38:48.139Z | 10.9 min |
| shard 14 | 2026-12-10T23:38:46.761Z | 7.7 min |
| shard 15 | 2026-12-10T23:38:46.360Z | 11.8 min |
| shard 16 | 2026-12-10T23:39:06.988Z | 9.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 28 | 12.1 min | shard 1 |
| `shell.spec.ts` | 234 | 9.6 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `admin-services.spec.ts` | 48 | 7.3 min | smoke, shard 15 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 15 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.7 min | shard 13 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 13 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 7 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 6 |
| `post-wizard-place.spec.ts` | 40 | 5.8 min | shard 13 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 12 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.8 min | smoke, shard 1 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.4 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 9 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 11 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.2 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 5 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 6 |
| `admin-guides.spec.ts` | 24 | 2.9 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 18 | 2.8 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.6 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 3 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 6 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 1 |
| `screening-pipeline.spec.ts` | 68 | 1.5 min | smoke, shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 9 |
| `phone-frame.spec.ts` | 26 | 1.2 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 6 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 16 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 13 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 12 |
| `press.spec.ts` | 22 | 0.9 min | shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 14 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 11 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 7 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 15 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 13 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 2 |
| `settings.spec.ts` | 16 | 0.6 min | shard 4 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 16 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 4 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.4 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 15 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 83.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 69.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
