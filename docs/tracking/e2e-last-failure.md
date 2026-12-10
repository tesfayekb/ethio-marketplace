# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48583624007 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48583624007
- Commit: `cd08e1968cfb405061e8861a905e02b36ecd31c5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-37b577981bc8… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 549 s, largest 636 s (lane 16, +16 %); within the 25 % limit
- Written (UTC): 2026-12-10T15:59:00.608Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

63 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 13, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 16 |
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
| `gate fetch threw upstream ssr language gate timed out after <n>ms` | 1 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### gate fetch threw upstream ssr language gate timed out after <n>ms

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PW-89 thousand / million: the full amount is stored and shown ×1 · SAP-1 each tier's ad page reads its tokens (390, dark) @webkit ×1

```text
[WebServer] [req [account id]] [ssr-error] /__root gate fetch threw upstream ssr language gate timed out after 1500ms
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 156 of 156

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-10T15:48:57.099Z | 5.7 min |
| email | 2026-12-10T15:46:40.212Z | 0.3 min |
| webkit | 2026-12-10T15:46:36.366Z | 10.6 min |
| shard 1 | 2026-12-10T15:46:17.590Z | 9.6 min |
| shard 2 | 2026-12-10T15:46:39.731Z | 9.7 min |
| shard 3 | 2026-12-10T15:46:29.668Z | 8.7 min |
| shard 4 | 2026-12-10T15:46:00.826Z | 8.4 min |
| shard 5 | 2026-12-10T15:46:27.547Z | 8.2 min |
| shard 6 | 2026-12-10T15:46:04.576Z | 8.8 min |
| shard 7 | 2026-12-10T15:46:51.637Z | 10.3 min |
| shard 8 | 2026-12-10T15:46:13.799Z | 8.7 min |
| shard 9 | 2026-12-10T15:46:04.786Z | 7.8 min |
| shard 10 | 2026-12-10T15:48:28.195Z | 9.6 min |
| shard 11 | 2026-12-10T15:46:23.812Z | 8.1 min |
| shard 12 | 2026-12-10T15:47:04.726Z | 10.5 min |
| shard 13 | 2026-12-10T15:47:12.682Z | 8.6 min |
| shard 14 | 2026-12-10T15:49:28.172Z | 8.1 min |
| shard 15 | 2026-12-10T15:47:16.081Z | 10.5 min |
| shard 16 | 2026-12-10T15:47:03.446Z | 10.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 24 | 9.6 min | shard 2 |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 5 |
| `import-security.spec.ts` | 36 | 7.3 min | shard 16 |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 7 |
| `auth-signout.spec.ts` | 48 | 7.1 min | webkit, shard 12 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 12 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 10 |
| `admin-listings.spec.ts` | 82 | 6.2 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 11 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 8 |
| `ad-page.spec.ts` | 104 | 5.6 min | webkit, shard 10 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 6 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 5.0 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.4 min | webkit, shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 4 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 2 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 13 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 3 |
| `admin-guides.spec.ts` | 22 | 1.9 min | shard 4 |
| `one-line-slots-admin.spec.ts` | 16 | 1.8 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `screening-pipeline.spec.ts` | 68 | 1.5 min | smoke, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 13 |
| `phone-frame.spec.ts` | 26 | 1.2 min | shard 5 |
| `press.spec.ts` | 22 | 1.2 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 14 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 12 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 8 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 13 |
| `screening-judge.spec.ts` | 20 | 0.7 min | shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 16 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 9 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 9 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 60.6 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 59.9 s |
