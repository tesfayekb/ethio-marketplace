# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47313526424
- Commit: `754f5b9a076ef791582eb67411615cc8dd93fcd5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0469cbf820d8… (0 read)
- Repeat: 70 of 196 tests repeated — specs directly changed 5/7, importers of a changed helper 0/9; budget 938 s
- Measured lane spread (DEC-375 b): mean 502 s, largest 570 s (lane 9, +13 %); within the 25 % limit
- Written (UTC): 2026-12-04T10:31:39.756Z
- Passed: 3056 · Skipped: 406 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: smoke
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 3` · legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9

- Source: `shard 3`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: page.waitForResponse: Test timeout of 60000ms exceeded.

  1414 |     await seedDocument(s, kind, null, "Terms to accept");
  1415 |     await page.evaluate((owed) => Object.assign(window, { __ethioLegalKinds: [owed] }), kind);
> 1416 |     const answered = page.waitForResponse((r) => r.url().includes("/rpc/reveal_listing_contact"));
       |                           ^
  1417 |     await page.getByTestId("listing-contact-show").click();
  1418 |     expect(await (await answered).text()).toContain("acceptanceRequired");
  1419 |     await page.waitForURL((url) => url.pathname === "/legal/accept", { timeout: 15_000 });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:1416:27
--- further error 2 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('listing-contact-show')
    - locator resolved to <button type="button" data-pressable="" data-testid="listing-contact-show" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-…>Show contact</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action
    - <html lang="en" dir="ltr" data-theme="sage" data-mode="light" data-app-ready="1" data-rail="expanded" data-lang-settled="1">…</html> intercepts pointer events
  - retrying click action
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying


  1415 |     await page.evaluate((owed) => Object.assign(window, { __ethioLegalKinds: [owed] }), kind);
  1416 |     const answered = page.waitForResponse((r) => r.url().includes("/rpc/reveal_listing_contact"));
> 1417 |     await page.getByTestId("listing-contact-show").click();
       |                                                    ^
--- client errors of this attempt (DEC-177) ---
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
```

Context:

```text
          - listitem [ref=e238]:
            - generic [ref=e239]: About
          - listitem [ref=e240]:
            - generic [ref=e241]: Contact
      - navigation "Help" [ref=e242]:
        - heading "Help" [level=2] [ref=e243]
        - list [ref=e244]:
          - listitem [ref=e245]:
            - generic [ref=e246]: Safety
      - navigation "Legal" [ref=e247]:
        - heading "Legal" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - link "Terms" [ref=e251] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e252]:
            - link "Privacy" [ref=e253] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e255]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 9, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 11 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

124 page×project check(s): serious=13 critical=0 — FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=2 critical=0 · FCR-22 desktop serious=2 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-50 mobile serious=1 critical=0 · FCR-50 desktop serious=1 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=1 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=2 critical=0 · FCR-3 desktop serious=2 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-11 mobile serious=1 critical=0 · FCR-11 desktop serious=1 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-65 mobile serious=0 critical=0 · FCR-65 desktop serious=0 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0

Elements of the findings (INC-1467), 13 line(s):

