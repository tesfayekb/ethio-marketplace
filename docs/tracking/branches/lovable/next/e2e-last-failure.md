# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53249473641 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53249473641
- Commit: `06d9cb20f3a3b6c31e4506c7f09bc15ad021e27a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-05553228a24d… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 648 s, largest 816 s (lane 15, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2027-01-02T05:05:17.435Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `webkit-1280` · source `webkit` · sage-cards.spec.ts › Sage cards at 1440, light › SCS-1 heading and card read their tokens (1440, light) — Error: page.goto: WebKit encountered an internal error
- FLAKY (passed on retry) · `desktop-1280` · source `shard 11` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### sage-cards.spec.ts › Sage cards at 1440, light › SCS-1 heading and card read their tokens (1440, light)

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: page.goto: WebKit encountered an internal error
Call log:
  - navigating to "http://127.0.0.1:4173/c/e2e-post-local-webkit-0-9soh89", waiting until "load"

--- further error 1 ---
Error: page.goto: WebKit encountered an internal error
Call log:
  - navigating to "http://127.0.0.1:4173/c/e2e-post-local-webkit-0-9soh89", waiting until "load"


   at helpers/ui.ts:311

  309 |
  310 | export async function gotoReady(page: Page, path: string) {
> 311 |   await page.goto(path);
      |              ^
  312 |   await assertSsrHealthy(page);
  313 |   await waitForHydration(page);
  314 |   await assertNoStringifiedLeak(page, `gotoReady(${path})`);
    at gotoReady (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:311:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-cards.spec.ts:117:17
--- client errors of this attempt (DEC-177) ---
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/categories/tree due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-A3QERh_o.js:1750:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-A3QERh_o.js:1800:36) at readCategoryTree (http://127.0.0.1:4173/assets/shared-shell-A3QERh_o.js:2841:32) at loadCategoryTree (http://127.0.0.1:4173/assets/shared-shell-A3QERh_o.js:2881:37) at unknown (http://127.0.0.1:4173/assets/shared-shell-A3QERh_o.js:2969:19) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:5288:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6198:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6189:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6236:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6189:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6236:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6189:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6236:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6189:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6236:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6189:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6236:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6189:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6236:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6189:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CMp0IyMH.js:6236:51) at recursivelyTravers
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] request failed: POST /rest/v1/rpc/user_set_preferred_language (Load request cancelled)
[client-error] request failed: POST /rest/v1/rpc/my_unseen (Load request cancelled)
[client-error] request failed: GET /c/e2e-post-local-webkit-0-9soh89 (WebKit encountered an internal error)
```

Context:

```text
            - heading "All listings" [level=1] [ref=e272]:
                    - heading "E2E ad page local-webkit jxknteua" [level=3] [ref=e302]:
                    - heading "E2E ad page local-webkit goldgdho" [level=3] [ref=e333]:
      - main [ref=e269]:
        - generic [ref=e270]:
          - generic [ref=e271]:
              - generic [ref=e274]: All listings
            - button "Guide" [ref=e275] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e278]:
            - button "Filters" [ref=e279] [cursor=pointer]:
              - img
              - generic [ref=e280]: Filters
            - 'button "Sort: Recommended" [ref=e281] [cursor=pointer]':
              - img
              - generic [ref=e282]: "Sort: Recommended"
          - list [ref=e285]:
            - listitem [ref=e286]:
              - article [ref=e287]:
```

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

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


  32 |     await expect(line).toHaveCount(0);
  33 |     await expect(page.getByTestId("saved-empty")).toBeVisible();
> 34 |     await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
     |                                                        ^
  35 |   });
  36 | });
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-1GXtC5nz.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] request failed: GET /assets/sw-register-1GXtC5nz.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-DMnRjvSa.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - heading "Saved" [level=1] [ref=e206]
      - main [ref=e202]:
        - main [ref=e203]:
          - generic [ref=e204]:
            - button "Guide" [ref=e208] [cursor=pointer]:
              - img
              - text: Guide
          - paragraph [ref=e209]: You have not saved any ads yet. Tap the heart on an ad to keep it here.
          - list
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

