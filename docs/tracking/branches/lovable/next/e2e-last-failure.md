# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46543500114 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46543500114
- Commit: `b4d4e149741fc3de882931eac76bbfcf6f95b6fb`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b051503a946… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 500 s, largest 677 s (lane 1, +35 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T00:30:21.112Z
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
| `categories badHeader` (quiet) | 4 | shard 7, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 14 |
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

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T00:18:41.789Z | 5.8 min |
| email | 2026-12-01T00:19:52.153Z | 0.3 min |
| webkit | 2026-12-01T00:17:51.805Z | 10.5 min |
| shard 1 | 2026-12-01T00:18:09.201Z | 11.3 min |
| shard 2 | 2026-12-01T00:18:41.840Z | 9.4 min |
| shard 3 | 2026-12-01T00:18:26.820Z | 8.5 min |
| shard 4 | 2026-12-01T00:18:12.727Z | 8.1 min |
| shard 5 | 2026-12-01T00:19:06.640Z | 8.2 min |
| shard 6 | 2026-12-01T00:18:39.892Z | 9.3 min |
| shard 7 | 2026-12-01T00:18:28.238Z | 8.6 min |
| shard 8 | 2026-12-01T00:17:57.130Z | 7.0 min |
| shard 9 | 2026-12-01T00:18:19.512Z | 8.2 min |
| shard 10 | 2026-12-01T00:17:50.275Z | 8.2 min |
| shard 11 | 2026-12-01T00:17:57.470Z | 7.7 min |
| shard 12 | 2026-12-01T00:19:52.091Z | 8.0 min |
| shard 13 | 2026-12-01T00:18:27.092Z | 8.1 min |
| shard 14 | 2026-12-01T00:21:30.736Z | 7.2 min |
| shard 15 | 2026-12-01T00:17:59.997Z | 7.8 min |
| shard 16 | 2026-12-01T00:18:17.749Z | 7.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 11.0 min | shard 1 |
| `shell.spec.ts` | 234 | 10.6 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 12 |
| `admin-roles.spec.ts` | 30 | 6.8 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 7 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 16 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 4.8 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 11 |
| `admin-translations-governance.spec.ts` | 24 | 4.2 min | smoke, shard 3 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 10 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 16 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 3.9 min | webkit, shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 2 |
| `legal-certify.spec.ts` | 48 | 3.0 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 2.9 min | shard 9 |
| `failure-crawl-public.spec.ts` | 28 | 2.9 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 8 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 1.5 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 13 |
| `press.spec.ts` | 22 | 1.3 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 10 | 1.2 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 2 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 12 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 15 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 1 |
| `settings.spec.ts` | 16 | 0.8 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 11 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 6 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 291.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 81.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 61.0 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 59.9 s |
