# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48563215496 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48563215496
- Commit: `6fdef0c46eccdbfb052d4dd738286b180cbc266c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d7f8b9a29353… (0 read)
- Repeat: 68 of 68 tests repeated — specs directly changed 2/2, importers of a changed helper 1/1; budget 1047 s
- Measured lane spread (DEC-375 b): mean 539 s, largest 761 s (lane 1, +41 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-10T14:23:35.213Z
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
| `definitions badHeader` (quiet) | 4 | shard 3, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 13 |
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

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 156 of 156

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-10T14:08:30.469Z | 5.8 min |
| email | 2026-12-10T14:18:32.902Z | 0.4 min |
| webkit | 2026-12-10T14:08:41.695Z | 11.5 min |
| shard 1 | 2026-12-10T14:09:06.242Z | 12.7 min |
| shard 2 | 2026-12-10T14:08:50.057Z | 10.5 min |
| shard 3 | 2026-12-10T14:08:12.825Z | 7.0 min |
| shard 4 | 2026-12-10T14:08:36.629Z | 9.0 min |
| shard 5 | 2026-12-10T14:08:34.147Z | 8.3 min |
| shard 6 | 2026-12-10T14:08:59.778Z | 9.9 min |
| shard 7 | 2026-12-10T14:11:09.459Z | 10.1 min |
| shard 8 | 2026-12-10T14:08:44.849Z | 9.2 min |
| shard 9 | 2026-12-10T14:08:41.857Z | 7.9 min |
| shard 10 | 2026-12-10T14:08:26.447Z | 7.2 min |
| shard 11 | 2026-12-10T14:09:16.537Z | 8.4 min |
| shard 12 | 2026-12-10T14:08:42.367Z | 8.2 min |
| shard 13 | 2026-12-10T14:08:30.361Z | 8.6 min |
| shard 14 | 2026-12-10T14:08:19.087Z | 8.8 min |
| shard 15 | 2026-12-10T14:09:35.638Z | 8.6 min |
| shard 16 | 2026-12-10T14:08:43.397Z | 9.4 min |
| repeat | 2026-12-10T14:08:05.245Z | 14.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 17.1 min | smoke, shard 16, repeat |
| `shell.spec.ts` | 234 | 11.5 min | shard 1 |
| `failure-crawl-admin-system.spec.ts` | 24 | 10.3 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.4 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.2 min | shard 7 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.3 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 13 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 6.4 min | webkit, shard 1 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 11 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 14 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 10 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 3 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 4.7 min | shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 2 |
| `post-wizard-place.spec.ts` | 40 | 4.3 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 6 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 3 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 8 |
| `screening-pipeline.spec.ts` | 204 | 4.0 min | smoke, shard 11, repeat |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 5 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 15 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 15 |
| `choice-lists.spec.ts` | 96 | 3.6 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 9 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.2 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 9 |
| `legal-certify.spec.ts` | 50 | 3.0 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 2 |
| `admin-guides.spec.ts` | 22 | 2.2 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 16 | 1.8 min | shard 9 |
| `phone-frame.spec.ts` | 26 | 1.7 min | shard 6 |
| `screening-judge.spec.ts` | 60 | 1.7 min | shard 4, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 4 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 14 |
| `press.spec.ts` | 22 | 1.0 min | shard 10 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 9 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 1 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 7 |
| `settings.spec.ts` | 16 | 0.7 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 9 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 9 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 14 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 10 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 303.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 81.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.8 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | desktop-1280 | 64.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 61.8 s |
