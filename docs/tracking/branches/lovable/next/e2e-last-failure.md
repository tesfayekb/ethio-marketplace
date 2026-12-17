# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49996618105
- Commit: `1fd627ff5fd964c62b248e953a9704bd51b5987a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b14d40368e3… (0 read)
- Repeat: 28 of 102 tests repeated — specs directly changed 0/0, importers of a changed helper 2/12; budget 1043 s
- Measured lane spread (DEC-375 b): mean 568 s, largest 726 s (lane 15, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-17T07:25:14.179Z
- Passed: 3144 · Skipped: 464 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 2
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): repeat (2)

## Gating failures

### failure-crawl-member-listings.spec.ts › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-97 /my-listings/notifications as member: loads clean and says every failed read

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: /my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications rpc my_listing (network): the read failed and the screen said nothing (no failure notice)
/my-listings/notifications rpc my_listing (server): the read failed and the screen said nothing (no failure notice)
/my-listings/notifications rpc my_listing (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 11

- Array []
+ Array [
+   "/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/notifications rpc my_listing (network): the read failed and the screen said nothing (no failure notice)",
+   "/my-listings/notifications rpc my_listing (server): the read failed and the screen said nothing (no failure notice)",
+   "/my-listings/notifications rpc my_listing (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications rpc my_listing (network): the read failed and the screen said nothing (no failure notice)
/my-listings/notifications rpc my_listing (server): the read failed and the screen said nothing (no failure notice)
/my-listings/notifications rpc my_listing (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 11

- Array []
+ Array [
+   "/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
+   "/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()",
```

Context:

```text
            - generic [ref=e167]: Contact
      - navigation "Help" [ref=e168]:
        - heading "Help" [level=2] [ref=e169]
        - list [ref=e170]:
          - listitem [ref=e171]:
            - generic [ref=e172]: Safety
          - listitem [ref=e173]:
            - link "Why ads are refused" [ref=e174] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e175]:
        - heading "Legal" [level=2] [ref=e176]
        - list [ref=e177]:
          - listitem [ref=e178]:
            - link "Terms" [ref=e179] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e180]:
            - link "Privacy" [ref=e181] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e183]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 3` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed
