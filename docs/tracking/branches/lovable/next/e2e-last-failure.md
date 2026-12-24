# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51557091169
- Commit: `308fd61f7733d23e6bbc9e6a4caa65516efd324e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3398ef643bad… (0 read)
- Repeat: 12 of 12 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1053 s
- Measured lane spread (DEC-375 b): mean 588 s, largest 674 s (lane 1, +15 %); within the 25 % limit
- Written (UTC): 2026-12-24T09:58:00.111Z
- Passed: 3308 · Skipped: 456 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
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

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  158 |           factorFailed,
  159 |           `${TAG} AG-1 ${section.path}: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)`,
> 160 |         ).toHaveCount(0);
      |           ^
```

Context:

```text
            - generic [ref=e260]: Contact
      - navigation "Help" [ref=e261]:
        - heading "Help" [level=2] [ref=e262]
        - list [ref=e263]:
          - listitem [ref=e264]:
            - generic [ref=e265]: Safety
          - listitem [ref=e266]:
            - link "Why ads are refused" [ref=e267] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e268]:
        - heading "Legal" [level=2] [ref=e269]
        - list [ref=e270]:
          - listitem [ref=e271]:
            - link "Terms" [ref=e272] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e273]:
            - link "Privacy" [ref=e274] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e276]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 16` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 16`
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
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-D0XsKPws.js
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-Bt8F8BJK.js
[client-error] request failed: GET /assets/overlays-impl-D0XsKPws.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-look-BCQq3qrC.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-DU1ANwFE.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-B148Xeil.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-Bt8F8BJK.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-ClqdB0Jr.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e173]: Contact
      - navigation "Help" [ref=e174]:
        - heading "Help" [level=2] [ref=e175]
        - list [ref=e176]:
          - listitem [ref=e177]:
            - generic [ref=e178]: Safety
          - listitem [ref=e179]:
            - link "Why ads are refused" [ref=e180] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e181]:
        - heading "Legal" [level=2] [ref=e182]
        - list [ref=e183]:
          - listitem [ref=e184]:
            - link "Terms" [ref=e185] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e186]:
            - link "Privacy" [ref=e187] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e189]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 7 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 11, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 9 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 9 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 7, shard 11 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 11, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 7, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-24T09:41:30.420Z | 6.8 min |
| email | 2026-12-24T09:41:06.885Z | 0.3 min |
| webkit | 2026-12-24T09:41:12.640Z | 11.4 min |
| shard 1 | 2026-12-24T09:41:41.180Z | 11.2 min |
| shard 2 | 2026-12-24T09:41:54.660Z | 10.9 min |
| shard 3 | 2026-12-24T09:41:31.410Z | 10.7 min |
| shard 4 | 2026-12-24T09:41:57.503Z | 10.1 min |
| shard 5 | 2026-12-24T09:45:49.218Z | 9.4 min |
| shard 6 | 2026-12-24T09:41:11.120Z | 9.0 min |
| shard 7 | 2026-12-24T09:42:08.380Z | 10.3 min |
| shard 8 | 2026-12-24T09:42:42.530Z | 9.1 min |
| shard 9 | 2026-12-24T09:42:27.156Z | 10.9 min |
| shard 10 | 2026-12-24T09:41:54.899Z | 10.4 min |
| shard 11 | 2026-12-24T09:41:02.903Z | 9.1 min |
| shard 12 | 2026-12-24T09:41:00.280Z | 9.4 min |
| shard 13 | 2026-12-24T09:41:09.684Z | 8.3 min |
| shard 14 | 2026-12-24T09:41:27.364Z | 9.9 min |
| shard 15 | 2026-12-24T09:44:26.599Z | 8.5 min |
| shard 16 | 2026-12-24T09:41:15.551Z | 9.5 min |
| repeat | 2026-12-24T09:43:30.214Z | 13.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-guides.spec.ts` | 168 | 15.3 min | shard 13, repeat |
| `shell.spec.ts` | 234 | 10.6 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.8 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.6 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.2 min | webkit, shard 8 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 6 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 7 |
| `admin-services.spec.ts` | 48 | 6.5 min | smoke, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 5.7 min | shard 9 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 3 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 5.1 min | shard 2 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 9 |
| `admin-translations-governance.spec.ts` | 32 | 4.4 min | smoke, shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 4.0 min | shard 1 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 2 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 1 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.6 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 20 | 2.5 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 15 |
| `phone-frame.spec.ts` | 28 | 1.5 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 4 |
| `press.spec.ts` | 22 | 1.3 min | shard 3 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 4 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 2 |
| `settings.spec.ts` | 16 | 0.9 min | shard 1 |
| `my-listings-doors.spec.ts` | 36 | 0.9 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 15 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 5 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.4 min | smoke |
| `staff-gate.spec.ts` | 6 | 0.4 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 14 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `messages-seller-tools.spec.ts` | 18 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 7 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `offline.spec.ts` | 2 | 0.2 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 16 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `find.spec.ts` | 20 | 0.2 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 301.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 117.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 97.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 86.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 85.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 83.8 s |
| `failure-crawl-public.spec.ts` › FCR-12 /dev/style as visitor: loads clean and says every failed read | mobile-360 | 80.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 65.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 63.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 51557091169-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51557091169-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 51557091169-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51557091169-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51557091169-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 39 (pool 4, fresh 35)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 39 user(s) owned by process 51557091169-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 3, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 51557091169-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 51557091169-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 51557091169-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 42 (pool 4, fresh 38)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 51557091169-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 80 (pool 4, fresh 76)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 77 user(s) owned by process 51557091169-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 3, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 51557091169-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 51557091169-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 52 (pool 4, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 51557091169-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 85 user(s) owned by process 51557091169-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 51557091169-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 50 (pool 4, fresh 46)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 51557091169-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 51557091169-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 51557091169-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 51557091169-local-repeat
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
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-B148Xeil.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-D0XsKPws.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-ClqdB0Jr.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-BCQq3qrC.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DU1ANwFE.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-Bt8F8BJK.js (net::ERR_ABORTED)
[client-error] request failed: GET /api/i18n/en (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

```text
[client-error] console.error: Failed to load resource: net::ERR_FAILED ×2
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```
