# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46570057010 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46570057010
- Commit: `9a97cec073afa243d26ddf537f539d73dc330ccd`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-54a6c4307e49… (0 read)
- Repeat: 46 of 163 tests repeated — specs directly changed 2/3, importers of a changed helper 0/0; budget 878 s
- Measured lane spread (DEC-375 b): mean 507 s, largest 698 s (lane 13, +38 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T04:00:21.931Z
- Post-test warnings: 61
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 11` · user-guides.spec.ts › The Guide on the pages people use (P-1c turn b, D315) › UG-9 every covered member route draws exactly one Guide signed in — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### user-guides.spec.ts › The Guide on the pages people use (P-1c turn b, D315) › UG-9 every covered member route draws exactly one Guide signed in

- Source: `shard 11`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('post-edit-guide')


  49 |
  50 | async function openGuide(page: Page, anchor: string): Promise<Locator> {
> 51 |   await page.getByTestId(`${anchor}-guide`).click();
     |                                             ^
  52 |   const sheet = page.getByTestId(`${anchor}-guide-sheet`);
  53 |   await expect(sheet).toBeVisible({ timeout: 20000 });
  54 |   await expect(sheet.getByTestId(`${anchor}-guide-body`)).toBeVisible({ timeout: 20000 });
    at openGuide (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/user-guides.spec.ts:51:45)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/user-guides.spec.ts:259:25
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/my_listing_private (net::ERR_FAILED)
```

Context:

```text
          - listitem [ref=e157]:
            - generic [ref=e158]: About
          - listitem [ref=e159]:
            - generic [ref=e160]: Contact
      - navigation "Help" [ref=e161]:
        - heading "Help" [level=2] [ref=e162]
        - list [ref=e163]:
          - listitem [ref=e164]:
            - generic [ref=e165]: Safety
      - navigation "Legal" [ref=e166]:
        - heading "Legal" [level=2] [ref=e167]
        - list [ref=e168]:
          - listitem [ref=e169]:
            - link "Terms" [ref=e170] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e171]:
            - link "Privacy" [ref=e172] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e174]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 7, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 16 |
| `categories file too large` (quiet) | 2 | shard 7 |
| `categories nulByte` (quiet) | 2 | shard 7 |
| `categories unknownColumn` (quiet) | 2 | shard 7 |
| `countries badHeader` (quiet) | 2 | shard 7 |
| `countries nulByte` (quiet) | 2 | shard 7 |
| `countries tooManyRows` (quiet) | 2 | shard 7 |
| `countries unknownColumn` (quiet) | 2 | shard 7 |
| `countries wrongFile` (quiet) | 2 | shard 7 |
| `definitions nulByte` (quiet) | 2 | shard 7 |
| `definitions tooManyRows` (quiet) | 2 | shard 7 |
| `definitions unknownColumn` (quiet) | 2 | shard 7 |
| `links unknownColumn` (quiet) | 2 | shard 7 |
| `locations badHeader` (quiet) | 2 | shard 7 |
| `locations file too large` (quiet) | 2 | shard 7 |
| `locations nulByte` (quiet) | 2 | shard 7 |
| `locations unknownColumn` (quiet) | 2 | shard 7 |
| `locations wrongFile` (quiet) | 2 | shard 7 |
| `strings badHeader` (quiet) | 2 | shard 7 |
| `strings emptyFile` (quiet) | 2 | shard 7 |
| `strings nulByte` (quiet) | 2 | shard 7 |
| `strings tooManyRows` (quiet) | 2 | shard 7 |
| `strings unknownColumn` (quiet) | 2 | shard 7 |
| `strings wrongFile` (quiet) | 2 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T03:45:17.028Z | 5.1 min |
| email | 2026-12-01T03:42:36.219Z | 0.3 min |
| webkit | 2026-12-01T03:43:40.366Z | 11.8 min |
| shard 1 | 2026-12-01T03:42:43.815Z | 7.6 min |
| shard 2 | 2026-12-01T03:43:29.486Z | 7.9 min |
| shard 3 | 2026-12-01T03:46:56.429Z | 8.6 min |
| shard 4 | 2026-12-01T03:43:20.250Z | 7.4 min |
| shard 5 | 2026-12-01T03:43:00.970Z | 8.6 min |
| shard 6 | 2026-12-01T03:43:45.609Z | 10.1 min |
| shard 7 | 2026-12-01T03:43:27.199Z | 9.7 min |
| shard 8 | 2026-12-01T03:43:31.458Z | 9.2 min |
| shard 9 | 2026-12-01T03:43:22.776Z | 7.2 min |
| shard 10 | 2026-12-01T03:42:45.643Z | 7.8 min |
| shard 11 | 2026-12-01T03:44:37.109Z | 8.1 min |
| shard 12 | 2026-12-01T03:42:51.078Z | 7.2 min |
| shard 13 | 2026-12-01T03:45:25.930Z | 11.6 min |
| shard 14 | 2026-12-01T03:43:31.945Z | 8.6 min |
| shard 15 | 2026-12-01T03:43:04.667Z | 7.4 min |
| shard 16 | 2026-12-01T03:42:42.538Z | 8.4 min |
| repeat | 2026-12-01T03:44:38.300Z | 14.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `sage-bands.spec.ts` | 380 | 15.4 min | shard 9, repeat |
| `failure-crawl-admin-content.spec.ts` | 24 | 11.1 min | shard 13 |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `admin-attributes-library.spec.ts` | 42 | 7.9 min | shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 2 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 8 |
| `import-security.spec.ts` | 36 | 7.3 min | shard 7 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.3 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 9 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 30 | 5.7 min | shard 10 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 11 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 13 |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 5 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 5.3 min | shard 5 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 4.1 min | shard 3 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 6 |
| `admin-translations-governance.spec.ts` | 24 | 4.0 min | smoke, shard 4 |
| `posting-routes.spec.ts` | 80 | 4.0 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.6 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.2 min | smoke, shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 16 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 9 |
| `legal-certify.spec.ts` | 48 | 2.8 min | shard 8 |
| `failure-crawl-public.spec.ts` | 28 | 2.8 min | shard 2 |
| `choice-lists.spec.ts` | 96 | 2.7 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 12 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.3 min | shard 14 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 15 |
| `admin-guides.spec.ts` | 14 | 2.0 min | shard 14 |
| `user-guides.spec.ts` | 18 | 1.9 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 2 |
| `shell-bands.spec.ts` | 80 | 1.8 min | smoke, shard 4, repeat |
| `one-line-slots-admin.spec.ts` | 10 | 1.8 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 2 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 3 |
| `press.spec.ts` | 22 | 1.0 min | shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 11 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 15 |
| `settings.spec.ts` | 16 | 0.8 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 2 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 14 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 1 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 11 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 7 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.0 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 284.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 83.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 69.4 s |
| `user-guides.spec.ts` › UG-9 every covered member route draws exactly one Guide signed in | mobile-360 | 66.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 61.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 58.9 s |
