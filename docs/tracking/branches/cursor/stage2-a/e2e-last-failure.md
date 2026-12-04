# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47282525137
- Commit: `3827df453f791292dc1d825b6a4739b2e6ba5bf8`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-af43cc2d0c53… (0 read)
- Repeat: 70 of 196 tests repeated — specs directly changed 5/7, importers of a changed helper 0/9; budget 938 s
- Measured lane spread (DEC-375 b): mean 511 s, largest 588 s (lane 11, +15 %); within the 25 % limit
- Written (UTC): 2026-12-04T06:57:38.706Z
- Passed: 3055 · Skipped: 406 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: smoke
- Errors outside any test (INC-589): none

## Gating failures

### i18n-coverage.spec.ts › i18n chrome coverage (Amharic) › the roles permission matrix renders no raw English vocabulary

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: matrix vocabulary: raw English actions/resources rendered

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 8

- Array []
+ Array [
+   "screening",
+   "decide",
+   "dials",
+   "policy",
+   "stop",
+   "switch",
+ ]
--- further error 1 ---
Error: matrix vocabulary: raw English actions/resources rendered

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 8

- Array []
+ Array [
+   "screening",
+   "decide",
+   "dials",
+   "policy",
+   "stop",
+   "switch",
+ ]

  251 |     expect(labels.length, "matrix vocabulary: nothing rendered").toBeGreaterThan(0);
  252 |     const english = labels.filter((label) => !ALLOW.has(label) && LATIN_ONLY.test(label));
> 253 |     expect(english, "matrix vocabulary: raw English actions/resources rendered").toEqual([]);
```

Context:

```text
          - listitem [ref=e737]:
            - generic [ref=e738]: ስለ እኛ
          - listitem [ref=e739]:
            - generic [ref=e740]: ያግኙን
      - navigation "እገዛ" [ref=e741]:
        - heading "እገዛ" [level=2] [ref=e742]
        - list [ref=e743]:
          - listitem [ref=e744]:
            - generic [ref=e745]: ደህንነት
      - navigation "ሕጋዊ" [ref=e746]:
        - heading "ሕጋዊ" [level=2] [ref=e747]
        - list [ref=e748]:
          - listitem [ref=e749]:
            - link "ውሎች" [ref=e750] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e751]:
            - link "ግላዊነት" [ref=e752] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e754]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
```
```

### i18n-coverage.spec.ts › i18n chrome coverage (Amharic) › the roles permission matrix renders no raw English vocabulary

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: matrix vocabulary: raw English actions/resources rendered

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 8

- Array []
+ Array [
+   "screening",
+   "decide",
+   "dials",
+   "policy",
+   "stop",
+   "switch",
+ ]
--- further error 1 ---
Error: matrix vocabulary: raw English actions/resources rendered

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 8

- Array []
+ Array [
+   "screening",
+   "decide",
+   "dials",
+   "policy",
+   "stop",
+   "switch",
+ ]

  251 |     expect(labels.length, "matrix vocabulary: nothing rendered").toBeGreaterThan(0);
  252 |     const english = labels.filter((label) => !ALLOW.has(label) && LATIN_ONLY.test(label));
