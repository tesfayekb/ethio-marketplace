# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47516319864
- Commit: `53253d349f38d78155f41408ad5e84ccb8aa600d`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-66016247527e… (0 read)
- Repeat: 18 of 77 tests repeated — specs directly changed 1/1, importers of a changed helper 2/9; budget 944 s
- Measured lane spread (DEC-375 b): mean 517 s, largest 702 s (lane 1, +36 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-05T12:08:35.776Z
- Passed: 2889 · Skipped: 441 · Failed: 4
- Gating failures: 4 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### admin-shell.spec.ts › Admin shell (U0) › A-7 moderator fixture: two sections (All listings, audit), other deep links refused, admin tab still visible

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: moderator section census drifted

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "listings",
    "audit",
+   "safety",
  ]
--- further error 1 ---
Error: moderator section census drifted

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "listings",
    "audit",
+   "safety",
  ]

  209 |     const perms = await permissionsOfRole("moderator");
  210 |     const mine = ["listings", "audit"];
> 211 |     expect(expectedSectionIds(perms), "moderator section census drifted").toEqual(mine);
      |                                                                           ^
  212 |
  213 |     await signInStaff(page, mod);
  214 |     await waitForHydration(page);
```

Context: context file not found for `admin-shell-Admin-shell-U0-A-7-moderator-fixture-two-sections-All-listings-audit-other-deep-links-refused-admin-tab-still-visible-mobile-360` — Playwright's name `admin-shell-Admin-shell-U0-4e476-sed-admin-tab-still-visible-mobile-360`; this run carried 5 context file(s); of the same spec: none

### admin-shell.spec.ts › Admin shell (U0) › A-7 moderator fixture: two sections (All listings, audit), other deep links refused, admin tab still visible

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: moderator section census drifted

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "listings",
    "audit",
+   "safety",
  ]
--- further error 1 ---
Error: moderator section census drifted

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "listings",
    "audit",
+   "safety",
  ]

  209 |     const perms = await permissionsOfRole("moderator");
  210 |     const mine = ["listings", "audit"];
> 211 |     expect(expectedSectionIds(perms), "moderator section census drifted").toEqual(mine);
      |                                                                           ^
  212 |
  213 |     await signInStaff(page, mod);
  214 |     await waitForHydration(page);
```

Context: context file not found for `admin-shell-Admin-shell-U0-A-7-moderator-fixture-two-sections-All-listings-audit-other-deep-links-refused-admin-tab-still-visible-desktop-1280` — Playwright's name `admin-shell-Admin-shell-U0-4e476-sed-admin-tab-still-visible-desktop-1280`; this run carried 5 context file(s); of the same spec: none

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 16`
- Project: `mobile-360`

```text
Error: [e2e:ag] AG-1 /admin/safety-stop did not draw

expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-safetyStop').or(getByTestId('admin-factor-read-failed'))
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - [e2e:ag] AG-1 /admin/safety-stop did not draw with timeout 20000ms
  - waiting for getByTestId('admin-section-safetyStop').or(getByTestId('admin-factor-read-failed'))

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety-stop did not draw

expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-safetyStop').or(getByTestId('admin-factor-read-failed'))
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - [e2e:ag] AG-1 /admin/safety-stop did not draw with timeout 20000ms
  - waiting for getByTestId('admin-section-safetyStop').or(getByTestId('admin-factor-read-failed'))


  137 |       const frame = page.getByTestId(sectionFrame(section.id));
  138 |       const factorFailed = page.getByTestId("admin-factor-read-failed");
> 139 |       await expect(frame.or(factorFailed), `${TAG} AG-1 ${section.path} did not draw`).toBeVisible({
      |                                                                                        ^
  140 |         timeout: 20000,
  141 |       });
```

Context:

```text
          - listitem [ref=e335]:
            - generic [ref=e336]: About
          - listitem [ref=e337]:
            - generic [ref=e338]: Contact
      - navigation "Help" [ref=e339]:
        - heading "Help" [level=2] [ref=e340]
        - list [ref=e341]:
          - listitem [ref=e342]:
            - generic [ref=e343]: Safety
      - navigation "Legal" [ref=e344]:
        - heading "Legal" [level=2] [ref=e345]
        - list [ref=e346]:
          - listitem [ref=e347]:
            - link "Terms" [ref=e348] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e349]:
            - link "Privacy" [ref=e350] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e352]: © 2026 ethio.com — All rights reserved.
