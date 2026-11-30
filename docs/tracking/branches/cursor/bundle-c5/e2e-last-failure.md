# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46526045270 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46526045270
- Commit: `064152d3e8cbe067aa563a628023c26884d70a09`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-806cdd89296f… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 505 s, largest 663 s (lane 1, +31 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T22:37:37.705Z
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
| `categories badHeader` (quiet) | 4 | shard 10, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 16 |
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

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T22:24:35.049Z | 5.3 min |
| email | 2026-11-30T22:24:09.610Z | 0.3 min |
| webkit | 2026-11-30T22:24:30.174Z | 12.1 min |
| shard 1 | 2026-11-30T22:24:09.594Z | 11.1 min |
| shard 2 | 2026-11-30T22:23:53.370Z | 8.1 min |
| shard 3 | 2026-11-30T22:26:22.643Z | 8.2 min |
| shard 4 | 2026-11-30T22:24:31.265Z | 6.8 min |
| shard 5 | 2026-11-30T22:24:56.795Z | 9.5 min |
| shard 6 | 2026-11-30T22:24:24.472Z | 7.4 min |
| shard 7 | 2026-11-30T22:24:02.831Z | 8.2 min |
| shard 8 | 2026-11-30T22:24:24.752Z | 9.0 min |
| shard 9 | 2026-11-30T22:26:56.462Z | 9.0 min |
| shard 10 | 2026-11-30T22:23:53.835Z | 7.9 min |
| shard 11 | 2026-11-30T22:24:31.221Z | 8.4 min |
| shard 12 | 2026-11-30T22:24:55.306Z | 9.8 min |
| shard 13 | 2026-11-30T22:24:19.978Z | 8.4 min |
| shard 14 | 2026-11-30T22:26:29.989Z | 7.4 min |
| shard 15 | 2026-11-30T22:23:57.675Z | 7.9 min |
| shard 16 | 2026-11-30T22:24:33.087Z | 7.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 10.7 min | shard 1 |
| `shell.spec.ts` | 234 | 9.1 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.6 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.5 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 7.4 min | webkit, shard 12 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.0 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 4 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 6 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 5 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.6 min | shard 8 |
| `admin-roles.spec.ts` | 30 | 5.6 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 10 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 12 |
| `legal-admin.spec.ts` | 48 | 4.3 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 14 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 3 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 10 |
| `admin-translations-governance.spec.ts` | 24 | 4.0 min | smoke, shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 13 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 4 |
| `legal-certify.spec.ts` | 48 | 2.8 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 10 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 2 |
| `admin-attributes-import.spec.ts` | 40 | 2.7 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 16 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 15 |
| `posting-routes.spec.ts` | 80 | 2.1 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.8 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 6 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 1 |
| `press.spec.ts` | 22 | 1.3 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 10 | 1.2 min | shard 7 |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 8 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 3 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 4 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 6 |
| `settings.spec.ts` | 16 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 13 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 4 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 2 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 5 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 2 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 286.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 100.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 69.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 68.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 67.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 61.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.2 s |
