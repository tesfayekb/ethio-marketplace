# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46768052854 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46768052854
- Commit: `b30f21a67d1175e8cdcd069a191098fd2245399a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ca5619c9c34a… (0 read)
- Repeat: 46 of 398 tests repeated — specs directly changed 6/15, importers of a changed helper 0/0; budget 957 s
- Measured lane spread (DEC-375 b): mean 510 s, largest 642 s (lane 12, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T23:35:22.342Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 8 | shard 11, shard 15, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 11, shard 15, repeat |
| `categories badHeader` (quiet) | 4 | shard 15, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 15, shard 16 |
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

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T23:19:14.398Z | 5.1 min |
| email | 2026-12-01T23:21:27.682Z | 0.3 min |
| webkit | 2026-12-01T23:19:24.789Z | 11.5 min |
| shard 1 | 2026-12-01T23:23:21.825Z | 7.9 min |
| shard 2 | 2026-12-01T23:20:10.390Z | 9.0 min |
| shard 3 | 2026-12-01T23:23:39.698Z | 7.6 min |
| shard 4 | 2026-12-01T23:20:27.975Z | 7.6 min |
| shard 5 | 2026-12-01T23:19:20.582Z | 8.2 min |
| shard 6 | 2026-12-01T23:23:06.336Z | 7.5 min |
| shard 7 | 2026-12-01T23:20:03.131Z | 7.9 min |
| shard 8 | 2026-12-01T23:20:07.920Z | 9.3 min |
| shard 9 | 2026-12-01T23:20:20.004Z | 9.5 min |
| shard 10 | 2026-12-01T23:20:06.467Z | 10.2 min |
| shard 11 | 2026-12-01T23:21:36.616Z | 7.8 min |
| shard 12 | 2026-12-01T23:20:09.110Z | 10.7 min |
| shard 13 | 2026-12-01T23:20:00.231Z | 9.2 min |
| shard 14 | 2026-12-01T23:25:34.427Z | 8.5 min |
| shard 15 | 2026-12-01T23:23:17.171Z | 7.6 min |
| shard 16 | 2026-12-01T23:25:02.649Z | 7.5 min |
| repeat | 2026-12-01T23:19:56.445Z | 13.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 108 | 11.7 min | shard 8, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 8 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.0 min | shard 10 |
| `dialogs.spec.ts` | 36 | 6.7 min | webkit, shard 12 |
| `admin-roles.spec.ts` | 30 | 6.6 min | shard 9 |
| `admin-attributes-library.spec.ts` | 50 | 6.5 min | shard 5, repeat |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 7 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 9 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 50 | 5.2 min | shard 14, repeat |
| `admin-attributes-import.spec.ts` | 120 | 5.2 min | shard 11, repeat |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 15 |
| `admin-categories-lifecycle.spec.ts` | 56 | 5.0 min | shard 16, repeat |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 13 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.4 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 10 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.4 min | shard 12 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 14 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 13 |
| `posting-routes.spec.ts` | 84 | 4.2 min | shard 10, repeat |
| `post-wizard-pricing.spec.ts` | 52 | 4.1 min | shard 2 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 16 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 5 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 2 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 5 |
| `failure-crawl-public.spec.ts` | 28 | 2.9 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 11 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 6 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 2.1 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 7 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 11 |
| `sage-tiers.spec.ts` | 52 | 1.4 min | webkit, shard 1 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `press.spec.ts` | 22 | 1.1 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 3 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 13 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 9 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 4 |
| `settings.spec.ts` | 16 | 0.8 min | shard 2 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 10 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 3 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 11 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 284.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 85.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 69.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 59.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 59.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 58.1 s |
