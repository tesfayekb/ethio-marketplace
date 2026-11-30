# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46450055939 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46450055939
- Commit: `434255f5d679f1dac698fe7816b94dacaf6b18c0`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-4e1fb342e8e4… (0 read)
- Repeat: 67 of 1539 tests repeated — specs directly changed 5/5, importers of a changed helper 11/123; budget 960 s
- Measured lane spread (DEC-375 b): mean 515 s, largest 687 s (lane 1, +33 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T15:54:03.534Z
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
| `categories badHeader` (quiet) | 4 | shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 15 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T15:29:15.765Z | 5.0 min |
| email | 2026-11-30T15:29:16.349Z | 0.4 min |
| webkit | 2026-11-30T15:28:38.814Z | 10.6 min |
| shard 1 | 2026-11-30T15:29:20.432Z | 11.4 min |
| shard 2 | 2026-11-30T15:29:13.343Z | 11.2 min |
| shard 3 | 2026-11-30T15:28:33.654Z | 8.6 min |
| shard 4 | 2026-11-30T15:29:01.241Z | 6.5 min |
| shard 5 | 2026-11-30T15:28:32.502Z | 9.2 min |
| shard 6 | 2026-11-30T15:38:00.301Z | 8.6 min |
| shard 7 | 2026-11-30T15:28:33.121Z | 7.2 min |
| shard 8 | 2026-11-30T15:29:02.744Z | 8.0 min |
| shard 9 | 2026-11-30T15:28:59.366Z | 7.7 min |
| shard 10 | 2026-11-30T15:29:05.866Z | 8.2 min |
| shard 11 | 2026-11-30T15:30:39.857Z | 7.3 min |
| shard 12 | 2026-11-30T15:29:10.534Z | 8.5 min |
| shard 13 | 2026-11-30T15:28:44.050Z | 8.0 min |
| shard 14 | 2026-11-30T15:31:33.269Z | 7.5 min |
| shard 15 | 2026-11-30T15:29:28.964Z | 10.7 min |
| shard 16 | 2026-11-30T15:30:59.333Z | 8.8 min |
| repeat | 2026-11-30T15:32:22.757Z | 14.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 11.2 min | shard 1 |
| `shell.spec.ts` | 234 | 11.0 min | shard 2 |
| `mfa-stepup.spec.ts` | 84 | 10.0 min | webkit, shard 13, repeat |
| `import-security.spec.ts` | 36 | 8.0 min | shard 15 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.3 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.3 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 8 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 10 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 9 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 7 |
| `auth-signout.spec.ts` | 48 | 5.6 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 30 | 5.6 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.1 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 13 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 4.4 min | webkit, shard 14 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 11 |
| `admin-translations-governance.spec.ts` | 24 | 3.7 min | smoke, shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 6 |
| `legal-certify.spec.ts` | 48 | 3.1 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 7 |
| `failure-crawl-public.spec.ts` | 26 | 2.6 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 2.3 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 7 |
| `i18n-sign-in-language.spec.ts` | 36 | 2.2 min | shard 13, repeat |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 9 |
| `admin-services.spec.ts` | 36 | 2.0 min | shard 10, repeat |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 16 |
| `admin-guides.spec.ts` | 14 | 1.8 min | shard 8 |
| `i18n-bundle.spec.ts` | 18 | 1.7 min | smoke, shard 6, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 9 |
| `press.spec.ts` | 22 | 1.4 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 10 | 1.4 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 8 |
| `ad-page-doors.spec.ts` | 90 | 1.2 min | shard 12, repeat |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 15 |
| `one-line-slots.spec.ts` | 30 | 1.1 min | shard 4, repeat |
| `admin-listings-detail.spec.ts` | 12 | 1.1 min | shard 11, repeat |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `settings.spec.ts` | 16 | 1.0 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 15 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 3 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 16 |
| `admin-errors.spec.ts` | 12 | 0.7 min | shard 13, repeat |
| `house-style.spec.ts` | 18 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 15 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 16 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 8, repeat |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 6, repeat |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 9 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 1 |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 4, repeat |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `dark-cards.spec.ts` | 12 | 0.2 min | shard 2, repeat |
| `error-reports.spec.ts` | 12 | 0.2 min | shard 7, repeat |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 15, repeat |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 6 | 0.1 min | shard 12, repeat |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 16, repeat |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 282.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 107.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 81.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 58.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 56.9 s |
| `import-security.spec.ts` › @private-identity IG-3 attributes: a changed file cannot be committed and previews are rate limited | mobile-360 | 53.5 s |
