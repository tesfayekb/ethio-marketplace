# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47017133445 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47017133445
- Commit: `6b459c40496c3b2687254d6748389d869a54999c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-044dfe29deee… (0 read)
- Repeat: 20 of 20 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 921 s
- Measured lane spread (DEC-375 b): mean 496 s, largest 571 s (lane 11, +15 %); within the 25 % limit
- Written (UTC): 2026-12-03T02:27:40.172Z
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
| `categories badHeader` (quiet) | 4 | shard 5, shard 8 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 8 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 15 |
| `categories file too large` (quiet) | 2 | shard 8 |
| `categories nulByte` (quiet) | 2 | shard 8 |
| `categories unknownColumn` (quiet) | 2 | shard 8 |
| `countries badHeader` (quiet) | 2 | shard 8 |
| `countries nulByte` (quiet) | 2 | shard 8 |
| `countries tooManyRows` (quiet) | 2 | shard 8 |
| `countries unknownColumn` (quiet) | 2 | shard 8 |
| `countries wrongFile` (quiet) | 2 | shard 8 |
| `definitions nulByte` (quiet) | 2 | shard 8 |
| `definitions tooManyRows` (quiet) | 2 | shard 8 |
| `definitions unknownColumn` (quiet) | 2 | shard 8 |
| `links unknownColumn` (quiet) | 2 | shard 8 |
| `locations badHeader` (quiet) | 2 | shard 8 |
| `locations file too large` (quiet) | 2 | shard 8 |
| `locations nulByte` (quiet) | 2 | shard 8 |
| `locations unknownColumn` (quiet) | 2 | shard 8 |
| `locations wrongFile` (quiet) | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-03T02:11:05.141Z | 4.3 min |
| email | 2026-12-03T02:10:51.519Z | 0.3 min |
| webkit | 2026-12-03T02:11:43.039Z | 15.1 min |
| shard 1 | 2026-12-03T02:11:26.279Z | 9.5 min |
| shard 2 | 2026-12-03T02:11:57.315Z | 8.7 min |
| shard 3 | 2026-12-03T02:12:04.867Z | 9.0 min |
| shard 4 | 2026-12-03T02:11:00.420Z | 8.0 min |
| shard 5 | 2026-12-03T02:11:35.836Z | 7.0 min |
| shard 6 | 2026-12-03T02:11:40.439Z | 7.5 min |
| shard 7 | 2026-12-03T02:11:08.550Z | 7.0 min |
| shard 8 | 2026-12-03T02:12:41.655Z | 8.3 min |
| shard 9 | 2026-12-03T02:11:22.393Z | 8.6 min |
| shard 10 | 2026-12-03T02:11:01.424Z | 8.2 min |
| shard 11 | 2026-12-03T02:12:06.612Z | 9.5 min |
| shard 12 | 2026-12-03T02:13:52.637Z | 8.9 min |
| shard 13 | 2026-12-03T02:15:03.588Z | 9.0 min |
| shard 14 | 2026-12-03T02:11:11.187Z | 7.4 min |
| shard 15 | 2026-12-03T02:13:55.319Z | 8.8 min |
| shard 16 | 2026-12-03T02:11:28.982Z | 6.8 min |
| repeat | 2026-12-03T02:11:06.882Z | 8.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `post-wizard-place.spec.ts` | 120 | 13.8 min | shard 13, repeat |
| `shell.spec.ts` | 234 | 9.9 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 4 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 6.2 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 5 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 5.5 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 16 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 2 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.1 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 10 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 7 |
| `admin-translations-governance.spec.ts` | 24 | 3.7 min | smoke, shard 3 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 13 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 3 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 12 |
| `failure-crawl-public.spec.ts` | 28 | 3.0 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 1 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 8 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 2.9 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.3 min | shard 2 |
| `legal-certify.spec.ts` | 48 | 2.2 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 9 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 1 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 11 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 16 |
| `phone-frame.spec.ts` | 18 | 1.4 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 2 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 15 |
| `press.spec.ts` | 22 | 1.1 min | shard 14 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 7 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 8 |
| `admin-services.spec.ts` | 12 | 1.0 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 2 |
| `settings.spec.ts` | 16 | 0.8 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 10 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 10 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 277.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 58.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 58.2 s |
