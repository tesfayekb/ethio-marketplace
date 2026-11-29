# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46310571280 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46310571280
- Commit: `a5e60e642548912e1528b17c466f2a4821a05e45`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ddf601447f61… (0 read)
- Repeat: 12 of 12 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 905 s; the time cap left 1 test runs
- Measured lane spread (DEC-375 b): mean 494 s, largest 599 s (lane 2, +21 %); within the 25 % limit
- Written (UTC): 2026-11-29T21:35:05.693Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): repeat (2)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1025s for the test suite to run
(no place given)
```

```text
Timed out waiting 1025s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 6, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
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
| smoke | 2026-11-29T21:13:39.987Z | 4.8 min |
| email | 2026-11-29T21:13:41.119Z | 0.3 min |
| webkit | 2026-11-29T21:14:07.386Z | 10.8 min |
| shard 1 | 2026-11-29T21:13:30.990Z | 7.4 min |
| shard 2 | 2026-11-29T21:13:55.884Z | 10.0 min |
| shard 3 | 2026-11-29T21:13:48.541Z | 7.5 min |
| shard 4 | 2026-11-29T21:13:18.723Z | 7.4 min |
| shard 5 | 2026-11-29T21:13:38.757Z | 7.4 min |
| shard 6 | 2026-11-29T21:13:43.399Z | 7.5 min |
| shard 7 | 2026-11-29T21:14:12.847Z | 8.2 min |
| shard 8 | 2026-11-29T21:14:00.596Z | 7.6 min |
| shard 9 | 2026-11-29T21:14:22.059Z | 9.2 min |
| shard 10 | 2026-11-29T21:13:34.685Z | 8.7 min |
| shard 11 | 2026-11-29T21:14:19.685Z | 9.7 min |
| shard 12 | 2026-11-29T21:16:17.222Z | 7.0 min |
| shard 13 | 2026-11-29T21:13:55.955Z | 7.8 min |
| shard 14 | 2026-11-29T21:13:49.496Z | 8.4 min |
| shard 15 | 2026-11-29T21:17:28.430Z | 8.3 min |
| shard 16 | 2026-11-29T21:16:26.854Z | 9.6 min |
| repeat | 2026-11-29T21:16:43.030Z | 17.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `dialogs.spec.ts` | 144 | 21.4 min | webkit, shard 12, repeat |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.6 min | shard 2 |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 9 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.1 min | shard 4 |
| `post-wizard-specs.spec.ts` | 82 | 6.8 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 30 | 6.4 min | shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 8 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 6 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 14 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 11 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 16 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 12 |
| `post-wizard-category.spec.ts` | 54 | 4.2 min | webkit, shard 9 |
| `posting-routes.spec.ts` | 80 | 4.1 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 5 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 4 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 14 |
| `failure-crawl-public.spec.ts` | 26 | 2.9 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 4 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 6 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 3 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 14 |
| `press.spec.ts` | 22 | 1.6 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 2 |
| `admin-shell.spec.ts` | 12 | 1.5 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 13 |
| `phone-frame.spec.ts` | 18 | 1.3 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 11 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 16 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 8 |
| `settings.spec.ts` | 16 | 0.9 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 3 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 10 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 15 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 7 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 12 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 279.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 78.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 59.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 58.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 57.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 52.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 51.8 s |
