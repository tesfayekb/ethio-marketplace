# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50208307985
- Commit: `e9b02cb4b05cf30749cdd12d3b9f1a1162aa20b6`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d4379d045992… (0 read)
- Repeat: 33 of 111 tests repeated — specs directly changed 1/1, importers of a changed helper 3/12; budget 1051 s
- Measured lane spread (DEC-375 b): mean 554 s, largest 688 s (lane 9, +24 %); within the 25 % limit
- Written (UTC): 2026-12-18T02:41:09.682Z
- Passed: 3150 · Skipped: 475 · Failed: 8
- Gating failures: 8 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 2
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### failure-crawl-member-listings.spec.ts › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-99 /my-listings/settings as member: loads clean and says every failed read

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)
/my-listings/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/my-listings/settings at 360px: accessibility serious list on 1 node(s)",
+   "/my-listings/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]
--- further error 1 ---
Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)
/my-listings/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/my-listings/settings at 360px: accessibility serious list on 1 node(s)",
+   "/my-listings/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e152]: Contact
      - navigation "Help" [ref=e153]:
        - heading "Help" [level=2] [ref=e154]
        - list [ref=e155]:
          - listitem [ref=e156]:
            - generic [ref=e157]: Safety
          - listitem [ref=e158]:
            - link "Why ads are refused" [ref=e159] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e160]:
        - heading "Legal" [level=2] [ref=e161]
        - list [ref=e162]:
          - listitem [ref=e163]:
            - link "Terms" [ref=e164] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e165]:
            - link "Privacy" [ref=e166] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e168]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-94 /account/notifications as member: loads clean and says every failed read

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: /account/notifications rpc my_notice_prefs (network): the read failed and the screen said nothing (no failure notice)
/account/notifications rpc my_notice_prefs (server): the read failed and the screen said nothing (no failure notice)
/account/notifications rpc my_notice_prefs (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "/account/notifications rpc my_notice_prefs (network): the read failed and the screen said nothing (no failure notice)",
+   "/account/notifications rpc my_notice_prefs (server): the read failed and the screen said nothing (no failure notice)",
+   "/account/notifications rpc my_notice_prefs (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /account/notifications rpc my_notice_prefs (network): the read failed and the screen said nothing (no failure notice)
/account/notifications rpc my_notice_prefs (server): the read failed and the screen said nothing (no failure notice)
/account/notifications rpc my_notice_prefs (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "/account/notifications rpc my_notice_prefs (network): the read failed and the screen said nothing (no failure notice)",
+   "/account/notifications rpc my_notice_prefs (server): the read failed and the screen said nothing (no failure notice)",
+   "/account/notifications rpc my_notice_prefs (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
```

Context:

```text
            - generic [ref=e163]: Contact
      - navigation "Help" [ref=e164]:
        - heading "Help" [level=2] [ref=e165]
        - list [ref=e166]:
          - listitem [ref=e167]:
            - generic [ref=e168]: Safety
          - listitem [ref=e169]:
            - link "Why ads are refused" [ref=e170] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e171]:
        - heading "Legal" [level=2] [ref=e172]
        - list [ref=e173]:
          - listitem [ref=e174]:
            - link "Terms" [ref=e175] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e176]:
            - link "Privacy" [ref=e177] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e179]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-system-site.spec.ts › FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) › FCR-100 /admin/settings as staff: loads clean and says every failed read

- Source: `shard 16`
- Project: `mobile-360`