> 253 |     expect(english, "matrix vocabulary: raw English actions/resources rendered").toEqual([]);
```

Context:

```text
          - listitem [ref=e742]:
            - generic [ref=e743]: ስለ እኛ
          - listitem [ref=e744]:
            - generic [ref=e745]: ያግኙን
      - navigation "እገዛ" [ref=e746]:
        - heading "እገዛ" [level=2] [ref=e747]
        - list [ref=e748]:
          - listitem [ref=e749]:
            - generic [ref=e750]: ደህንነት
      - navigation "ሕጋዊ" [ref=e751]:
        - heading "ሕጋዊ" [level=2] [ref=e752]
        - list [ref=e753]:
          - listitem [ref=e754]:
            - link "ውሎች" [ref=e755] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e756]:
            - link "ግላዊነት" [ref=e757] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e759]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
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
| email | 2026-12-04T06:39:58.747Z | 0.3 min |
| webkit | 2026-12-04T06:39:58.558Z | 14.6 min |
| shard 1 | 2026-12-04T06:39:47.823Z | 8.6 min |
| shard 2 | 2026-12-04T06:38:59.717Z | 8.3 min |
| shard 3 | 2026-12-04T06:39:02.773Z | 7.7 min |
| shard 4 | 2026-12-04T06:39:09.913Z | 8.0 min |
| shard 5 | 2026-12-04T06:42:45.249Z | 9.1 min |
| shard 6 | 2026-12-04T06:40:06.019Z | 9.1 min |
| shard 7 | 2026-12-04T06:39:44.730Z | 9.2 min |
| shard 8 | 2026-12-04T06:44:01.946Z | 7.5 min |
| shard 9 | 2026-12-04T06:39:50.154Z | 8.7 min |
| shard 10 | 2026-12-04T06:41:23.894Z | 9.2 min |
| shard 11 | 2026-12-04T06:39:53.692Z | 9.8 min |
| shard 12 | 2026-12-04T06:40:11.624Z | 7.7 min |
| shard 13 | 2026-12-04T06:42:56.376Z | 9.4 min |
| shard 14 | 2026-12-04T06:42:05.534Z | 8.0 min |
| shard 15 | 2026-12-04T06:39:19.910Z | 7.3 min |
| shard 16 | 2026-12-04T06:39:23.272Z | 8.7 min |
| repeat | 2026-12-04T06:40:37.710Z | 16.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-screening.spec.ts` | 192 | 18.7 min | webkit, shard 16, repeat |
| `shell.spec.ts` | 234 | 9.2 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.9 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 3 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 10 |
| `dialogs.spec.ts` | 36 | 7.1 min | webkit, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 6 |
| `import-security.spec.ts` | 36 | 6.4 min | shard 11 |
| `ad-page.spec.ts` | 104 | 6.0 min | webkit, shard 6 |
| `admin-translations-console.spec.ts` | 46 | 6.0 min | shard 4 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 5.6 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 9 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.3 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 10 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 3.6 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.4 min | shard 13 |
| `failure-crawl-public.spec.ts` | 28 | 3.4 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 3 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 1 |
| `admin-countries.spec.ts` | 18 | 2.7 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 3 |
| `admin-monetisation.spec.ts` | 30 | 2.5 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 5 |
| `app-worker.spec.ts` | 48 | 2.1 min | webkit, shard 12, repeat |
| `admin-translations-governance.spec.ts` | 10 | 2.0 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 8 |
| `one-line-slots-admin.spec.ts` | 10 | 1.8 min | shard 11 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 3 |
| `my-listings-doors.spec.ts` | 84 | 1.7 min | shard 10, repeat |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 16 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 7 |
| `admin-categories-images.spec.ts` | 4 | 1.4 min | webkit, shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 10 |
| `press.spec.ts` | 22 | 1.3 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 11 |
| `name-check-queue.spec.ts` | 6 | 1.1 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 6 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 12 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 4 |
| `admin-services.spec.ts` | 12 | 1.0 min | shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 16 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 2 |
| `legal-doors.spec.ts` | 32 | 0.8 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.7 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 6 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 8 |
| `feed-index.spec.ts` | 90 | 0.7 min | shard 14, repeat |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 13 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 6 |
| `screening-pipeline.spec.ts` | 42 | 0.6 min | shard 11, repeat |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 2 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `shell-bands.spec.ts` | 14 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 10 | 0.2 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 3 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 6 |
| `menu-rows.spec.ts` | 2 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 6 | 0.1 min | shard 2 |
| `i18n-bundle.spec.ts` | 2 | 0.1 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `submenu-look.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 277.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 135.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 63.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 58.8 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47282525137-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 47282525137-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47282525137-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47282525137-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 3, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 47282525137-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47282525137-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 2, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47282525137-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47282525137-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47282525137-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47282525137-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47282525137-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 47282525137-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47282525137-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 3, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47282525137-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47282525137-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47282525137-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 47282525137-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47282525137-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 47282525137-local-repeat
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## Server errors: shard 5

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## Client errors: shard 5

No `[client-error]` lines in the `shard 5` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `door-guard` (outcome failure) — check-doors live FAIL: missing-line screening_reasons() — browser-callable, no manifest line (live:534)

```text
Step door-guard: outcome failure
  check-doors live FAIL: grant-without-caller appeal_listing(uuid,text) — a browser grant nothing in the tree calls by name (live:196)
  check-doors live FAIL: grant-without-caller appeal_to_person(uuid) — a browser grant nothing in the tree calls by name (live:197)
  check-doors live FAIL: grant-without-caller my_listing_result(uuid) — a browser grant nothing in the tree calls by name (live:443)
  check-doors live FAIL: grant-without-caller screening_reasons() — a browser grant nothing in the tree calls by name (live:534)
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
  check-doors live FAIL: missing-line screening_reasons() — browser-callable, no manifest line (live:534)
```

```text
(no log tail was uploaded for this source)
```
