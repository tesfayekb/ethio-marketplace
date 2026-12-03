# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46998049426
- Commit: `d9d6161dd73f75a8fc7234cfa56168e9b12c62c5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3c88cf9ec979… (0 read)
- Repeat: 9 of 62 tests repeated — specs directly changed 0/0, importers of a changed helper 1/9; budget 902 s
- Measured lane spread (DEC-375 b): mean 556 s, largest 640 s (lane 7, +15 %); within the 25 % limit
- Written (UTC): 2026-12-03T00:11:05.530Z
- Passed: 2786 · Skipped: 441 · Failed: 10
- Gating failures: 10 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 2
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-50 /admin/categories as staff: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/categories at 360px: accessibility serious color-contrast on 35 node(s)",
+   "/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)",
+ ]
--- further error 1 ---
Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/categories at 360px: accessibility serious color-contrast on 35 node(s)",
+   "/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
          - listitem [ref=e336]:
            - generic [ref=e337]: About
          - listitem [ref=e338]:
            - generic [ref=e339]: Contact
      - navigation "Help" [ref=e340]:
        - heading "Help" [level=2] [ref=e341]
        - list [ref=e342]:
          - listitem [ref=e343]:
            - generic [ref=e344]: Safety
      - navigation "Legal" [ref=e345]:
        - heading "Legal" [level=2] [ref=e346]
        - list [ref=e347]:
          - listitem [ref=e348]:
            - link "Terms" [ref=e349] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e350]:
            - link "Privacy" [ref=e351] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e353]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-51 /admin/attributes as staff: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)",
+ ]
--- further error 1 ---
Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
  45 |     },
  46 |   };
```

Context:

```text
          - listitem [ref=e1386]:
            - generic [ref=e1387]: About
          - listitem [ref=e1388]:
            - generic [ref=e1389]: Contact
      - navigation "Help" [ref=e1390]:
        - heading "Help" [level=2] [ref=e1391]
        - list [ref=e1392]:
          - listitem [ref=e1393]:
            - generic [ref=e1394]: Safety
      - navigation "Legal" [ref=e1395]:
        - heading "Legal" [level=2] [ref=e1396]
        - list [ref=e1397]:
          - listitem [ref=e1398]:
            - link "Terms" [ref=e1399] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e1400]:
            - link "Privacy" [ref=e1401] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e1403]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-people.spec.ts › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-65 /admin/audit as staff: loads clean and says every failed read

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: /admin/audit at 360px: accessibility serious svg-img-alt on 1 node(s)
/admin/audit at 1280px: accessibility serious svg-img-alt on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/audit at 360px: accessibility serious svg-img-alt on 1 node(s)",
+   "/admin/audit at 1280px: accessibility serious svg-img-alt on 1 node(s)",
+ ]
--- further error 1 ---
Error: /admin/audit at 360px: accessibility serious svg-img-alt on 1 node(s)
/admin/audit at 1280px: accessibility serious svg-img-alt on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/audit at 360px: accessibility serious svg-img-alt on 1 node(s)",
+   "/admin/audit at 1280px: accessibility serious svg-img-alt on 1 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
          - listitem [ref=e1036]:
            - generic [ref=e1037]: About
          - listitem [ref=e1038]:
            - generic [ref=e1039]: Contact
      - navigation "Help" [ref=e1040]:
        - heading "Help" [level=2] [ref=e1041]
        - list [ref=e1042]:
          - listitem [ref=e1043]:
            - generic [ref=e1044]: Safety
      - navigation "Legal" [ref=e1045]:
        - heading "Legal" [level=2] [ref=e1046]
        - list [ref=e1047]:
          - listitem [ref=e1048]:
            - link "Terms" [ref=e1049] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e1050]:
            - link "Privacy" [ref=e1051] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e1053]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-member-public.spec.ts › FAILURE CRAWL — public pages, signed in (DEC-459 c) › FCR-22 /c/$slug as member: loads clean and says every failed read

- Source: `shard 8`
- Project: `mobile-360`

```text
Error: /c/$slug at 360px: accessibility serious list on 1 node(s)
/c/$slug at 360px: accessibility serious listitem on 2 node(s)
/c/$slug at 1280px: accessibility serious list on 1 node(s)
/c/$slug at 1280px: accessibility serious listitem on 2 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "/c/$slug at 360px: accessibility serious list on 1 node(s)",
+   "/c/$slug at 360px: accessibility serious listitem on 2 node(s)",
+   "/c/$slug at 1280px: accessibility serious list on 1 node(s)",
+   "/c/$slug at 1280px: accessibility serious listitem on 2 node(s)",
+ ]
--- further error 1 ---
Error: /c/$slug at 360px: accessibility serious list on 1 node(s)
/c/$slug at 360px: accessibility serious listitem on 2 node(s)
/c/$slug at 1280px: accessibility serious list on 1 node(s)
/c/$slug at 1280px: accessibility serious listitem on 2 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "/c/$slug at 360px: accessibility serious list on 1 node(s)",
+   "/c/$slug at 360px: accessibility serious listitem on 2 node(s)",
+   "/c/$slug at 1280px: accessibility serious list on 1 node(s)",
+   "/c/$slug at 1280px: accessibility serious listitem on 2 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

