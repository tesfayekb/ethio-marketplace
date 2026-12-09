# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48384835172 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48384835172
- Commit: `6ab9439e3ceb867731c8bae5718d3359aa76ad71`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-04be3ec13146… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 559 s, largest 665 s (lane 1, +19 %); within the 25 % limit
- Written (UTC): 2026-12-09T19:40:30.365Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 16` · admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-5 the spend by day: the last 30 days of the nine features, newest first; the page shows it under the table — Error: expect(locator).toBeVisible() failed

## Flaky bodies (DEC-078)

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-5 the spend by day: the last 30 days of the nine features, newest first; the page shows it under the table

- Source: `shard 16`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('ai-days').getByTestId('ai-days-empty')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('ai-days').getByTestId('ai-days-empty')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('ai-days').getByTestId('ai-days-empty')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('ai-days').getByTestId('ai-days-empty')


  682 |     );
  683 |     if (rows.length === 0) {
> 684 |       await expect(section.getByTestId("ai-days-empty")).toBeVisible();
      |                                                          ^
  685 |     } else {
  686 |       // The section is drawn once (no table-and-cards twin), so its first row is its own.
  687 |       await expect(section.getByTestId("ai-days-row").nth(0)).toBeVisible();
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:684:58
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /rest/v1/rpc/admin_ai_spend_days ({"code":"P0D01","details":null,"hint":null,"message":"badValue:days"})
[client-error] HTTP 400 POST /rest/v1/rpc/admin_ai_spend_days ({"code":"P0D01","details":null,"hint":null,"message":"badValue:days"})
```

Context:

```text
            - generic [ref=e923]: Contact
      - navigation "Help" [ref=e924]:
        - heading "Help" [level=2] [ref=e925]
        - list [ref=e926]:
          - listitem [ref=e927]:
            - generic [ref=e928]: Safety
          - listitem [ref=e929]:
            - link "Why ads are refused" [ref=e930] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e931]:
        - heading "Legal" [level=2] [ref=e932]
        - list [ref=e933]:
          - listitem [ref=e934]:
            - link "Terms" [ref=e935] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e936]:
            - link "Privacy" [ref=e937] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e939]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 2 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 10 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 10 |
| `definitions badHeader` (quiet) | 4 | shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 10 |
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

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 156 of 156

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-09T19:25:11.355Z | 5.8 min |
| email | 2026-12-09T19:25:21.450Z | 0.3 min |
| webkit | 2026-12-09T19:28:19.969Z | 10.5 min |
| shard 1 | 2026-12-09T19:28:18.027Z | 11.1 min |
| shard 2 | 2026-12-09T19:25:25.397Z | 9.9 min |
| shard 3 | 2026-12-09T19:26:24.408Z | 7.8 min |
| shard 4 | 2026-12-09T19:24:39.929Z | 8.6 min |
| shard 5 | 2026-12-09T19:25:30.895Z | 10.1 min |
| shard 6 | 2026-12-09T19:25:43.872Z | 10.1 min |
| shard 7 | 2026-12-09T19:24:50.562Z | 7.7 min |
| shard 8 | 2026-12-09T19:25:07.843Z | 9.5 min |
| shard 9 | 2026-12-09T19:25:42.968Z | 9.2 min |
| shard 10 | 2026-12-09T19:26:49.143Z | 7.9 min |
| shard 11 | 2026-12-09T19:25:30.343Z | 10.3 min |
| shard 12 | 2026-12-09T19:25:55.341Z | 9.4 min |
| shard 13 | 2026-12-09T19:25:20.765Z | 8.9 min |
| shard 14 | 2026-12-09T19:25:47.037Z | 9.6 min |
| shard 15 | 2026-12-09T19:25:30.704Z | 10.5 min |
| shard 16 | 2026-12-09T19:25:58.893Z | 8.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.2 min | shard 1 |
| `failure-crawl-admin-system.spec.ts` | 24 | 9.6 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.9 min | webkit, shard 11 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 8 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 6.2 min | shard 15 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 7 |
| `admin-services.spec.ts` | 48 | 6.0 min | smoke, shard 16 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 9 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 9 |
| `post-wizard-where.spec.ts` | 32 | 5.0 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 10 |
| `failure-crawl-public.spec.ts` | 30 | 4.9 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 5 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 1 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.0 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 10 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 2 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 13 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 14 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.2 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 16 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 14 |
| `one-line-slots-admin.spec.ts` | 16 | 2.3 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 5 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `admin-guides.spec.ts` | 22 | 1.9 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 7 |
| `phone-frame.spec.ts` | 26 | 1.5 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 6 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 11 |
| `screening-pipeline.spec.ts` | 54 | 1.2 min | smoke, shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 7 |
| `press.spec.ts` | 22 | 1.0 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 1 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 14 |
| `settings.spec.ts` | 16 | 0.8 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 13 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 11 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 2 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 11 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 77.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 69.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 64.1 s |
