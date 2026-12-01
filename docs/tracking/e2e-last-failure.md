# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46552214329 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46552214329
- Commit: `9c1d67ec3e9cdb312c5524f2e110278970bfc87c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-099fdfc9b5b8… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 503 s, largest 701 s (lane 1, +39 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T01:44:15.954Z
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
| `categories badHeader` (quiet) | 4 | shard 10, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 14 |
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
| smoke | 2026-12-01T01:31:19.842Z | 5.9 min |
| email | 2026-12-01T01:31:00.615Z | 0.4 min |
| webkit | 2026-12-01T01:30:50.349Z | 11.1 min |
| shard 1 | 2026-12-01T01:31:32.706Z | 11.7 min |
| shard 2 | 2026-12-01T01:33:32.216Z | 8.5 min |
| shard 3 | 2026-12-01T01:31:11.472Z | 7.8 min |
| shard 4 | 2026-12-01T01:30:52.082Z | 7.8 min |
| shard 5 | 2026-12-01T01:31:02.939Z | 7.6 min |
| shard 6 | 2026-12-01T01:31:37.437Z | 8.5 min |
| shard 7 | 2026-12-01T01:32:28.638Z | 7.1 min |
| shard 8 | 2026-12-01T01:31:09.113Z | 6.9 min |
| shard 9 | 2026-12-01T01:31:15.167Z | 9.5 min |
| shard 10 | 2026-12-01T01:31:38.356Z | 9.8 min |
| shard 11 | 2026-12-01T01:31:07.863Z | 6.8 min |
| shard 12 | 2026-12-01T01:31:10.652Z | 7.6 min |
| shard 13 | 2026-12-01T01:31:04.074Z | 7.5 min |
| shard 14 | 2026-12-01T01:31:29.415Z | 8.6 min |
| shard 15 | 2026-12-01T01:30:59.610Z | 9.0 min |
| shard 16 | 2026-12-01T01:31:17.893Z | 9.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 11.6 min | shard 1 |
| `shell.spec.ts` | 234 | 9.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.7 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.3 min | smoke, shard 10 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.2 min | webkit, shard 9 |
| `admin-roles.spec.ts` | 30 | 6.4 min | shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 7 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 5.6 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.2 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.0 min | shard 10 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 14 |
| `admin-translations-governance.spec.ts` | 24 | 4.3 min | smoke, shard 1 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 5 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 7 |
| `failure-crawl-public.spec.ts` | 28 | 3.3 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 8 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 11 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 7 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 11 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 5 |
| `legal-certify.spec.ts` | 48 | 2.0 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 7 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 14 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 1 |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 6 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 3 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 6 |
| `press.spec.ts` | 22 | 1.0 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 1 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `admin-services.spec.ts` | 12 | 0.8 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 5 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 14 |
| `settings.spec.ts` | 16 | 0.7 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 5 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 3 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 9 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 11 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 4 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `staff-gate.spec.ts` | 6 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 285.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 80.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.0 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 59.9 s |
