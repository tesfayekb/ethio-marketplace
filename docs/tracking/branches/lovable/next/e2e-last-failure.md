# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48989703460 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48989703460
- Commit: `61c56643103fe5119186bb206f43a9011dcce97b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-7de0f50e2a57… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 542 s, largest 667 s (lane 1, +23 %); within the 25 % limit
- Written (UTC): 2026-12-12T15:31:05.651Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 11` · ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  1206 |       await refresh.focus();
  1207 |       await expect(refresh, "the person can reach Refresh inside the dialog").toBeFocused();
> 1208 |       await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
       |                                                          ^
  1209 |     } finally {
  1210 |       await page.context().setOffline(false);
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-CI29QQte.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the large map failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/map-large-BwJYJlbg.js
[client-error] console.error: [client-error] the map failed to load: Unable to preload CSS for http://127.0.0.1:4173/assets/leaflet-vh-t_kPv.css
[client-error] request failed: GET /assets/sw-register-CI29QQte.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-CUUPsvFu.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/map-large-BwJYJlbg.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/leaflet-vh-t_kPv.css (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/map/tiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - dialog "Location" [ref=e2]:
    - generic [ref=e4]:
      - img [ref=e6]
      - heading "Location" [level=2] [ref=e10]
    - generic [ref=e12]:
      - alert [ref=e15]:
        - generic [ref=e16]: Part of this page didn't load. Check your connection, then refresh the page.
        - button "Refresh page" [active] [ref=e17] [cursor=pointer]
      - paragraph [ref=e18]: The ad's area, about 500 metres across.
    - generic [ref=e19]:
      - generic [ref=e20]: Part of this page didn't load. Check your connection, then refresh the page.
      - button "Refresh page" [ref=e21] [cursor=pointer]
      - button "Close" [ref=e22] [cursor=pointer]:
        - img
    - button "Close" [ref=e23] [cursor=pointer]:
      - img [ref=e24]
      - generic [ref=e27]: Close
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 8, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 16 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 160 of 160

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-12T15:14:18.105Z | 7.3 min |
| email | 2026-12-12T15:15:02.510Z | 0.4 min |
| webkit | 2026-12-12T15:14:10.676Z | 10.6 min |
| shard 1 | 2026-12-12T15:19:03.490Z | 11.1 min |
| shard 2 | 2026-12-12T15:14:05.255Z | 8.3 min |
| shard 3 | 2026-12-12T15:13:47.265Z | 8.4 min |
| shard 4 | 2026-12-12T15:14:05.219Z | 9.0 min |
| shard 5 | 2026-12-12T15:13:57.393Z | 8.8 min |
| shard 6 | 2026-12-12T15:13:32.055Z | 8.6 min |
| shard 7 | 2026-12-12T15:14:03.077Z | 9.7 min |
| shard 8 | 2026-12-12T15:15:43.028Z | 7.7 min |
| shard 9 | 2026-12-12T15:13:53.141Z | 7.8 min |
| shard 10 | 2026-12-12T15:16:37.635Z | 7.7 min |
| shard 11 | 2026-12-12T15:14:18.756Z | 9.7 min |
| shard 12 | 2026-12-12T15:15:04.303Z | 10.5 min |
| shard 13 | 2026-12-12T15:14:45.270Z | 9.8 min |
| shard 14 | 2026-12-12T15:14:15.646Z | 8.9 min |
| shard 15 | 2026-12-12T15:16:08.798Z | 8.7 min |
| shard 16 | 2026-12-12T15:14:32.558Z | 9.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 28 | 10.8 min | shard 1 |
| `shell.spec.ts` | 234 | 9.2 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.3 min | smoke, shard 12 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 11 |
| `admin-services.spec.ts` | 48 | 6.1 min | smoke, shard 8 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 6 |
| `import-security.spec.ts` | 36 | 5.8 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 5.7 min | webkit, shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.6 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 15 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 1 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.5 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 11 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 14 |
| `failure-crawl-public.spec.ts` | 30 | 4.3 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 7 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.2 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 12 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 3.0 min | shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 4 |
| `admin-guides.spec.ts` | 24 | 2.8 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 2 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 16 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.0 min | webkit, shard 3 |
| `screening-pipeline.spec.ts` | 68 | 1.9 min | smoke, shard 15 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `phone-frame.spec.ts` | 26 | 1.2 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 4 |
| `press.spec.ts` | 22 | 1.1 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 2 |
| `settings.spec.ts` | 16 | 0.9 min | shard 12 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 8 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 8 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 1 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 2 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 10 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 6 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 11 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 5 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 16 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `page-head.spec.ts` | 4 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `ad-translation-counts.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 9 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.5 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 61.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 59.1 s |
