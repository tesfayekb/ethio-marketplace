# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52069504752
- Commit: `7a452af1434538e3261fd3b56129dac8595f81f4`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-99aed63f6706… (0 read)
- Repeat: 23 of 134 tests repeated — specs directly changed 2/2, importers of a changed helper 2/12; budget 1200 s
- Measured lane spread (DEC-375 b): mean 624 s, largest 747 s (lane 14, +20 %); within the 25 % limit
- Written (UTC): 2026-12-27T06:57:03.975Z
- Passed: 3424 · Skipped: 480 · Failed: 3
- Gating failures: 3 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### search-rules.spec.ts › ADMIN SEARCH › ASP-1 the page opens from the menu's Catalog group; two names are added after the second sign-in, once: a blank and a name of two words are refused in words, Cancel writes nothing, the same pair again is refused; the box finds the pair, Remove asks first and takes it away, and one another person removed says so uf:A48.1 uf:A48.5 uf:A48.6 uf:A48.7 uf:A48.8 uf:A48.17

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
    14 × locator resolved to 0 elements
       - unexpected value "0"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
    14 × locator resolved to 0 elements
       - unexpected value "0"


  264 |     await page.getByTestId("search-names-find").fill(`${word}b`);
  265 |     const list = drawn(page, "names");
> 266 |     await expect(list.getByTestId(`search-name-${row?.id}`)).toHaveCount(1);
      |                                                              ^
  267 |     await page.getByTestId("search-names-find").fill(`${word}zz`);
  268 |     await expect(page.getByTestId("search-names-empty").filter({ visible: true })).toHaveText(
```

Context:

```text
          - heading "Search" [level=1] [ref=e447]
            - heading "Languages" [level=2] [ref=e451]
              - heading "Other names" [level=2] [ref=e554]
              - heading "Letters read as one" [level=2] [ref=e602]
            - heading "Numbers" [level=2] [ref=e1186]
      - main [ref=e443]:
        - generic [ref=e445]:
          - status [ref=e448]: The two names were added.
          - generic [ref=e449]:
            - paragraph [ref=e452]: "Ads a search can find now: 0."
            - generic [ref=e453]:
              - generic [ref=e458]:
                - button "Columns" [ref=e460] [cursor=pointer]:
                  - img
                  - generic [ref=e461]: Columns
                - button "Guide" [ref=e463] [cursor=pointer]:
                  - generic [ref=e464]:
                    - img
                  - generic [ref=e465]: Guide
              - generic [ref=e466]:
```

### search-rules.spec.ts › ADMIN SEARCH › ASP-1 the page opens from the menu's Catalog group; two names are added after the second sign-in, once: a blank and a name of two words are refused in words, Cancel writes nothing, the same pair again is refused; the box finds the pair, Remove asks first and takes it away, and one another person removed says so uf:A48.1 uf:A48.5 uf:A48.6 uf:A48.7 uf:A48.8 uf:A48.17

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
    14 × locator resolved to 0 elements
       - unexpected value "0"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
    14 × locator resolved to 0 elements
       - unexpected value "0"


  264 |     await page.getByTestId("search-names-find").fill(`${word}b`);
  265 |     const list = drawn(page, "names");
> 266 |     await expect(list.getByTestId(`search-name-${row?.id}`)).toHaveCount(1);
      |                                                              ^
  267 |     await page.getByTestId("search-names-find").fill(`${word}zz`);
  268 |     await expect(page.getByTestId("search-names-empty").filter({ visible: true })).toHaveText(
```

Context:

```text
          - heading "Search" [level=1] [ref=e447]
            - heading "Languages" [level=2] [ref=e451]
              - heading "Other names" [level=2] [ref=e554]
              - heading "Letters read as one" [level=2] [ref=e602]
            - heading "Numbers" [level=2] [ref=e1186]
      - main [ref=e443]:
        - generic [ref=e445]:
          - status [ref=e448]: The two names were added.
          - generic [ref=e449]:
            - paragraph [ref=e452]: "Ads a search can find now: 0."
            - generic [ref=e453]:
              - generic [ref=e458]:
                - button "Columns" [ref=e460] [cursor=pointer]:
                  - img
                  - generic [ref=e461]: Columns
                - button "Guide" [ref=e463] [cursor=pointer]:
                  - generic [ref=e464]:
                    - img
                  - generic [ref=e465]: Guide
              - generic [ref=e466]:
```

### search-rules.spec.ts › ADMIN SEARCH › ASP-1 the page opens from the menu's Catalog group; two names are added after the second sign-in, once: a blank and a name of two words are refused in words, Cancel writes nothing, the same pair again is refused; the box finds the pair, Remove asks first and takes it away, and one another person removed says so uf:A48.1 uf:A48.5 uf:A48.6 uf:A48.7 uf:A48.8 uf:A48.17

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
    14 × locator resolved to 0 elements
       - unexpected value "0"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('search-names').getByTestId('data-table-cards').getByTestId('search-name-[account id]')
    14 × locator resolved to 0 elements
       - unexpected value "0"


  264 |     await page.getByTestId("search-names-find").fill(`${word}b`);
  265 |     const list = drawn(page, "names");
> 266 |     await expect(list.getByTestId(`search-name-${row?.id}`)).toHaveCount(1);
      |                                                              ^
  267 |     await page.getByTestId("search-names-find").fill(`${word}zz`);
  268 |     await expect(page.getByTestId("search-names-empty").filter({ visible: true })).toHaveText(
```

Context:

```text
          - heading "Search" [level=1] [ref=e447]
            - heading "Languages" [level=2] [ref=e451]
              - heading "Other names" [level=2] [ref=e554]
              - heading "Letters read as one" [level=2] [ref=e602]
            - heading "Numbers" [level=2] [ref=e1186]
      - main [ref=e443]:
        - generic [ref=e445]:
          - status [ref=e448]: The two names were added.
          - generic [ref=e449]:
            - paragraph [ref=e452]: "Ads a search can find now: 0."
            - generic [ref=e453]:
              - generic [ref=e458]:
                - button "Columns" [ref=e460] [cursor=pointer]:
                  - img
                  - generic [ref=e461]: Columns
                - button "Guide" [ref=e463] [cursor=pointer]:
                  - generic [ref=e464]:
                    - img
                  - generic [ref=e465]: Guide
              - generic [ref=e466]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

83 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 4, shard 5 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 4, shard 10, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 13 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 10, shard 15 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 2 | shard 13 |
| `categories file too large` (quiet) | 2 | shard 8 |
| `categories nulByte` (quiet) | 2 | shard 8 |
| `categories unknownColumn` (quiet) | 2 | shard 8 |
| `countries badHeader` (quiet) | 2 | shard 8 |
| `countries nulByte` (quiet) | 2 | shard 8 |
| `countries tooManyRows` (quiet) | 2 | shard 8 |
| `countries unknownColumn` (quiet) | 2 | shard 8 |
| `countries wrongFile` (quiet) | 2 | shard 8 |
| `definitions nulByte` (quiet) | 2 | shard 8 |
| `definitions tooManyRows` (quiet) | 2 | shard 8 |
| `definitions unknownColumn` (quiet) | 2 | shard 8 |
| `links unknownColumn` (quiet) | 2 | shard 8 |
| `locations badHeader` (quiet) | 2 | shard 8 |
| `locations file too large` (quiet) | 2 | shard 8 |
| `locations nulByte` (quiet) | 2 | shard 8 |
| `locations unknownColumn` (quiet) | 2 | shard 8 |
| `locations wrongFile` (quiet) | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 4, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 4, shard 10, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · FCR-58 /admin/monetisation as staff: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 10, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 2 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-27 an edited read-only cell is ignored while the row's real change applies ×1 · AT-44 the v2 definition cells commit, export and round-trip unchanged ×1 · PW-28 a conditional detail appears only when its condition is met ×1 · PW-42 Amharic catalog text falls back field by field ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 208 of 208

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-27T06:41:03.771Z | 6.7 min |
| email | 2026-12-27T06:39:54.416Z | 0.3 min |
| webkit | 2026-12-27T06:38:30.352Z | 12.7 min |
| shard 1 | 2026-12-27T06:38:07.449Z | 9.5 min |
| shard 2 | 2026-12-27T06:39:04.262Z | 11.4 min |
| shard 3 | 2026-12-27T06:38:17.054Z | 10.7 min |
| shard 4 | 2026-12-27T06:39:25.009Z | 11.3 min |
| shard 5 | 2026-12-27T06:37:57.532Z | 9.3 min |
| shard 6 | 2026-12-27T06:38:04.070Z | 9.2 min |
| shard 7 | 2026-12-27T06:39:03.659Z | 11.3 min |
| shard 8 | 2026-12-27T06:38:26.877Z | 9.3 min |
| shard 9 | 2026-12-27T06:38:44.130Z | 10.2 min |
| shard 10 | 2026-12-27T06:39:30.513Z | 11.2 min |
| shard 11 | 2026-12-27T06:39:03.225Z | 10.1 min |
| shard 12 | 2026-12-27T06:38:02.575Z | 9.8 min |
| shard 13 | 2026-12-27T06:39:33.121Z | 11.6 min |
| shard 14 | 2026-12-27T06:39:06.412Z | 12.5 min |
| shard 15 | 2026-12-27T06:39:06.912Z | 11.1 min |
| shard 16 | 2026-12-27T06:39:38.897Z | 8.0 min |
| repeat | 2026-12-27T06:43:51.452Z | 12.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 24 | 12.5 min | shard 4, repeat |
| `failure-crawl-admin-people.spec.ts` | 24 | 10.2 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 24 | 9.6 min | shard 4, repeat |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.0 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 7 |
| `admin-roles.spec.ts` | 32 | 7.1 min | shard 13 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 6 |
| `dialogs.spec.ts` | 36 | 6.7 min | webkit, shard 7 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 5 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 6.1 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 6.1 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.7 min | shard 7 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 14 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 5.5 min | webkit, shard 11 |
| `search-rules.spec.ts` | 30 | 5.3 min | shard 14, repeat |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 9 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.8 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.6 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 2 |
| `admin-monetisation.spec.ts` | 34 | 4.5 min | smoke, shard 5 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.4 min | shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.4 min | shard 10 |
| `failure-crawl-public.spec.ts` | 34 | 4.4 min | shard 16 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 3 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 6 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.6 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 8 |
| `admin-guides.spec.ts` | 26 | 3.3 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 3.2 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 14 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 3.0 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 22 | 2.9 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 24 | 2.7 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 1 |
| `exchange-rates.spec.ts` | 8 | 2.1 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 6 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 10 |
| `phone-frame.spec.ts` | 30 | 1.6 min | shard 4 |
| `find.spec.ts` | 78 | 1.5 min | shard 6, repeat |
| `press.spec.ts` | 22 | 1.5 min | shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 10 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 15 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 5 |
| `search.spec.ts` | 34 | 0.7 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 9 |
| `settings.spec.ts` | 16 | 0.6 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 2 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 11 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 9 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 10 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 4 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 8 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 11 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `shops.spec.ts` | 6 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 16 |
| `admin-ai-providers.spec.ts` | 10 | 0.2 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 7 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 12 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 5 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 83.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 83.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 80.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 69.8 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52069504752-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52069504752-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52069504752-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 21 (pool 4, fresh 17)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 52069504752-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 69 (pool 4, fresh 65)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 52069504752-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 50 (pool 4, fresh 46)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 52069504752-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 75 (pool 2, fresh 73)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 89 user(s) owned by process 52069504752-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 74 (pool 4, fresh 70)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 52069504752-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52069504752-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 58 (pool 4, fresh 54)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 52069504752-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 38 (pool 4, fresh 34)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 52069504752-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 52069504752-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52069504752-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 52069504752-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 52069504752-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 75 user(s) owned by process 52069504752-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 56 (pool 4, fresh 52)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 52069504752-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52069504752-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 2, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 52069504752-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 52069504752-local-repeat
```

## Server errors: shard 14

No `[ssr-error]` lines in the `shard 14` log (or no log was uploaded).

## Client errors: shard 14

```text
[client-error] console.error: `DialogContent` requires a `DialogTitle` for the component to be accessible for screen reader users. If you want to hide the `DialogTitle`, you can wrap it with our VisuallyHidden component. For more information, see https://radix-ui.com/primitives/docs/components/dialog
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: [search] save failed {message: oneWord, code: P0D01, details: , hint: , status: 400} :: [search] save failed {"message":"oneWord","code":"P0D01","details":"","hint":"","status":400}
[client-error] console.error: `DialogContent` requires a `DialogTitle` for the component to be accessible for screen reader users. If you want to hide the `DialogTitle`, you can wrap it with our VisuallyHidden component. For more information, see https://radix-ui.com/primitives/docs/components/dialog ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: [search] save failed {message: pairExists, code: P0D01, details: , hint: , status: 400} :: [search] save failed {"message":"pairExists","code":"P0D01","details":"","hint":"","status":400}
[client-error] HTTP 400 POST /rest/v1/rpc/admin_search_name_set ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "oneWord", "refusals": [{"reason": "oneWord"}]})
[client-error] HTTP 400 POST /rest/v1/rpc/admin_search_name_set ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "pairExists", "refusals": [{"reason": "pairExists"}]})
[client-error] console.error: `DialogContent` requires a `DialogTitle` for the component to be accessible for screen reader users. If you want to hide the `DialogTitle`, you can wrap it with our VisuallyHidden component. For more information, see https://radix-ui.com/primitives/docs/components/dialog
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: [search] save failed {message: oneWord, code: P0D01, details: , hint: , status: 400} :: [search] save failed {"message":"oneWord","code":"P0D01","details":"","hint":"","status":400}
[client-error] console.error: `DialogContent` requires a `DialogTitle` for the component to be accessible for screen reader users. If you want to hide the `DialogTitle`, you can wrap it with our VisuallyHidden component. For more information, see https://radix-ui.com/primitives/docs/components/dialog ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: [search] save failed {message: pairExists, code: P0D01, details: , hint: , status: 400} :: [search] save failed {"message":"pairExists","code":"P0D01","details":"","hint":"","status":400}
[client-error] HTTP 400 POST /rest/v1/rpc/admin_search_name_set ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "oneWord", "refusals": [{"reason": "oneWord"}]})
[client-error] HTTP 400 POST /rest/v1/rpc/admin_search_name_set ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "pairExists", "refusals": [{"reason": "pairExists"}]})
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

