# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46349327808 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46349327808
- Commit: `fd7f659e83ef5811831fcf78b79cb6b66918454e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-1c35dde327c9… (0 read)
- Repeat: 58 of 1031 tests repeated — specs directly changed 3/5, importers of a changed helper 1/58; budget 894 s
- Measured lane spread (DEC-375 b): mean 525 s, largest 652 s (lane 7, +24 %); within the 25 % limit
- Written (UTC): 2026-11-30T04:06:55.330Z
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
| `categories badHeader` (quiet) | 8 | shard 13, shard 15, repeat |
| `categories wrongFile` (quiet) | 8 | shard 13, shard 15, repeat |
| `definitions badHeader` (quiet) | 4 | shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 15 |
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

Quiet (allowlisted): categories badHeader ×8 · categories wrongFile ×8 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T03:52:24.757Z | 4.7 min |
| email | 2026-11-30T03:52:36.935Z | 0.4 min |
| webkit | 2026-11-30T03:52:13.935Z | 10.3 min |
| shard 1 | 2026-11-30T03:52:30.309Z | 7.5 min |
| shard 2 | 2026-11-30T03:54:32.132Z | 9.8 min |
| shard 3 | 2026-11-30T03:52:25.225Z | 8.5 min |
| shard 4 | 2026-11-30T03:53:11.923Z | 8.9 min |
| shard 5 | 2026-11-30T03:57:01.556Z | 8.9 min |
| shard 6 | 2026-11-30T03:53:10.448Z | 8.2 min |
| shard 7 | 2026-11-30T03:53:10.292Z | 10.9 min |
| shard 8 | 2026-11-30T03:53:01.870Z | 10.2 min |
| shard 9 | 2026-11-30T03:53:13.981Z | 10.0 min |
| shard 10 | 2026-11-30T03:52:49.594Z | 7.9 min |
| shard 11 | 2026-11-30T03:54:18.479Z | 7.8 min |
| shard 12 | 2026-11-30T03:53:03.820Z | 9.6 min |
| shard 13 | 2026-11-30T03:52:58.745Z | 8.1 min |
| shard 14 | 2026-11-30T03:52:42.015Z | 6.7 min |
| shard 15 | 2026-11-30T03:55:08.087Z | 9.0 min |
| shard 16 | 2026-11-30T03:52:13.785Z | 7.9 min |
| repeat | 2026-11-30T03:52:52.609Z | 12.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-categories-lifecycle.spec.ts` | 156 | 12.2 min | shard 13, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.5 min | shard 2 |
| `admin-attributes-library.spec.ts` | 42 | 7.9 min | shard 7 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.7 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.3 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 6 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 9 |
| `admin-roles.spec.ts` | 30 | 6.5 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.4 min | shard 8 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 12 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 10 |
| `legal-certify.spec.ts` | 144 | 6.0 min | shard 11, repeat |
| `import-security.spec.ts` | 36 | 5.9 min | shard 15 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 4 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 11 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 4.1 min | webkit, shard 3 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 9 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 5 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 3 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 2 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 6 |
| `failure-crawl-public.spec.ts` | 26 | 2.8 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 2.7 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 5 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 2.3 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 12 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 10 |
| `phone-frame.spec.ts` | 18 | 1.5 min | shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 15 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 14 |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 10 | 1.2 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 8 |
| `press.spec.ts` | 22 | 1.0 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 9 |
| `settings.spec.ts` | 16 | 0.8 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 12 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 0.6 min | shard 16 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 9 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 14 |
| `door-refusals.spec.ts` | 42 | 0.4 min | shard 3, repeat |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 2 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 8, repeat |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 281.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 58.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 57.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 56.3 s |
| `import-security.spec.ts` › @private-identity IG-3 categories: a changed file cannot be committed and previews are rate limited | desktop-1280 | 53.2 s |