```

Context:

```text
          - listitem [ref=e126]:
            - generic [ref=e127]: About
          - listitem [ref=e128]:
            - generic [ref=e129]: Contact
      - navigation "Help" [ref=e130]:
        - heading "Help" [level=2] [ref=e131]
        - list [ref=e132]:
          - listitem [ref=e133]:
            - generic [ref=e134]: Safety
      - navigation "Legal" [ref=e135]:
        - heading "Legal" [level=2] [ref=e136]
        - list [ref=e137]:
          - listitem [ref=e138]:
            - link "Terms" [ref=e139] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e140]:
            - link "Privacy" [ref=e141] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e143]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-public.spec.ts › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-3 /c/$slug as visitor: loads clean and says every failed read

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: /c/$slug at 360px: accessibility serious list on 1 node(s)
/c/$slug at 360px: accessibility serious listitem on 2 node(s)
/c/$slug at 1280px: accessibility serious list on 1 node(s)
/c/$slug at 1280px: accessibility serious listitem on 2 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "/c/$slug at 360px: accessibility serious list on 1 node(s)",
+   "/c/$slug at 360px: accessibility serious listitem on 2 node(s)",
+   "/c/$slug at 1280px: accessibility serious list on 1 node(s)",
+   "/c/$slug at 1280px: accessibility serious listitem on 2 node(s)",
+ ]
--- further error 1 ---
Error: /c/$slug at 360px: accessibility serious list on 1 node(s)
/c/$slug at 360px: accessibility serious listitem on 2 node(s)
/c/$slug at 1280px: accessibility serious list on 1 node(s)
/c/$slug at 1280px: accessibility serious listitem on 2 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "/c/$slug at 360px: accessibility serious list on 1 node(s)",
+   "/c/$slug at 360px: accessibility serious listitem on 2 node(s)",
+   "/c/$slug at 1280px: accessibility serious list on 1 node(s)",
+   "/c/$slug at 1280px: accessibility serious listitem on 2 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

```

Context:

```text
          - listitem [ref=e117]:
            - generic [ref=e118]: About
          - listitem [ref=e119]:
            - generic [ref=e120]: Contact
      - navigation "Help" [ref=e121]:
        - heading "Help" [level=2] [ref=e122]
        - list [ref=e123]:
          - listitem [ref=e124]:
            - generic [ref=e125]: Safety
      - navigation "Legal" [ref=e126]:
        - heading "Legal" [level=2] [ref=e127]
        - list [ref=e128]:
          - listitem [ref=e129]:
            - link "Terms" [ref=e130] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e131]:
            - link "Privacy" [ref=e132] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e134]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-public.spec.ts › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-11 /dev/primitives as visitor: loads clean and says every failed read

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: /dev/primitives at 360px: accessibility serious color-contrast on 2 node(s)
/dev/primitives at 360px: accessibility serious definition-list on 1 node(s)
/dev/primitives at 1280px: accessibility serious color-contrast on 2 node(s)
/dev/primitives at 1280px: accessibility serious definition-list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "/dev/primitives at 360px: accessibility serious color-contrast on 2 node(s)",
+   "/dev/primitives at 360px: accessibility serious definition-list on 1 node(s)",
+   "/dev/primitives at 1280px: accessibility serious color-contrast on 2 node(s)",
+   "/dev/primitives at 1280px: accessibility serious definition-list on 1 node(s)",
+ ]
--- further error 1 ---
Error: /dev/primitives at 360px: accessibility serious color-contrast on 2 node(s)
/dev/primitives at 360px: accessibility serious definition-list on 1 node(s)
/dev/primitives at 1280px: accessibility serious color-contrast on 2 node(s)
/dev/primitives at 1280px: accessibility serious definition-list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "/dev/primitives at 360px: accessibility serious color-contrast on 2 node(s)",
+   "/dev/primitives at 360px: accessibility serious definition-list on 1 node(s)",
+   "/dev/primitives at 1280px: accessibility serious color-contrast on 2 node(s)",
+   "/dev/primitives at 1280px: accessibility serious definition-list on 1 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

