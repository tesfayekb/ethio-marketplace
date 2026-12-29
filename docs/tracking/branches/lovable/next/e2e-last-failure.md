# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52525579741 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52525579741
- Commit: `8875d07d8be6b7ac2df1fd3aaeb57342d61d60d4`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-059e4fdfdaef… (0 read)
- Repeat: 40 of 138 tests repeated — specs directly changed 1/1, importers of a changed helper 2/12; budget 1218 s
- Measured lane spread (DEC-375 b): mean 646 s, largest 761 s (lane 7, +18 %); within the 25 % limit
- Written (UTC): 2026-12-29T13:20:26.708Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 3
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · shell.spec.ts › HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level — Error: expect(received).toBeGreaterThan(expected)
- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · shell.spec.ts › HM-3 the strip mirrors the menu's level; its back item returns it one level up — Error: expect(received).toBeGreaterThan(expected)
- FLAKY (passed on retry) · `desktop-1280` · source `shard 4` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### shell.spec.ts › HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   256
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   256

  4261 |     await expect(home).toBeVisible();
  4262 |     const { menu: menuBox } = await layoutBoxes({ home, menu });
> 4263 |     if (dir === "rtl") expect(menuBox.x + menuBox.width).toBeGreaterThan(300);
       |                                                          ^
  4264 |     else expect(menuBox.x).toBeLessThanOrEqual(1);
  4265 |     await home.click();
  4266 |     await expect(page).toHaveURL(/\/$/);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:4263:58
```

Context:

```text
            - heading "All listings" [level=1] [ref=e354]:
      - main [ref=e351]:
        - generic [ref=e352]:
          - generic [ref=e353]:
              - generic [ref=e356]: All listings
            - generic [ref=e357]:
              - button "Make favourite" [ref=e358] [cursor=pointer]:
                - img
              - generic [ref=e359]: Make Phones & Tablets your favourite
            - button "Guide" [ref=e360] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e363]:
            - button "Filters" [ref=e364] [cursor=pointer]:
              - img
              - generic [ref=e365]: Filters
            - 'button "Sort: Recommended" [ref=e366] [cursor=pointer]':
              - img
              - generic [ref=e367]: "Sort: Recommended"
          - list [ref=e370]:
```

### shell.spec.ts › HM-3 the strip mirrors the menu's level; its back item returns it one level up

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0

  4291 |     const { back: backBox, strip: stripBox } = await layoutBoxes({ back, strip });
  4292 |     expect(backBox.y - stripBox.y).toBeLessThanOrEqual(1);
> 4293 |     if (dir === "rtl") expect(stripBox.x).toBeGreaterThan(300);
       |                                           ^
  4294 |     else expect(stripBox.x).toBeLessThanOrEqual(1);
  4295 |     // The menu shows the same level.
  4296 |     let menu = await openRailScope(page);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:4293:43
```

Context:

