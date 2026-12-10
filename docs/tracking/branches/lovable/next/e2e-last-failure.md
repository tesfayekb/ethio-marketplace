# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48651188762 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48651188762
- Commit: `31a787a804e7992cfc87e16483b59a75faa1a45b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-1c984f8d2444… (0 read)
- Repeat: 31 of 103 tests repeated — specs directly changed 1/1, importers of a changed helper 2/10; budget 1034 s
- Measured lane spread (DEC-375 b): mean 549 s, largest 669 s (lane 2, +22 %); within the 25 % limit
- Written (UTC): 2026-12-10T21:50:12.120Z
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
| `categories badHeader` (quiet) | 4 | shard 8, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 10 |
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

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 162 of 162

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-10T21:29:40.803Z | 5.6 min |
| email | 2026-12-10T21:29:33.293Z | 0.3 min |
| webkit | 2026-12-10T21:31:46.264Z | 11.0 min |
| shard 1 | 2026-12-10T21:33:09.545Z | 9.1 min |
| shard 2 | 2026-12-10T21:30:21.811Z | 11.1 min |
| shard 3 | 2026-12-10T21:30:56.902Z | 9.6 min |
| shard 4 | 2026-12-10T21:32:16.231Z | 9.2 min |
| shard 5 | 2026-12-10T21:30:01.429Z | 8.3 min |
| shard 6 | 2026-12-10T21:30:24.033Z | 9.9 min |
| shard 7 | 2026-12-10T21:29:55.007Z | 8.7 min |
| shard 8 | 2026-12-10T21:29:53.043Z | 7.5 min |
| shard 9 | 2026-12-10T21:30:28.165Z | 10.1 min |
| shard 10 | 2026-12-10T21:30:26.718Z | 11.0 min |
| shard 11 | 2026-12-10T21:30:11.384Z | 9.8 min |
| shard 12 | 2026-12-10T21:30:52.377Z | 9.5 min |
| shard 13 | 2026-12-10T21:30:02.884Z | 7.8 min |
| shard 14 | 2026-12-10T21:30:02.996Z | 8.2 min |
| shard 15 | 2026-12-10T21:29:18.462Z | 8.2 min |
| shard 16 | 2026-12-10T21:31:36.782Z | 8.3 min |
| repeat | 2026-12-10T21:30:24.448Z | 18.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 18.5 min | smoke, shard 16, repeat |
| `failure-crawl-admin-system.spec.ts` | 32 | 12.1 min | shard 2, repeat |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.2 min | shard 6 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.4 min | webkit, shard 12 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 9 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 7 |
| `admin-locations.spec.ts` | 46 | 6.5 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 9 |
| `admin-shell.spec.ts` | 36 | 5.9 min | shard 15, repeat |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 5.6 min | webkit, shard 10 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 11 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 6 |
| `post-wizard-place.spec.ts` | 40 | 4.3 min | shard 15 |
| `import-security.spec.ts` | 36 | 4.2 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 4 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 13 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 15 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.2 min | smoke, shard 1 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 15 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 5 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 2.3 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 11 |
| `admin-guides.spec.ts` | 24 | 1.8 min | shard 8 |
| `screening-pipeline.spec.ts` | 68 | 1.7 min | smoke, shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 2 |
| `press.spec.ts` | 22 | 1.6 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `phone-frame.spec.ts` | 26 | 1.4 min | shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 6 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 10 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 6 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 9 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 6 |
| `settings.spec.ts` | 16 | 0.6 min | shard 14 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 5 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 13 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 83.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.8 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | mobile-360 | 64.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 62.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.3 s |