```

Context:

```text
          - listitem [ref=e815]:
            - generic [ref=e816]: About
          - listitem [ref=e817]:
            - generic [ref=e818]: Contact
      - navigation "Help" [ref=e819]:
        - heading "Help" [level=2] [ref=e820]
        - list [ref=e821]:
          - listitem [ref=e822]:
            - generic [ref=e823]: Safety
      - navigation "Legal" [ref=e824]:
        - heading "Legal" [level=2] [ref=e825]
        - list [ref=e826]:
          - listitem [ref=e827]:
            - link "Terms" [ref=e828] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e829]:
            - link "Privacy" [ref=e830] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e832]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-50 /admin/categories as staff: loads clean and says every failed read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/categories at 360px: accessibility serious color-contrast on 35 node(s)",
+   "/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)",
+ ]
--- further error 1 ---
Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/categories at 360px: accessibility serious color-contrast on 35 node(s)",
+   "/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
          - listitem [ref=e336]:
            - generic [ref=e337]: About
          - listitem [ref=e338]:
            - generic [ref=e339]: Contact
      - navigation "Help" [ref=e340]:
        - heading "Help" [level=2] [ref=e341]
        - list [ref=e342]:
          - listitem [ref=e343]:
            - generic [ref=e344]: Safety
      - navigation "Legal" [ref=e345]:
        - heading "Legal" [level=2] [ref=e346]
        - list [ref=e347]:
          - listitem [ref=e348]:
            - link "Terms" [ref=e349] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e350]:
            - link "Privacy" [ref=e351] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e353]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-51 /admin/attributes as staff: loads clean and says every failed read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)",
+ ]
--- further error 1 ---
Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
  45 |     },
  46 |   };
```

Context:

```text
          - listitem [ref=e1386]:
            - generic [ref=e1387]: About
          - listitem [ref=e1388]:
            - generic [ref=e1389]: Contact
      - navigation "Help" [ref=e1390]:
        - heading "Help" [level=2] [ref=e1391]
        - list [ref=e1392]:
          - listitem [ref=e1393]:
            - generic [ref=e1394]: Safety
      - navigation "Legal" [ref=e1395]:
        - heading "Legal" [level=2] [ref=e1396]
        - list [ref=e1397]:
          - listitem [ref=e1398]:
            - link "Terms" [ref=e1399] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e1400]:
            - link "Privacy" [ref=e1401] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e1403]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-50 /admin/categories as staff: loads clean and says every failed read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/categories at 360px: accessibility serious color-contrast on 35 node(s)",
+   "/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)",
+ ]
--- further error 1 ---
Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/categories at 360px: accessibility serious color-contrast on 35 node(s)",
+   "/admin/categories at 1280px: accessibility serious color-contrast on 35 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
          - listitem [ref=e336]:
            - generic [ref=e337]: About
          - listitem [ref=e338]:
            - generic [ref=e339]: Contact
      - navigation "Help" [ref=e340]:
        - heading "Help" [level=2] [ref=e341]
        - list [ref=e342]:
          - listitem [ref=e343]:
            - generic [ref=e344]: Safety
      - navigation "Legal" [ref=e345]:
        - heading "Legal" [level=2] [ref=e346]
        - list [ref=e347]:
          - listitem [ref=e348]:
            - link "Terms" [ref=e349] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e350]:
            - link "Privacy" [ref=e351] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e353]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-51 /admin/attributes as staff: loads clean and says every failed read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)",