```text
            - heading "All listings" [level=1] [ref=e147]:
      - main [ref=e144]:
        - generic [ref=e145]:
          - generic [ref=e146]:
              - generic [ref=e149]: All listings
            - generic [ref=e150]:
              - button "Make favourite" [ref=e151] [cursor=pointer]:
                - img
              - generic [ref=e152]: Make Phones & Tablets your favourite
            - button "Guide" [ref=e153] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e156]:
            - button "Filters" [ref=e157] [cursor=pointer]:
              - img
              - generic [ref=e158]: Filters
            - 'button "Sort: Recommended" [ref=e159] [cursor=pointer]':
              - img
              - generic [ref=e160]: "Sort: Recommended"
          - list [ref=e163]:
```

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 4`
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
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-D7CKLbVA.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-CWrlFk6g.js
[client-error] request failed: GET /assets/overlays-impl-D7CKLbVA.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-Dz07nvZj.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-HM9TkYRF.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-CWrlFk6g.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-DJ3NkS3k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - heading "Saved" [level=1] [ref=e207]
      - main [ref=e203]:
        - main [ref=e204]:
          - generic [ref=e205]:
            - button "Guide" [ref=e209] [cursor=pointer]:
              - img
              - text: Guide
          - paragraph [ref=e210]: You have not saved any ads yet. Tap the heart on an ad to keep it here.
          - list
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 13, shard 14 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 10, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 7 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 7 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 1, shard 10, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 10 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 13, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 10, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FS-13 each wider place is headed in its own name: the region, then the country ( ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 1, shard 10, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · SPD-2 a real pinned code shows its pin and its meaning's control, without the ed ×1 · SPD-4 a staffer who is the ad's seller is refused the mark in its words; the dia ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 214 of 214

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-29T13:03:52.943Z | 7.3 min |
| email | 2026-12-29T13:03:17.208Z | 0.4 min |
| webkit | 2026-12-29T13:02:45.706Z | 11.8 min |
| shard 1 | 2026-12-29T13:03:23.482Z | 12.2 min |
| shard 2 | 2026-12-29T13:03:13.744Z | 11.0 min |
| shard 3 | 2026-12-29T13:04:15.477Z | 10.1 min |
| shard 4 | 2026-12-29T13:05:59.456Z | 11.2 min |
| shard 5 | 2026-12-29T13:08:32.964Z | 10.8 min |
| shard 6 | 2026-12-29T13:03:10.367Z | 10.7 min |
| shard 7 | 2026-12-29T13:03:46.484Z | 12.7 min |
| shard 8 | 2026-12-29T13:02:16.722Z | 10.0 min |
| shard 9 | 2026-12-29T13:02:11.868Z | 9.8 min |
| shard 10 | 2026-12-29T13:03:11.554Z | 11.2 min |
| shard 11 | 2026-12-29T13:03:36.901Z | 10.6 min |
| shard 12 | 2026-12-29T13:03:24.055Z | 10.5 min |
| shard 13 | 2026-12-29T13:03:24.908Z | 10.3 min |
| shard 14 | 2026-12-29T13:03:14.531Z | 11.7 min |
| shard 15 | 2026-12-29T13:04:35.763Z | 8.6 min |
| shard 16 | 2026-12-29T13:03:26.736Z | 10.8 min |
| repeat | 2026-12-29T13:02:06.722Z | 13.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 18.0 min | smoke, shard 10, repeat |
| `shell.spec.ts` | 234 | 10.8 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.6 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 30 | 9.8 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.8 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.4 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 5 |
| `admin-translations-console.spec.ts` | 50 | 6.8 min | smoke, shard 8 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 9 |
| `import-security.spec.ts` | 36 | 6.7 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 6 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 5 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 12 |
| `admin-categories-console.spec.ts` | 36 | 5.6 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 5.5 min | webkit, shard 11 |
| `failure-crawl-public.spec.ts` | 42 | 5.4 min | shard 12, repeat |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 1 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.2 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 9 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 15 |
| `admin-translations-governance.spec.ts` | 36 | 4.7 min | smoke, shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 26 | 4.3 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 4.2 min | webkit, shard 4 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 6 |
| `admin-attributes-editor.spec.ts` | 38 | 4.1 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.7 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 3.7 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 3 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 12 |
| `admin-guides.spec.ts` | 28 | 3.4 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 15 |
| `saved-searches.spec.ts` | 90 | 3.3 min | shard 9, repeat |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 7 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 14 |
| `search-rules.spec.ts` | 14 | 2.8 min | shard 2 |
| `admin-attributes-import.spec.ts` | 44 | 2.7 min | shard 6 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 2.6 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 1 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 13 |
| `phone-frame.spec.ts` | 30 | 1.7 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 2 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 11 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 1 |
| `search.spec.ts` | 42 | 1.3 min | webkit, shard 5 |
| `press.spec.ts` | 22 | 1.1 min | shard 15 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 15 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 12 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 32 | 1.0 min | shard 15 |
| `settings.spec.ts` | 16 | 1.0 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 3 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 3 |
| `find.spec.ts` | 26 | 0.7 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 12 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 16 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 13 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 13 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 10 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 4 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `rbac.spec.ts` | 6 | 0.3 min | shard 11 |
| `messages-seller-tools.spec.ts` | 26 | 0.3 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 15 |
| `offline.spec.ts` | 2 | 0.3 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 10 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 11 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 11 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 5 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 15 |
| `shops.spec.ts` | 6 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `seller-profile.spec.ts` | 6 | 0.2 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 10 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 62.8 s |