```text
Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
/admin/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/settings at 360px: accessibility serious list on 1 node(s)",
+   "/admin/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]
--- further error 1 ---
Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
/admin/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/settings at 360px: accessibility serious list on 1 node(s)",
+   "/admin/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e429]: Contact
      - navigation "Help" [ref=e430]:
        - heading "Help" [level=2] [ref=e431]
        - list [ref=e432]:
          - listitem [ref=e433]:
            - generic [ref=e434]: Safety
          - listitem [ref=e435]:
            - link "Why ads are refused" [ref=e436] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e437]:
        - heading "Legal" [level=2] [ref=e438]
        - list [ref=e439]:
          - listitem [ref=e440]:
            - link "Terms" [ref=e441] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e442]:
            - link "Privacy" [ref=e443] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e445]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-6 Exceptions and the decision log open from the admin menu at 360, 768 and 1280 for a read-only viewer

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('rail-item-ad-safetyExceptions')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('rail-item-ad-safetyExceptions')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('rail-item-ad-safetyExceptions')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('rail-item-ad-safetyExceptions')


  835 |     async (row, kind) => {
  836 |       if (kind !== "row") return;
> 837 |       await expect(row).toBeVisible({ timeout: 15_000 });
      |                         ^
  838 |       if (!menuIsOverlay(page)) await settled(page);
  839 |       await row.click();
  840 |     },
    at read (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:837:25)
--- further error 2 ---
Error: page.waitForResponse: Test ended.

  859 | ) {
  860 |   await gotoReady(page, "/admin");
> 861 |   const answered = page.waitForResponse(
      |                         ^
  862 |     (response) =>
  863 |       response.url().includes(`/rest/v1/rpc/${door}`) && response.request().method() === "POST",
  864 |     { timeout: 30_000 },
    at openSafetyFromMenu (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:861:25)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:1622:7
```

Context:

