# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46207346834 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46207346834
- Commit: `1bd9a2a84ff7e92db2cf3659bbac46780c9b8dd7`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-2e0ce06125a5… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 469 s, largest 591 s (lane 2, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-29T00:55:42.852Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 7` · choice-lists.spec.ts › choice lists at 1440, dark › CL-E10 the account menu's parts equal the other lists' (1440, dark) — Error: expect(locator).toBeVisible() failed

## Flaky bodies (DEC-078)

### choice-lists.spec.ts › choice lists at 1440, dark › CL-E10 the account menu's parts equal the other lists' (1440, dark)

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('style-row-1-menu')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('style-row-1-menu')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('style-row-1-menu')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('style-row-1-menu')


  394 |         const rowMenu = page.getByTestId("style-row-1-menu");
  395 |         await page.getByTestId("style-row-1-more").click();
> 396 |         await expect(rowMenu).toBeVisible();
      |                               ^
  397 |         const rowParts = await partsOf(rowMenu);
  398 |         await closeMenu(page, rowMenu);
  399 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/choice-lists.spec.ts:396:31
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: [client-error] gate fetch threw
```

Context: context file not found for `choice-lists-choice-lists-at-1440-dark-CL-E10-the-account-menu-s-parts-equal-the-other-lists-1440-dark-desktop-1280` — Playwright's name `choice-lists-choice-lists--32f8c--the-other-lists-1440-dark--desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 11, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 13 |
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

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-29T00:43:20.297Z | 4.8 min |
| email | 2026-11-29T00:43:51.385Z | 0.4 min |
| webkit | 2026-11-29T00:43:37.745Z | 9.1 min |
| shard 1 | 2026-11-29T00:43:44.616Z | 7.4 min |
| shard 2 | 2026-11-29T00:42:59.268Z | 9.8 min |
| shard 3 | 2026-11-29T00:43:08.242Z | 7.2 min |
| shard 4 | 2026-11-29T00:43:00.936Z | 7.6 min |
| shard 5 | 2026-11-29T00:43:51.249Z | 8.0 min |
| shard 6 | 2026-11-29T00:43:28.912Z | 7.9 min |
| shard 7 | 2026-11-29T00:43:21.777Z | 7.0 min |
| shard 8 | 2026-11-29T00:43:56.292Z | 8.0 min |
| shard 9 | 2026-11-29T00:43:55.239Z | 9.4 min |
| shard 10 | 2026-11-29T00:45:50.380Z | 6.6 min |
| shard 11 | 2026-11-29T00:43:25.214Z | 7.7 min |
| shard 12 | 2026-11-29T00:43:44.570Z | 8.0 min |
| shard 13 | 2026-11-29T00:43:41.708Z | 7.7 min |
| shard 14 | 2026-11-29T00:43:24.055Z | 7.4 min |
| shard 15 | 2026-11-29T00:44:34.656Z | 6.1 min |
| shard 16 | 2026-11-29T00:45:31.917Z | 9.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.8 min | shard 2 |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.3 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 6 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.1 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 5 |
| `auth-signout.spec.ts` | 44 | 6.1 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 46 | 5.8 min | smoke, shard 8 |
| `admin-roles.spec.ts` | 28 | 5.6 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 10 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 9 |
| `admin-locations.spec.ts` | 44 | 5.3 min | shard 14 |
| `dialogs.spec.ts` | 36 | 5.2 min | webkit, shard 13 |
| `admin-listings.spec.ts` | 82 | 5.2 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 7 |
| `feed-screens.spec.ts` | 40 | 5.0 min | webkit, shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 12 |
| `ad-page.spec.ts` | 104 | 4.4 min | webkit, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 7 |
| `photo-pipeline.spec.ts` | 74 | 3.6 min | webkit, shard 15 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 4 |
| `admin-translations-governance.spec.ts` | 20 | 3.3 min | smoke, shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.1 min | shard 2 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 14 |
| `failure-crawl-public.spec.ts` | 26 | 2.6 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 10 |
| `legal-admin.spec.ts` | 44 | 2.5 min | shard 6 |
| `admin-countries.spec.ts` | 18 | 2.4 min | smoke, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 6 |
| `admin-audit.spec.ts` | 16 | 2.2 min | shard 5 |
| `legal-certify.spec.ts` | 44 | 2.1 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 12 |
| `sage-ad-page.spec.ts` | 30 | 1.9 min | webkit, shard 10 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.5 min | smoke, webkit, shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.4 min | webkit, shard 7 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.2 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `press.spec.ts` | 22 | 1.1 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 16 |
| `one-line-slots-admin.spec.ts` | 10 | 1.0 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 14 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 16 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 13 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 3 |
| `phone-frame.spec.ts` | 18 | 0.8 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 2 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 0.7 min | webkit, shard 10 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 7 |
| `settings.spec.ts` | 16 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `layout.spec.ts` | 18 | 0.4 min | webkit, shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 12 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `legal-pages.spec.ts` | 10 | 0.3 min | shard 7 |
| `admin-services.spec.ts` | 10 | 0.3 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.2 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `auth-reset.spec.ts` | 6 | 0.2 min | shard 6 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `auth-signin-errors.spec.ts` | 5 | 0.1 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `offline.spec.ts` | 2 | 0.0 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 279.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 123.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 108.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 65.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 61.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 57.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 56.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 52.6 s |