+ ]
--- further error 1 ---
Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
  45 |     },
  46 |   };
```

Context:

```text
          - listitem [ref=e1386]:
            - generic [ref=e1387]: About
          - listitem [ref=e1388]:
            - generic [ref=e1389]: Contact
      - navigation "Help" [ref=e1390]:
        - heading "Help" [level=2] [ref=e1391]
        - list [ref=e1392]:
          - listitem [ref=e1393]:
            - generic [ref=e1394]: Safety
      - navigation "Legal" [ref=e1395]:
        - heading "Legal" [level=2] [ref=e1396]
        - list [ref=e1397]:
          - listitem [ref=e1398]:
            - link "Terms" [ref=e1399] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e1400]:
            - link "Privacy" [ref=e1401] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e1403]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `webkit-1280` · source `webkit` · sage-tiers.spec.ts › Sage tiers at 1440, dark › STG-1 each tier's card reads its tokens, flag and ribbon (1440, dark) — Error: page.goto: WebKit encountered an internal error
- FLAKY (passed on retry) · `mobile-360` · source `shard 12` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### sage-tiers.spec.ts › Sage tiers at 1440, dark › STG-1 each tier's card reads its tokens, flag and ribbon (1440, dark)

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: page.goto: WebKit encountered an internal error
Call log:
  - navigating to "http://127.0.0.1:4173/c/e2e-post-local-webkit-0-dygkb3", waiting until "load"

--- further error 1 ---
Error: page.goto: WebKit encountered an internal error
Call log:
  - navigating to "http://127.0.0.1:4173/c/e2e-post-local-webkit-0-dygkb3", waiting until "load"


   at helpers/ui.ts:310

  308 |
  309 | export async function gotoReady(page: Page, path: string) {
> 310 |   await page.goto(path);
      |              ^
  311 |   await assertSsrHealthy(page);
  312 |   await waitForHydration(page);
  313 |   await assertNoStringifiedLeak(page, `gotoReady(${path})`);
    at gotoReady (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:310:14)
    at openTiers (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-tiers.spec.ts:416:15)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-tiers.spec.ts:428:28
--- client errors of this attempt (DEC-177) ---
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/categories/tree due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2614:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2664:36) at readCategoryTree (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2905:32) at loadCategoryTree (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2943:31) at unknown (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:3042:19) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6195:43) at recursivelyTravers
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/locations due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2614:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2664:36) at fetchMarkets (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:3403:32) at openMarketsOnce (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:3441:60) at unknown (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:3467:18) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6195:43) at recursivelyTraversePassiveMou
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:15957:34) at unknown (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:16071:23) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6199:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:6199:43) at recursivel
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-CxkoQ4i_.js:15960:31)
[client-error] console.error: [client-error] gate fetch threw
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed.
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed.
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed.
[client-error] console.error: [client-error] app worker failed to load: Importing a module script failed.
[client-error] console.error: [client-error] reader-failure failed to load: Importing a module script failed.
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] request failed: GET /assets/app-version-D5ZLfzSb.js (Load request cancelled)
[client-error] request failed: GET /api/categories/tree (Load request cancelled)
[client-error] request failed: GET /assets/sw-register-DqbxeRV9.js (Load request cancelled)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (Load request cancelled)
[client-error] request failed: GET /c/e2e-post-local-webkit-0-dygkb3 (WebKit encountered an internal error)
```

Context:

```text
          - listitem [ref=e417]:
            - generic [ref=e418]: About
          - listitem [ref=e419]:
            - generic [ref=e420]: Contact
      - navigation "Help" [ref=e421]:
        - heading "Help" [level=2] [ref=e422]
        - list [ref=e423]:
          - listitem [ref=e424]:
            - generic [ref=e425]: Safety
      - navigation "Legal" [ref=e426]:
        - heading "Legal" [level=2] [ref=e427]
        - list [ref=e428]:
          - listitem [ref=e429]:
            - link "Terms" [ref=e430]:
              - /url: /terms
          - listitem [ref=e431]:
            - link "Privacy" [ref=e432]:
              - /url: /privacy
    - paragraph [ref=e434]: © 2026 ethio.com — All rights reserved.
