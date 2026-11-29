# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46234601928 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46234601928
- Commit: `066adeea0f3cfad2ba3dd3314b8bbe6be507125b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c2f643f5885e… (0 read)
- Repeat: 21 of 21 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 902 s
- Measured lane spread (DEC-375 b): mean 515 s, largest 648 s (lane 15, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-29T07:01:20.042Z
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
| `categories badHeader` (quiet) | 4 | shard 8, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 11 |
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
| smoke | 2026-11-29T06:44:33.754Z | 4.9 min |
| email | 2026-11-29T06:45:31.943Z | 0.4 min |
| webkit | 2026-11-29T06:45:49.969Z | 12.3 min |
| shard 1 | 2026-11-29T06:44:40.932Z | 7.4 min |
| shard 2 | 2026-11-29T06:45:32.440Z | 10.3 min |
| shard 3 | 2026-11-29T06:47:03.147Z | 8.4 min |
| shard 4 | 2026-11-29T06:45:26.535Z | 7.8 min |
| shard 5 | 2026-11-29T06:48:29.969Z | 7.4 min |
| shard 6 | 2026-11-29T06:45:31.493Z | 9.5 min |
| shard 7 | 2026-11-29T06:49:59.100Z | 7.9 min |
| shard 8 | 2026-11-29T06:45:01.130Z | 8.2 min |
| shard 9 | 2026-11-29T06:45:01.226Z | 8.2 min |
| shard 10 | 2026-11-29T06:45:03.480Z | 8.0 min |
| shard 11 | 2026-11-29T06:45:15.057Z | 8.2 min |
| shard 12 | 2026-11-29T06:46:19.010Z | 8.2 min |
| shard 13 | 2026-11-29T06:45:24.192Z | 9.9 min |
| shard 14 | 2026-11-29T06:45:27.601Z | 9.4 min |
| shard 15 | 2026-11-29T06:45:25.439Z | 10.8 min |
| shard 16 | 2026-11-29T06:44:51.494Z | 7.7 min |
| repeat | 2026-11-29T06:45:33.871Z | 14.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `post-wizard-where.spec.ts` | 128 | 16.4 min | shard 10, repeat |
| `failure-crawl-admin-content.spec.ts` | 22 | 10.2 min | shard 2 |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 7.7 min | webkit, shard 14 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.0 min | shard 5 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 15 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 4 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 6.6 min | shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 8 |
| `ad-page.spec.ts` | 104 | 6.2 min | webkit, shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 6 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 30 | 5.7 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 11 |
| `admin-locations.spec.ts` | 46 | 5.0 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.7 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 4.5 min | webkit, shard 13 |
| `choice-lists.spec.ts` | 96 | 4.2 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 12 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 4 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 1 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 11 |
| `failure-crawl-public.spec.ts` | 26 | 3.1 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 5 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 9 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 15 |
| `admin-guides.spec.ts` | 14 | 1.9 min | shard 6 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 9 |
| `admin-listings-detail.spec.ts` | 16 | 1.8 min | shard 7, repeat |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 3 |
| `press.spec.ts` | 22 | 1.5 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 10 | 1.5 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 13 |
| `security-headers.spec.ts` | 24 | 1.2 min | shard 10, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 6 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 2 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 1 |
| `admin-services.spec.ts` | 12 | 0.9 min | shard 6 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 4 |
| `settings.spec.ts` | 16 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 10 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 5 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 16 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 13 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 283.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 79.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 59.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 57.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 53.5 s |
