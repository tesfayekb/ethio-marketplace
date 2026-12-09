# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48410214900 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48410214900
- Commit: `efe40773e5bc89fa2ea94a9bac892f49de83a455`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-5b8397642531… (0 read)
- Repeat: 104 of 178 tests repeated — specs directly changed 1/1, importers of a changed helper 5/8; budget 1033 s
- Measured lane spread (DEC-375 b): mean 536 s, largest 732 s (lane 2, +37 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-09T22:02:51.660Z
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
| `categories badHeader` (quiet) | 4 | shard 3, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 16 |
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

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 156 of 156

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-09T21:37:36.588Z | 5.7 min |
| email | 2026-12-09T21:36:51.929Z | 0.4 min |
| webkit | 2026-12-09T21:36:24.967Z | 10.3 min |
| shard 1 | 2026-12-09T21:36:54.579Z | 8.8 min |
| shard 2 | 2026-12-09T21:37:39.206Z | 12.2 min |
| shard 3 | 2026-12-09T21:37:05.337Z | 9.2 min |
| shard 4 | 2026-12-09T21:36:19.308Z | 8.1 min |
| shard 5 | 2026-12-09T21:37:06.436Z | 8.6 min |
| shard 6 | 2026-12-09T21:36:51.181Z | 7.4 min |
| shard 7 | 2026-12-09T21:36:42.387Z | 8.4 min |
| shard 8 | 2026-12-09T21:36:36.395Z | 7.9 min |
| shard 9 | 2026-12-09T21:39:21.070Z | 9.0 min |
| shard 10 | 2026-12-09T21:40:49.790Z | 9.6 min |
| shard 11 | 2026-12-09T21:37:16.546Z | 10.9 min |
| shard 12 | 2026-12-09T21:36:56.356Z | 9.1 min |
| shard 13 | 2026-12-09T21:36:59.197Z | 7.9 min |
| shard 14 | 2026-12-09T21:36:55.086Z | 8.8 min |
| shard 15 | 2026-12-09T21:36:16.830Z | 8.2 min |
| shard 16 | 2026-12-09T21:39:07.135Z | 8.9 min |
| repeat | 2026-12-09T21:45:15.643Z | 16.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-screening.spec.ts` | 192 | 16.9 min | webkit, shard 16, repeat |
| `failure-crawl-admin-system.spec.ts` | 24 | 10.1 min | shard 2 |
| `shell.spec.ts` | 234 | 9.1 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.8 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.7 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 11 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 10 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 6 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 12 |
| `admin-services.spec.ts` | 48 | 5.4 min | smoke, shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.3 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 2 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 14 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 3 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 15 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 11 |
| `screening-pipeline.spec.ts` | 186 | 4.0 min | smoke, shard 13, repeat |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 7 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 4 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 16 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 14 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 8 |
| `admin-guides.spec.ts` | 22 | 2.8 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 1 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 13 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 16 | 2.2 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 14 |
| `my-listings-screening.spec.ts` | 42 | 2.0 min | shard 2, repeat |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 12 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 4 |
| `my-listings-doors.spec.ts` | 84 | 1.5 min | shard 10, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 10 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 7 |
| `press.spec.ts` | 22 | 1.3 min | shard 12 |
| `phone-frame.spec.ts` | 26 | 1.2 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 6 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 10 |
| `screening-readings.spec.ts` | 42 | 0.9 min | shard 16, repeat |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 8 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 4 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 5 |
| `feed-index.spec.ts` | 90 | 0.7 min | shard 9, repeat |
| `settings.spec.ts` | 16 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 11 |
| `screening-judge.spec.ts` | 20 | 0.5 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 16 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 13 |
| `layout.spec.ts` | 18 | 0.4 min | webkit, shard 1 |
| `staff-gate.spec.ts` | 6 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `offline.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 291.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 136.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 83.8 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 62.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 60.4 s |
