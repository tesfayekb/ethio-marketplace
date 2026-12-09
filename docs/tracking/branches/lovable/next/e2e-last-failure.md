# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48200739761 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48200739761
- Commit: `f29966ee8c86014ad8c9cc8b2622a32572a7eeb4`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-64dc80c9e9c2… (0 read)
- Repeat: 13 of 129 tests repeated — specs directly changed 4/4, importers of a changed helper 0/0; budget 988 s
- Measured lane spread (DEC-375 b): mean 521 s, largest 694 s (lane 16, +33 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-09T01:17:05.085Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 14` · post-wizard-place.spec.ts › POSTING WIZARD › PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan — Error: PW-11: the sub-city level never rendered

## Flaky bodies (DEC-078)

### post-wizard-place.spec.ts › POSTING WIZARD › PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: PW-11: the sub-city level never rendered

expect(locator).toBeVisible() failed

Locator: getByTestId('post-where-subcity')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - PW-11: the sub-city level never rendered with timeout 10000ms
  - waiting for getByTestId('post-where-subcity')

--- further error 1 ---
Error: PW-11: the sub-city level never rendered

expect(locator).toBeVisible() failed

Locator: getByTestId('post-where-subcity')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - PW-11: the sub-city level never rendered with timeout 10000ms
  - waiting for getByTestId('post-where-subcity')


  334 |     // D19 — the sub-city level, with WHOLE-CITY coverage offered first.
  335 |     const subCity = page.getByTestId("post-where-subcity");
> 336 |     await expect(subCity, "PW-11: the sub-city level never rendered").toBeVisible();
      |                                                                       ^
  337 |     await expect(
  338 |       subCity.locator('option[value=""]'),
```

Context: context file not found for `post-wizard-place-POSTING-WIZARD-PW-11-where-the-market-is-prefilled-from-the-edge-a-city-with-sub-cities-offers-all-of-it-and-a-second-place-is-refused-by-the-plan-mobile-360` — Playwright's name `post-wizard-place-POSTING--47508-lace-is-refused-by-the-plan-mobile-360`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 14 |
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

- Count: 8 · Sources: smoke, shard 15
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
| smoke | 2026-12-09T01:02:38.350Z | 5.9 min |
| email | 2026-12-09T01:02:21.790Z | 0.3 min |
| webkit | 2026-12-09T01:03:14.446Z | 12.6 min |
| shard 1 | 2026-12-09T01:02:08.014Z | 7.3 min |
| shard 2 | 2026-12-09T01:02:26.451Z | 10.3 min |
| shard 3 | 2026-12-09T01:02:08.862Z | 8.2 min |
| shard 4 | 2026-12-09T01:02:50.076Z | 8.3 min |
| shard 5 | 2026-12-09T01:02:17.361Z | 7.9 min |
| shard 6 | 2026-12-09T01:01:55.484Z | 7.5 min |
| shard 7 | 2026-12-09T01:02:54.615Z | 8.5 min |
| shard 8 | 2026-12-09T01:02:38.683Z | 8.1 min |
| shard 9 | 2026-12-09T01:02:42.938Z | 9.3 min |
| shard 10 | 2026-12-09T01:01:48.423Z | 8.2 min |
| shard 11 | 2026-12-09T01:02:17.548Z | 8.4 min |
| shard 12 | 2026-12-09T01:02:53.109Z | 7.7 min |
| shard 13 | 2026-12-09T01:06:21.287Z | 9.0 min |
| shard 14 | 2026-12-09T01:04:50.762Z | 9.0 min |
| shard 15 | 2026-12-09T01:04:38.633Z | 9.5 min |
| shard 16 | 2026-12-09T01:04:29.529Z | 11.6 min |
| repeat | 2026-12-09T01:02:40.252Z | 6.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 246 | 9.5 min | shard 1, repeat |
| `failure-crawl-admin-system.spec.ts` | 24 | 9.2 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.9 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 9 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 7 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 8 |
| `import-security.spec.ts` | 36 | 5.7 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 14 |
| `admin-services.spec.ts` | 48 | 5.7 min | smoke, shard 10 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 15 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 7 |
| `my-listings-screening.spec.ts` | 98 | 3.9 min | shard 4, repeat |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 9 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 15 |
| `photo-pipeline.spec.ts` | 74 | 3.9 min | webkit, shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 4 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 13 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 11 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 14 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 1 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 5 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 14 |
| `admin-guides.spec.ts` | 14 | 2.2 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 1.8 min | shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.8 min | shard 16 |
| `admin-errors.spec.ts` | 28 | 1.8 min | shard 7, repeat |
| `one-line-slots-admin.spec.ts` | 10 | 1.7 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 11 |
| `screening-pipeline.spec.ts` | 54 | 1.4 min | smoke, shard 11 |
| `rbac.spec.ts` | 42 | 1.2 min | shard 7, repeat |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 7 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 5 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 11 |
| `press.spec.ts` | 22 | 1.0 min | shard 12 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 16 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 16 |
| `settings.spec.ts` | 16 | 0.7 min | shard 15 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 2 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `screening-judge.spec.ts` | 20 | 0.5 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 60.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 59.2 s |