```text
[a11y-nodes] FCR-22 mobile list ol
[a11y-nodes] FCR-22 mobile listitem .contents:nth-child(2) > .last\:min-w-0.last\:shrink.gap-1\.5 | .contents:nth-child(3) > .last\:min-w-0.last\:shrink.gap-1\.5
[a11y-nodes] FCR-22 desktop list ol
[a11y-nodes] FCR-22 desktop listitem .contents:nth-child(2) > .last\:min-w-0.last\:shrink.gap-1\.5 | .contents:nth-child(3) > .last\:min-w-0.last\:shrink.gap-1\.5
[a11y-nodes] FCR-50 mobile color-contrast .\[\&\>span\.flex\]\:contents.gap-1\.5.ms-auto > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-auto-parts"] fg=#e17100 bg=#eef1f4 ratio=2.82 | .\[\&\>span\.flex\]\:contents.gap-1\.5.ms-auto > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-vehicles"] fg=#e17100 bg=#eef1f4 ratio=2.82 | .\[\&\>span\.flex\]\:contents.gap-1\.5.ms-auto > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-cars"] fg=#e17100 bg=#eef1f4 ratio=2.82
[a11y-nodes] FCR-50 desktop color-contrast .break-words.block.min-w-0 > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-auto-parts"] fg=#e17100 bg=#eef1f4 ratio=2.82 | .break-words.block.min-w-0 > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-vehicles"] fg=#e17100 bg=#eef1f4 ratio=2.82 | .break-words.block.min-w-0 > .gap-1.flex-wrap.flex > .border-amber-500.text-amber-600[data-testid="category-missing-cars"] fg=#e17100 bg=#eef1f4 ratio=2.82
[a11y-nodes] FCR-51 desktop color-contrast tr[data-testid="attribute-row-accessory_type"] > .lg\:table-cell.hidden.text-end > .break-words.block.min-w-0 > .text-amber-600.dark\:text-amber-400[data-incomp fg=#e17100 bg=#ffffff ratio=3.19 | tr[data-testid="attribute-row-activity_type"] > .lg\:table-cell.hidden.text-end > .break-words.block.min-w-0 > .text-amber-600.dark\:text-amber-400[data-incompl fg=#e17100 bg=#ffffff ratio=3.19 | tr:nth-child(6) > .lg\:table-cell.hidden.text-end > .break-words.block.min-w-0 > .text-amber-600.dark\:text-amber-400[data-incomplete="true"] fg=#e17100 bg=#ffffff ratio=3.19
[a11y-nodes] FCR-3 mobile list ol
[a11y-nodes] FCR-3 mobile listitem .contents:nth-child(2) > .last\:min-w-0.last\:shrink.gap-1\.5 | .contents:nth-child(3) > .last\:min-w-0.last\:shrink.gap-1\.5
[a11y-nodes] FCR-3 desktop list ol
[a11y-nodes] FCR-3 desktop listitem .contents:nth-child(2) > .last\:min-w-0.last\:shrink.gap-1\.5 | .contents:nth-child(3) > .last\:min-w-0.last\:shrink.gap-1\.5
[a11y-nodes] FCR-11 mobile color-contrast section[data-testid="prim-stat-tile-0"] > .text-emerald-600.dark\:text-emerald-400.tabular-nums > span:nth-child(2) fg=#009966 bg=#ffffff ratio=3.65 | section[data-testid="prim-stat-tile-4"] > .text-emerald-600.dark\:text-emerald-400.tabular-nums > span:nth-child(2) fg=#009966 bg=#ffffff ratio=3.65
[a11y-nodes] FCR-11 desktop color-contrast section[data-testid="prim-stat-tile-0"] > .text-emerald-600.dark\:text-emerald-400.tabular-nums > span:nth-child(2) fg=#009966 bg=#ffffff ratio=3.65 | section[data-testid="prim-stat-tile-4"] > .text-emerald-600.dark\:text-emerald-400.tabular-nums > span:nth-child(2) fg=#009966 bg=#ffffff ratio=3.65
```

## Timing (DEC-087, non-gating)

Results read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| email | 2026-12-04T10:15:47.940Z | 0.4 min |
| webkit | 2026-12-04T10:16:15.009Z | 11.3 min |
| shard 1 | 2026-12-04T10:15:05.828Z | 8.5 min |
| shard 2 | 2026-12-04T10:15:26.262Z | 8.5 min |
| shard 3 | 2026-12-04T10:15:38.190Z | 8.5 min |
| shard 4 | 2026-12-04T10:18:01.987Z | 8.7 min |
| shard 5 | 2026-12-04T10:15:53.053Z | 8.5 min |
| shard 6 | 2026-12-04T10:15:38.671Z | 7.2 min |
| shard 7 | 2026-12-04T10:15:10.070Z | 8.5 min |
| shard 8 | 2026-12-04T10:16:50.330Z | 7.3 min |
| shard 9 | 2026-12-04T10:15:48.071Z | 9.5 min |
| shard 10 | 2026-12-04T10:15:32.630Z | 8.1 min |
| shard 11 | 2026-12-04T10:15:46.121Z | 7.6 min |
| shard 12 | 2026-12-04T10:16:35.108Z | 9.1 min |
| shard 13 | 2026-12-04T10:17:58.490Z | 9.4 min |
| shard 14 | 2026-12-04T10:15:14.161Z | 7.9 min |
| shard 15 | 2026-12-04T10:20:07.046Z | 8.5 min |
| shard 16 | 2026-12-04T10:15:30.453Z | 8.1 min |
| repeat | 2026-12-04T10:16:06.334Z | 14.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-screening.spec.ts` | 192 | 17.2 min | webkit, shard 16, repeat |
| `shell.spec.ts` | 234 | 9.2 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `admin-translations-console.spec.ts` | 46 | 6.5 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.3 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 7 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 8 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 13 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 9 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 4.8 min | webkit, shard 14 |
| `import-security.spec.ts` | 36 | 4.5 min | shard 11 |
| `ad-page.spec.ts` | 104 | 4.4 min | webkit, shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 16 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.1 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 7 |
| `failure-crawl-public.spec.ts` | 28 | 3.8 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 16 |
| `legal-certify.spec.ts` | 48 | 3.4 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 10 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 5 |
| `admin-monetisation.spec.ts` | 30 | 2.9 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 1 |
| `admin-countries.spec.ts` | 18 | 2.1 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 15 |
| `admin-translations-governance.spec.ts` | 10 | 2.1 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 7 |
| `app-worker.spec.ts` | 48 | 2.0 min | webkit, shard 12, repeat |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 8 |
| `press.spec.ts` | 22 | 1.5 min | shard 9 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 14 |
| `my-listings-doors.spec.ts` | 84 | 1.5 min | shard 10, repeat |
| `phone-frame.spec.ts` | 18 | 1.3 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 11 |
| `admin-categories-images.spec.ts` | 4 | 1.3 min | webkit, shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 10 |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 9 |
| `settings.spec.ts` | 16 | 0.9 min | shard 12 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 11 |
| `name-check-queue.spec.ts` | 6 | 0.9 min | shard 11 |
| `admin-services.spec.ts` | 12 | 0.8 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 8 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 13 |
| `legal-doors.spec.ts` | 32 | 0.7 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 6 |
| `feed-index.spec.ts` | 90 | 0.6 min | shard 14, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `screening-pipeline.spec.ts` | 42 | 0.5 min | shard 11, repeat |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 5 |
| `shell-bands.spec.ts` | 14 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 10 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `submenu.spec.ts` | 10 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `menu-rows.spec.ts` | 2 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 6 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `i18n-bundle.spec.ts` | 2 | 0.0 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `submenu-look.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 284.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 101.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 69.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.2 s |
| `legal-certify.spec.ts` › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 | mobile-360 | 64.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.2 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47313526424-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 47313526424-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47313526424-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47313526424-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 47313526424-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47313526424-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 2, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47313526424-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47313526424-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47313526424-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47313526424-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47313526424-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 47313526424-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47313526424-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 3, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47313526424-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47313526424-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47313526424-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 47313526424-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47313526424-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 47313526424-local-repeat
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `door-guard` (outcome failure) — check-doors live FAIL: missing-line screening_reasons() — browser-callable, no manifest line (live:535)

