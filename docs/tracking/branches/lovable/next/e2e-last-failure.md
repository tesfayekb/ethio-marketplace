# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47912230367 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47912230367
- Commit: `5f51ba8945d46173087874a4dd74f1bd2b30e8f8`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8339d627e1dd… (1 read: 47909122920 not green)
- Repeat: 41 of 101 tests repeated — specs directly changed 2/2, importers of a changed helper 4/10; budget 957 s; the time cap left 1 test runs
- Measured lane spread (DEC-375 b): mean 500 s, largest 586 s (lane 1, +17 %); within the 25 % limit
- Written (UTC): 2026-12-07T21:01:36.432Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): repeat (2)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 86s for the test suite to run
(no place given)
```

```text
Timed out waiting 86s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 2 |
| `categories badHeader` (quiet) | 4 | shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 178 of 178

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-07T20:37:24.906Z | 7.1 min |
| email | 2026-12-07T20:41:19.458Z | 0.3 min |
| webkit | 2026-12-07T20:36:28.219Z | 10.2 min |
| shard 1 | 2026-12-07T20:37:33.087Z | 9.8 min |
| shard 2 | 2026-12-07T20:36:14.177Z | 9.0 min |
| shard 3 | 2026-12-07T20:36:30.436Z | 9.6 min |
| shard 4 | 2026-12-07T20:36:27.850Z | 8.8 min |
| shard 5 | 2026-12-07T20:38:56.146Z | 8.2 min |
| shard 6 | 2026-12-07T20:45:23.546Z | 8.1 min |
| shard 7 | 2026-12-07T20:39:50.892Z | 7.8 min |
| shard 8 | 2026-12-07T20:38:07.279Z | 6.9 min |
| shard 9 | 2026-12-07T20:36:09.837Z | 7.7 min |
| shard 10 | 2026-12-07T20:35:58.489Z | 7.3 min |
| shard 11 | 2026-12-07T20:36:52.569Z | 8.0 min |
| shard 12 | 2026-12-07T20:35:59.300Z | 8.1 min |
| shard 13 | 2026-12-07T20:36:19.432Z | 6.9 min |
| shard 14 | 2026-12-07T20:39:11.275Z | 8.6 min |
| shard 15 | 2026-12-07T20:36:53.610Z | 9.0 min |
| shard 16 | 2026-12-07T20:36:56.312Z | 9.4 min |
| repeat | 2026-12-07T20:42:28.883Z | 17.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 102 | 12.7 min | smoke, shard 3, repeat |
| `shell.spec.ts` | 234 | 10.1 min | shard 1 |
| `failure-crawl-admin-system.spec.ts` | 22 | 8.5 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.5 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 14 |
| `failure-crawl-member-account.spec.ts` | 48 | 6.5 min | shard 1, repeat |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 9 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 11 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 10 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `failure-crawl-public.spec.ts` | 34 | 5.0 min | shard 2, repeat |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 2 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 10 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.3 min | shard 3, repeat |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 1 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 6 |
| `admin-users.spec.ts` | 28 | 3.8 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 3.4 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 4 |
| `house-style.spec.ts` | 54 | 2.6 min | shard 6, repeat |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 14 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 12 |
| `admin-guides.spec.ts` | 14 | 1.9 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 8 |
| `my-listings-screening.spec.ts` | 30 | 1.4 min | shard 6, repeat |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `press.spec.ts` | 22 | 1.2 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 14 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 7 |
| `screening-pipeline.spec.ts` | 44 | 0.9 min | smoke, shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 9 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 11 |
| `settings.spec.ts` | 16 | 0.7 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 1 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 10 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 4 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `screening-judge.spec.ts` | 10 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 66.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.6 s |
