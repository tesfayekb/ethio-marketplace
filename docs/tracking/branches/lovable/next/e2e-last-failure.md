# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46285536313
- Commit: `bc0768ae3c26c4149a4cac4f301b2b80ef2afc73`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-6f6c4858f74e… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 487 s, largest 667 s (lane 15, +37 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-29T17:01:36.576Z
- Passed: 2749 · Skipped: 421 · Failed: 4
- Gating failures: 4 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### dialogs.spec.ts › a Filters panel in rows (Lovable bundle 3) › DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: getByTestId('style-filters-panel').getByTestId('style-filters-size')
Expected pattern: /Large/
Received string:  "Size"
Timeout: 10000ms

Call log:
  - Expect "toHaveAccessibleName" with timeout 10000ms
  - waiting for getByTestId('style-filters-panel').getByTestId('style-filters-size')
    14 × locator resolved to <button type="button" role="combobox" data-pressable="" aria-expanded="false" aria-controls="_r_u_" id="style-filters-size" aria-haspopup="listbox" aria-labelledby="_r_t_" data-testid="style-filters-size" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none justify-center whitespace-nowrap font-medium cursor-pointer transition-colors focus-vis…>…</button>
       - unexpected value "Size"

--- further error 1 ---
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: getByTestId('style-filters-panel').getByTestId('style-filters-size')
Expected pattern: /Large/
Received string:  "Size"
Timeout: 10000ms

Call log:
  - Expect "toHaveAccessibleName" with timeout 10000ms
  - waiting for getByTestId('style-filters-panel').getByTestId('style-filters-size')
    14 × locator resolved to <button type="button" role="combobox" data-pressable="" aria-expanded="false" aria-controls="_r_u_" id="style-filters-size" aria-haspopup="listbox" aria-labelledby="_r_t_" data-testid="style-filters-size" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none justify-center whitespace-nowrap font-medium cursor-pointer transition-colors focus-vis…>…</button>
       - unexpected value "Size"


  837 |       await expect(sizeList).toHaveCount(0);
  838 |       await expect(size).toBeFocused();
> 839 |       await expect(size).toHaveAccessibleName(/Large/);
      |                          ^
  840 |
  841 |       // Escape closes the open list first and leaves the focus on its select; then the panel.
```

Context:

```text
      - paragraph [ref=e1768]: © 2026 ethio.com — All rights reserved.
  - dialog "Filters" [ref=e1770]:
    - generic [ref=e1773]:
      - heading "Filters" [level=2] [ref=e1774]
      - paragraph [ref=e1775]: Choose what the list shows.
    - generic [ref=e1778]:
      - generic [ref=e1781]:
        - generic "Colour" [ref=e1782]
        - combobox "Colour" [ref=e1784] [cursor=pointer]:
          - generic [ref=e1785]: Red, Blue
          - img
      - generic [ref=e1788]:
        - generic "Size" [ref=e1789]
        - combobox "Size" [active] [ref=e1791] [cursor=pointer]:
          - generic [ref=e1792]: Large
          - img
    - generic [ref=e1793]:
      - button "Clear all" [ref=e1794] [cursor=pointer]
      - button "Done" [ref=e1795] [cursor=pointer]
```
```

### dialogs.spec.ts › a Filters panel in rows (Lovable bundle 3) › DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel

- Source: `webkit`
- Project: `webkit-390`

```text
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: getByTestId('style-filters-panel').getByTestId('style-filters-size')
Expected pattern: /Large/
Received string:  "Size"
Timeout: 10000ms

Call log:
  - Expect "toHaveAccessibleName" with timeout 10000ms
  - waiting for getByTestId('style-filters-panel').getByTestId('style-filters-size')
    14 × locator resolved to <button type="button" role="combobox" data-pressable="" aria-expanded="false" aria-controls="_r_10_" id="style-filters-size" aria-haspopup="listbox" aria-labelledby="_r_v_" data-testid="style-filters-size" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none justify-center whitespace-nowrap font-medium cursor-pointer transition-colors focus-vi…>…</button>
       - unexpected value "Size"

--- further error 1 ---
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: getByTestId('style-filters-panel').getByTestId('style-filters-size')
Expected pattern: /Large/
Received string:  "Size"
Timeout: 10000ms

Call log:
  - Expect "toHaveAccessibleName" with timeout 10000ms
  - waiting for getByTestId('style-filters-panel').getByTestId('style-filters-size')
    14 × locator resolved to <button type="button" role="combobox" data-pressable="" aria-expanded="false" aria-controls="_r_10_" id="style-filters-size" aria-haspopup="listbox" aria-labelledby="_r_v_" data-testid="style-filters-size" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none justify-center whitespace-nowrap font-medium cursor-pointer transition-colors focus-vi…>…</button>
       - unexpected value "Size"


  837 |       await expect(sizeList).toHaveCount(0);
  838 |       await expect(size).toBeFocused();
> 839 |       await expect(size).toHaveAccessibleName(/Large/);
      |                          ^
  840 |
  841 |       // Escape closes the open list first and leaves the focus on its select; then the panel.
```

Context:

```text
      - heading "Filters" [level=2] [ref=e7]
      - paragraph [ref=e8]: Choose what the list shows.
    - generic [ref=e11]:
      - generic [ref=e14]:
        - generic "Colour" [ref=e15]
        - combobox "Colour" [ref=e17] [cursor=pointer]:
          - generic [ref=e18]: Red, Blue
          - img
      - generic [ref=e21]:
        - generic "Size" [ref=e22]
        - combobox "Size" [active] [ref=e24] [cursor=pointer]:
          - generic [ref=e25]: Large
          - img
    - generic [ref=e26]:
      - button "Clear all" [ref=e27] [cursor=pointer]
      - button "Done" [ref=e28] [cursor=pointer]
    - button "Close" [ref=e29] [cursor=pointer]:
      - img [ref=e30]
      - generic [ref=e33]: Close
```
```

### dialogs.spec.ts › a Filters panel in rows (Lovable bundle 3) › DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel

- Source: `shard 12`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: getByTestId('style-filters-panel').getByTestId('style-filters-size')
Expected pattern: /Large/
Received string:  "Size"
Timeout: 10000ms

Call log:
  - Expect "toHaveAccessibleName" with timeout 10000ms
  - waiting for getByTestId('style-filters-panel').getByTestId('style-filters-size')
    14 × locator resolved to <button type="button" role="combobox" data-pressable="" aria-expanded="false" aria-controls="_r_10_" id="style-filters-size" aria-haspopup="listbox" aria-labelledby="_r_v_" data-testid="style-filters-size" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none justify-center whitespace-nowrap font-medium cursor-pointer transition-colors focus-vi…>…</button>
       - unexpected value "Size"

--- further error 1 ---
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: getByTestId('style-filters-panel').getByTestId('style-filters-size')
Expected pattern: /Large/
Received string:  "Size"
Timeout: 10000ms

Call log:
  - Expect "toHaveAccessibleName" with timeout 10000ms
  - waiting for getByTestId('style-filters-panel').getByTestId('style-filters-size')
    14 × locator resolved to <button type="button" role="combobox" data-pressable="" aria-expanded="false" aria-controls="_r_10_" id="style-filters-size" aria-haspopup="listbox" aria-labelledby="_r_v_" data-testid="style-filters-size" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none justify-center whitespace-nowrap font-medium cursor-pointer transition-colors focus-vi…>…</button>
       - unexpected value "Size"


  837 |       await expect(sizeList).toHaveCount(0);
  838 |       await expect(size).toBeFocused();
> 839 |       await expect(size).toHaveAccessibleName(/Large/);
      |                          ^
  840 |
  841 |       // Escape closes the open list first and leaves the focus on its select; then the panel.
```

Context:

```text
      - heading "Filters" [level=2] [ref=e7]
      - paragraph [ref=e8]: Choose what the list shows.
    - generic [ref=e11]:
      - generic [ref=e14]:
        - generic "Colour" [ref=e15]
        - combobox "Colour" [ref=e17] [cursor=pointer]:
          - generic [ref=e18]: Red, Blue
          - img
      - generic [ref=e21]:
        - generic "Size" [ref=e22]
        - combobox "Size" [active] [ref=e24] [cursor=pointer]:
          - generic [ref=e25]: Large
          - img
    - generic [ref=e26]:
      - button "Clear all" [ref=e27] [cursor=pointer]
      - button "Done" [ref=e28] [cursor=pointer]
    - button "Close" [ref=e29] [cursor=pointer]:
      - img [ref=e30]
      - generic [ref=e33]: Close
```
```

### dialogs.spec.ts › a Filters panel in rows (Lovable bundle 3) › DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel

- Source: `shard 12`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: getByTestId('style-filters-panel').getByTestId('style-filters-size')
Expected pattern: /Large/
Received string:  "Size"
Timeout: 10000ms

Call log:
  - Expect "toHaveAccessibleName" with timeout 10000ms
  - waiting for getByTestId('style-filters-panel').getByTestId('style-filters-size')
    14 × locator resolved to <button type="button" role="combobox" data-pressable="" aria-expanded="false" aria-controls="_r_u_" id="style-filters-size" aria-haspopup="listbox" aria-labelledby="_r_t_" data-testid="style-filters-size" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none justify-center whitespace-nowrap font-medium cursor-pointer transition-colors focus-vis…>…</button>
       - unexpected value "Size"

--- further error 1 ---
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: getByTestId('style-filters-panel').getByTestId('style-filters-size')
Expected pattern: /Large/
Received string:  "Size"
Timeout: 10000ms

Call log:
  - Expect "toHaveAccessibleName" with timeout 10000ms
  - waiting for getByTestId('style-filters-panel').getByTestId('style-filters-size')
    14 × locator resolved to <button type="button" role="combobox" data-pressable="" aria-expanded="false" aria-controls="_r_u_" id="style-filters-size" aria-haspopup="listbox" aria-labelledby="_r_t_" data-testid="style-filters-size" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none justify-center whitespace-nowrap font-medium cursor-pointer transition-colors focus-vis…>…</button>
       - unexpected value "Size"


  837 |       await expect(sizeList).toHaveCount(0);
  838 |       await expect(size).toBeFocused();
> 839 |       await expect(size).toHaveAccessibleName(/Large/);
      |                          ^
  840 |
  841 |       // Escape closes the open list first and leaves the focus on its select; then the panel.
```

Context:

```text
      - paragraph [ref=e1778]: © 2026 ethio.com — All rights reserved.
  - dialog "Filters" [ref=e1780]:
    - generic [ref=e1783]:
      - heading "Filters" [level=2] [ref=e1784]
      - paragraph [ref=e1785]: Choose what the list shows.
    - generic [ref=e1788]:
      - generic [ref=e1791]:
        - generic "Colour" [ref=e1792]
        - combobox "Colour" [ref=e1794] [cursor=pointer]:
          - generic [ref=e1795]: Red, Blue
          - img
      - generic [ref=e1798]:
        - generic "Size" [ref=e1799]
        - combobox "Size" [active] [ref=e1801] [cursor=pointer]:
          - generic [ref=e1802]: Large
          - img
    - generic [ref=e1803]:
      - button "Clear all" [ref=e1804] [cursor=pointer]
      - button "Done" [ref=e1805] [cursor=pointer]
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 2` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/errors did not draw

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 2`
- Project: `mobile-360`

```text
Error: [e2e:ag] AG-1 /admin/errors did not draw

expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-errors')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - [e2e:ag] AG-1 /admin/errors did not draw with timeout 20000ms
  - waiting for getByTestId('admin-section-errors')

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/errors did not draw

expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-errors')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - [e2e:ag] AG-1 /admin/errors did not draw with timeout 20000ms
  - waiting for getByTestId('admin-section-errors')


  132 |         page.getByTestId(sectionFrame(section.id)),
  133 |         `${TAG} AG-1 ${section.path} did not draw`,
> 134 |       ).toBeVisible({ timeout: 20000 });
      |         ^
  135 |       const toolbars = page.getByTestId("data-table-toolbar");
  136 |       const guides = guideControls(page);
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
```

Context:

```text
          - listitem [ref=e276]:
            - generic [ref=e277]: About
          - listitem [ref=e278]:
            - generic [ref=e279]: Contact
      - navigation "Help" [ref=e280]:
        - heading "Help" [level=2] [ref=e281]
        - list [ref=e282]:
          - listitem [ref=e283]:
            - generic [ref=e284]: Safety
      - navigation "Legal" [ref=e285]:
        - heading "Legal" [level=2] [ref=e286]
        - list [ref=e287]:
          - listitem [ref=e288]:
            - link "Terms" [ref=e289] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e290]:
            - link "Privacy" [ref=e291] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e293]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 6, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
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
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-29T16:46:41.465Z | 4.6 min |
| email | 2026-11-29T16:46:20.366Z | 0.3 min |
| webkit | 2026-11-29T16:47:03.319Z | 11.2 min |
| shard 1 | 2026-11-29T16:46:12.203Z | 7.2 min |
| shard 2 | 2026-11-29T16:47:04.780Z | 10.7 min |
| shard 3 | 2026-11-29T16:48:54.775Z | 7.6 min |
| shard 4 | 2026-11-29T16:46:55.339Z | 8.4 min |
| shard 5 | 2026-11-29T16:46:38.269Z | 7.7 min |
| shard 6 | 2026-11-29T16:46:16.136Z | 7.5 min |
| shard 7 | 2026-11-29T16:46:05.045Z | 6.8 min |
| shard 8 | 2026-11-29T16:47:15.360Z | 8.5 min |
| shard 9 | 2026-11-29T16:46:14.364Z | 6.9 min |
| shard 10 | 2026-11-29T16:46:18.773Z | 8.0 min |
| shard 11 | 2026-11-29T16:46:43.639Z | 8.3 min |
| shard 12 | 2026-11-29T16:46:58.077Z | 8.1 min |
| shard 13 | 2026-11-29T16:47:28.806Z | 8.3 min |
| shard 14 | 2026-11-29T16:47:59.861Z | 7.8 min |
| shard 15 | 2026-11-29T16:49:22.474Z | 11.1 min |
| shard 16 | 2026-11-29T16:46:27.185Z | 6.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 22 | 10.3 min | shard 2 |
| `shell.spec.ts` | 234 | 9.2 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.6 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 8 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 9 |
| `import-security.spec.ts` | 36 | 6.0 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 30 | 5.8 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 15 |
| `admin-listings.spec.ts` | 82 | 5.3 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 6 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 5 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 6 |
| `admin-translations-governance.spec.ts` | 24 | 3.6 min | smoke, shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 3 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 2 |
| `failure-crawl-public.spec.ts` | 26 | 3.0 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 3.0 min | smoke, shard 9 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 9 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 4 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 15 |
| `admin-guides.spec.ts` | 14 | 2.2 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 6 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 3 |
| `legal-certify.spec.ts` | 48 | 2.0 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 2 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.4 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 16 |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 10 | 1.1 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `press.spec.ts` | 22 | 1.1 min | shard 9 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 11 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 15 |
| `admin-services.spec.ts` | 12 | 0.9 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 1 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 4 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 16 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 281.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 79.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 73.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 63.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.6 s |
| `admin-guides.spec.ts` › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not | mobile-360 | 57.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 56.2 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46285536313-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46285536313-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46285536313-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46285536313-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 2, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 4, fresh 15)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 46285536313-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46285536313-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46285536313-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 46285536313-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46285536313-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46285536313-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 46285536313-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 4, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 46285536313-local-16
```

## Server errors: webkit

No `[ssr-error]` lines in the `webkit` log (or no log was uploaded).

## Client errors: webkit

No `[client-error]` lines in the `webkit` log (or no log was uploaded).

## Server errors: shard 12

No `[ssr-error]` lines in the `shard 12` log (or no log was uploaded).

## Client errors: shard 12

No `[client-error]` lines in the `shard 12` log (or no log was uploaded).