```text
Step door-guard: outcome failure
  check-doors live FAIL: grant-without-caller appeal_listing(uuid,text) — a browser grant nothing in the tree calls by name (live:196)
  check-doors live FAIL: grant-without-caller appeal_to_person(uuid) — a browser grant nothing in the tree calls by name (live:197)
  check-doors live FAIL: grant-without-caller my_listing_result(uuid) — a browser grant nothing in the tree calls by name (live:443)
  check-doors live FAIL: grant-without-caller screening_reasons() — a browser grant nothing in the tree calls by name (live:535)
  check-doors live FAIL: missing-line admin_decide_appeal(uuid,text,text) — browser-callable, no manifest line (live:24)
  check-doors live FAIL: missing-line admin_decide_exception(uuid,text,text) — browser-callable, no manifest line (live:25)
  check-doors live FAIL: missing-line admin_open_screening_market(character,text) — browser-callable, no manifest line (live:100)
  check-doors live FAIL: missing-line admin_screening_dials() — browser-callable, no manifest line (live:130)
  check-doors live FAIL: missing-line admin_screening_exceptions(text,integer,integer) — browser-callable, no manifest line (live:131)
  check-doors live FAIL: missing-line admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer) — browser-callable, no manifest line (live:133)
  check-doors live FAIL: missing-line admin_screening_overview() — browser-callable, no manifest line (live:134)
  check-doors live FAIL: missing-line admin_screening_policy() — browser-callable, no manifest line (live:135)
  check-doors live FAIL: missing-line admin_seal_screening_dial(text,numeric,numeric,numeric,text) — browser-callable, no manifest line (live:137)
  check-doors live FAIL: missing-line admin_set_screening_dial(text,character,numeric,text) — browser-callable, no manifest line (live:162)
  check-doors live FAIL: missing-line admin_set_screening_policy(text,text,character,boolean,text) — browser-callable, no manifest line (live:163)
  check-doors live FAIL: missing-line admin_stop_screening(text) — browser-callable, no manifest line (live:166)
  check-doors live FAIL: missing-line appeal_listing(uuid,text) — browser-callable, no manifest line (live:196)
  check-doors live FAIL: missing-line appeal_to_person(uuid) — browser-callable, no manifest line (live:197)
  check-doors live FAIL: missing-line my_listing_result(uuid) — browser-callable, no manifest line (live:443)
  check-doors live FAIL: missing-line screening_reasons() — browser-callable, no manifest line (live:535)
```

```text
(no log tail was uploaded for this source)
```
