# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46640409983 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46640409983
- Commit: `c776e2ff0b56713eb558dc45207598c508a3a5f6`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-840619bb2c55… (0 read)
- Repeat: 6 of 6 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 880 s
- Measured lane spread (DEC-375 b): mean 509 s, largest 658 s (lane 1, +29 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T12:08:01.212Z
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
| `categories badHeader` (quiet) | 4 | shard 11, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 14 |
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
| smoke | 2026-12-01T11:55:20.357Z | 5.3 min |
| email | 2026-12-01T11:54:51.237Z | 0.3 min |
| webkit | 2026-12-01T11:55:41.316Z | 10.0 min |
| shard 1 | 2026-12-01T11:56:01.704Z | 11.0 min |
| shard 2 | 2026-12-01T11:55:47.095Z | 9.0 min |
| shard 3 | 2026-12-01T11:55:53.480Z | 9.6 min |
| shard 4 | 2026-12-01T11:55:05.744Z | 8.2 min |
| shard 5 | 2026-12-01T11:58:33.162Z | 7.1 min |
| shard 6 | 2026-12-01T11:57:15.419Z | 7.3 min |
| shard 7 | 2026-12-01T11:55:20.979Z | 8.2 min |
| shard 8 | 2026-12-01T11:54:41.346Z | 7.4 min |
| shard 9 | 2026-12-01T11:54:38.518Z | 8.2 min |
| shard 10 | 2026-12-01T11:55:27.045Z | 7.3 min |
| shard 11 | 2026-12-01T11:55:16.421Z | 8.1 min |
| shard 12 | 2026-12-01T11:57:14.724Z | 8.8 min |
| shard 13 | 2026-12-01T11:55:04.305Z | 8.6 min |
| shard 14 | 2026-12-01T11:55:21.933Z | 10.0 min |
| shard 15 | 2026-12-01T11:56:35.039Z | 8.4 min |
| shard 16 | 2026-12-01T11:55:00.530Z | 8.6 min |
| repeat | 2026-12-01T11:55:07.520Z | 7.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.7 min | shard 1 |
| `admin-shell.spec.ts` | 84 | 8.9 min | shard 8, repeat |
| `import-security.spec.ts` | 36 | 8.3 min | shard 14 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.6 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.1 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 5 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 8 |
| `admin-locations.spec.ts` | 46 | 6.2 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 5.5 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 30 | 5.5 min | shard 10 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 4 |
| `admin-categories-console.spec.ts` | 34 | 5.2 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 3 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 1 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 14 |
| `admin-translations-governance.spec.ts` | 24 | 4.1 min | smoke, shard 2 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 12 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.8 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.8 min | shard 2 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 3.0 min | smoke, shard 5 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 16 |
| `failure-crawl-public.spec.ts` | 28 | 2.8 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 15 |
| `legal-certify.spec.ts` | 48 | 2.1 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 6 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 6 |
| `press.spec.ts` | 22 | 1.4 min | shard 1 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 16 |
| `one-line-slots-admin.spec.ts` | 10 | 1.2 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 2 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 12 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 12 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 10 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.7 min | shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 7 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 11 |
| `settings.spec.ts` | 16 | 0.7 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 2 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 3 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 291.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 111.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 101.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 85.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.2 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 58.9 s |