```
```

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 12`
- Project: `mobile-360`

```text
Error: the worker is registered before the page is read again

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0
--- further error 1 ---
Error: the worker is registered before the page is read again

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0

  168 |         await registrationCount(page),
  169 |         "the worker is registered before the page is read again",
> 170 |       ).toBe(1);
      |         ^
  171 |
  172 |       // The page read again downloads the registrar when the browser is idle; the E2E build's
  173 |       // registrar refuses and removes every registration of /sw.js (INC-1415).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/app-worker.spec.ts:170:9
```

Context:

```text
          - listitem [ref=e219]:
            - generic [ref=e220]: About
          - listitem [ref=e221]:
            - generic [ref=e222]: Contact
      - navigation "Help" [ref=e223]:
        - heading "Help" [level=2] [ref=e224]
        - list [ref=e225]:
          - listitem [ref=e226]:
            - generic [ref=e227]: Safety
      - navigation "Legal" [ref=e228]:
        - heading "Legal" [level=2] [ref=e229]
        - list [ref=e230]:
          - listitem [ref=e231]:
            - link "Terms" [ref=e232] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e233]:
            - link "Privacy" [ref=e234] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e236]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 8, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

152 page×project check(s): serious=20 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-50 mobile serious=1 critical=0 · FCR-50 desktop serious=1 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=1 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-65 mobile serious=1 critical=0 · FCR-65 desktop serious=1 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=2 critical=0 · FCR-22 desktop serious=2 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=2 critical=0 · FCR-3 desktop serious=2 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-11 mobile serious=2 critical=0 · FCR-11 desktop serious=2 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0 · FCR-50 mobile serious=1 critical=0 · FCR-50 desktop serious=1 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=1 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-02T23:54:16.150Z | 5.7 min |
| email | 2026-12-02T23:53:19.157Z | 0.3 min |
| webkit | 2026-12-02T23:54:17.296Z | 12.6 min |
| shard 1 | 2026-12-02T23:55:01.635Z | 9.2 min |
| shard 2 | 2026-12-02T23:54:06.857Z | 9.6 min |
| shard 3 | 2026-12-02T23:53:27.592Z | 8.2 min |
| shard 4 | 2026-12-02T23:53:29.129Z | 10.6 min |
| shard 5 | 2026-12-02T23:53:09.027Z | 9.3 min |
| shard 6 | 2026-12-02T23:56:18.312Z | 10.6 min |
| shard 7 | 2026-12-02T23:54:05.951Z | 10.7 min |
| shard 8 | 2026-12-02T23:53:31.304Z | 8.4 min |
| shard 9 | 2026-12-02T23:53:14.219Z | 8.2 min |
| shard 10 | 2026-12-02T23:53:55.291Z | 10.4 min |
| shard 11 | 2026-12-02T23:58:23.890Z | 10.1 min |
| shard 12 | 2026-12-02T23:53:30.224Z | 9.6 min |
| shard 13 | 2026-12-02T23:54:06.987Z | 9.3 min |
| shard 14 | 2026-12-02T23:56:01.158Z | 8.7 min |
| shard 15 | 2026-12-02T23:56:46.958Z | 7.5 min |
| shard 16 | 2026-12-02T23:53:40.103Z | 7.8 min |
| repeat | 2026-12-02T23:53:38.499Z | 16.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 54 | 25.9 min | shard 4, repeat |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.8 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 8.1 min | webkit, shard 10 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 2 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 5.6 min | webkit, shard 13 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 16 |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 2 |
| `post-wizard-where.spec.ts` | 32 | 5.4 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 14 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 14 |
| `failure-crawl-public.spec.ts` | 28 | 4.8 min | shard 11 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 6 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.4 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 13 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 4 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 1 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 3.7 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 3 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 15 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 11 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.6 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 7 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 8 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 15 |
| `phone-frame.spec.ts` | 18 | 1.4 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 1.3 min | shard 1 |
| `one-line-slots-admin.spec.ts` | 10 | 1.2 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 13 |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 2 |
| `press.spec.ts` | 22 | 1.0 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 2 |
| `settings.spec.ts` | 16 | 0.9 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 12 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 5 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 10 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 2 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.7 min | shard 7 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 3 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 6 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 1 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.3 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.0 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 277.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 153.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 149.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 136.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 112.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-50 /admin/categories as staff: loads clean and says every failed read | mobile-360 | 91.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.8 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `posting-routes-identity.spec.ts` › PR-26 the imitation check is rate-gated before the model is asked | desktop-1280 | 70.3 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46998049426-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46998049426-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46998049426-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 46998049426-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46998049426-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46998049426-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46998049426-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46998049426-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46998049426-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 46998049426-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 3, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 46998049426-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46998049426-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 46998049426-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46998049426-local-repeat
```

## Server errors: shard 4

No `[ssr-error]` lines in the `shard 4` log (or no log was uploaded).

## Client errors: shard 4

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_attribute_option_coverage?order=attr_key.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_attribute_option_coverage?order=attr_key.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_attribute_option_coverage?order=attr_key.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_attribute_option_coverage?order=attr_key.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_attribute_categories?order=link_id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_attribute_categories?order=link_id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_attribute_categories?order=link_id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_attribute_categories?order=link_id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/admin_list_attributes (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_attribute_option_coverage (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_list_attribute_categories (net::ERR_INTERNET_DISCONNECTED) ×4
```

