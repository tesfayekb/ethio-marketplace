# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47240874374 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47240874374
- Commit: `8b685f1c0c056499e202fa8ded7d5037203ad281`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e5347adab49a… (1 read: 47233734833 not green)
- Repeat: 70 of 196 tests repeated — specs directly changed 5/7, importers of a changed helper 0/9; budget 912 s
- Measured lane spread (DEC-375 b): mean 509 s, largest 624 s (lane 12, +23 %); within the 25 % limit
- Written (UTC): 2026-12-04T01:33:19.406Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 7` · ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog

- Source: `shard 7`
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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-BdLBo2B-.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the large map failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/map-large-CWuQ0Gda.js
[client-error] console.error: [client-error] the map failed to load: Unable to preload CSS for http://127.0.0.1:4173/assets/leaflet-vh-t_kPv.css
[client-error] request failed: GET /assets/sw-register-BdLBo2B-.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-DSSSnxK8.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/map-large-CWuQ0Gda.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/leaflet-vh-t_kPv.css (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/map/tiles (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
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

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 12, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

134 page×project check(s): serious=13 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0 · FCR-50 mobile serious=1 critical=0 · FCR-50 desktop serious=1 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=1 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-65 mobile serious=0 critical=0 · FCR-65 desktop serious=0 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=2 critical=0 · FCR-22 desktop serious=2 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=2 critical=0 · FCR-3 desktop serious=2 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-11 mobile serious=1 critical=0 · FCR-11 desktop serious=1 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0

Elements of the findings (INC-1467), 13 line(s):

```text
[a11y-nodes] FCR-50 mobile color-contrast .\[\&\>span\.flex\]\:contents.gap-1\.5.ms-auto > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-auto-parts"] fg=#e17100 bg=#eef1f4 ratio=2.82 | .\[\&\>span\.flex\]\:contents.gap-1\.5.ms-auto > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-vehicles"] fg=#e17100 bg=#eef1f4 ratio=2.82 | .\[\&\>span\.flex\]\:contents.gap-1\.5.ms-auto > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-cars"] fg=#e17100 bg=#eef1f4 ratio=2.82
[a11y-nodes] FCR-50 desktop color-contrast .break-words.block.min-w-0 > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-auto-parts"] fg=#e17100 bg=#eef1f4 ratio=2.82 | .break-words.block.min-w-0 > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-vehicles"] fg=#e17100 bg=#eef1f4 ratio=2.82 | .break-words.block.min-w-0 > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-cars"] fg=#e17100 bg=#eef1f4 ratio=2.82
[a11y-nodes] FCR-51 desktop color-contrast tr[data-testid="attribute-row-accessory_type"] > .lg\:table-cell.hidden.text-end > .break-words.block.min-w-0 > .text-amber-600.dark\:text-amber-400[data-incomp fg=#e17100 bg=#ffffff ratio=3.19 | tr[data-testid="attribute-row-activity_type"] > .lg\:table-cell.hidden.text-end > .break-words.block.min-w-0 > .text-amber-600.dark\:text-amber-400[data-incompl fg=#e17100 bg=#ffffff ratio=3.19 | tr:nth-child(6) > .lg\:table-cell.hidden.text-end > .break-words.block.min-w-0 > .text-amber-600.dark\:text-amber-400[data-incomplete="true"] fg=#e17100 bg=#ffffff ratio=3.19
[a11y-nodes] FCR-22 mobile list ol
[a11y-nodes] FCR-22 mobile listitem .contents:nth-child(2) > .last\:min-w-0.last\:shrink.gap-1\.5 | .contents:nth-child(3) > .last\:min-w-0.last\:shrink.gap-1\.5
[a11y-nodes] FCR-22 desktop list ol
[a11y-nodes] FCR-22 desktop listitem .contents:nth-child(2) > .last\:min-w-0.last\:shrink.gap-1\.5 | .contents:nth-child(3) > .last\:min-w-0.last\:shrink.gap-1\.5
[a11y-nodes] FCR-3 mobile list ol
[a11y-nodes] FCR-3 mobile listitem .contents:nth-child(2) > .last\:min-w-0.last\:shrink.gap-1\.5 | .contents:nth-child(3) > .last\:min-w-0.last\:shrink.gap-1\.5
[a11y-nodes] FCR-3 desktop list ol
[a11y-nodes] FCR-3 desktop listitem .contents:nth-child(2) > .last\:min-w-0.last\:shrink.gap-1\.5 | .contents:nth-child(3) > .last\:min-w-0.last\:shrink.gap-1\.5
[a11y-nodes] FCR-11 mobile color-contrast section[data-testid="prim-stat-tile-0"] > .text-emerald-600.dark\:text-emerald-400.tabular-nums > span:nth-child(2) fg=#009966 bg=#ffffff ratio=3.65 | section[data-testid="prim-stat-tile-4"] > .text-emerald-600.dark\:text-emerald-400.tabular-nums > span:nth-child(2) fg=#009966 bg=#ffffff ratio=3.65
[a11y-nodes] FCR-11 desktop color-contrast section[data-testid="prim-stat-tile-0"] > .text-emerald-600.dark\:text-emerald-400.tabular-nums > span:nth-child(2) fg=#009966 bg=#ffffff ratio=3.65 | section[data-testid="prim-stat-tile-4"] > .text-emerald-600.dark\:text-emerald-400.tabular-nums > span:nth-child(2) fg=#009966 bg=#ffffff ratio=3.65
```

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-04T01:19:08.814Z | 4.8 min |
| email | 2026-12-04T01:17:26.041Z | 0.4 min |
| webkit | 2026-12-04T01:17:39.976Z | 12.6 min |
| shard 1 | 2026-12-04T01:15:16.885Z | 9.1 min |
| shard 2 | 2026-12-04T01:15:21.693Z | 8.2 min |
| shard 3 | 2026-12-04T01:23:35.899Z | 8.7 min |
| shard 4 | 2026-12-04T01:21:39.193Z | 8.8 min |
| shard 5 | 2026-12-04T01:15:35.250Z | 7.3 min |
| shard 6 | 2026-12-04T01:18:19.420Z | 8.5 min |
| shard 7 | 2026-12-04T01:15:56.930Z | 9.4 min |
| shard 8 | 2026-12-04T01:15:17.333Z | 7.6 min |
| shard 9 | 2026-12-04T01:18:03.773Z | 8.2 min |
| shard 10 | 2026-12-04T01:15:57.533Z | 8.4 min |
| shard 11 | 2026-12-04T01:15:47.238Z | 8.1 min |
| shard 12 | 2026-12-04T01:15:55.391Z | 10.4 min |
| shard 13 | 2026-12-04T01:18:21.153Z | 7.5 min |
| shard 14 | 2026-12-04T01:21:46.491Z | 8.9 min |
| shard 15 | 2026-12-04T01:15:16.446Z | 7.8 min |
| shard 16 | 2026-12-04T01:17:49.082Z | 8.8 min |
| repeat | 2026-12-04T01:15:59.472Z | 14.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-screening.spec.ts` | 192 | 18.3 min | webkit, shard 12, repeat |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.3 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.6 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 6 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 7 |
| `ad-page.spec.ts` | 104 | 6.3 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.2 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 10 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.4 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 15 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 13 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.0 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 1 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 3 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 6 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 9 |
| `failure-crawl-public.spec.ts` | 28 | 3.2 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 13 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 11 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 2 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.4 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 5 |
| `app-worker.spec.ts` | 48 | 2.0 min | webkit, shard 3, repeat |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 8 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 14 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 8 |
| `my-listings-doors.spec.ts` | 84 | 1.3 min | shard 15, repeat |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `press.spec.ts` | 22 | 1.1 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 11 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 7 |
| `settings.spec.ts` | 16 | 1.0 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 9 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 10 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 10 |
| `admin-services.spec.ts` | 12 | 0.8 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `feed-index.spec.ts` | 90 | 0.7 min | shard 7, repeat |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 14 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 3 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 10 |
| `screening-pipeline.spec.ts` | 42 | 0.5 min | shard 14, repeat |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 4 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 281.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 84.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 82.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 58.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 57.7 s |
