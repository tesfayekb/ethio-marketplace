# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48047226143 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48047226143
- Commit: `6456c1d7afb5419db4244316fec307fb925f6671`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-450adead9150… (0 read)
- Repeat: 32 of 107 tests repeated — specs directly changed 3/3, importers of a changed helper 1/9; budget 999 s
- Measured lane spread (DEC-375 b): mean 522 s, largest 647 s (lane 2, +24 %); within the 25 % limit
- Written (UTC): 2026-12-08T11:32:08.392Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

71 line(s), 29 message(s): 2 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 16 |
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
| `gate fetch threw upstream ssr language gate timed out after <n>ms` | 1 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4 · CL-E6 the phone-code picker (1440, light) ×2 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×2

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

### gate fetch threw upstream ssr language gate timed out after <n>ms

- Count: 1 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LGA-19 extra-language draft round trip and unknownFact publish refusal ×1 · LGA-20 published translation saves once; a stale second panel shows translationE ×1

```text
[WebServer] [req [account id]] [ssr-error] /__root gate fetch threw upstream ssr language gate timed out after 1500ms
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 158 of 158

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-08T11:15:22.732Z | 5.6 min |
| email | 2026-12-08T11:15:32.676Z | 0.4 min |
| webkit | 2026-12-08T11:15:54.114Z | 15.4 min |
| shard 1 | 2026-12-08T11:15:09.841Z | 10.3 min |
| shard 2 | 2026-12-08T11:15:52.225Z | 10.8 min |
| shard 3 | 2026-12-08T11:15:57.128Z | 9.4 min |
| shard 4 | 2026-12-08T11:15:43.447Z | 8.1 min |
| shard 5 | 2026-12-08T11:15:54.377Z | 9.1 min |
| shard 6 | 2026-12-08T11:15:24.012Z | 7.7 min |
| shard 7 | 2026-12-08T11:15:48.924Z | 7.9 min |
| shard 8 | 2026-12-08T11:14:56.135Z | 7.5 min |
| shard 9 | 2026-12-08T11:19:41.142Z | 8.9 min |
| shard 10 | 2026-12-08T11:15:49.967Z | 8.3 min |
| shard 11 | 2026-12-08T11:17:52.784Z | 8.5 min |
| shard 12 | 2026-12-08T11:15:17.006Z | 8.5 min |
| shard 13 | 2026-12-08T11:17:55.517Z | 7.8 min |
| shard 14 | 2026-12-08T11:15:52.758Z | 10.4 min |
| shard 15 | 2026-12-08T11:15:00.590Z | 7.4 min |
| shard 16 | 2026-12-08T11:16:29.705Z | 8.6 min |
| repeat | 2026-12-08T11:15:10.186Z | 14.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 16.3 min | smoke, shard 10, repeat |
| `failure-crawl-admin-system.spec.ts` | 28 | 11.6 min | shard 2, repeat |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.9 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 7 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 14 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 6 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 9 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 12 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 12 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 11 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.7 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 2 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 1 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 3.8 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 13 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 3 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 13 |
| `admin-shell.spec.ts` | 16 | 2.9 min | shard 3, repeat |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 10 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 12 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 2.1 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 14 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 9 |
| `admin-guides.spec.ts` | 14 | 1.7 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 15 |
| `my-listings-screening.spec.ts` | 36 | 1.6 min | shard 7, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 11 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 7 |
| `press.spec.ts` | 22 | 1.0 min | shard 10 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `screening-pipeline.spec.ts` | 44 | 0.9 min | smoke, shard 9 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 3 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 6 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 13 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.8 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 2 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 9 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 126.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.3 s |
