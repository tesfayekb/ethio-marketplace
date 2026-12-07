# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47738960113 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47738960113
- Commit: `208cfcdb245ecff83ed3895e9aa2924411da5590`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-81a249f76c6a… (0 read)
- Repeat: 108 of 138 tests repeated — specs directly changed 4/4, importers of a changed helper 3/4; budget 988 s
- Measured lane spread (DEC-375 b): mean 520 s, largest 650 s (lane 15, +25 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-07T03:17:26.123Z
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
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 3 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 12 |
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

- Count: 8 · Sources: smoke, shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4 · IMP-5 server refusal: a caller who is not a super admin @private-identity ×2 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×2

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 142 of 142

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-07T03:01:02.289Z | 6.8 min |
| email | 2026-12-07T03:11:16.626Z | 0.4 min |
| webkit | 2026-12-07T03:03:15.104Z | 13.2 min |
| shard 1 | 2026-12-07T03:00:26.124Z | 8.6 min |
| shard 2 | 2026-12-07T03:00:55.469Z | 8.9 min |
| shard 3 | 2026-12-07T03:01:17.976Z | 9.7 min |
| shard 4 | 2026-12-07T03:00:40.730Z | 7.8 min |
| shard 5 | 2026-12-07T03:00:45.293Z | 8.7 min |
| shard 6 | 2026-12-07T03:00:51.625Z | 9.4 min |
| shard 7 | 2026-12-07T03:00:45.164Z | 8.7 min |
| shard 8 | 2026-12-07T03:00:59.399Z | 7.8 min |
| shard 9 | 2026-12-07T03:00:30.967Z | 7.8 min |
| shard 10 | 2026-12-07T03:00:32.118Z | 8.8 min |
| shard 11 | 2026-12-07T03:00:49.426Z | 7.5 min |
| shard 12 | 2026-12-07T03:01:14.960Z | 9.6 min |
| shard 13 | 2026-12-07T03:00:24.326Z | 7.0 min |
| shard 14 | 2026-12-07T03:01:08.488Z | 10.2 min |
| shard 15 | 2026-12-07T03:02:49.513Z | 10.8 min |
| shard 16 | 2026-12-07T03:00:52.221Z | 7.5 min |
| repeat | 2026-12-07T03:00:30.811Z | 11.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.6 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `posting-routes.spec.ts` | 240 | 7.4 min | shard 6, repeat |
| `failure-crawl-admin-system.spec.ts` | 18 | 7.4 min | shard 5 |
| `admin-screening.spec.ts` | 64 | 6.8 min | webkit, shard 14 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 6 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 15 |
| `admin-services.spec.ts` | 66 | 6.2 min | smoke, shard 14, repeat |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 1 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 11 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 8 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 10 |
| `ad-page.spec.ts` | 104 | 4.5 min | webkit, shard 5 |
| `admin-translations-governance.spec.ts` | 32 | 4.5 min | smoke, shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 13 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 3 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 2 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 8 |
| `failure-crawl-public.spec.ts` | 28 | 3.2 min | shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 9 |
| `legal-certify.spec.ts` | 48 | 2.9 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 10 |
| `screening-pipeline.spec.ts` | 132 | 2.7 min | smoke, shard 16, repeat |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 9 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 7 |
| `admin-guides.spec.ts` | 14 | 2.0 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 8 |
| `one-line-slots-admin.spec.ts` | 10 | 1.7 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 13 |
| `my-listings-doors.spec.ts` | 84 | 1.4 min | shard 7, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 6 |
| `press.spec.ts` | 22 | 1.1 min | shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 13 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 6 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 13 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 1 |
| `settings.spec.ts` | 16 | 0.9 min | shard 15 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 4 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 2 |
| `feed-index.spec.ts` | 90 | 0.6 min | shard 12, repeat |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 14 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 11 |
| `screening-judge.spec.ts` | 30 | 0.2 min | shard 8, repeat |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 10 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 6 | 0.1 min | shard 11, repeat |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 289.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.6 s |
