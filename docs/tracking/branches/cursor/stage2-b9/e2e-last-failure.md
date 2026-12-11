# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48877237518 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48877237518
- Commit: `094f5318ef5b01bbd98ce78ae7c329fcb4a00e07`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0014ec5d8094… (0 read)
- Repeat: 96 of 1671 tests repeated — specs directly changed 2/2, importers of a changed helper 7/137; budget 1036 s
- Measured lane spread (DEC-375 b): mean 538 s, largest 699 s (lane 1, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-11T21:33:39.683Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 8 | shard 2, shard 15, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 2, shard 15, repeat |
| `categories badHeader` (quiet) | 4 | shard 9, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 15 |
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

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 160 of 160

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-11T21:19:28.781Z | 6.2 min |
| email | 2026-12-11T21:19:13.657Z | 0.3 min |
| webkit | 2026-12-11T21:21:44.076Z | 11.0 min |
| shard 1 | 2026-12-11T21:19:54.791Z | 11.6 min |
| shard 2 | 2026-12-11T21:19:14.967Z | 9.7 min |
| shard 3 | 2026-12-11T21:23:34.794Z | 8.7 min |
| shard 4 | 2026-12-11T21:19:44.536Z | 10.1 min |
| shard 5 | 2026-12-11T21:19:09.071Z | 8.0 min |
| shard 6 | 2026-12-11T21:19:49.786Z | 7.8 min |
| shard 7 | 2026-12-11T21:19:21.146Z | 8.8 min |
| shard 8 | 2026-12-11T21:20:13.837Z | 9.9 min |
| shard 9 | 2026-12-11T21:20:14.103Z | 9.0 min |
| shard 10 | 2026-12-11T21:20:01.318Z | 9.5 min |
| shard 11 | 2026-12-11T21:19:39.642Z | 8.1 min |
| shard 12 | 2026-12-11T21:21:43.515Z | 8.6 min |
| shard 13 | 2026-12-11T21:19:26.272Z | 8.1 min |
| shard 14 | 2026-12-11T21:19:28.118Z | 8.1 min |
| shard 15 | 2026-12-11T21:21:23.912Z | 8.7 min |
| shard 16 | 2026-12-11T21:19:46.468Z | 8.9 min |
| repeat | 2026-12-11T21:19:49.345Z | 13.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 12.3 min | webkit, shard 14, repeat |
| `failure-crawl-admin-system.spec.ts` | 28 | 11.5 min | shard 1 |
| `shell.spec.ts` | 234 | 9.7 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.5 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 9 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 11 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 10 |
| `admin-services.spec.ts` | 48 | 5.7 min | smoke, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 10 |
| `admin-listings.spec.ts` | 82 | 5.7 min | webkit, shard 6 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 10 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 16 |
| `admin-attributes-import.spec.ts` | 120 | 4.5 min | shard 2, repeat |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 9 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 6 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 3 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 5 |
| `posting-routes.spec.ts` | 80 | 3.4 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 1 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 12 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 15 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 16 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 18 | 2.2 min | shard 12 |
| `admin-guides.spec.ts` | 24 | 2.0 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 13 |
| `screening-pipeline.spec.ts` | 68 | 1.8 min | smoke, shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 14 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 8 |
| `press.spec.ts` | 22 | 1.3 min | shard 9 |
| `ad-page-doors.spec.ts` | 90 | 1.3 min | shard 9, repeat |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 4 |
| `phone-frame.spec.ts` | 26 | 1.2 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `settings.spec.ts` | 16 | 0.6 min | shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 16 |
| `ad-translation-jobs.spec.ts` | 48 | 0.5 min | smoke, shard 4, repeat |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 15, repeat |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 12 |
| `ad-translation-counts.spec.ts` | 36 | 0.5 min | smoke, shard 13, repeat |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 14 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 8, repeat |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 6 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `screening-readings.spec.ts` | 14 | 0.2 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `rbac.spec.ts` | 6 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 2, repeat |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 15, repeat |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 118.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 79.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 61.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 59.9 s |
