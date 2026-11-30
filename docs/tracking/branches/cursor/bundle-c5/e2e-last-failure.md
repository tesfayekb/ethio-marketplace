# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46536894950 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46536894950
- Commit: `1ed22df004fbf0aa4b89d12b5ba54491f09b4262`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-4cbf14d9ca08… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 505 s, largest 700 s (lane 1, +39 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T23:44:48.877Z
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
| `definitions badHeader` (quiet) | 4 | shard 1, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 15 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T23:33:13.448Z | 4.8 min |
| email | 2026-11-30T23:32:29.380Z | 0.3 min |
| webkit | 2026-11-30T23:31:56.792Z | 10.4 min |
| shard 1 | 2026-11-30T23:32:05.445Z | 11.7 min |
| shard 2 | 2026-11-30T23:31:50.828Z | 8.7 min |
| shard 3 | 2026-11-30T23:31:58.915Z | 8.4 min |
| shard 4 | 2026-11-30T23:34:28.564Z | 8.5 min |
| shard 5 | 2026-11-30T23:32:08.144Z | 7.2 min |
| shard 6 | 2026-11-30T23:32:52.489Z | 9.8 min |
| shard 7 | 2026-11-30T23:32:20.011Z | 8.4 min |
| shard 8 | 2026-11-30T23:32:53.778Z | 8.6 min |
| shard 9 | 2026-11-30T23:32:23.763Z | 7.5 min |
| shard 10 | 2026-11-30T23:31:57.508Z | 7.6 min |
| shard 11 | 2026-11-30T23:32:35.784Z | 8.7 min |
| shard 12 | 2026-11-30T23:32:15.390Z | 7.2 min |
| shard 13 | 2026-11-30T23:32:17.058Z | 7.7 min |
| shard 14 | 2026-11-30T23:32:19.133Z | 8.1 min |
| shard 15 | 2026-11-30T23:34:32.264Z | 9.2 min |
| shard 16 | 2026-11-30T23:32:02.609Z | 7.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 10.7 min | shard 1 |
| `shell.spec.ts` | 234 | 9.4 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.1 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 6.7 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 30 | 6.6 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.3 min | shard 11 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 8 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 11 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 5.4 min | webkit, shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 4.4 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 6 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 10 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 2 |
| `admin-translations-governance.spec.ts` | 24 | 3.4 min | smoke, shard 4 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 10 |
| `failure-crawl-public.spec.ts` | 28 | 2.8 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 1 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 10 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 3 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 1 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 1.3 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 9 |
| `phone-frame.spec.ts` | 18 | 1.2 min | shard 15 |
| `press.spec.ts` | 22 | 1.2 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 10 | 1.1 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 15 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 6 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 11 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `settings.spec.ts` | 16 | 0.6 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 2 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.0 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 282.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 123.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 68.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 58.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 53.0 s |
