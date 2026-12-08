# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48059144267 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48059144267
- Commit: `252b9d2448238cc20c33f08c012e54e034cbba62`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-850fd15a09f5… (0 read)
- Repeat: 112 of 1629 tests repeated — specs directly changed 2/2, importers of a changed helper 7/135; budget 935 s; the time cap left 20 test runs; the time cap stopped the serial pass
- Measured lane spread (DEC-375 b): mean 536 s, largest 652 s (lane 2, +22 %); within the 25 % limit
- Written (UTC): 2026-12-08T12:49:38.887Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): repeat (2)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1055s for the test suite to run
(no place given)
```

```text
Timed out waiting 1055s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

71 line(s), 29 message(s): 2 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 3 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 16 |
| `categories file too large` (quiet) | 2 | shard 13 |
| `categories nulByte` (quiet) | 2 | shard 13 |
| `categories unknownColumn` (quiet) | 2 | shard 13 |
| `countries badHeader` (quiet) | 2 | shard 13 |
| `countries nulByte` (quiet) | 2 | shard 13 |
| `countries tooManyRows` (quiet) | 2 | shard 13 |
| `countries unknownColumn` (quiet) | 2 | shard 13 |
| `countries wrongFile` (quiet) | 2 | shard 13 |
| `definitions nulByte` (quiet) | 2 | shard 13 |
| `definitions tooManyRows` (quiet) | 2 | shard 13 |
| `definitions unknownColumn` (quiet) | 2 | shard 13 |
| `links unknownColumn` (quiet) | 2 | shard 13 |
| `locations badHeader` (quiet) | 2 | shard 13 |
| `locations file too large` (quiet) | 2 | shard 13 |
| `locations nulByte` (quiet) | 2 | shard 13 |
| `locations unknownColumn` (quiet) | 2 | shard 13 |
| `locations wrongFile` (quiet) | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |
| `gate fetch threw upstream ssr language gate timed out after <n>ms` | 1 | shard 2 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

### gate fetch threw upstream ssr language gate timed out after <n>ms

- Count: 1 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FCR-35 /legal/accept as member: loads clean and says every failed read ×1 · FCR-36 /legal/publishing as member: loads clean and says every failed read ×1

```text
[WebServer] [req [account id]] [ssr-error] /__root gate fetch threw upstream ssr language gate timed out after 1500ms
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
| smoke | 2026-12-08T12:27:55.169Z | 6.8 min |
| email | 2026-12-08T12:37:35.722Z | 0.3 min |
| webkit | 2026-12-08T12:27:20.165Z | 11.2 min |
| shard 1 | 2026-12-08T12:27:21.186Z | 9.6 min |
| shard 2 | 2026-12-08T12:27:59.962Z | 10.9 min |
| shard 3 | 2026-12-08T12:28:12.787Z | 8.2 min |
| shard 4 | 2026-12-08T12:27:42.497Z | 8.9 min |
| shard 5 | 2026-12-08T12:28:02.627Z | 8.9 min |
| shard 6 | 2026-12-08T12:28:09.968Z | 8.8 min |
| shard 7 | 2026-12-08T12:28:23.936Z | 9.8 min |
| shard 8 | 2026-12-08T12:27:48.459Z | 8.6 min |
| shard 9 | 2026-12-08T12:27:20.631Z | 7.5 min |
| shard 10 | 2026-12-08T12:27:22.869Z | 8.5 min |
| shard 11 | 2026-12-08T12:28:12.699Z | 8.3 min |
| shard 12 | 2026-12-08T12:27:20.367Z | 8.1 min |
| shard 13 | 2026-12-08T12:29:59.450Z | 10.2 min |
| shard 14 | 2026-12-08T12:27:36.385Z | 9.5 min |
| shard 15 | 2026-12-08T12:28:09.075Z | 8.1 min |
| shard 16 | 2026-12-08T12:31:19.421Z | 9.0 min |
| repeat | 2026-12-08T12:30:47.748Z | 17.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 12.5 min | webkit, shard 12, repeat |
| `failure-crawl-admin-system.spec.ts` | 24 | 10.4 min | shard 2 |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 7 |
| `legal-certify.spec.ts` | 150 | 6.8 min | shard 14, repeat |
| `admin-roles.spec.ts` | 32 | 6.4 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 14 |
| `import-security.spec.ts` | 36 | 6.0 min | shard 13 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 9 |
| `admin-services.spec.ts` | 48 | 5.7 min | smoke, shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.6 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 11 |
| `photo-pipeline.spec.ts` | 74 | 5.5 min | webkit, shard 7 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 9 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 5 |
| `failure-crawl-public.spec.ts` | 30 | 4.3 min | shard 16 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 2 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 12 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 13 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 10 |
| `screening-pipeline.spec.ts` | 134 | 3.8 min | smoke, shard 7, repeat |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 8 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.5 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 1 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 10 | 1.7 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.7 min | shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 9 |
| `ad-page-doors.spec.ts` | 90 | 1.6 min | shard 7, repeat |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 5 |
| `press.spec.ts` | 22 | 1.4 min | shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 11 |
| `phone-frame.spec.ts` | 18 | 1.2 min | shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 10 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 7 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 6 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 3 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 16 |
| `screening-judge.spec.ts` | 20 | 0.7 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 1 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 3 |
| `settings.spec.ts` | 16 | 0.6 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 2 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 11, repeat |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 4 |
| `my-listings-screening.spec.ts` | 12 | 0.5 min | shard 15 |
| `admin-ai-calls.spec.ts` | 6 | 0.5 min | shard 2, repeat |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `error-reports.spec.ts` | 12 | 0.2 min | shard 9, repeat |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 15, repeat |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 6, repeat |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 135.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 63.2 s |
