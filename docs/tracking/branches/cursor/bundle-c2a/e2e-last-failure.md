# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46269172825 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46269172825
- Commit: `3080c2455344a8f48d68fbcd0ca79e3bad647576`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b9ce2fc848e0… (1 read: 46267383259 not green)
- Repeat: 15 of 15 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 906 s
- Measured lane spread (DEC-375 b): mean 491 s, largest 598 s (lane 1, +22 %); within the 25 % limit
- Written (UTC): 2026-11-29T14:02:17.884Z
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
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 16 |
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

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-29T13:49:52.479Z | 5.1 min |
| email | 2026-11-29T13:49:27.307Z | 0.3 min |
| webkit | 2026-11-29T13:50:11.575Z | 10.3 min |
| shard 1 | 2026-11-29T13:49:21.796Z | 10.0 min |
| shard 2 | 2026-11-29T13:50:04.518Z | 9.5 min |
| shard 3 | 2026-11-29T13:49:24.450Z | 6.9 min |
| shard 4 | 2026-11-29T13:50:25.167Z | 8.7 min |
| shard 5 | 2026-11-29T13:50:11.901Z | 9.4 min |
| shard 6 | 2026-11-29T13:50:08.185Z | 9.4 min |
| shard 7 | 2026-11-29T13:50:00.958Z | 7.7 min |
| shard 8 | 2026-11-29T13:51:03.023Z | 7.9 min |
| shard 9 | 2026-11-29T13:49:12.722Z | 7.4 min |
| shard 10 | 2026-11-29T13:50:33.858Z | 9.7 min |
| shard 11 | 2026-11-29T13:51:42.809Z | 6.9 min |
| shard 12 | 2026-11-29T13:49:42.327Z | 7.6 min |
| shard 13 | 2026-11-29T13:51:54.678Z | 7.4 min |
| shard 14 | 2026-11-29T13:49:22.918Z | 6.9 min |
| shard 15 | 2026-11-29T13:53:34.317Z | 7.8 min |
| shard 16 | 2026-11-29T13:49:20.112Z | 7.7 min |
| repeat | 2026-11-29T13:49:50.135Z | 2.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.5 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.6 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.6 min | shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.7 min | shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 5.9 min | shard 3 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 8 |
| `ad-page.spec.ts` | 104 | 5.6 min | webkit, shard 6 |
| `admin-roles.spec.ts` | 30 | 5.6 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 8 |
| `admin-listings.spec.ts` | 82 | 5.6 min | webkit, shard 9 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `mfa-stepup.spec.ts` | 28 | 4.8 min | webkit, shard 10 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 15 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 10 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 4 |
| `admin-translations-governance.spec.ts` | 24 | 4.0 min | smoke, shard 4 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.8 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 3 |
| `failure-crawl-public.spec.ts` | 26 | 3.1 min | shard 2 |
| `admin-monetisation.spec.ts` | 34 | 3.1 min | smoke, shard 12 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 11 |
| `ad-page-doors.spec.ts` | 210 | 2.8 min | shard 9, repeat |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 1 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 6 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 14 |
| `admin-guides.spec.ts` | 14 | 1.6 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 1 |
| `press.spec.ts` | 22 | 1.6 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 16 |
| `admin-shell.spec.ts` | 12 | 1.5 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 6 |
| `one-line-slots-admin.spec.ts` | 10 | 1.1 min | shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 10 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 9 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 12 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 13 |
| `admin-services.spec.ts` | 12 | 0.8 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 8 |
| `settings.spec.ts` | 16 | 0.8 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 10 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 3 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 10 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 290.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 82.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.6 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | mobile-360 | 64.9 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | desktop-1280 | 64.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 62.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.6 s |