85 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 6, shard 16 |
| `screening-start screening job [account id] first refused transport` | 8 | shard 9, shard 10, shard 16 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 9, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 7 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 7 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 6, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 8 · Sources: shard 9, shard 10, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-71 /admin/listings as staff: loads clean and says every failed read ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 9, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · RP-12 DEC-017: a user-baseline row badges instead of toggling; a normal row stil ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-02T04:47:29.523Z | 6.2 min |
| email | 2027-01-02T04:47:06.592Z | 0.3 min |
| webkit | 2027-01-02T04:48:44.481Z | 15.5 min |
| shard 1 | 2027-01-02T04:45:38.590Z | 12.7 min |
| shard 2 | 2027-01-02T04:45:48.407Z | 11.2 min |
| shard 3 | 2027-01-02T04:45:56.412Z | 10.9 min |
| shard 4 | 2027-01-02T04:46:35.566Z | 11.5 min |
| shard 5 | 2027-01-02T04:45:32.011Z | 8.8 min |
| shard 6 | 2027-01-02T04:45:38.182Z | 9.6 min |
| shard 7 | 2027-01-02T04:45:13.393Z | 9.1 min |
| shard 8 | 2027-01-02T04:46:27.073Z | 11.3 min |
| shard 9 | 2027-01-02T04:46:13.098Z | 10.6 min |
| shard 10 | 2027-01-02T04:45:13.199Z | 11.2 min |
| shard 11 | 2027-01-02T04:45:37.577Z | 9.7 min |
| shard 12 | 2027-01-02T04:46:47.062Z | 11.4 min |
| shard 13 | 2027-01-02T04:45:21.831Z | 9.5 min |
| shard 14 | 2027-01-02T04:45:52.412Z | 9.9 min |
| shard 15 | 2027-01-02T04:46:35.915Z | 13.6 min |
| shard 16 | 2027-01-02T04:48:30.893Z | 11.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.4 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 11.3 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.9 min | shard 2 |
| `shell.spec.ts` | 234 | 9.8 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 8.4 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 7.2 min | webkit, shard 2 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 9 |
| `admin-categories-console.spec.ts` | 36 | 6.7 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.7 min | shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.7 min | shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 6.4 min | webkit, shard 15 |
| `admin-services.spec.ts` | 48 | 6.3 min | smoke, shard 7 |
| `admin-translations-console.spec.ts` | 50 | 6.2 min | smoke, shard 5 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 11 |
| `ad-page.spec.ts` | 104 | 5.7 min | webkit, shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 38 | 5.1 min | shard 15 |
| `failure-crawl-public.spec.ts` | 38 | 5.0 min | shard 14 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.6 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.5 min | shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 3 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 14 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 5 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 10 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.8 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 2 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.5 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 3.2 min | webkit, shard 9 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 11 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 3 |
| `search-rules.spec.ts` | 14 | 2.7 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 1 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 12 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 13 |
| `admin-attributes-import.spec.ts` | 44 | 2.0 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 13 |
| `find-bar.spec.ts` | 14 | 1.7 min | shard 7 |
| `press.spec.ts` | 22 | 1.6 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 32 | 1.6 min | shard 15 |
| `saved-searches.spec.ts` | 32 | 1.5 min | shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 16 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 4 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 10 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `search.spec.ts` | 44 | 1.2 min | webkit, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 8 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.9 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 3 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 15 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 15 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 2 |
| `permissions-move.spec.ts` | 8 | 0.8 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 14 |
| `find.spec.ts` | 32 | 0.7 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 6 |
| `messages-safety.spec.ts` | 26 | 0.7 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 5 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `messages-deny.spec.ts` | 26 | 0.6 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 7 |
| `messages-seller-tools.spec.ts` | 30 | 0.5 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 16 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 12 |
| `screening-readings.spec.ts` | 18 | 0.3 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 4 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 2 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 1 |
| `offline.spec.ts` | 2 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 10 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `help-page.spec.ts` | 8 | 0.2 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 4 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `shops.spec.ts` | 6 | 0.2 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 15 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 8 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 4 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 332.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 178.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 103.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 97.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 92.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 91.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 90.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 88.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 80.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
