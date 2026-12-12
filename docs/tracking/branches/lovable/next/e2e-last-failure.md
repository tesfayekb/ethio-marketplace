# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48918649720 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48918649720
- Commit: `12eeeea22d99f32fa774c8a390a4fd7bbadac213`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d270301edb9c… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 563 s, largest 673 s (lane 1, +19 %); within the 25 % limit
- Written (UTC): 2026-12-12T02:40:07.033Z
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
| `definitions badHeader` (quiet) | 4 | shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 16 |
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

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 160 of 160

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-12T02:25:51.751Z | 6.9 min |
| email | 2026-12-12T02:25:33.744Z | 0.3 min |
| webkit | 2026-12-12T02:25:09.232Z | 10.0 min |
| shard 1 | 2026-12-12T02:25:35.436Z | 11.2 min |
| shard 2 | 2026-12-12T02:25:58.037Z | 11.2 min |
| shard 3 | 2026-12-12T02:25:29.682Z | 8.2 min |
| shard 4 | 2026-12-12T02:26:26.835Z | 8.6 min |
| shard 5 | 2026-12-12T02:25:19.650Z | 8.5 min |
| shard 6 | 2026-12-12T02:27:57.570Z | 11.2 min |
| shard 7 | 2026-12-12T02:25:36.353Z | 7.8 min |
| shard 8 | 2026-12-12T02:26:12.153Z | 10.0 min |
| shard 9 | 2026-12-12T02:25:30.739Z | 9.9 min |
| shard 10 | 2026-12-12T02:26:06.710Z | 9.8 min |
| shard 11 | 2026-12-12T02:27:07.419Z | 8.4 min |
| shard 12 | 2026-12-12T02:27:51.555Z | 8.4 min |
| shard 13 | 2026-12-12T02:25:40.147Z | 7.9 min |
| shard 14 | 2026-12-12T02:25:55.452Z | 10.0 min |
| shard 15 | 2026-12-12T02:25:55.476Z | 8.3 min |
| shard 16 | 2026-12-12T02:26:09.892Z | 10.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 28 | 11.1 min | shard 1 |
| `shell.spec.ts` | 234 | 10.8 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.3 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.3 min | smoke, shard 8 |
| `admin-listings.spec.ts` | 82 | 7.2 min | webkit, shard 10 |
| `import-security.spec.ts` | 36 | 7.0 min | shard 16 |
| `admin-roles.spec.ts` | 32 | 6.5 min | shard 9 |
| `admin-categories-console.spec.ts` | 34 | 6.1 min | shard 14 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 12 |
| `photo-pipeline.spec.ts` | 74 | 5.7 min | webkit, shard 6 |
| `admin-services.spec.ts` | 48 | 5.7 min | smoke, shard 15 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 2 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 4.8 min | shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 11 |
| `admin-translations-governance.spec.ts` | 32 | 4.6 min | smoke, shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 8 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 9 |
| `admin-monetisation.spec.ts` | 34 | 3.2 min | smoke, shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 2.9 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 2.8 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.7 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 5 |
| `one-line-slots-admin.spec.ts` | 18 | 2.0 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 14 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 15 |
| `legal-certify.spec.ts` | 50 | 1.8 min | shard 3 |
| `screening-pipeline.spec.ts` | 68 | 1.8 min | smoke, shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 13 |
| `phone-frame.spec.ts` | 26 | 1.6 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 9 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 13 |
| `press.spec.ts` | 22 | 1.1 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 11 |
| `settings.spec.ts` | 16 | 1.1 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 1 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 4 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 2 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 7 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 12 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 9 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 9 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 13 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `ad-translation-counts.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 301.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 69.0 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 64.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.8 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 58.6 s |