```text
            - generic [ref=e206]: Contact
      - navigation "Help" [ref=e207]:
        - heading "Help" [level=2] [ref=e208]
        - list [ref=e209]:
          - listitem [ref=e210]:
            - generic [ref=e211]: Safety
          - listitem [ref=e212]:
            - link "Why ads are refused" [ref=e213] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e214]:
        - heading "Legal" [level=2] [ref=e215]
        - list [ref=e216]:
          - listitem [ref=e217]:
            - link "Terms" [ref=e218] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e219]:
            - link "Privacy" [ref=e220] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e222]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-system-site.spec.ts › FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) › FCR-100 /admin/settings as staff: loads clean and says every failed read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
/admin/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/settings at 360px: accessibility serious list on 1 node(s)",
+   "/admin/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]
--- further error 1 ---
Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
/admin/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/settings at 360px: accessibility serious list on 1 node(s)",
+   "/admin/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e429]: Contact
      - navigation "Help" [ref=e430]:
        - heading "Help" [level=2] [ref=e431]
        - list [ref=e432]:
          - listitem [ref=e433]:
            - generic [ref=e434]: Safety
          - listitem [ref=e435]:
            - link "Why ads are refused" [ref=e436] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e437]:
        - heading "Legal" [level=2] [ref=e438]
        - list [ref=e439]:
          - listitem [ref=e440]:
            - link "Terms" [ref=e441] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e442]:
            - link "Privacy" [ref=e443] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e445]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-system-site.spec.ts › FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) › FCR-100 /admin/settings as staff: loads clean and says every failed read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
/admin/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/settings at 360px: accessibility serious list on 1 node(s)",
+   "/admin/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]
--- further error 1 ---
Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
/admin/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/settings at 360px: accessibility serious list on 1 node(s)",
+   "/admin/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e429]: Contact
      - navigation "Help" [ref=e430]:
        - heading "Help" [level=2] [ref=e431]
        - list [ref=e432]:
          - listitem [ref=e433]:
            - generic [ref=e434]: Safety
          - listitem [ref=e435]:
            - link "Why ads are refused" [ref=e436] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e437]:
        - heading "Legal" [level=2] [ref=e438]
        - list [ref=e439]:
          - listitem [ref=e440]:
            - link "Terms" [ref=e441] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e442]:
            - link "Privacy" [ref=e443] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e445]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-member-listings.spec.ts › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-99 /my-listings/settings as member: loads clean and says every failed read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)
/my-listings/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/my-listings/settings at 360px: accessibility serious list on 1 node(s)",
+   "/my-listings/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]
--- further error 1 ---
Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)
/my-listings/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/my-listings/settings at 360px: accessibility serious list on 1 node(s)",
+   "/my-listings/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e152]: Contact
      - navigation "Help" [ref=e153]:
        - heading "Help" [level=2] [ref=e154]
        - list [ref=e155]:
          - listitem [ref=e156]:
            - generic [ref=e157]: Safety
          - listitem [ref=e158]:
            - link "Why ads are refused" [ref=e159] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e160]:
        - heading "Legal" [level=2] [ref=e161]
        - list [ref=e162]:
          - listitem [ref=e163]:
            - link "Terms" [ref=e164] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e165]:
            - link "Privacy" [ref=e166] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e168]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-member-listings.spec.ts › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-99 /my-listings/settings as member: loads clean and says every failed read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)
/my-listings/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/my-listings/settings at 360px: accessibility serious list on 1 node(s)",
+   "/my-listings/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]
--- further error 1 ---
Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)
/my-listings/settings at 1280px: accessibility serious list on 1 node(s)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/my-listings/settings at 360px: accessibility serious list on 1 node(s)",
+   "/my-listings/settings at 1280px: accessibility serious list on 1 node(s)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e152]: Contact
      - navigation "Help" [ref=e153]:
        - heading "Help" [level=2] [ref=e154]
        - list [ref=e155]:
          - listitem [ref=e156]:
            - generic [ref=e157]: Safety
          - listitem [ref=e158]:
            - link "Why ads are refused" [ref=e159] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e160]:
        - heading "Legal" [level=2] [ref=e161]
        - list [ref=e162]:
          - listitem [ref=e163]:
            - link "Terms" [ref=e164] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e165]:
            - link "Privacy" [ref=e166] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e168]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · settings.spec.ts › ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 — Test timeout of 90000ms exceeded.
- FLAKY (passed on retry) · `mobile-360` · source `shard 14` · failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-30 /account as member: loads clean and says every failed read — Error: /account rpc my_seller_line (server): page error TypeError: Failed to fetch

## Flaky bodies (DEC-078)

### settings.spec.ts › ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10

- Source: `shard 1`
- Project: `mobile-360`

```text
Test timeout of 90000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 90000ms exceeded.
Call log:
  - waiting for locator('#new-email')


  259 |     action: "an e-mail change",
  260 |     act: async (page: Page) => {
> 261 |       await page.locator("#new-email").fill(mintEmail(5));
      |                                        ^
  262 |       await page.getByRole("button", { name: en["settings.changeEmail"] }).click();
  263 |     },
  264 |   },
    at act (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/settings.spec.ts:261:40)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/settings.spec.ts:286:11
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: the server responded with a status of 401 ()
[client-error] HTTP 401 POST /rest/v1/rpc/my_notice_prefs ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_notice_prefs"})
```

Context:

```text
              - generic [ref=e233]: Contact
        - navigation "Help" [ref=e234]:
          - heading "Help" [level=2] [ref=e235]
          - list [ref=e236]:
            - listitem [ref=e237]:
              - generic [ref=e238]: Safety
            - listitem [ref=e239]:
              - link "Why ads are refused" [ref=e240] [cursor=pointer]:
                - /url: /why-refused
        - navigation "Legal" [ref=e241]:
          - heading "Legal" [level=2] [ref=e242]
          - list [ref=e243]:
            - listitem [ref=e244]:
              - link "Terms" [ref=e245] [cursor=pointer]:
                - /url: /terms
            - listitem [ref=e246]:
              - link "Privacy" [ref=e247] [cursor=pointer]:
                - /url: /privacy
      - paragraph [ref=e249]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-30 /account as member: loads clean and says every failed read

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: /account rpc my_seller_line (server): page error TypeError: Failed to fetch
/account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/account rpc my_seller_line (server): page error TypeError: Failed to fetch",
+   "/account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /account rpc my_seller_line (server): page error TypeError: Failed to fetch
/account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/account rpc my_seller_line (server): page error TypeError: Failed to fetch",
+   "/account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_panel_notices ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-DfGf7sMC.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-CCwF4dP3.js:12:19) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-EEAvmMKq.js:89:40
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] pageerror: ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-DfGf7sMC.js:218:9) at readMyListings (http://127.0.0.1:4173/assets/my-listings-D3anisiz.js:173:19) at async Promise.all (index 1) at async http://127.0.0.1:4173/assets/account-EEAvmMKq.js:89:40
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_seller_line ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: [seller-review] my_seller_line ReaderError: Database connection error. at readFailed (http://127.0.0.1:4173/assets/reader-failure-DfGf7sMC.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-CCwF4dP3.js:12:19) at async Promise.all (index 2)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/page-head-client-BYMBkE1A.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CkfkcJNB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-CFQkMSxC.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-Z_NP6dF9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-D3ZQtljF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-Bq4Hct_i.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_panel_notices (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_seller_line (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_listings (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e207]: Contact
      - navigation "Help" [ref=e208]:
        - heading "Help" [level=2] [ref=e209]
        - list [ref=e210]:
          - listitem [ref=e211]:
            - generic [ref=e212]: Safety
          - listitem [ref=e213]:
            - link "Why ads are refused" [ref=e214] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e215]:
        - heading "Legal" [level=2] [ref=e216]
        - list [ref=e217]:
          - listitem [ref=e218]:
            - link "Terms" [ref=e219] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e220]:
            - link "Privacy" [ref=e221] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e223]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 4, shard 9 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 4, shard 10, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 1, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 1, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 16 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 11 |