- FLAKY (passed on retry) · `mobile-360` · source `shard 8` · settings.spec.ts › ACS-E5: a password change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 — Test timeout of 90000ms exceeded.

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 3`
- Project: `mobile-360`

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
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-CLHDvdWY.js
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-CA5ai6on.js
[client-error] request failed: GET /assets/overlays-impl-CLHDvdWY.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-DRuk9IhY.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-look-CgEoaCyW.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-H5gOrX0a.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-CA5ai6on.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-C4S3S7CO.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e166]: Contact
      - navigation "Help" [ref=e167]:
        - heading "Help" [level=2] [ref=e168]
        - list [ref=e169]:
          - listitem [ref=e170]:
            - generic [ref=e171]: Safety
          - listitem [ref=e172]:
            - link "Why ads are refused" [ref=e173] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e174]:
        - heading "Legal" [level=2] [ref=e175]
        - list [ref=e176]:
          - listitem [ref=e177]:
            - link "Terms" [ref=e178] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e179]:
            - link "Privacy" [ref=e180] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e182]: © 2026 ethio.com — All rights reserved.
```
```

### settings.spec.ts › ACS-E5: a password change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10

- Source: `shard 8`
- Project: `mobile-360`

```text
Test timeout of 90000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 90000ms exceeded.
Call log:
  - waiting for locator('#current-password')


  249 |     action: "a password change",
  250 |     act: async (page: Page, password: string) => {
> 251 |       await page.locator("#current-password").fill(password);
      |                                               ^
  252 |       await page.locator("#new-password").fill(`${password}-next`);
  253 |       await page.locator("#new-password-confirm").fill(`${password}-next`);
  254 |       await page.getByRole("button", { name: en["settings.changePassword"] }).click();
    at act (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/settings.spec.ts:251:47)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/settings.spec.ts:286:11
```

Context:

```text
              - generic [ref=e233]: Contact
        - navigation "Help" [ref=e234]:
          - heading "Help" [level=2] [ref=e235]
          - list [ref=e236]:
            - listitem [ref=e237]:
              - generic [ref=e238]: Safety
            - listitem [ref=e239]:
              - link "Why ads are refused" [ref=e240] [cursor=pointer]:
                - /url: /why-refused
        - navigation "Legal" [ref=e241]:
          - heading "Legal" [level=2] [ref=e242]
          - list [ref=e243]:
            - listitem [ref=e244]:
              - link "Terms" [ref=e245] [cursor=pointer]:
                - /url: /terms
            - listitem [ref=e246]:
              - link "Privacy" [ref=e247] [cursor=pointer]:
                - /url: /privacy
      - paragraph [ref=e249]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 90s for the test suite to run
(no place given)
```

```text
Timed out waiting 90s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 8, shard 9 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 8 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 8 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 8, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PW-28 a conditional detail appears only when its condition is met ×2 · PW-35 a model's single allowed answer is stored, not rendered, and the review sh ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LAC-2 only a terms document: the Terms-only tick ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-8 A seller who also holds listings:enforce deletes his own ad as its owner;  ×1 · PW-69 a lazy model list shows its stored answer on re-entry with no tap (INC-320 ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): ACS-E2: the Settings page offers no Link Google ×1 · LAC-3 the exempt pages stay; other pages redirect; Decline, sign out records not ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 178 of 178

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-17T07:04:20.298Z | 5.4 min |
| email | 2026-12-17T07:04:13.130Z | 0.3 min |
| webkit | 2026-12-17T07:06:03.561Z | 16.7 min |
| shard 1 | 2026-12-17T07:04:38.382Z | 9.3 min |
| shard 2 | 2026-12-17T07:04:55.297Z | 9.0 min |
| shard 3 | 2026-12-17T07:07:55.505Z | 9.8 min |
| shard 4 | 2026-12-17T07:04:06.837Z | 8.7 min |
| shard 5 | 2026-12-17T07:05:05.258Z | 10.4 min |
| shard 6 | 2026-12-17T07:04:04.328Z | 8.7 min |
| shard 7 | 2026-12-17T07:06:37.981Z | 9.5 min |
| shard 8 | 2026-12-17T07:04:10.905Z | 9.0 min |
| shard 9 | 2026-12-17T07:04:16.000Z | 8.9 min |
| shard 10 | 2026-12-17T07:04:36.138Z | 8.3 min |
| shard 11 | 2026-12-17T07:04:24.692Z | 9.2 min |
| shard 12 | 2026-12-17T07:04:31.385Z | 8.9 min |
| shard 13 | 2026-12-17T07:05:36.238Z | 10.3 min |
| shard 14 | 2026-12-17T07:04:09.678Z | 8.1 min |
| shard 15 | 2026-12-17T07:05:19.248Z | 12.1 min |
| shard 16 | 2026-12-17T07:07:24.692Z | 11.1 min |
| repeat | 2026-12-17T07:05:03.048Z | 19.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 19.7 min | smoke, shard 15, repeat |
| `failure-crawl-member-listings.spec.ts` | 12 | 9.6 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 24 | 9.4 min | shard 10, repeat |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 8.1 min | webkit, shard 16 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 2 |
| `admin-attributes-library.spec.ts` | 42 | 7.5 min | shard 5 |
| `import-security.spec.ts` | 36 | 7.3 min | shard 15 |
| `dialogs.spec.ts` | 36 | 7.2 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 6.5 min | webkit, shard 13 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 6 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 6 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 8 |
| `admin-categories-console.spec.ts` | 34 | 5.1 min | shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.8 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 1 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 14 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 12 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.5 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 3.2 min | webkit, shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 11 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 8 |
| `admin-guides.spec.ts` | 24 | 3.0 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 20 | 2.8 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 3 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.4 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 8 |
| `settings.spec.ts` | 16 | 2.3 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 16 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.7 min | webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 16 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 13 |
| `press.spec.ts` | 22 | 1.3 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `user-guides.spec.ts` | 20 | 0.8 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 11 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 9 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 7 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 14 |
| `screening-readings.spec.ts` | 14 | 0.2 min | shard 1 |
| `offline.spec.ts` | 2 | 0.2 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-97 /my-listings/notifications as member: loads clean and says every failed read | mobile-360 | 105.6 s |
| `settings.spec.ts` › ACS-E5: a password change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 | mobile-360 | 93.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.7 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 49996618105-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49996618105-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 49996618105-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 4, fresh 21)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 49996618105-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 2, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 49996618105-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49996618105-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 38 (pool 4, fresh 34)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 49996618105-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49996618105-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49996618105-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 4, fresh 21)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49996618105-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49996618105-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49996618105-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49996618105-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 49996618105-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49996618105-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 49996618105-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 92 (pool 4, fresh 88)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 119 user(s) owned by process 49996618105-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 49996618105-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 49996618105-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 2, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 22 user(s) owned by process 49996618105-local-repeat
```

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

```text
[client-error] request failed: GET /assets/dist-DRuk9IhY.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-C4S3S7CO.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_panel_notices (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_listing (net::ERR_INTERNET_DISCONNECTED) ×4
Error: /my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 () ×2
/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 () ×2
+   "/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
+   "/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
+   "/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
Error: /my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 () ×2
/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 () ×2
+   "/my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
+   "/my-listings/notifications at 768px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
+   "/my-listings/notifications at 1280px: [client-error] Failed to load resource: the server responded with a status of 400 ()", ×2
```