```text
[client-error] console.error: `DialogContent` requires a `DialogTitle` for the component to be accessible for screen reader users. If you want to hide the `DialogTitle`, you can wrap it with our VisuallyHidden component. For more information, see https://radix-ui.com/primitives/docs/components/dialog
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: [search] save failed {message: oneWord, code: P0D01, details: , hint: , status: 400} :: [search] save failed {"message":"oneWord","code":"P0D01","details":"","hint":"","status":400}
[client-error] console.error: `DialogContent` requires a `DialogTitle` for the component to be accessible for screen reader users. If you want to hide the `DialogTitle`, you can wrap it with our VisuallyHidden component. For more information, see https://radix-ui.com/primitives/docs/components/dialog ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: [search] save failed {message: pairExists, code: P0D01, details: , hint: , status: 400} :: [search] save failed {"message":"pairExists","code":"P0D01","details":"","hint":"","status":400}
[client-error] HTTP 400 POST /rest/v1/rpc/admin_search_name_set ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "oneWord", "refusals": [{"reason": "oneWord"}]})
[client-error] HTTP 400 POST /rest/v1/rpc/admin_search_name_set ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "pairExists", "refusals": [{"reason": "pairExists"}]})
[client-error] console.error: `DialogContent` requires a `DialogTitle` for the component to be accessible for screen reader users. If you want to hide the `DialogTitle`, you can wrap it with our VisuallyHidden component. For more information, see https://radix-ui.com/primitives/docs/components/dialog
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: [search] save failed {message: oneWord, code: P0D01, details: , hint: , status: 400} :: [search] save failed {"message":"oneWord","code":"P0D01","details":"","hint":"","status":400}
[client-error] console.error: `DialogContent` requires a `DialogTitle` for the component to be accessible for screen reader users. If you want to hide the `DialogTitle`, you can wrap it with our VisuallyHidden component. For more information, see https://radix-ui.com/primitives/docs/components/dialog ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: [search] save failed {message: pairExists, code: P0D01, details: , hint: , status: 400} :: [search] save failed {"message":"pairExists","code":"P0D01","details":"","hint":"","status":400}
[client-error] HTTP 400 POST /rest/v1/rpc/admin_search_name_set ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "oneWord", "refusals": [{"reason": "oneWord"}]})
[client-error] HTTP 400 POST /rest/v1/rpc/admin_search_name_set ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "pairExists", "refusals": [{"reason": "pairExists"}]})
```
