# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48152105986 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48152105986
- Commit: `ef5f285de1d1c5abf2b7bd70f8a2c8c0a1eb7e26`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e16d4a820a98… (0 read)
- Repeat: 27 of 27 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1004 s
- Measured lane spread (DEC-375 b): mean 537 s, largest 703 s (lane 2, +31 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-08T20:35:51.298Z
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
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 9 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 9 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 14 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4 · LGH-3 a person with nothing sees both empty states ×2 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×2

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 156 of 156

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-08T20:22:10.370Z | 5.6 min |
| email | 2026-12-08T20:22:04.330Z | 0.3 min |
| webkit | 2026-12-08T20:23:19.632Z | 11.6 min |
| shard 1 | 2026-12-08T20:21:48.707Z | 9.4 min |
| shard 2 | 2026-12-08T20:22:58.317Z | 11.7 min |
| shard 3 | 2026-12-08T20:21:46.450Z | 9.0 min |
| shard 4 | 2026-12-08T20:26:03.054Z | 8.9 min |
| shard 5 | 2026-12-08T20:23:58.566Z | 8.8 min |
| shard 6 | 2026-12-08T20:21:57.894Z | 7.9 min |
| shard 7 | 2026-12-08T20:22:11.198Z | 8.1 min |
| shard 8 | 2026-12-08T20:22:22.449Z | 9.4 min |
| shard 9 | 2026-12-08T20:22:00.800Z | 7.6 min |
| shard 10 | 2026-12-08T20:21:56.495Z | 7.8 min |
| shard 11 | 2026-12-08T20:22:08.077Z | 8.4 min |
| shard 12 | 2026-12-08T20:22:38.684Z | 10.0 min |
| shard 13 | 2026-12-08T20:21:57.090Z | 10.0 min |
| shard 14 | 2026-12-08T20:22:24.434Z | 9.6 min |
| shard 15 | 2026-12-08T20:22:02.110Z | 8.2 min |
| shard 16 | 2026-12-08T20:23:52.580Z | 8.2 min |
| repeat | 2026-12-08T20:24:29.305Z | 9.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.2 min | shard 2 |
| `screening-pipeline.spec.ts` | 378 | 9.6 min | smoke, shard 9, repeat |
| `failure-crawl-admin-system.spec.ts` | 24 | 9.2 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 5 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 11 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 12 |
| `admin-services.spec.ts` | 48 | 6.6 min | smoke, shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 6 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 6 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 13 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.8 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 12 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.0 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 10 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 2 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 4 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 2 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 12 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.7 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 3 |
| `admin-guides.spec.ts` | 14 | 2.0 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 4 |
| `one-line-slots-admin.spec.ts` | 10 | 1.7 min | shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `press.spec.ts` | 22 | 1.5 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 7 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 11 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 5 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 14 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 5 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 2 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 15 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 7 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 2 |
| `my-listings-screening.spec.ts` | 12 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 9 |
| `settings.spec.ts` | 16 | 0.6 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 9 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.5 s |