## Server errors: shard 5

No `[ssr-error]` lines in the `shard 5` log (or no log was uploaded).

## Client errors: shard 5

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_audit_facets ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_audit_facets ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_audit_facets ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_audit_facets ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_audit ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_audit ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_audit ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_audit ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/admin_audit_stats (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_audit_facets (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_list_audit (net::ERR_INTERNET_DISCONNECTED) ×4
```

## Server errors: shard 8

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## Client errors: shard 8

```text
[client-error] console.error: [feed] first page failed Error: malformed feed page at readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:81:27)
[client-error] request failed: GET /assets/invite-card-CQxK04VL.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DGBEYd8h.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DFApiG7O.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-DqbxeRV9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-D5ZLfzSb.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-DL7ZajK9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-nIhsLwks.js (net::ERR_ABORTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [feed] first page failed ReaderError: network at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-2LEXx0YW.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2550:49) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:79:54)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/feed?category=[account id] ({"error":"upstream unavailable"})
[client-error] console.error: [feed] first page failed ReaderError: upstream unavailable at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-2LEXx0YW.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2556:14) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:79:54)
[client-error] console.error: [feed] first page failed Error: malformed feed page at readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:81:27)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: shard 11

No `[ssr-error]` lines in the `shard 11` log (or no log was uploaded).

## Client errors: shard 11

```text
[client-error] console.error: [feed] first page failed ReaderError: upstream unavailable at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-2LEXx0YW.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2556:14) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:79:54)
[client-error] console.error: [feed] first page failed Error: malformed feed page at readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:81:27)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [feed] first page failed ReaderError: network at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-2LEXx0YW.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2550:49) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:79:54)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/feed?category=[account id] ({"error":"upstream unavailable"})
[client-error] console.error: [feed] first page failed ReaderError: upstream unavailable at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-2LEXx0YW.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-Be47x31k.js:2556:14) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:79:54)
[client-error] console.error: [feed] first page failed Error: malformed feed page at readPage (http://127.0.0.1:4173/assets/feed-fallback-CGW47bLh.js:81:27)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/overlays-impl-nIhsLwks.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DFApiG7O.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-DL7ZajK9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DGBEYd8h.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-D5ZLfzSb.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-DqbxeRV9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_attribute_categories?order=link_id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_attribute_categories?order=link_id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_attribute_categories?order=link_id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_list_attribute_categories?order=link_id.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_attribute_option_coverage?order=attr_key.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_attribute_option_coverage?order=attr_key.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_attribute_option_coverage?order=attr_key.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_attribute_option_coverage?order=attr_key.asc&limit=1000 ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/admin_list_attributes (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_list_attribute_categories (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_attribute_option_coverage (net::ERR_INTERNET_DISCONNECTED) ×4
```
