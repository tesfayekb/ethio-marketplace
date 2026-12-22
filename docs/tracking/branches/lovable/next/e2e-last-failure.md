# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51054233024 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51054233024
- Commit: `8c516f93c9f62c3e991a2a841738543771ad99e5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-dee0ed792ba5… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 589 s, largest 760 s (lane 11, +29 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-22T12:34:49.037Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 5` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 10` · admin-categories-console.spec.ts › C2 categories console › CT-8 every verb is reachable from the editor with no horizontal scroll — Error: expect(locator).toBeVisible() failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 5`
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
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-BvlQG3XM.js
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-9dolt8D0.js
[client-error] request failed: GET /assets/overlays-impl-BvlQG3XM.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-look-CGLcq44x.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-DCaE9o01.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-CVLCeb1j.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-9dolt8D0.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-1GrEdo5S.js (net::ERR_INTERNET_DISCONNECTED)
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

### admin-categories-console.spec.ts › C2 categories console › CT-8 every verb is reachable from the editor with no horizontal scroll

- Source: `shard 10`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByRole('table')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByRole('table')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByRole('table')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByRole('table')


  579 |     await page.setViewportSize({ width: 1440, height: 900 });
  580 |     await gotoReady(page, "/admin/categories");
> 581 |     await expect(page.getByRole("table")).toBeVisible({ timeout: 20000 });
      |                                           ^
  582 |     await expect(page.getByTestId("data-table-col-order")).toBeVisible();
  583 |     await expectNoHorizontalOverflow(page);
  584 |     const geometry = await page
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-categories-console.spec.ts:581:43
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e261]: Contact
      - navigation "Help" [ref=e262]:
        - heading "Help" [level=2] [ref=e263]
        - list [ref=e264]:
          - listitem [ref=e265]:
            - generic [ref=e266]: Safety
          - listitem [ref=e267]:
            - link "Why ads are refused" [ref=e268] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e269]:
        - heading "Legal" [level=2] [ref=e270]
        - list [ref=e271]:
          - listitem [ref=e272]:
            - link "Terms" [ref=e273] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e274]:
            - link "Privacy" [ref=e275] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e277]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

83 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 15 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 2, shard 11, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 13, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 11, shard 13 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 11 |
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

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 2, shard 11, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · PW-188 a list that hangs under another answer offers its shared Other last under ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · NTC-8 deny: a visitor executes none of the four doors, one member's list never h ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · PW-22 a link's allowed options narrow the picker and its default prefills ×1 · PW-45 a declared swatch renders one ink, a two-tone and a pattern tile ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-22T12:18:07.796Z | 6.7 min |
| email | 2026-12-22T12:17:22.755Z | 0.4 min |
| webkit | 2026-12-22T12:18:13.949Z | 15.6 min |
| shard 1 | 2026-12-22T12:17:31.538Z | 10.6 min |
| shard 2 | 2026-12-22T12:16:13.780Z | 8.3 min |
| shard 3 | 2026-12-22T12:19:16.982Z | 10.9 min |
| shard 4 | 2026-12-22T12:17:03.967Z | 10.4 min |
| shard 5 | 2026-12-22T12:17:04.224Z | 9.2 min |
| shard 6 | 2026-12-22T12:16:41.674Z | 8.5 min |
| shard 7 | 2026-12-22T12:17:02.095Z | 10.5 min |
| shard 8 | 2026-12-22T12:16:56.665Z | 9.8 min |
| shard 9 | 2026-12-22T12:17:56.670Z | 10.4 min |
| shard 10 | 2026-12-22T12:18:01.946Z | 7.5 min |
| shard 11 | 2026-12-22T12:17:07.525Z | 12.7 min |
| shard 12 | 2026-12-22T12:17:00.064Z | 10.5 min |
| shard 13 | 2026-12-22T12:16:50.174Z | 9.7 min |
| shard 14 | 2026-12-22T12:19:33.160Z | 10.1 min |
| shard 15 | 2026-12-22T12:16:42.559Z | 9.0 min |
| shard 16 | 2026-12-22T12:16:05.300Z | 8.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.2 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 9.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.4 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `post-wizard-specs.spec.ts` | 82 | 7.4 min | shard 11 |
| `admin-listings.spec.ts` | 82 | 7.3 min | webkit, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 7.1 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 6.9 min | webkit, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 7 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 2 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 5 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 9 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.9 min | webkit, shard 9 |
| `admin-services.spec.ts` | 48 | 5.9 min | smoke, shard 6 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 10 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.8 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 13 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 4 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 8 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 7 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 3 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 3 |
| `sage-bands.spec.ts` | 76 | 3.8 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 1 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 3.4 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 20 | 3.2 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 15 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 6 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.0 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 6 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.9 min | smoke, webkit, shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 7 |
| `press.spec.ts` | 22 | 1.3 min | shard 12 |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 5 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 11 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 1.1 min | shard 14 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 13 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 8 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 15 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 16 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 9 |
| `settings.spec.ts` | 16 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 5 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 1 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 3 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 2 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `offline.spec.ts` | 2 | 0.3 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 11 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 10 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 2 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.1 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 306.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 97.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 67.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.5 s |
