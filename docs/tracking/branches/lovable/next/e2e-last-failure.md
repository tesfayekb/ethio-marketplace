# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46250054274 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46250054274
- Commit: `641fbbf0f7e1417cae8280a732d57ce1cce5bb20`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-6d36f61633bd… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 496 s, largest 624 s (lane 2, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-29T10:16:16.874Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 15` · choice-lists.spec.ts › choice lists at 360, light › CL-E4 the row-actions menu (360, light) — Error: Timeout 10000ms exceeded while waiting on the predicate

## Flaky bodies (DEC-078)

### choice-lists.spec.ts › choice lists at 360, light › CL-E4 the row-actions menu (360, light)

- Source: `shard 15`
- Project: `mobile-360`

```text
Error: Timeout 10000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: Timeout 10000ms exceeded while waiting on the predicate

  77 | async function scales(page: Page, panel: Locator): Promise<string[]> {
  78 |   // Poll on truth (J7): every opening animation on the panel has finished.
> 79 |   await expect
     |   ^
  80 |     .poll(() => panel.evaluate((el) => el.getAnimations().every((a) => a.playState === "finished")))
  81 |     .toBe(true);
  82 |   return page.evaluate(() => (window as unknown as { __clScales: string[] }).__clScales);
    at scales (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/choice-lists.spec.ts:79:3)
    at judge (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/choice-lists.spec.ts:114:11)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/choice-lists.spec.ts:440:9
```

Context: context file not found for `choice-lists-choice-lists-at-360-light-CL-E4-the-row-actions-menu-360-light-mobile-360` — Playwright's name `choice-lists-choice-lists--f4457-row-actions-menu-360-light--mobile-360`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 10, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 10 |
| `categories file too large` (quiet) | 2 | shard 10 |
| `categories nulByte` (quiet) | 2 | shard 10 |
| `categories unknownColumn` (quiet) | 2 | shard 10 |
| `countries badHeader` (quiet) | 2 | shard 10 |
| `countries nulByte` (quiet) | 2 | shard 10 |
| `countries tooManyRows` (quiet) | 2 | shard 10 |
| `countries unknownColumn` (quiet) | 2 | shard 10 |
| `countries wrongFile` (quiet) | 2 | shard 10 |
| `definitions nulByte` (quiet) | 2 | shard 10 |
| `definitions tooManyRows` (quiet) | 2 | shard 10 |
| `definitions unknownColumn` (quiet) | 2 | shard 10 |
| `links unknownColumn` (quiet) | 2 | shard 10 |
| `locations badHeader` (quiet) | 2 | shard 10 |
| `locations file too large` (quiet) | 2 | shard 10 |
| `locations nulByte` (quiet) | 2 | shard 10 |
| `locations unknownColumn` (quiet) | 2 | shard 10 |
| `locations wrongFile` (quiet) | 2 | shard 10 |
| `strings badHeader` (quiet) | 2 | shard 10 |
| `strings emptyFile` (quiet) | 2 | shard 10 |
| `strings nulByte` (quiet) | 2 | shard 10 |
| `strings tooManyRows` (quiet) | 2 | shard 10 |
| `strings unknownColumn` (quiet) | 2 | shard 10 |
| `strings wrongFile` (quiet) | 2 | shard 10 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-29T10:03:41.240Z | 5.8 min |
| email | 2026-11-29T10:02:56.461Z | 0.3 min |
| webkit | 2026-11-29T10:03:27.619Z | 10.8 min |
| shard 1 | 2026-11-29T10:02:56.392Z | 7.3 min |
| shard 2 | 2026-11-29T10:03:09.612Z | 10.4 min |
| shard 3 | 2026-11-29T10:02:38.708Z | 7.7 min |
| shard 4 | 2026-11-29T10:03:41.332Z | 8.8 min |
| shard 5 | 2026-11-29T10:05:44.341Z | 8.0 min |
| shard 6 | 2026-11-29T10:03:08.667Z | 8.9 min |
| shard 7 | 2026-11-29T10:02:50.426Z | 8.6 min |
| shard 8 | 2026-11-29T10:03:25.846Z | 7.7 min |
| shard 9 | 2026-11-29T10:03:34.544Z | 9.6 min |
| shard 10 | 2026-11-29T10:03:04.677Z | 7.1 min |
| shard 11 | 2026-11-29T10:05:20.027Z | 6.9 min |
| shard 12 | 2026-11-29T10:03:05.909Z | 7.2 min |
| shard 13 | 2026-11-29T10:03:52.324Z | 9.5 min |
| shard 14 | 2026-11-29T10:03:04.266Z | 7.6 min |
| shard 15 | 2026-11-29T10:06:11.615Z | 9.0 min |
| shard 16 | 2026-11-29T10:03:00.943Z | 7.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.5 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.3 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.1 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 30 | 6.6 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 13 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 7 |
| `admin-screening.spec.ts` | 64 | 6.4 min | webkit, shard 15 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 5 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 9 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 6 |
| `mfa-stepup.spec.ts` | 28 | 4.9 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 16 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.7 min | shard 16 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 11 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 6 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 4 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 10 |
| `admin-translations-governance.spec.ts` | 24 | 4.0 min | smoke, shard 2 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 3.8 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 10 |
| `failure-crawl-public.spec.ts` | 26 | 2.6 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 1 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 13 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 4 |
| `legal-certify.spec.ts` | 48 | 2.0 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 8 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 5 |
| `press.spec.ts` | 22 | 1.2 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 7 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 14 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 12 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 16 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 5 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 1 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 13 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 11 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 7 |
| `settings.spec.ts` | 16 | 0.6 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 0.6 min | shard 3 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 3 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 11 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 7 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 11 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 288.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 123.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 111.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 81.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 58.1 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 54.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 51.8 s |
