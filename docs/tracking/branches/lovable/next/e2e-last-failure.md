# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51537813650
- Commit: `66606aea7903b7facdb892fafe7512821bb6e1fa`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ba3617da1022… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 587 s, largest 760 s (lane 8, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-24T08:13:23.084Z
- Passed: 3163 · Skipped: 456 · Failed: 3
- Gating failures: 3 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### failure-crawl-public.spec.ts › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-12 /dev/style as visitor: loads clean and says every failed read

- Source: `shard 9`
- Project: `mobile-360`

```text
Error: /dev/style api /api/i18n/en (network): the read failed and the screen said nothing (no failure notice)
/dev/style api /api/i18n/en (server): the read failed and the screen said nothing (no failure notice)
/dev/style api /api/i18n/en (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "/dev/style api /api/i18n/en (network): the read failed and the screen said nothing (no failure notice)",
+   "/dev/style api /api/i18n/en (server): the read failed and the screen said nothing (no failure notice)",
+   "/dev/style api /api/i18n/en (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /dev/style api /api/i18n/en (network): the read failed and the screen said nothing (no failure notice)
/dev/style api /api/i18n/en (server): the read failed and the screen said nothing (no failure notice)
/dev/style api /api/i18n/en (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "/dev/style api /api/i18n/en (network): the read failed and the screen said nothing (no failure notice)",
+   "/dev/style api /api/i18n/en (server): the read failed and the screen said nothing (no failure notice)",
+   "/dev/style api /api/i18n/en (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
```

Context:

```text
            - generic [ref=e1767]: Contact
      - navigation "Help" [ref=e1768]:
        - heading "Help" [level=2] [ref=e1769]
        - list [ref=e1770]:
          - listitem [ref=e1771]:
            - generic [ref=e1772]: Safety
          - listitem [ref=e1773]:
            - link "Why ads are refused" [ref=e1774] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e1775]:
        - heading "Legal" [level=2] [ref=e1776]
        - list [ref=e1777]:
          - listitem [ref=e1778]:
            - link "Terms" [ref=e1779] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e1780]:
            - link "Privacy" [ref=e1781] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e1783]: © 2026 ethio.com — All rights reserved.
```
```

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-8 the Monetisation console draws three Guides, and a product's open row brings its two inner tables' Guides

- Source: `shard 13`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('[data-testid$="-guide"][aria-haspopup="dialog"]')
Expected: 3
Received: 4
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for locator('[data-testid$="-guide"][aria-haspopup="dialog"]')
    14 × locator resolved to 4 elements
       - unexpected value "4"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('[data-testid$="-guide"][aria-haspopup="dialog"]')
Expected: 3
Received: 4
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for locator('[data-testid$="-guide"][aria-haspopup="dialog"]')
    14 × locator resolved to 4 elements
       - unexpected value "4"


  193 |     // Monetisation: three Guides on the page; a product's open row brings its two inner tables' Guides.
  194 |     await openConsole(page);
> 195 |     await expect(guideControls(page)).toHaveCount(3);
      |                                       ^
  196 |     const level = productToggle(page, await firstLevel());
  197 |     await level.click();
```

Context:

```text
            - generic [ref=e940]: Contact
      - navigation "Help" [ref=e941]:
        - heading "Help" [level=2] [ref=e942]
        - list [ref=e943]:
          - listitem [ref=e944]:
            - generic [ref=e945]: Safety
          - listitem [ref=e946]:
            - link "Why ads are refused" [ref=e947] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e948]:
        - heading "Legal" [level=2] [ref=e949]
        - list [ref=e950]:
          - listitem [ref=e951]:
            - link "Terms" [ref=e952] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e953]:
            - link "Privacy" [ref=e954] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e956]: © 2026 ethio.com — All rights reserved.
```
```

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-8 the Monetisation console draws three Guides, and a product's open row brings its two inner tables' Guides

- Source: `shard 13`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('[data-testid$="-guide"][aria-haspopup="dialog"]')
Expected: 3
Received: 4
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for locator('[data-testid$="-guide"][aria-haspopup="dialog"]')
    14 × locator resolved to 4 elements
       - unexpected value "4"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('[data-testid$="-guide"][aria-haspopup="dialog"]')
Expected: 3
Received: 4
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for locator('[data-testid$="-guide"][aria-haspopup="dialog"]')
    14 × locator resolved to 4 elements
       - unexpected value "4"


  193 |     // Monetisation: three Guides on the page; a product's open row brings its two inner tables' Guides.
  194 |     await openConsole(page);
> 195 |     await expect(guideControls(page)).toHaveCount(3);
      |                                       ^
  196 |     const level = productToggle(page, await firstLevel());
  197 |     await level.click();
```

Context:

```text
            - generic [ref=e757]: Contact
      - navigation "Help" [ref=e758]:
        - heading "Help" [level=2] [ref=e759]
        - list [ref=e760]:
          - listitem [ref=e761]:
            - generic [ref=e762]: Safety
          - listitem [ref=e763]:
            - link "Why ads are refused" [ref=e764] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e765]:
        - heading "Legal" [level=2] [ref=e766]
        - list [ref=e767]:
          - listitem [ref=e768]:
            - link "Terms" [ref=e769] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e770]:
            - link "Privacy" [ref=e771] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e773]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 16` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 16`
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
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-CjMIMwRo.js
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-CWGSjUrG.js
[client-error] request failed: GET /assets/dist-Ce3YOG_0.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-CjMIMwRo.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-XDT8eLft.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e223]: Contact
      - navigation "Help" [ref=e224]:
        - heading "Help" [level=2] [ref=e225]
        - list [ref=e226]:
          - listitem [ref=e227]:
            - generic [ref=e228]: Safety
          - listitem [ref=e229]:
            - link "Why ads are refused" [ref=e230] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e231]:
        - heading "Legal" [level=2] [ref=e232]
        - list [ref=e233]:
          - listitem [ref=e234]:
            - link "Terms" [ref=e235] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e236]:
            - link "Privacy" [ref=e237] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e239]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

77 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 7 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 9 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 9 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 7, shard 11, shard 15 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 11, shard 15 |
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

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 7, shard 11, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · CT-2 roster: the ratified tree renders, search narrows it, nothing overflows ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 11, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-24T07:43:49.900Z | 6.9 min |
| email | 2026-12-24T07:43:40.344Z | 0.4 min |
| webkit | 2026-12-24T07:43:37.720Z | 12.1 min |
| shard 1 | 2026-12-24T07:43:23.359Z | 10.2 min |
| shard 2 | 2026-12-24T07:43:17.117Z | 9.3 min |
| shard 3 | 2026-12-24T07:45:50.468Z | 10.4 min |
| shard 4 | 2026-12-24T07:43:00.812Z | 7.9 min |
| shard 5 | 2026-12-24T07:43:13.707Z | 8.4 min |
| shard 6 | 2026-12-24T07:46:10.331Z | 8.6 min |
| shard 7 | 2026-12-24T07:43:52.142Z | 9.2 min |
| shard 8 | 2026-12-24T07:59:42.898Z | 12.7 min |
| shard 9 | 2026-12-24T07:42:58.271Z | 9.2 min |
| shard 10 | 2026-12-24T07:43:23.642Z | 9.3 min |
| shard 11 | 2026-12-24T07:42:51.326Z | 8.7 min |
| shard 12 | 2026-12-24T07:43:55.774Z | 11.1 min |
| shard 13 | 2026-12-24T07:43:15.440Z | 9.3 min |
| shard 14 | 2026-12-24T07:44:52.452Z | 10.0 min |
| shard 15 | 2026-12-24T07:43:50.102Z | 10.6 min |
| shard 16 | 2026-12-24T07:46:20.542Z | 11.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.9 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 9.3 min | webkit, shard 8 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.6 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 6 |
| `dialogs.spec.ts` | 36 | 6.5 min | webkit, shard 8 |
| `photo-pipeline.spec.ts` | 74 | 6.5 min | webkit, shard 8 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 5 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 7 |
| `admin-services.spec.ts` | 48 | 5.9 min | smoke, shard 11 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.6 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 14 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 3 |
| `failure-crawl-public.spec.ts` | 30 | 4.8 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 16 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 10 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 11 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 2 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 3.1 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 4 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 3.0 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.6 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 3 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 15 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 5 |
| `one-line-slots-admin.spec.ts` | 20 | 2.2 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 16 |
| `screening-pipeline.spec.ts` | 46 | 1.7 min | smoke, shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 9 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 16 |
| `press.spec.ts` | 22 | 1.1 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 15 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 4 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 12 |
| `settings.spec.ts` | 16 | 0.8 min | shard 1 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 7 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 10 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 1 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 16 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 11 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 3 |
| `messages-seller-tools.spec.ts` | 18 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 5 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `offline.spec.ts` | 2 | 0.3 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 2 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `find.spec.ts` | 20 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-public.spec.ts` › FCR-12 /dev/style as visitor: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 61.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.9 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 51537813650-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51537813650-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 51537813650-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51537813650-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 4 (pool 2, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51537813650-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 39 (pool 4, fresh 35)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 39 user(s) owned by process 51537813650-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 3, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 51537813650-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 51537813650-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 51537813650-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 42 (pool 4, fresh 38)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 51537813650-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 80 (pool 4, fresh 76)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 77 user(s) owned by process 51537813650-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 51537813650-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 51537813650-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 52 (pool 4, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 51537813650-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 85 user(s) owned by process 51537813650-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 51537813650-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 50 (pool 4, fresh 46)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 51537813650-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 51537813650-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 51537813650-local-16
```

## Server errors: shard 9

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings emptyFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import links unknownColumn
```

## Client errors: shard 9

```text
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/i18n/en ({"error":"upstream unavailable"})
[client-error] request failed: GET /api/i18n/en (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/i18n/en ({"error":"upstream unavailable"})
[client-error] request failed: GET /api/i18n/en (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: shard 13

No `[ssr-error]` lines in the `shard 13` log (or no log was uploaded).

## Client errors: shard 13

No `[client-error]` lines in the `shard 13` log (or no log was uploaded).
