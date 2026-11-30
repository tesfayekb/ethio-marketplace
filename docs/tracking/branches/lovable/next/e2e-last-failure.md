# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46459915260 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46459915260
- Commit: `a05aced75703be978889864e5d17500dd2cceb53`
- Attempt: 2
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3eeb90fcc356… (0 read)
- Repeat: 10 of 62 tests repeated — specs directly changed 0/0, importers of a changed helper 2/7; budget 925 s
- Measured lane spread (DEC-375 b): mean 532 s, largest 711 s (lane 13, +34 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T21:05:19.213Z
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
| `categories badHeader` (quiet) | 4 | shard 3, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 4 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 4 |
| `categories file too large` (quiet) | 2 | shard 3 |
| `categories nulByte` (quiet) | 2 | shard 3 |
| `categories unknownColumn` (quiet) | 2 | shard 3 |
| `countries badHeader` (quiet) | 2 | shard 3 |
| `countries nulByte` (quiet) | 2 | shard 3 |
| `countries tooManyRows` (quiet) | 2 | shard 3 |
| `countries unknownColumn` (quiet) | 2 | shard 3 |
| `countries wrongFile` (quiet) | 2 | shard 3 |
| `definitions nulByte` (quiet) | 2 | shard 3 |
| `definitions tooManyRows` (quiet) | 2 | shard 3 |
| `definitions unknownColumn` (quiet) | 2 | shard 3 |
| `links unknownColumn` (quiet) | 2 | shard 3 |
| `locations badHeader` (quiet) | 2 | shard 3 |
| `locations file too large` (quiet) | 2 | shard 3 |
| `locations nulByte` (quiet) | 2 | shard 3 |
| `locations unknownColumn` (quiet) | 2 | shard 3 |
| `locations wrongFile` (quiet) | 2 | shard 3 |
| `strings badHeader` (quiet) | 2 | shard 3 |
| `strings emptyFile` (quiet) | 2 | shard 3 |
| `strings nulByte` (quiet) | 2 | shard 3 |
| `strings tooManyRows` (quiet) | 2 | shard 3 |
| `strings unknownColumn` (quiet) | 2 | shard 3 |
| `strings wrongFile` (quiet) | 2 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T16:20:22.978Z | 5.7 min |
| email | 2026-11-30T16:23:44.081Z | 0.4 min |
| webkit | 2026-11-30T16:22:49.610Z | 11.5 min |
| shard 1 | 2026-11-30T16:20:24.471Z | 11.1 min |
| shard 2 | 2026-11-30T16:20:33.864Z | 8.9 min |
| shard 3 | 2026-11-30T16:29:45.074Z | 6.8 min |
| shard 4 | 2026-11-30T16:21:21.163Z | 8.6 min |
| shard 5 | 2026-11-30T16:23:36.242Z | 8.2 min |
| shard 6 | 2026-11-30T16:20:06.440Z | 8.2 min |
| shard 7 | 2026-11-30T16:20:42.009Z | 10.1 min |
| shard 8 | 2026-11-30T16:20:29.951Z | 9.3 min |
| shard 9 | 2026-11-30T16:20:41.859Z | 8.4 min |
| shard 10 | 2026-11-30T16:21:28.514Z | 7.8 min |
| shard 11 | 2026-11-30T16:20:24.556Z | 8.1 min |
| shard 12 | 2026-11-30T16:27:21.726Z | 7.2 min |
| shard 13 | 2026-11-30T16:20:28.601Z | 11.9 min |
| shard 14 | 2026-11-30T16:20:28.434Z | 8.0 min |
| shard 15 | 2026-11-30T16:20:17.434Z | 7.9 min |
| shard 16 | 2026-11-30T16:21:00.188Z | 11.6 min |
| repeat | 2026-11-30T20:49:21.593Z | 14.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 54 | 22.1 min | shard 5, repeat |
| `failure-crawl-admin-content.spec.ts` | 24 | 10.6 min | shard 1 |
| `shell.spec.ts` | 234 | 10.4 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 8.4 min | webkit, shard 13 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 7 |
| `failure-crawl-admin-people.spec.ts` | 14 | 6.9 min | shard 6 |
| `admin-categories-console.spec.ts` | 34 | 6.7 min | shard 16 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 16 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 13 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.9 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 11 |
| `admin-roles.spec.ts` | 30 | 5.6 min | shard 12 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 10 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 3 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 7 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 6 |
| `legal-admin.spec.ts` | 48 | 4.3 min | shard 13 |
| `admin-translations-governance.spec.ts` | 24 | 4.2 min | smoke, shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 14 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 4 |
| `failure-crawl-public.spec.ts` | 32 | 3.5 min | shard 7, repeat |
| `choice-lists.spec.ts` | 96 | 3.5 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 2 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 5 |
| `legal-certify.spec.ts` | 48 | 2.8 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 15 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 4 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 9 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.3 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.9 min | webkit, shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 7 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 15 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 10 | 1.4 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 1.3 min | smoke, shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `press.spec.ts` | 22 | 1.0 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `settings.spec.ts` | 16 | 1.0 min | shard 2 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 5 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 6 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 14 |
| `admin-services.spec.ts` | 12 | 0.8 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.7 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.5 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 9 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 292.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 123.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 111.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 107.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 107.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 100.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 68.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