| `categories file too large` (quiet) | 2 | shard 16 |
| `categories nulByte` (quiet) | 2 | shard 16 |
| `categories unknownColumn` (quiet) | 2 | shard 16 |
| `countries badHeader` (quiet) | 2 | shard 16 |
| `countries nulByte` (quiet) | 2 | shard 16 |
| `countries tooManyRows` (quiet) | 2 | shard 16 |
| `countries unknownColumn` (quiet) | 2 | shard 16 |
| `countries wrongFile` (quiet) | 2 | shard 16 |
| `definitions nulByte` (quiet) | 2 | shard 16 |
| `definitions tooManyRows` (quiet) | 2 | shard 16 |
| `definitions unknownColumn` (quiet) | 2 | shard 16 |
| `links unknownColumn` (quiet) | 2 | shard 16 |
| `locations badHeader` (quiet) | 2 | shard 16 |
| `locations file too large` (quiet) | 2 | shard 16 |
| `locations nulByte` (quiet) | 2 | shard 16 |
| `locations unknownColumn` (quiet) | 2 | shard 16 |
| `locations wrongFile` (quiet) | 2 | shard 16 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 4, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-62 /admin/roles as staff: loads clean and says every failed read ×1 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 4, shard 10, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · SDB-2 a value outside 0 to 100000000, an unknown feature, no permission and no s ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 8 violation(s) on 8 page check(s)

- FCR-99 mobile: list×1
- FCR-99 desktop: list×1
- FCR-100 mobile: list×1
- FCR-100 desktop: list×1
- FCR-100 mobile: list×1
- FCR-100 desktop: list×1
- FCR-99 mobile: list×1
- FCR-99 desktop: list×1

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 170 of 178

Elements of the findings (INC-1467), 4 line(s):

