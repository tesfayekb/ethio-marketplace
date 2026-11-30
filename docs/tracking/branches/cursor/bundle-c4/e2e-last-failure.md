# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46417432924 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46417432924
- Commit: `91db7581e554576c4ba0326fabb70a56cfeab145`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8e49e1821ac1… (0 read)
- Repeat: 33 of 33 tests repeated — specs directly changed 5/5, importers of a changed helper 0/0; budget 958 s
- Measured lane spread (DEC-375 b): mean 520 s, largest 729 s (lane 1, +40 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T12:49:02.959Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 15, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 15, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 16 |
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

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T12:34:13.855Z | 5.7 min |
| email | 2026-11-30T12:34:44.146Z | 0.4 min |
| webkit | 2026-11-30T12:35:37.284Z | 10.6 min |
| shard 1 | 2026-11-30T12:34:56.631Z | 12.1 min |
| shard 2 | 2026-11-30T12:34:16.913Z | 9.3 min |
| shard 3 | 2026-11-30T12:38:18.693Z | 7.6 min |
| shard 4 | 2026-11-30T12:37:26.674Z | 9.1 min |
| shard 5 | 2026-11-30T12:36:47.441Z | 8.0 min |
| shard 6 | 2026-11-30T12:36:30.992Z | 7.5 min |
| shard 7 | 2026-11-30T12:38:30.328Z | 9.4 min |
| shard 8 | 2026-11-30T12:35:15.081Z | 10.2 min |
| shard 9 | 2026-11-30T12:33:49.169Z | 7.3 min |
| shard 10 | 2026-11-30T12:35:45.563Z | 8.8 min |
| shard 11 | 2026-11-30T12:34:30.528Z | 7.2 min |
| shard 12 | 2026-11-30T12:34:27.096Z | 9.9 min |
| shard 13 | 2026-11-30T12:36:08.732Z | 6.8 min |
| shard 14 | 2026-11-30T12:33:44.824Z | 8.2 min |
| shard 15 | 2026-11-30T12:39:02.967Z | 9.2 min |
| shard 16 | 2026-11-30T12:34:15.267Z | 8.0 min |
| repeat | 2026-11-30T12:35:35.078Z | 11.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 11.8 min | shard 1 |
| `shell.spec.ts` | 234 | 9.4 min | shard 2 |
| `mfa-stepup.spec.ts` | 84 | 9.2 min | webkit, shard 6, repeat |
| `admin-listings.spec.ts` | 82 | 8.4 min | webkit, shard 8 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.3 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.1 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 5 |
| `admin-screening.spec.ts` | 64 | 6.8 min | webkit, shard 10 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 6.0 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 30 | 5.7 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.5 min | shard 15 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 1 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.3 min | shard 16 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 11 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 8 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 3 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 13 |
| `failure-crawl-public.spec.ts` | 26 | 3.1 min | shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 3.0 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 36 | 2.6 min | shard 7, repeat |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 2 |
| `admin-guides.spec.ts` | 14 | 2.4 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.4 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 8 |
| `admin-services.spec.ts` | 36 | 2.1 min | shard 4, repeat |
| `legal-certify.spec.ts` | 48 | 2.1 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 4 |
| `i18n-bundle.spec.ts` | 18 | 1.8 min | smoke, shard 12, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 8 |
| `phone-frame.spec.ts` | 18 | 1.6 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 1 |
| `one-line-slots-admin.spec.ts` | 10 | 1.4 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.3 min | webkit, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 12 |
| `one-line-slots.spec.ts` | 30 | 1.1 min | shard 13, repeat |
| `house-style.spec.ts` | 18 | 1.0 min | shard 15 |
| `press.spec.ts` | 22 | 1.0 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 12 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 2 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.7 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 4 |
| `settings.spec.ts` | 16 | 0.6 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 11 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 16 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.3 min | shard 3 |
| `my-listings-doors.spec.ts` | 28 | 0.3 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 278.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 85.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 65.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 57.0 s |
