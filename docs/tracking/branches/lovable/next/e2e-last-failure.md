# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46530498584 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46530498584
- Commit: `ba0acfb308a19e0641a68eccec0a3392d328804c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-deb2626829e8… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 513 s, largest 668 s (lane 1, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T23:10:37.580Z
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
| `categories badHeader` (quiet) | 4 | shard 9, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 16 |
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
| smoke | 2026-11-30T22:57:31.414Z | 4.9 min |
| email | 2026-11-30T22:57:45.049Z | 0.3 min |
| webkit | 2026-11-30T22:57:14.841Z | 10.7 min |
| shard 1 | 2026-11-30T22:56:25.482Z | 11.1 min |
| shard 2 | 2026-11-30T23:00:29.482Z | 9.1 min |
| shard 3 | 2026-11-30T22:56:18.806Z | 7.5 min |
| shard 4 | 2026-11-30T22:57:32.865Z | 7.5 min |
| shard 5 | 2026-11-30T22:59:17.001Z | 7.7 min |
| shard 6 | 2026-11-30T22:59:14.335Z | 7.7 min |
| shard 7 | 2026-11-30T22:57:53.019Z | 7.5 min |
| shard 8 | 2026-11-30T22:56:43.253Z | 8.5 min |
| shard 9 | 2026-11-30T22:58:14.172Z | 8.9 min |
| shard 10 | 2026-11-30T22:57:58.265Z | 9.3 min |
| shard 11 | 2026-11-30T22:58:50.404Z | 9.4 min |
| shard 12 | 2026-11-30T22:59:52.594Z | 7.7 min |
| shard 13 | 2026-11-30T22:58:04.939Z | 7.2 min |
| shard 14 | 2026-11-30T22:57:16.545Z | 10.1 min |
| shard 15 | 2026-11-30T22:57:56.882Z | 9.7 min |
| shard 16 | 2026-11-30T22:57:20.454Z | 7.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 10.7 min | shard 1 |
| `shell.spec.ts` | 234 | 9.3 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.3 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.0 min | shard 6 |
| `admin-roles.spec.ts` | 30 | 6.7 min | shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 8 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 15 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 9 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 10 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.8 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 7 |
| `ad-page.spec.ts` | 104 | 5.6 min | webkit, shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.4 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 6 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 5 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 9 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 2 |
| `legal-certify.spec.ts` | 48 | 3.4 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 12 |
| `failure-crawl-public.spec.ts` | 28 | 3.2 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 4 |
| `sage-bands.spec.ts` | 76 | 2.3 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 6 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 3 |
| `one-line-slots-admin.spec.ts` | 10 | 1.4 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 10 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 2 |
| `press.spec.ts` | 22 | 1.2 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 16 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 1 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 11 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 2 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 16 |
| `settings.spec.ts` | 16 | 0.5 min | shard 4 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 16 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 281.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 59.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 59.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 56.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 53.0 s |