```
```

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: [e2e:ag] AG-1 /admin/safety-stop did not draw

expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-safetyStop').or(getByTestId('admin-factor-read-failed'))
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - [e2e:ag] AG-1 /admin/safety-stop did not draw with timeout 20000ms
  - waiting for getByTestId('admin-section-safetyStop').or(getByTestId('admin-factor-read-failed'))

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety-stop did not draw

expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-safetyStop').or(getByTestId('admin-factor-read-failed'))
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - [e2e:ag] AG-1 /admin/safety-stop did not draw with timeout 20000ms
  - waiting for getByTestId('admin-section-safetyStop').or(getByTestId('admin-factor-read-failed'))


  137 |       const frame = page.getByTestId(sectionFrame(section.id));
  138 |       const factorFailed = page.getByTestId("admin-factor-read-failed");
> 139 |       await expect(frame.or(factorFailed), `${TAG} AG-1 ${section.path} did not draw`).toBeVisible({
      |                                                                                        ^
  140 |         timeout: 20000,
  141 |       });
```

Context:

```text
          - listitem [ref=e292]:
            - generic [ref=e293]: About
          - listitem [ref=e294]:
            - generic [ref=e295]: Contact
      - navigation "Help" [ref=e296]:
        - heading "Help" [level=2] [ref=e297]
        - list [ref=e298]:
          - listitem [ref=e299]:
            - generic [ref=e300]: Safety
      - navigation "Legal" [ref=e301]:
        - heading "Legal" [level=2] [ref=e302]
        - list [ref=e303]:
          - listitem [ref=e304]:
            - link "Terms" [ref=e305] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e306]:
            - link "Privacy" [ref=e307] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e309]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 14` · admin-services.spec.ts › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-1 Overview opens from the admin menu and draws its staff caller's door answer at 360, 768 and 1280 — Error: expect(locator).toHaveText(expected) failed

## Flaky bodies (DEC-078)

### admin-services.spec.ts › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-1 Overview opens from the admin menu and draws its staff caller's door answer at 360, 768 and 1280

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('safety-overview-decided-1d').getByTestId('safety-overview-decision-pass')
Expected: "Passed: 1"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('safety-overview-decided-1d').getByTestId('safety-overview-decision-pass')

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('safety-overview-decided-1d').getByTestId('safety-overview-decision-pass')
Expected: "Passed: 1"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('safety-overview-decided-1d').getByTestId('safety-overview-decision-pass')


  693 |       }
  694 |       for (const row of rows) {
> 695 |         await expect(tile.getByTestId(`safety-overview-decision-${row.decision}`)).toHaveText(
      |                                                                                    ^
  696 |           fill(en["admin.safety.overview.decisionCount"], {
  697 |             decision: mappedWord(DECISION_KEY, row.decision),
  698 |             count: formatNumber(row.count, "en"),
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:695:84
```

Context:

```text
          - listitem [ref=e187]:
            - generic [ref=e188]: About
          - listitem [ref=e189]:
            - generic [ref=e190]: Contact
      - navigation "Help" [ref=e191]:
        - heading "Help" [level=2] [ref=e192]
        - list [ref=e193]:
          - listitem [ref=e194]:
            - generic [ref=e195]: Safety
      - navigation "Legal" [ref=e196]:
        - heading "Legal" [level=2] [ref=e197]
        - list [ref=e198]:
          - listitem [ref=e199]:
            - link "Terms" [ref=e200] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e201]:
            - link "Privacy" [ref=e202] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e204]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 8, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 15 |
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

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

156 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0 · FCR-50 mobile serious=0 critical=0 · FCR-50 desktop serious=0 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=0 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-22 desktop serious=0 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-65 mobile serious=0 critical=0 · FCR-65 desktop serious=0 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=0 critical=0 · FCR-3 desktop serious=0 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-11 mobile serious=0 critical=0 · FCR-11 desktop serious=0 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-83 mobile serious=0 critical=0 · FCR-83 desktop serious=0 critical=0 · FCR-84 mobile serious=0 critical=0 · FCR-84 desktop serious=0 critical=0 · FCR-85 mobile serious=0 critical=0 · FCR-85 desktop serious=0 critical=0 · FCR-86 mobile serious=0 critical=0 · FCR-86 desktop serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-83 mobile serious=0 critical=0 · FCR-83 desktop serious=0 critical=0 · FCR-84 mobile serious=0 critical=0 · FCR-84 desktop serious=0 critical=0 · FCR-85 mobile serious=0 critical=0 · FCR-85 desktop serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-05T11:52:01.476Z | 5.7 min |
| email | 2026-12-05T11:54:51.573Z | 0.3 min |
| webkit | 2026-12-05T11:52:23.758Z | 12.8 min |
| shard 1 | 2026-12-05T11:52:52.991Z | 11.7 min |
| shard 2 | 2026-12-05T11:52:39.106Z | 9.1 min |
| shard 3 | 2026-12-05T11:51:57.631Z | 7.6 min |
| shard 4 | 2026-12-05T11:52:11.504Z | 9.2 min |
| shard 5 | 2026-12-05T11:54:22.935Z | 7.4 min |
| shard 6 | 2026-12-05T11:52:32.937Z | 10.2 min |
| shard 7 | 2026-12-05T11:52:08.453Z | 6.8 min |
| shard 8 | 2026-12-05T11:52:10.624Z | 8.2 min |
| shard 9 | 2026-12-05T11:52:15.363Z | 7.1 min |
| shard 10 | 2026-12-05T11:58:51.585Z | 8.1 min |
| shard 11 | 2026-12-05T11:51:50.555Z | 7.3 min |
| shard 12 | 2026-12-05T11:52:43.660Z | 10.8 min |
| shard 13 | 2026-12-05T11:53:50.859Z | 8.4 min |
| shard 14 | 2026-12-05T11:52:20.602Z | 8.7 min |
| shard 15 | 2026-12-05T11:52:16.558Z | 8.3 min |
| shard 16 | 2026-12-05T11:52:15.951Z | 9.2 min |
| repeat | 2026-12-05T11:52:28.985Z | 15.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 30 | 13.0 min | shard 12, repeat |
| `shell.spec.ts` | 234 | 10.8 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 24 | 9.3 min | shard 12, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.6 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 3 |
| `admin-locations.spec.ts` | 46 | 6.9 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 5 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 8 |
| `ad-page.spec.ts` | 104 | 6.1 min | webkit, shard 6 |
| `admin-services.spec.ts` | 66 | 6.1 min | smoke, shard 14, repeat |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 9 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 14 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.6 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 4.4 min | shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 4.2 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 16 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 4 |
| `admin-translations-governance.spec.ts` | 24 | 3.6 min | smoke, shard 15 |
| `admin-guides.spec.ts` | 14 | 3.6 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 7 |
| `failure-crawl-public.spec.ts` | 28 | 3.2 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 8 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 12 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 3 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 1 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 10 | 2.0 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 11 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 1.2 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 6 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 8 |
| `press.spec.ts` | 22 | 1.0 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 10 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 9 |
| `screening-pipeline.spec.ts` | 42 | 0.9 min | smoke, shard 10 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.8 min | shard 16 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 5 |
| `settings.spec.ts` | 16 | 0.7 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 1 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 5 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 8 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 6 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 280.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.2 s |
| `admin-guides.spec.ts` › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not | mobile-360 | 86.4 s |
| `admin-guides.spec.ts` › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not | desktop-1280 | 85.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.3 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 1, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 47516319864-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 47516319864-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47516319864-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 4 (pool 2, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47516319864-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 4 (pool 2, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47516319864-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47516319864-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47516319864-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 3, fresh 31)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 47516319864-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 52 (pool 4, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 47516319864-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47516319864-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47516319864-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 39 user(s) owned by process 47516319864-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 47516319864-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 47516319864-local-repeat
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
```

## Server errors: shard 14

No `[ssr-error]` lines in the `shard 14` log (or no log was uploaded).

## Client errors: shard 14

No `[client-error]` lines in the `shard 14` log (or no log was uploaded).

## Server errors: shard 16

No `[ssr-error]` lines in the `shard 16` log (or no log was uploaded).

## Client errors: shard 16

No `[client-error]` lines in the `shard 16` log (or no log was uploaded).