```text
[a11y-nodes] FCR-99 mobile list .divide-y
[a11y-nodes] FCR-99 desktop list .divide-y
[a11y-nodes] FCR-100 mobile list .divide-y
[a11y-nodes] FCR-100 desktop list .divide-y
```

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-18T02:23:18.642Z | 6.6 min |
| email | 2026-12-18T02:22:41.933Z | 0.3 min |
| webkit | 2026-12-18T02:23:30.000Z | 14.6 min |
| shard 1 | 2026-12-18T02:24:37.289Z | 10.5 min |
| shard 2 | 2026-12-18T02:25:33.448Z | 9.4 min |
| shard 3 | 2026-12-18T02:22:31.032Z | 8.7 min |
| shard 4 | 2026-12-18T02:23:10.997Z | 10.6 min |
| shard 5 | 2026-12-18T02:22:17.263Z | 8.6 min |
| shard 6 | 2026-12-18T02:22:36.986Z | 8.5 min |
| shard 7 | 2026-12-18T02:23:43.960Z | 7.9 min |
| shard 8 | 2026-12-18T02:22:33.578Z | 8.5 min |
| shard 9 | 2026-12-18T02:23:21.571Z | 11.5 min |
| shard 10 | 2026-12-18T02:23:10.483Z | 10.6 min |
| shard 11 | 2026-12-18T02:22:36.566Z | 7.9 min |
| shard 12 | 2026-12-18T02:23:24.233Z | 9.3 min |
| shard 13 | 2026-12-18T02:22:52.616Z | 8.8 min |
| shard 14 | 2026-12-18T02:22:27.461Z | 9.3 min |
| shard 15 | 2026-12-18T02:22:35.274Z | 8.6 min |
| shard 16 | 2026-12-18T02:23:00.534Z | 9.1 min |
| repeat | 2026-12-18T02:26:48.467Z | 13.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 17.2 min | smoke, shard 11, repeat |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.0 min | shard 3, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.7 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.6 min | shard 4 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 10 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 9 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 7 |
| `failure-crawl-admin-system-site.spec.ts` | 18 | 6.1 min | shard 16, repeat |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 5 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 14 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 6 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 5.1 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 4.8 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 5 |
| `failure-crawl-public.spec.ts` | 30 | 4.3 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 11 |
| `admin-translations-governance.spec.ts` | 32 | 4.1 min | smoke, shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.0 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 4.0 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 4.0 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 1 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 3.6 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.4 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 3 |
| `one-line-slots-admin.spec.ts` | 20 | 2.7 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 15 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 10 |
| `settings.spec.ts` | 16 | 2.1 min | shard 1 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 1.4 min | shard 1 |
| `press.spec.ts` | 22 | 1.4 min | shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 12 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 4 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 15 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 12 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 9 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `submenu.spec.ts` | 42 | 0.8 min | smoke, shard 11, repeat |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 4 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 11 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `staff-gate.spec.ts` | 6 | 0.4 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 15 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 8 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 116.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 97.8 s |
| `settings.spec.ts` › ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 | mobile-360 | 92.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 83.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 81.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 62.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 62.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.1 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50208307985-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50208307985-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50208307985-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50208307985-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50208307985-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 3, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 50208307985-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50208307985-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 50208307985-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 50208307985-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 50208307985-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 49 (pool 4, fresh 45)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 50208307985-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 21 (pool 4, fresh 17)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 50208307985-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50208307985-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50208307985-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 72 (pool 4, fresh 68)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 69 user(s) owned by process 50208307985-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50208307985-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50208307985-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 50208307985-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 54 (pool 4, fresh 50)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 67 user(s) owned by process 50208307985-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 2, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 22 user(s) owned by process 50208307985-local-repeat
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 50208307985-local-repeat
```

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

```text
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/get_my_permissions (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: shard 14

No `[ssr-error]` lines in the `shard 14` log (or no log was uploaded).

## Client errors: shard 14

```text
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_panel_notices (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_panel_notices ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/dist-CkfkcJNB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-CFQkMSxC.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-q6Hw6CRz.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-Bq4Hct_i.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-Z_NP6dF9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-D3ZQtljF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/page-head-client-BYMBkE1A.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_panel_notices (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: shard 16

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

## Client errors: shard 16

```text
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/input-BouIR73I.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CkfkcJNB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-B4qremtv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-D3ZQtljF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/mfa-refusals-Bzj0MLFj.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/staff-factor-gate-BiJSOK2Y.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-DVY_lsGo.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-Dsg3e2Z0.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-BEcjawJC.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/useMutation-CDE9lj99.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/page-head-client-BYMBkE1A.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_my_permissions (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-D3ZQtljF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-q6Hw6CRz.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-Z_NP6dF9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CkfkcJNB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-CFQkMSxC.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/get_my_permissions (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
```
