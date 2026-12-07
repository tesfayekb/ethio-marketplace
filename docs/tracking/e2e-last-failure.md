# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47924073310 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47924073310
- Commit: `a3510dc29897e2c4672d301333efd3dd01c2460f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c6be0fe64cc1… (0 read)
- Repeat: 35 of 103 tests repeated — specs directly changed 2/2, importers of a changed helper 3/10; budget 949 s
- Measured lane spread (DEC-375 b): mean 536 s, largest 636 s (lane 13, +19 %); within the 25 % limit
- Written (UTC): 2026-12-07T22:03:35.491Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 15 |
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

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 162 of 162

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-07T21:47:41.676Z | 5.6 min |
| email | 2026-12-07T21:47:41.173Z | 0.3 min |
| webkit | 2026-12-07T21:47:20.802Z | 11.4 min |
| shard 1 | 2026-12-07T21:47:25.367Z | 8.8 min |
| shard 2 | 2026-12-07T21:49:23.621Z | 9.0 min |
| shard 3 | 2026-12-07T21:47:48.574Z | 8.4 min |
| shard 4 | 2026-12-07T21:47:31.204Z | 8.1 min |
| shard 5 | 2026-12-07T21:47:48.885Z | 8.8 min |
| shard 6 | 2026-12-07T21:48:06.010Z | 10.0 min |
| shard 7 | 2026-12-07T21:52:08.633Z | 10.4 min |
| shard 8 | 2026-12-07T21:48:52.347Z | 8.3 min |
| shard 9 | 2026-12-07T21:47:52.549Z | 10.2 min |
| shard 10 | 2026-12-07T21:48:20.402Z | 9.9 min |
| shard 11 | 2026-12-07T21:47:40.861Z | 7.8 min |
| shard 12 | 2026-12-07T21:47:14.374Z | 8.6 min |
| shard 13 | 2026-12-07T21:48:12.178Z | 10.6 min |
| shard 14 | 2026-12-07T21:47:24.298Z | 8.0 min |
| shard 15 | 2026-12-07T21:47:36.805Z | 7.9 min |
| shard 16 | 2026-12-07T21:47:37.649Z | 8.1 min |
| repeat | 2026-12-07T21:48:13.739Z | 14.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 114 | 13.6 min | smoke, shard 9, repeat |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-system.spec.ts` | 22 | 8.8 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.3 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.5 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.5 min | webkit, shard 13 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 8 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 9 |
| `failure-crawl-public.spec.ts` | 34 | 5.8 min | shard 7, repeat |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 11 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 2 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 13 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 4.5 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.4 min | shard 15 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 14 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.1 min | shard 14, repeat |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 4.1 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 4 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 15 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 13 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 6 |
| `house-style.spec.ts` | 54 | 2.9 min | shard 13, repeat |
| `legal-certify.spec.ts` | 48 | 2.8 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 2.4 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 11 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 6 |
| `one-line-slots-admin.spec.ts` | 10 | 1.9 min | shard 1 |
| `admin-guides.spec.ts` | 14 | 1.7 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 10 |
| `my-listings-screening.spec.ts` | 30 | 1.5 min | shard 1, repeat |
| `press.spec.ts` | 22 | 1.2 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 9 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 10 |
| `my-listings-page.spec.ts` | 24 | 0.9 min | webkit, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 3 |
| `screening-pipeline.spec.ts` | 44 | 0.9 min | smoke, shard 11 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 15 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 12 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 9 |
| `screening-judge.spec.ts` | 20 | 0.7 min | shard 10 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 1 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 3 |
| `layout.spec.ts` | 18 | 0.4 min | webkit, shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 5 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 11 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.0 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 58.5 s |
