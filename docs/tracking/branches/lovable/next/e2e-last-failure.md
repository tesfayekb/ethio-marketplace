# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46687216518 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46687216518
- Commit: `b78814dbc2db343e080a51818d28c6a188191af2`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-2a3582e4a51e… (0 read)
- Repeat: 35 of 282 tests repeated — specs directly changed 4/9, importers of a changed helper 0/0; budget 967 s
- Measured lane spread (DEC-375 b): mean 499 s, largest 655 s (lane 1, +31 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T16:40:44.507Z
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
| `categories badHeader` (quiet) | 4 | shard 2, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 11 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T16:11:05.078Z | 4.9 min |
| email | 2026-12-01T16:11:32.458Z | 0.3 min |
| webkit | 2026-12-01T16:28:58.917Z | 10.9 min |
| shard 1 | 2026-12-01T16:11:18.749Z | 10.9 min |
| shard 2 | 2026-12-01T16:11:05.315Z | 8.8 min |
| shard 3 | 2026-12-01T16:11:10.032Z | 7.2 min |
| shard 4 | 2026-12-01T16:11:00.658Z | 9.1 min |
| shard 5 | 2026-12-01T16:15:31.777Z | 8.3 min |
| shard 6 | 2026-12-01T16:12:28.564Z | 8.3 min |
| shard 7 | 2026-12-01T16:16:39.950Z | 8.1 min |
| shard 8 | 2026-12-01T16:16:47.471Z | 6.7 min |
| shard 9 | 2026-12-01T16:12:21.935Z | 7.6 min |
| shard 10 | 2026-12-01T16:11:15.364Z | 9.3 min |
| shard 11 | 2026-12-01T16:11:07.449Z | 7.3 min |
| shard 12 | 2026-12-01T16:11:47.423Z | 9.9 min |
| shard 13 | 2026-12-01T16:10:41.832Z | 8.5 min |
| shard 14 | 2026-12-01T16:11:04.656Z | 7.5 min |
| shard 15 | 2026-12-01T16:12:44.776Z | 8.4 min |
| shard 16 | 2026-12-01T16:15:42.937Z | 7.2 min |
| repeat | 2026-12-01T16:10:57.106Z | 16.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-links.spec.ts` | 102 | 12.8 min | shard 10, repeat |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `admin-categories-console.spec.ts` | 58 | 9.2 min | shard 9, repeat |
| `admin-categories-lifecycle.spec.ts` | 96 | 8.0 min | shard 2, repeat |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.5 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.0 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 6 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 30 | 6.4 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 5 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 8 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 13 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 6 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.2 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 1 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.1 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 15 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.9 min | shard 14 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 16 |
| `admin-translations-governance.spec.ts` | 24 | 3.7 min | smoke, shard 3 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 12 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 11 |
| `failure-crawl-public.spec.ts` | 28 | 3.2 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 2.8 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 14 |
| `posting-routes.spec.ts` | 84 | 2.6 min | shard 7, repeat |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 2.5 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 6 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 8 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.3 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 5 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 2 |
| `one-line-slots-admin.spec.ts` | 10 | 1.5 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 1.5 min | shard 2 |
| `press.spec.ts` | 22 | 1.2 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 8 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 4 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 12 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 7 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `settings.spec.ts` | 16 | 0.6 min | shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 12 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `rbac.spec.ts` | 6 | 0.2 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 287.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 110.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.7 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | mobile-360 | 64.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 60.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 58.1 s |
