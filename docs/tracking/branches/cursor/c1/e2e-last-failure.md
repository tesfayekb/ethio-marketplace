# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48289059556 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48289059556
- Commit: `d2e33770ba0108fe3dacd373ba2b304bc62c3bec`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d94e90dd80fc… (0 read)
- Repeat: 79 of 174 tests repeated — specs directly changed 2/2, importers of a changed helper 2/7; budget 977 s
- Measured lane spread (DEC-375 b): mean 549 s, largest 671 s (lane 1, +22 %); within the 25 % limit
- Written (UTC): 2026-12-09T11:35:32.903Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 13` · user-guides.spec.ts › The Guide on the pages people use (P-1c turn b, D315) › UG-9 every covered member route draws exactly one Guide signed in — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### user-guides.spec.ts › The Guide on the pages people use (P-1c turn b, D315) › UG-9 every covered member route draws exactly one Guide signed in

- Source: `shard 13`
- Project: `desktop-1280`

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
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /rest/v1/profiles (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/my_listing_private (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e210]: Contact
      - navigation "Help" [ref=e211]:
        - heading "Help" [level=2] [ref=e212]
        - list [ref=e213]:
          - listitem [ref=e214]:
            - generic [ref=e215]: Safety
          - listitem [ref=e216]:
            - link "Why ads are refused" [ref=e217] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e218]:
        - heading "Legal" [level=2] [ref=e219]
        - list [ref=e220]:
          - listitem [ref=e221]:
            - link "Terms" [ref=e222] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e223]:
            - link "Privacy" [ref=e224] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e226]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 3 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 12 |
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
| smoke | 2026-12-09T11:16:50.110Z | 5.3 min |
| email | 2026-12-09T11:19:26.572Z | 0.3 min |
| webkit | 2026-12-09T11:17:15.194Z | 10.6 min |
| shard 1 | 2026-12-09T11:17:34.442Z | 11.2 min |
| shard 2 | 2026-12-09T11:19:09.832Z | 10.4 min |
| shard 3 | 2026-12-09T11:16:42.370Z | 8.7 min |
| shard 4 | 2026-12-09T11:17:34.465Z | 9.4 min |
| shard 5 | 2026-12-09T11:17:23.418Z | 8.5 min |
| shard 6 | 2026-12-09T11:17:17.451Z | 9.6 min |
| shard 7 | 2026-12-09T11:18:02.126Z | 11.0 min |
| shard 8 | 2026-12-09T11:17:14.287Z | 9.3 min |
| shard 9 | 2026-12-09T11:17:14.636Z | 8.4 min |
| shard 10 | 2026-12-09T11:17:43.580Z | 7.7 min |
| shard 11 | 2026-12-09T11:17:17.169Z | 8.8 min |
| shard 12 | 2026-12-09T11:17:11.756Z | 7.7 min |
| shard 13 | 2026-12-09T11:23:06.397Z | 9.5 min |
| shard 14 | 2026-12-09T11:17:27.848Z | 8.4 min |
| shard 15 | 2026-12-09T11:17:40.833Z | 9.3 min |
| shard 16 | 2026-12-09T11:17:08.624Z | 8.8 min |
| repeat | 2026-12-09T11:17:43.397Z | 16.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-screening.spec.ts` | 192 | 18.2 min | webkit, shard 16, repeat |
| `shell.spec.ts` | 234 | 10.7 min | shard 1 |
| `failure-crawl-admin-system.spec.ts` | 24 | 9.3 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.4 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 5 |
| `admin-services.spec.ts` | 48 | 7.0 min | smoke, shard 15 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 7 |
| `ad-page.spec.ts` | 104 | 6.2 min | webkit, shard 7 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 6 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 15 |
| `admin-roles.spec.ts` | 32 | 5.7 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 14 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 4.3 min | webkit, shard 1 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 3 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 8 |
| `screening-pipeline.spec.ts` | 162 | 4.0 min | smoke, shard 12, repeat |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 10 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 9 |
| `admin-translations-governance.spec.ts` | 32 | 3.7 min | smoke, shard 3 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 9 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 16 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 2.3 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 10 | 2.0 min | shard 11 |
| `user-guides.spec.ts` | 18 | 1.9 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 15 |
| `admin-guides.spec.ts` | 14 | 1.8 min | shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 4 |
| `press.spec.ts` | 22 | 1.2 min | shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 6 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 7 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 4 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 3 |
| `screening-readings.spec.ts` | 42 | 0.9 min | shard 14, repeat |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 12 |
| `settings.spec.ts` | 16 | 0.9 min | shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 11 |
| `feed-index.spec.ts` | 90 | 0.7 min | shard 14, repeat |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 7 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 10 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 4 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 306.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.3 s |
| `user-guides.spec.ts` › UG-9 every covered member route draws exactly one Guide signed in | desktop-1280 | 66.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 61.6 s |
