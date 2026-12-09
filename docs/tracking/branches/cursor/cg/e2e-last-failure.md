# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48325468738 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48325468738
- Commit: `93bac2b6c253daed79001d14c5c6bd388fd511fd`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c7ff4ca5c169… (0 read)
- Repeat: 27 of 48 tests repeated — specs directly changed 4/5, importers of a changed helper 0/0; budget 1011 s
- Measured lane spread (DEC-375 b): mean 540 s, largest 654 s (lane 2, +21 %); within the 25 % limit
- Written (UTC): 2026-12-09T14:55:11.409Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 7 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 13 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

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
| smoke | 2026-12-09T14:39:30.352Z | 6.8 min |
| email | 2026-12-09T14:38:34.217Z | 0.3 min |
| webkit | 2026-12-09T14:39:06.667Z | 14.9 min |
| shard 1 | 2026-12-09T14:38:50.386Z | 9.1 min |
| shard 2 | 2026-12-09T14:39:14.502Z | 10.9 min |
| shard 3 | 2026-12-09T14:38:49.433Z | 8.9 min |
| shard 4 | 2026-12-09T14:38:37.452Z | 8.2 min |
| shard 5 | 2026-12-09T14:38:42.153Z | 8.5 min |
| shard 6 | 2026-12-09T14:38:59.882Z | 8.7 min |
| shard 7 | 2026-12-09T14:38:25.773Z | 9.1 min |
| shard 8 | 2026-12-09T14:42:19.722Z | 8.3 min |
| shard 9 | 2026-12-09T14:38:44.093Z | 7.9 min |
| shard 10 | 2026-12-09T14:39:54.308Z | 9.6 min |
| shard 11 | 2026-12-09T14:40:54.349Z | 7.8 min |
| shard 12 | 2026-12-09T14:39:15.145Z | 10.1 min |
| shard 13 | 2026-12-09T14:38:24.807Z | 8.2 min |
| shard 14 | 2026-12-09T14:39:17.671Z | 9.9 min |
| shard 15 | 2026-12-09T14:41:01.841Z | 10.8 min |
| shard 16 | 2026-12-09T14:38:48.146Z | 8.2 min |
| repeat | 2026-12-09T14:39:25.777Z | 12.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 24 | 10.6 min | shard 2 |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.9 min | webkit, shard 15 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.7 min | shard 3 |
| `dialogs.spec.ts` | 36 | 7.7 min | webkit, shard 12 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `admin-guides.spec.ts` | 66 | 6.8 min | shard 12, repeat |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 6 |
| `ad-page.spec.ts` | 104 | 6.5 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.1 min | shard 10 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 11 |
| `admin-services.spec.ts` | 48 | 5.8 min | smoke, shard 9 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.8 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 48 | 5.7 min | shard 8, repeat |
| `photo-pipeline.spec.ts` | 74 | 5.7 min | webkit, shard 2 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 16 |
| `admin-shell.spec.ts` | 36 | 5.4 min | shard 1, repeat |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 16 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 10 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 7 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 1 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.0 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 4 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 11 |
| `user-guides.spec.ts` | 28 | 1.6 min | shard 6, repeat |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 10 |
| `screening-pipeline.spec.ts` | 54 | 1.2 min | smoke, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `phone-frame.spec.ts` | 26 | 1.2 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 12 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 10 |
| `press.spec.ts` | 22 | 1.1 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 14 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.8 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 1 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 3 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 12 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 16 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 3 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 85.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 79.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 67.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 63.7 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 62.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.7 s |
