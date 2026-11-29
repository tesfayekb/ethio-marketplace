# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46213398614 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46213398614
- Commit: `794dcbd04d2abb24c3e8d816c3efc4a392d8a6fa`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-be169112cdac… (0 read)
- Repeat: 32 of 1542 tests repeated — specs directly changed 6/24, importers of a changed helper 1/105; budget 855 s
- Measured lane spread (DEC-375 b): mean 490 s, largest 610 s (lane 1, +24 %); within the 25 % limit
- Written (UTC): 2026-11-29T02:15:16.980Z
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
| `categories badHeader` (quiet) | 4 | shard 9, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 14 |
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

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-29T02:00:17.683Z | 5.4 min |
| email | 2026-11-29T02:09:03.882Z | 0.3 min |
| webkit | 2026-11-29T01:59:41.474Z | 10.7 min |
| shard 1 | 2026-11-29T01:59:30.810Z | 10.2 min |
| shard 2 | 2026-11-29T01:59:58.098Z | 8.2 min |
| shard 3 | 2026-11-29T01:59:36.205Z | 7.5 min |
| shard 4 | 2026-11-29T02:00:35.606Z | 7.7 min |
| shard 5 | 2026-11-29T01:59:31.031Z | 8.5 min |
| shard 6 | 2026-11-29T02:00:19.231Z | 9.7 min |
| shard 7 | 2026-11-29T02:02:13.263Z | 7.6 min |
| shard 8 | 2026-11-29T01:59:32.315Z | 7.6 min |
| shard 9 | 2026-11-29T02:00:13.944Z | 8.4 min |
| shard 10 | 2026-11-29T02:00:13.227Z | 8.5 min |
| shard 11 | 2026-11-29T02:00:57.299Z | 6.7 min |
| shard 12 | 2026-11-29T01:59:56.701Z | 7.7 min |
| shard 13 | 2026-11-29T01:59:59.494Z | 7.0 min |
| shard 14 | 2026-11-29T01:59:43.084Z | 7.7 min |
| shard 15 | 2026-11-29T02:00:21.951Z | 9.4 min |
| shard 16 | 2026-11-29T02:00:17.429Z | 8.4 min |
| repeat | 2026-11-29T02:01:48.197Z | 12.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-categories-console.spec.ts` | 102 | 14.0 min | shard 16, repeat |
| `failure-crawl-admin-content.spec.ts` | 22 | 10.0 min | shard 1 |
| `shell.spec.ts` | 234 | 9.3 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 6 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.3 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 9 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 6.9 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.5 min | webkit, shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 4 |
| `admin-audit.spec.ts` | 54 | 5.8 min | shard 5, repeat |
| `post-wizard-specs.spec.ts` | 82 | 5.6 min | shard 15 |
| `admin-roles.spec.ts` | 30 | 5.6 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 5.5 min | webkit, shard 7 |
| `admin-screening.spec.ts` | 64 | 5.4 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 6 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 5.1 min | webkit, shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 14 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 16 |
| `import-security.spec.ts` | 36 | 4.5 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 10 |
| `admin-translations-governance.spec.ts` | 24 | 4.1 min | smoke, shard 4 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 3.3 min | smoke, shard 3 |
| `my-listings-ad.spec.ts` | 38 | 3.2 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 2 |
| `failure-crawl-public.spec.ts` | 26 | 2.8 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 7 |
| `admin-countries.spec.ts` | 24 | 2.8 min | smoke, shard 10, repeat |
| `choice-lists.spec.ts` | 96 | 2.7 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 11 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.8 min | shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 14 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.5 min | smoke, webkit, shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 1.4 min | shard 11 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 6 |
| `press.spec.ts` | 22 | 1.3 min | shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 12 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 16 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `settings.spec.ts` | 16 | 0.9 min | shard 4 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 2 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.7 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 1 |
| `house-style.spec.ts` | 18 | 0.6 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 16 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 11 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 8 |
| `admin-ai-calls.spec.ts` | 6 | 0.3 min | shard 3, repeat |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 11 |
| `auth-reset.spec.ts` | 9 | 0.3 min | shard 14, repeat |
| `auth-signin-errors.spec.ts` | 8 | 0.3 min | shard 4, repeat |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 5 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 12 | 0.0 min | shard 8, repeat |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 278.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 123.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 107.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 66.0 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | mobile-360 | 64.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 58.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 57.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 56.2 s |
