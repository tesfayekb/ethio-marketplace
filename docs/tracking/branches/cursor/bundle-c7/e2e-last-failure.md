# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46576666797 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46576666797
- Commit: `29923021de8ed92f8a847f80ef9dfbc2911a09f2`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-7ede996a2b56… (0 read)
- Repeat: 36 of 36 tests repeated — specs directly changed 4/4, importers of a changed helper 0/0; budget 951 s
- Measured lane spread (DEC-375 b): mean 482 s, largest 576 s (lane 4, +20 %); within the 25 % limit
- Written (UTC): 2026-12-01T04:54:37.247Z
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
| `categories badHeader` (quiet) | 4 | shard 6, shard 10 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 10 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 15 |
| `categories file too large` (quiet) | 2 | shard 6 |
| `categories nulByte` (quiet) | 2 | shard 6 |
| `categories unknownColumn` (quiet) | 2 | shard 6 |
| `countries badHeader` (quiet) | 2 | shard 6 |
| `countries nulByte` (quiet) | 2 | shard 6 |
| `countries tooManyRows` (quiet) | 2 | shard 6 |
| `countries unknownColumn` (quiet) | 2 | shard 6 |
| `countries wrongFile` (quiet) | 2 | shard 6 |
| `definitions nulByte` (quiet) | 2 | shard 6 |
| `definitions tooManyRows` (quiet) | 2 | shard 6 |
| `definitions unknownColumn` (quiet) | 2 | shard 6 |
| `links unknownColumn` (quiet) | 2 | shard 6 |
| `locations badHeader` (quiet) | 2 | shard 6 |
| `locations file too large` (quiet) | 2 | shard 6 |
| `locations nulByte` (quiet) | 2 | shard 6 |
| `locations unknownColumn` (quiet) | 2 | shard 6 |
| `locations wrongFile` (quiet) | 2 | shard 6 |
| `strings badHeader` (quiet) | 2 | shard 6 |
| `strings emptyFile` (quiet) | 2 | shard 6 |
| `strings nulByte` (quiet) | 2 | shard 6 |
| `strings tooManyRows` (quiet) | 2 | shard 6 |
| `strings unknownColumn` (quiet) | 2 | shard 6 |
| `strings wrongFile` (quiet) | 2 | shard 6 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T04:38:08.504Z | 4.6 min |
| email | 2026-12-01T04:38:25.516Z | 0.4 min |
| webkit | 2026-12-01T04:38:28.822Z | 12.7 min |
| shard 1 | 2026-12-01T04:38:33.007Z | 4.9 min |
| shard 2 | 2026-12-01T04:38:04.905Z | 9.5 min |
| shard 3 | 2026-12-01T04:42:30.638Z | 7.4 min |
| shard 4 | 2026-12-01T04:38:20.693Z | 9.6 min |
| shard 5 | 2026-12-01T04:39:32.627Z | 8.4 min |
| shard 6 | 2026-12-01T04:38:09.945Z | 6.8 min |
| shard 7 | 2026-12-01T04:38:40.044Z | 9.2 min |
| shard 8 | 2026-12-01T04:37:53.235Z | 8.8 min |
| shard 9 | 2026-12-01T04:37:47.920Z | 7.5 min |
| shard 10 | 2026-12-01T04:37:59.047Z | 8.0 min |
| shard 11 | 2026-12-01T04:39:13.553Z | 7.4 min |
| shard 12 | 2026-12-01T04:38:02.611Z | 7.4 min |
| shard 13 | 2026-12-01T04:38:17.679Z | 8.1 min |
| shard 14 | 2026-12-01T04:38:29.044Z | 8.2 min |
| shard 15 | 2026-12-01T04:40:55.537Z | 9.4 min |
| shard 16 | 2026-12-01T04:38:14.326Z | 7.9 min |
| repeat | 2026-12-01T04:39:22.799Z | 14.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.8 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.3 min | shard 7 |
| `sage-tiers.spec.ts` | 208 | 8.2 min | webkit, shard 1, repeat |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 6.9 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 6.7 min | webkit, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 8 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.8 min | shard 15 |
| `admin-roles.spec.ts` | 30 | 5.5 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 16 |
| `one-line-slots-admin.spec.ts` | 40 | 5.4 min | shard 16, repeat |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 14 |
| `admin-monetisation.spec.ts` | 34 | 4.5 min | smoke, shard 15 |
| `ad-page.spec.ts` | 104 | 4.4 min | webkit, shard 5 |
| `post-wizard-place.spec.ts` | 40 | 4.3 min | shard 16 |
| `import-security.spec.ts` | 36 | 4.2 min | shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.1 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 12 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 7 |
| `house-style.spec.ts` | 72 | 3.9 min | shard 6, repeat |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 6 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.8 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 11 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 1 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 3 |
| `failure-crawl-public.spec.ts` | 28 | 2.8 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 11 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 4 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 12 |
| `legal-certify.spec.ts` | 48 | 2.1 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `press.spec.ts` | 22 | 1.7 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 13 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 14 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 11 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 12 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 1 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 11 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.6 min | shard 5 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 7 |
| `settings.spec.ts` | 16 | 0.6 min | shard 12 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 10 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `legal-doors.spec.ts` | 34 | 0.5 min | smoke, shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 11 |
| `dark-cards.spec.ts` | 16 | 0.5 min | shard 13, repeat |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 11 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 15 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 282.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 100.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 58.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 58.1 s |
