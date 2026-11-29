# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46211441085 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46211441085
- Commit: `ae700f40452c748a94cc690f53f309cdd35c3dcf`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a59002238423… (1 read: 46209678737 not green)
- Repeat: 39 of 1542 tests repeated — specs directly changed 11/24, importers of a changed helper 0/105; budget 899 s
- Measured lane spread (DEC-375 b): mean 466 s, largest 645 s (lane 1, +38 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-29T01:49:39.991Z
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
| `categories badHeader` (quiet) | 4 | shard 13, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 16 |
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
| smoke | 2026-11-29T01:33:44.039Z | 4.8 min |
| email | 2026-11-29T01:33:40.143Z | 0.3 min |
| webkit | 2026-11-29T01:34:14.566Z | 11.7 min |
| shard 1 | 2026-11-29T01:34:39.068Z | 10.7 min |
| shard 2 | 2026-11-29T01:33:46.445Z | 8.3 min |
| shard 3 | 2026-11-29T01:36:27.928Z | 7.4 min |
| shard 4 | 2026-11-29T01:33:46.346Z | 7.4 min |
| shard 5 | 2026-11-29T01:35:15.249Z | 7.9 min |
| shard 6 | 2026-11-29T01:33:47.394Z | 7.4 min |
| shard 7 | 2026-11-29T01:35:14.136Z | 6.3 min |
| shard 8 | 2026-11-29T01:34:06.117Z | 8.4 min |
| shard 9 | 2026-11-29T01:37:55.702Z | 9.2 min |
| shard 10 | 2026-11-29T01:33:15.697Z | 6.7 min |
| shard 11 | 2026-11-29T01:33:24.590Z | 6.8 min |
| shard 12 | 2026-11-29T01:33:46.215Z | 7.9 min |
| shard 13 | 2026-11-29T01:33:45.291Z | 7.3 min |
| shard 14 | 2026-11-29T01:33:43.975Z | 7.1 min |
| shard 15 | 2026-11-29T01:33:20.081Z | 6.6 min |
| shard 16 | 2026-11-29T01:34:26.909Z | 8.8 min |
| repeat | 2026-11-29T01:33:47.187Z | 15.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 22 | 10.0 min | shard 1 |
| `shell.spec.ts` | 234 | 9.4 min | shard 2 |
| `admin-translations-console.spec.ts` | 52 | 8.3 min | smoke, shard 9, repeat |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.3 min | shard 4 |
| `admin-roles.spec.ts` | 34 | 7.0 min | shard 8, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 6.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 6.9 min | shard 5 |
| `admin-countries.spec.ts` | 60 | 6.8 min | smoke, shard 5, repeat |
| `admin-listings.spec.ts` | 82 | 6.7 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 11 |
| `admin-audit.spec.ts` | 54 | 6.0 min | shard 6, repeat |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 10 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 7 |
| `admin-locations.spec.ts` | 50 | 5.5 min | shard 13, repeat |
| `admin-screening.spec.ts` | 64 | 5.2 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 6 |
| `feed-screens.spec.ts` | 42 | 4.8 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 2 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 9 |
| `admin-categories-console.spec.ts` | 34 | 4.4 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 7 |
| `post-wizard-place.spec.ts` | 40 | 4.3 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 13 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.6 min | shard 13 |
| `admin-translations-governance.spec.ts` | 24 | 3.4 min | smoke, shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 3.0 min | webkit, shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 1 |
| `my-listings-ad.spec.ts` | 38 | 2.9 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 14 |
| `failure-crawl-public.spec.ts` | 26 | 2.6 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 2.6 min | shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 2.5 min | shard 5 |
| `admin-screening-reject.spec.ts` | 30 | 2.3 min | shard 14, repeat |
| `sage-bands.spec.ts` | 76 | 2.3 min | shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 2.0 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 16 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.8 min | shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 1 |
| `admin-listings-detail.spec.ts` | 12 | 1.7 min | shard 16, repeat |
| `my-listings-page.spec.ts` | 24 | 1.7 min | webkit, shard 9 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.7 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 1 |
| `phone-frame.spec.ts` | 18 | 1.5 min | shard 9 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 2 |
| `admin-services.spec.ts` | 16 | 1.3 min | shard 3, repeat |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 10 | 1.1 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 16 |
| `press.spec.ts` | 22 | 1.0 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 11 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 12 |
| `auth-reset.spec.ts` | 21 | 0.7 min | shard 1, repeat |
| `i18n-sign-in-language.spec.ts` | 12 | 0.7 min | shard 14 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 7 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 11 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 9 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 10 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 9, repeat |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.3 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 6 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `auth-signin-errors.spec.ts` | 8 | 0.2 min | shard 3, repeat |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.0 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 279.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 108.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 101.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | mobile-360 | 64.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 62.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 57.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 54.3 s |
