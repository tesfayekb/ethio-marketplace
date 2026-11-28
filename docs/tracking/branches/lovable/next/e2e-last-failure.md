# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46189080027 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46189080027
- Commit: `f0b5b55c60b2ffd4f53a5328c6b579a07b9ae657`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ebf5ee759707… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 499 s, largest 615 s (lane 1, +23 %); within the 25 % limit
- Written (UTC): 2026-11-28T21:14:19.596Z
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
| `categories badHeader` (quiet) | 4 | shard 5, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 16 |
| `categories file too large` (quiet) | 2 | shard 5 |
| `categories nulByte` (quiet) | 2 | shard 5 |
| `categories unknownColumn` (quiet) | 2 | shard 5 |
| `countries badHeader` (quiet) | 2 | shard 5 |
| `countries nulByte` (quiet) | 2 | shard 5 |
| `countries tooManyRows` (quiet) | 2 | shard 5 |
| `countries unknownColumn` (quiet) | 2 | shard 5 |
| `countries wrongFile` (quiet) | 2 | shard 5 |
| `definitions nulByte` (quiet) | 2 | shard 5 |
| `definitions tooManyRows` (quiet) | 2 | shard 5 |
| `definitions unknownColumn` (quiet) | 2 | shard 5 |
| `links unknownColumn` (quiet) | 2 | shard 5 |
| `locations badHeader` (quiet) | 2 | shard 5 |
| `locations file too large` (quiet) | 2 | shard 5 |
| `locations nulByte` (quiet) | 2 | shard 5 |
| `locations unknownColumn` (quiet) | 2 | shard 5 |
| `locations wrongFile` (quiet) | 2 | shard 5 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-28T21:01:00.206Z | 4.7 min |
| email | 2026-11-28T21:00:51.732Z | 0.3 min |
| webkit | 2026-11-28T21:01:47.529Z | 9.7 min |
| shard 1 | 2026-11-28T21:01:39.965Z | 10.2 min |
| shard 2 | 2026-11-28T21:02:37.610Z | 9.8 min |
| shard 3 | 2026-11-28T21:01:45.627Z | 8.0 min |
| shard 4 | 2026-11-28T21:01:48.741Z | 8.4 min |
| shard 5 | 2026-11-28T21:01:39.929Z | 6.1 min |
| shard 6 | 2026-11-28T21:01:04.947Z | 6.9 min |
| shard 7 | 2026-11-28T21:01:56.261Z | 8.8 min |
| shard 8 | 2026-11-28T21:00:49.163Z | 6.9 min |
| shard 9 | 2026-11-28T21:01:49.338Z | 7.4 min |
| shard 10 | 2026-11-28T21:01:45.296Z | 9.0 min |
| shard 11 | 2026-11-28T21:03:57.741Z | 7.6 min |
| shard 12 | 2026-11-28T21:03:31.897Z | 7.2 min |
| shard 13 | 2026-11-28T21:01:46.192Z | 9.2 min |
| shard 14 | 2026-11-28T21:04:15.250Z | 9.0 min |
| shard 15 | 2026-11-28T21:01:44.973Z | 9.4 min |
| shard 16 | 2026-11-28T21:01:40.696Z | 9.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.4 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.8 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.6 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 7 |
| `failure-crawl-admin-people.spec.ts` | 14 | 6.8 min | shard 6 |
| `admin-translations-console.spec.ts` | 46 | 6.4 min | smoke, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.3 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 16 |
| `admin-listings.spec.ts` | 82 | 5.7 min | webkit, shard 9 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.5 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 14 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 10 |
| `feed-screens.spec.ts` | 40 | 5.3 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 44 | 5.3 min | webkit, shard 8 |
| `admin-locations.spec.ts` | 44 | 5.0 min | shard 11 |
| `admin-roles.spec.ts` | 28 | 4.9 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 15 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 13 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 3.8 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 7 |
| `choice-lists.spec.ts` | 96 | 3.6 min | shard 13 |
| `legal-admin.spec.ts` | 44 | 3.6 min | shard 2 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 8 |
| `admin-translations-governance.spec.ts` | 20 | 3.3 min | smoke, shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.3 min | smoke, shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 2.9 min | shard 6 |
| `failure-crawl-public.spec.ts` | 26 | 2.8 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `admin-countries.spec.ts` | 18 | 2.3 min | smoke, shard 11 |
| `sage-ad-page.spec.ts` | 30 | 2.3 min | webkit, shard 2 |
| `legal-certify.spec.ts` | 44 | 2.2 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 10 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 9 |
| `admin-audit.spec.ts` | 16 | 2.1 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 7 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.5 min | smoke, webkit, shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 14 |
| `press.spec.ts` | 22 | 1.3 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 1.3 min | shard 8 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 15 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 10 | 1.0 min | shard 12 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 13 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 1 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 10 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 0.9 min | smoke, shard 6 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 1 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `settings.spec.ts` | 16 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 7 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 7 |
| `admin-services.spec.ts` | 10 | 0.4 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.3 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `legal-pages.spec.ts` | 10 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 9 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.2 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 10 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 6 | 0.2 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 16 |
| `auth-signin-errors.spec.ts` | 5 | 0.1 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 282.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 100.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 66.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 57.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 55.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 53.3 s |
