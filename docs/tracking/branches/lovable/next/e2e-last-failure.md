# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46319769553 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46319769553
- Commit: `9379ff9c9c2d7f7c458dbc79545fcccc16f79cf2`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-07e13e106ffa… (0 read)
- Repeat: 12 of 12 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 914 s; the time cap left 6 test runs
- Measured lane spread (DEC-375 b): mean 518 s, largest 679 s (lane 13, +31 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-29T23:16:33.349Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): repeat (2)

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 16` · admin-users.spec.ts › U1 admin users › AU-5 seam: a deactivated account cannot write a listing — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### admin-users.spec.ts › U1 admin users › AU-5 seam: a deactivated account cannot write a listing

- Source: `shard 16`
- Project: `desktop-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: [e2e:browser-client] the page's database client never arrived: the app hands it over after mount (DEC-261) and none was there within 15000 ms (page.waitForFunction: Target page, context or browser has been closed)

   at helpers/browser-client.ts:89

  87 |     await page.waitForFunction(() => Boolean(window.__ethioSupabase), undefined, { timeout });
  88 |   } catch (error) {
> 89 |     throw new Error(clientNeverArrived(timeout, error));
     |           ^
  90 |   }
  91 | }
  92 |
    at awaitBrowserClient (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/browser-client.ts:89:11)
    at inBrowserClient (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/browser-client.ts:112:3)
    at expectAal2 (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:1298:13)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-users.spec.ts:350:5
```

Context: context file not found for `admin-users-U1-admin-users-AU-5-seam-a-deactivated-account-cannot-write-a-listing-desktop-1280` — Playwright's name `admin-users-U1-admin-users-a89ff-ount-cannot-write-a-listing-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1034s for the test suite to run
(no place given)
```

```text
Timed out waiting 1034s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 7, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 15 |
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

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-29T22:51:32.148Z | 4.6 min |
| email | 2026-11-29T22:53:53.695Z | 0.3 min |
| webkit | 2026-11-29T22:52:09.897Z | 15.3 min |
| shard 1 | 2026-11-29T22:52:13.796Z | 11.2 min |
| shard 2 | 2026-11-29T22:52:35.991Z | 10.4 min |
| shard 3 | 2026-11-29T22:51:19.766Z | 7.2 min |
| shard 4 | 2026-11-29T22:51:11.831Z | 7.7 min |
| shard 5 | 2026-11-29T22:51:05.927Z | 7.1 min |
| shard 6 | 2026-11-29T22:51:49.245Z | 7.7 min |
| shard 7 | 2026-11-29T22:51:48.072Z | 9.2 min |
| shard 8 | 2026-11-29T22:51:58.127Z | 7.9 min |
| shard 9 | 2026-11-29T22:52:26.593Z | 8.9 min |
| shard 10 | 2026-11-29T22:51:29.882Z | 7.6 min |
| shard 11 | 2026-11-29T22:52:10.631Z | 9.4 min |
| shard 12 | 2026-11-29T22:52:58.208Z | 7.4 min |
| shard 13 | 2026-11-29T22:56:04.392Z | 11.3 min |
| shard 14 | 2026-11-29T22:53:48.945Z | 9.9 min |
| shard 15 | 2026-11-29T22:51:16.381Z | 7.8 min |
| shard 16 | 2026-11-29T22:51:16.958Z | 7.6 min |
| repeat | 2026-11-29T22:58:04.378Z | 17.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `dialogs.spec.ts` | 180 | 22.9 min | webkit, shard 8, repeat |
| `shell.spec.ts` | 234 | 10.9 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 22 | 10.7 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 8.1 min | webkit, shard 11 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.4 min | shard 13 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.1 min | shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.0 min | shard 5 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 14 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 9 |
| `admin-roles.spec.ts` | 30 | 6.1 min | shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 5.6 min | shard 7 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 16 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 15 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.0 min | shard 7 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 4.5 min | shard 2 |
| `posting-routes.spec.ts` | 80 | 4.2 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 4 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.7 min | webkit, shard 8 |
| `admin-translations-governance.spec.ts` | 24 | 3.6 min | smoke, shard 6 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 1 |
| `admin-monetisation.spec.ts` | 34 | 3.3 min | smoke, shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 11 |
| `failure-crawl-public.spec.ts` | 26 | 3.1 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 12 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 5 |
| `choice-lists.spec.ts` | 96 | 2.7 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 14 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.9 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 10 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 8 |
| `one-line-slots-admin.spec.ts` | 10 | 1.8 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.5 min | shard 13 |
| `press.spec.ts` | 22 | 1.4 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 1 |
| `phone-frame.spec.ts` | 18 | 1.3 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 15 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 16 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 12 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.7 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 1 |
| `settings.spec.ts` | 16 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 16 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.6 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.6 min | shard 2 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 13 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 10 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 4 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 5 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 280.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.3 s |
| `admin-users.spec.ts` › AU-5 seam: a deactivated account cannot write a listing | desktop-1280 | 78.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 62.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 59.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.7 s |
