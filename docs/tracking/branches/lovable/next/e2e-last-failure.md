# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51817344983 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51817344983
- Commit: `8b965cc05173b8f061aa219ce9e82ba8a8c687eb`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a9bcde093d56… (1 read: 51816941027 not green)
- Repeat: 15 of 120 tests repeated — specs directly changed 1/1, importers of a changed helper 4/12; budget 1124 s
- Measured lane spread (DEC-375 b): mean 615 s, largest 768 s (lane 9, +25 %); within the 25 % limit
- Written (UTC): 2026-12-25T17:16:04.213Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 6` · auth-caller-gates.spec.ts › CG-1 a deactivated account is refused at the doors that had no gate — Test timeout of 180000ms exceeded.
- FLAKY (passed on retry) · `desktop-1280` · source `shard 13` · ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### auth-caller-gates.spec.ts › CG-1 a deactivated account is refused at the doors that had no gate

- Source: `shard 6`
- Project: `desktop-1280`

```text
Test timeout of 180000ms exceeded.
--- further error 1 ---
Test timeout of 180000ms exceeded while running "afterEach" hook.

  24 | }
  25 |
> 26 | test.afterEach(async ({ page }) => {
     |      ^
  27 |   await stopPageBeforePurge(page);
  28 |   const admin = adminClient();
  29 |   for (const id of [...freshIds, ...consumerIds]) {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-caller-gates.spec.ts:26:6
--- further error 2 ---
Error: page.goto: Test ended.

   at helpers/posting.ts:2489

  2487 |     await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => undefined);
  2488 |   }
> 2489 |   await page.goto("about:blank");
       |              ^
  2490 | }
  2491 |
  2492 | /**
    at stopPageBeforePurge (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:2489:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-caller-gates.spec.ts:27:3
--- further error 3 ---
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
    at expectAal2 (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:1375:13)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-caller-gates.spec.ts:148:5
```

Context: context file not found for `auth-caller-gates-CG-1-a-deactivated-account-is-refused-at-the-doors-that-had-no-gate-desktop-1280` — Playwright's name `auth-caller-gates-CG-1-a-d-2ee30--the-doors-that-had-no-gate-desktop-1280`; this run carried 1 context file(s); of the same spec: none

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog

- Source: `shard 13`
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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-Bsp9cCjG.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the large map failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/map-large-2oOsp8SJ.js
[client-error] console.error: [client-error] the map failed to load: Unable to preload CSS for http://127.0.0.1:4173/assets/leaflet-vh-t_kPv.css
[client-error] request failed: GET /assets/sw-register-Bsp9cCjG.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-4tm6XYP5.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/map-large-2oOsp8SJ.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/leaflet-vh-t_kPv.css (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/map/tiles (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/listing_questions (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
                      - heading [level=1]: E2E ad page local-xx kktkjgbi
                    - heading [level=3]: Description
                    - heading [level=3]: Location
                    - heading [level=3]: Meet, inspect, then pay — no deposit, no payment link, no code
                            - alert:
                              - generic: Part of this page didn't load. Check your connection, then refresh the page.
                              - button: Refresh page
            - alert:
              - generic: Questions and answers
              - paragraph: We couldn't connect. Check your connection and try again.
              - button: Retry
            - alert:
              - generic: Similar ads
              - paragraph: We couldn't connect. Check your connection and try again.
              - button: Retry
      - alert [ref=e15]:
        - generic [ref=e16]: Part of this page didn't load. Check your connection, then refresh the page.
        - button "Refresh page" [active] [ref=e17] [cursor=pointer]
        - main:
          - main:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 7 | shard 5, shard 7, shard 15 |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 5, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 7 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 5, shard 7, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AT-44 the v2 definition cells commit, export and round-trip unchanged ×1 · D239-E2 an account with no language takes the device's ×1 · D239-E5 sign-out keeps the current language ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 5, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · D239-E4 an unpublished account language is ignored and kept ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T16:56:47.157Z | 6.3 min |
| email | 2026-12-25T16:56:26.055Z | 0.4 min |
| webkit | 2026-12-25T16:56:59.523Z | 14.5 min |
| shard 1 | 2026-12-25T16:55:53.044Z | 10.2 min |
| shard 2 | 2026-12-25T17:00:42.025Z | 9.2 min |
| shard 3 | 2026-12-25T16:56:57.345Z | 11.0 min |
| shard 4 | 2026-12-25T16:55:38.478Z | 9.7 min |
| shard 5 | 2026-12-25T16:57:28.345Z | 10.3 min |
| shard 6 | 2026-12-25T16:56:14.481Z | 12.3 min |
| shard 7 | 2026-12-25T16:56:19.506Z | 9.9 min |
| shard 8 | 2026-12-25T16:56:14.478Z | 10.5 min |
| shard 9 | 2026-12-25T16:57:09.815Z | 12.8 min |
| shard 10 | 2026-12-25T16:56:55.272Z | 11.4 min |
| shard 11 | 2026-12-25T16:58:49.193Z | 8.8 min |
| shard 12 | 2026-12-25T16:56:07.853Z | 8.9 min |
| shard 13 | 2026-12-25T17:00:36.300Z | 8.4 min |
| shard 14 | 2026-12-25T16:56:57.915Z | 10.8 min |
| shard 15 | 2026-12-25T16:56:08.378Z | 10.1 min |
| shard 16 | 2026-12-25T16:57:04.461Z | 9.6 min |
| repeat | 2026-12-25T17:00:45.142Z | 14.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 10.9 min | shard 13, repeat |
| `failure-crawl-admin-people.spec.ts` | 36 | 10.8 min | shard 2, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 10.3 min | shard 3 |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.3 min | shard 4 |
| `admin-services.spec.ts` | 48 | 7.1 min | smoke, shard 7 |
| `import-security.spec.ts` | 36 | 7.0 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 8 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 12 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 9 |
| `admin-roles.spec.ts` | 32 | 6.7 min | shard 10 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 6.4 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 6 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 5 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 15 |
| `admin-shell.spec.ts` | 36 | 6.1 min | shard 1, repeat |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 5 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.7 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.8 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 4.6 min | webkit, shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.4 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 3 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 12 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 14 |
| `failure-crawl-public.spec.ts` | 34 | 4.2 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 22 | 4.1 min | shard 16, repeat |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 8 |
| `one-line-slots-admin.spec.ts` | 22 | 4.0 min | shard 9 |
| `failure-crawl-member-account.spec.ts` | 26 | 4.0 min | shard 10, repeat |
| `mfa-stepup.spec.ts` | 28 | 3.9 min | webkit, shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 3.8 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 1 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 3.2 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 6 |
| `admin-guides.spec.ts` | 26 | 2.9 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 4 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 2 |
| `phone-frame.spec.ts` | 30 | 1.9 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 5 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 16 |
| `press.spec.ts` | 22 | 1.0 min | shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 13 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 14 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 9 |
| `settings.spec.ts` | 16 | 0.7 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 12 |
| `find.spec.ts` | 24 | 0.6 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 2 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 13 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 4 |
| `shell-bands.spec.ts` | 16 | 0.6 min | smoke, shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 1 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 9 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 16 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 1 |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `rbac.spec.ts` | 6 | 0.3 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 5 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 11 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 3 |
| `shops.spec.ts` | 6 | 0.2 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 9 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-caller-gates.spec.ts` › CG-1 a deactivated account is refused at the doors that had no gate | desktop-1280 | 369.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 290.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 128.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 88.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 83.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 83.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
