# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46412395343
- Commit: `beafba27b8886bd9afbd15f57d9660767dee12dd`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c80118dd7ea7… (0 read)
- Repeat: 33 of 33 tests repeated — specs directly changed 5/5, importers of a changed helper 0/0; budget 958 s; the time cap stopped the serial pass
- Measured lane spread (DEC-375 b): not measured — lane(s) 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-11-30T12:20:17.773Z
- Passed: 109 · Skipped: 148 · Failed: 119
- Gating failures: 119 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email, shard 1, shard 4
- Sources without results: smoke, webkit, shard 2, shard 3, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Errors outside any test (INC-589): repeat (2)

## Gating failures

### auth-signup.spec.ts › A: sign-up + resend (needs a recipient-agnostic mail sink) › SU-3 a document published after the form's tick and before the first sign-in meets the acceptance before any page

- Source: `email`
- Project: `email-serial`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false

  272 |       for (const versionId of versions)
  273 |         expect(rows.data?.filter((row) => row.version_id === versionId)).toHaveLength(1);
> 274 |       expect(rows.data?.every((row) => row.adult_confirmed)).toBe(true);
      |                                                              ^
  275 |       await page.goto("/");
  276 |       await expect(page).toHaveURL(/\/$/);
  277 |       await expect(page.getByTestId("legal-accept-screen")).toHaveCount(0);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-signup.spec.ts:274:62
```

Context:

```text
          - listitem [ref=e200]:
            - generic [ref=e201]: About
          - listitem [ref=e202]:
            - generic [ref=e203]: Contact
      - navigation "Help" [ref=e204]:
        - heading "Help" [level=2] [ref=e205]
        - list [ref=e206]:
          - listitem [ref=e207]:
            - generic [ref=e208]: Safety
      - navigation "Legal" [ref=e209]:
        - heading "Legal" [level=2] [ref=e210]
        - list [ref=e211]:
          - listitem [ref=e212]:
            - link "Terms" [ref=e213] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e214]:
            - link "Privacy" [ref=e215] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e217]: © 2026 ethio.com — All rights reserved.
```
```

### admin-errors.spec.ts › ERB — the staff Errors pages (INC-1331) › ERB-1 a staff member sees the seeded group, a 1-day window leaves out a three-day-old report, the group opens, and Back keeps the window and kind

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-errors')
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for getByTestId('admin-section-errors')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-errors')
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for getByTestId('admin-section-errors')


  115 |     await gotoReady(page, `/admin/errors?days=7&kind=${KIND}`);
  116 |     const groupOf = (row: Seeded) => page.getByTestId(twinId(page, `errors-group-${row.group}`));
> 117 |     await expect(page.getByTestId("admin-section-errors")).toBeVisible({ timeout: 30_000 });
      |                                                            ^
  118 |     await expect(groupOf(recent)).toBeVisible({ timeout: 30_000 });
  119 |     await expect(groupOf(older)).toBeVisible();
  120 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-errors.spec.ts:117:60
```

Context: context file not found for `admin-errors-ERB-the-staff-Errors-pages-INC-1331-ERB-1-a-staff-member-sees-the-seeded-group-a-1-day-window-leaves-out-a-three-day-old-report-the-group-opens-and-Back-keeps-the-window-and-kind-mobile-360` — Playwright's name `admin-errors-ERB-—-the-sta-23409-k-keeps-the-window-and-kind-mobile-360`; this run carried 1194 context file(s); of the same spec: none

### admin-errors.spec.ts › ERB — the staff Errors pages (INC-1331) › ERB-2 signed out, and a staff member without errors:view, are shown no report

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin$/
Received string:  "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"
Timeout: 20000ms

Call log:
  - Expect "toHaveURL" with timeout 20000ms
    - unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin%2Ferrors%3Fdays%3D7%26kind%3Dupstream"
    23 × unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"

--- further error 1 ---
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin$/
Received string:  "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"
Timeout: 20000ms

Call log:
  - Expect "toHaveURL" with timeout 20000ms
    - unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin%2Ferrors%3Fdays%3D7%26kind%3Dupstream"
    23 × unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"


  172 |     await page.goto(address);
  173 |     await waitForHydration(page);
> 174 |     await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 });
      |                        ^
  175 |     await expect(page.getByText(en["admin.accessDenied"])).toBeVisible({ timeout: 15_000 });
  176 |     await expect(page.getByTestId("admin-section-errors")).toHaveCount(0);
  177 |     await expect(drawn(report)).toHaveCount(0);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-errors.spec.ts:174:24
```

Context: context file not found for `admin-errors-ERB-the-staff-Errors-pages-INC-1331-ERB-2-signed-out-and-a-staff-member-without-errors-view-are-shown-no-report-mobile-360` — Playwright's name `admin-errors-ERB-—-the-sta-522d5-rs-view-are-shown-no-report-mobile-360`; this run carried 1194 context file(s); of the same spec: none

### admin-errors.spec.ts › ERB — the staff Errors pages (INC-1331) › ERB-1 a staff member sees the seeded group, a 1-day window leaves out a three-day-old report, the group opens, and Back keeps the window and kind

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-errors')
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for getByTestId('admin-section-errors')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-errors')
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for getByTestId('admin-section-errors')


  115 |     await gotoReady(page, `/admin/errors?days=7&kind=${KIND}`);
  116 |     const groupOf = (row: Seeded) => page.getByTestId(twinId(page, `errors-group-${row.group}`));
> 117 |     await expect(page.getByTestId("admin-section-errors")).toBeVisible({ timeout: 30_000 });
      |                                                            ^
  118 |     await expect(groupOf(recent)).toBeVisible({ timeout: 30_000 });
  119 |     await expect(groupOf(older)).toBeVisible();
  120 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-errors.spec.ts:117:60
```

Context: context file not found for `admin-errors-ERB-the-staff-Errors-pages-INC-1331-ERB-1-a-staff-member-sees-the-seeded-group-a-1-day-window-leaves-out-a-three-day-old-report-the-group-opens-and-Back-keeps-the-window-and-kind-desktop-1280` — Playwright's name `admin-errors-ERB-—-the-sta-23409-k-keeps-the-window-and-kind-desktop-1280`; this run carried 1194 context file(s); of the same spec: none

### admin-errors.spec.ts › ERB — the staff Errors pages (INC-1331) › ERB-2 signed out, and a staff member without errors:view, are shown no report

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin$/
Received string:  "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"
Timeout: 20000ms

Call log:
  - Expect "toHaveURL" with timeout 20000ms
    2 × unexpected value "http://127.0.0.1:4173/admin/errors?days=7&kind=upstream"
    22 × unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"

--- further error 1 ---
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin$/
Received string:  "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"
Timeout: 20000ms

Call log:
  - Expect "toHaveURL" with timeout 20000ms
    2 × unexpected value "http://127.0.0.1:4173/admin/errors?days=7&kind=upstream"
    22 × unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"


  172 |     await page.goto(address);
  173 |     await waitForHydration(page);
> 174 |     await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 });
      |                        ^
  175 |     await expect(page.getByText(en["admin.accessDenied"])).toBeVisible({ timeout: 15_000 });
  176 |     await expect(page.getByTestId("admin-section-errors")).toHaveCount(0);
  177 |     await expect(drawn(report)).toHaveCount(0);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-errors.spec.ts:174:24
```

Context: context file not found for `admin-errors-ERB-the-staff-Errors-pages-INC-1331-ERB-2-signed-out-and-a-staff-member-without-errors-view-are-shown-no-report-desktop-1280` — Playwright's name `admin-errors-ERB-—-the-sta-522d5-rs-view-are-shown-no-report-desktop-1280`; this run carried 1194 context file(s); of the same spec: none

### auth-callback.spec.ts › C-3: an already-confirmed user gets the honest already-confirmed surface

- Source: `shard 1`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-callback.spec.ts:43:3
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### dialogs.spec.ts › the full-screen surfaces on the one primitive (turn S6-4) › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: Timeout 30000ms exceeded while waiting on the predicate

   at helpers/ui.ts:91

  89 | ) {
  90 |   let last = "";
> 91 |   await expect
     |   ^
  92 |     .poll(
  93 |       async () => {
  94 |         const now = JSON.stringify(
    at stillPage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:91:3)
    at opens (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/dialogs.spec.ts:461:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/dialogs.spec.ts:584:11
```

Context: context file not found for `dialogs-the-full-screen-surfaces-on-the-one-primitive-turn-S6-4-DLG-E8-the-photo-viewer-the-preview-and-the-pin-map-Escape-closes-the-top-layer-only-the-focus-returns-to-the-opener-the-page-does-not-move-reduced-motion-is-respected-mobile-360` — Playwright's name `dialogs-the-full-screen-su-e8f79-reduced-motion-is-respected-mobile-360`; this run carried 1194 context file(s); of the same spec: none

### dialogs.spec.ts › the full-screen surfaces on the one primitive (turn S6-4) › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: Timeout 30000ms exceeded while waiting on the predicate

   at helpers/ui.ts:91

  89 | ) {
  90 |   let last = "";
> 91 |   await expect
     |   ^
  92 |     .poll(
  93 |       async () => {
  94 |         const now = JSON.stringify(
    at stillPage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:91:3)
    at opens (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/dialogs.spec.ts:461:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/dialogs.spec.ts:584:11
```

Context: context file not found for `dialogs-the-full-screen-surfaces-on-the-one-primitive-turn-S6-4-DLG-E8-the-photo-viewer-the-preview-and-the-pin-map-Escape-closes-the-top-layer-only-the-focus-returns-to-the-opener-the-page-does-not-move-reduced-motion-is-respected-desktop-1280` — Playwright's name `dialogs-the-full-screen-su-e8f79-reduced-motion-is-respected-desktop-1280`; this run carried 1194 context file(s); of the same spec: none

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-70 /admin/ as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: /admin/ rpc admin_jobs_health (network): the read failed and the screen said nothing (no failure notice)
/admin/ rpc admin_jobs_health (server): the read failed and the screen said nothing (no failure notice)
/admin/ rpc legal_review_overdue (network): the read failed and the screen said nothing (no failure notice)
/admin/ rpc legal_review_overdue (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "/admin/ rpc admin_jobs_health (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/ rpc admin_jobs_health (server): the read failed and the screen said nothing (no failure notice)",
+   "/admin/ rpc legal_review_overdue (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/ rpc legal_review_overdue (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/ rpc admin_jobs_health (network): the read failed and the screen said nothing (no failure notice)
/admin/ rpc admin_jobs_health (server): the read failed and the screen said nothing (no failure notice)
/admin/ rpc legal_review_overdue (network): the read failed and the screen said nothing (no failure notice)
/admin/ rpc legal_review_overdue (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "/admin/ rpc admin_jobs_health (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/ rpc admin_jobs_health (server): the read failed and the screen said nothing (no failure notice)",
+   "/admin/ rpc legal_review_overdue (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/ rpc legal_review_overdue (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-71 /admin/listings as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:66 stale allowance: read /admin/listings rest listing_packages GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:66 stale allowance: read /admin/listings rest listing_packages GET",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:66 stale allowance: read /admin/listings rest listing_packages GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:66 stale allowance: read /admin/listings rest listing_packages GET",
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
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:67 stale allowance: read /admin/listings/$listingId rest listing_packages GET
failure-crawl-allowlist.txt:68 stale allowance: read /admin/listings/$listingId rpc get_posting_schema
failure-crawl-allowlist.txt:69 stale allowance: read /admin/listings/$listingId api /api/locations/:country

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:67 stale allowance: read /admin/listings/$listingId rest listing_packages GET",
+   "failure-crawl-allowlist.txt:68 stale allowance: read /admin/listings/$listingId rpc get_posting_schema",
+   "failure-crawl-allowlist.txt:69 stale allowance: read /admin/listings/$listingId api /api/locations/:country",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:67 stale allowance: read /admin/listings/$listingId rest listing_packages GET
failure-crawl-allowlist.txt:68 stale allowance: read /admin/listings/$listingId rpc get_posting_schema
failure-crawl-allowlist.txt:69 stale allowance: read /admin/listings/$listingId api /api/locations/:country

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:67 stale allowance: read /admin/listings/$listingId rest listing_packages GET",
+   "failure-crawl-allowlist.txt:68 stale allowance: read /admin/listings/$listingId rpc get_posting_schema",
+   "failure-crawl-allowlist.txt:69 stale allowance: read /admin/listings/$listingId api /api/locations/:country",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
```

Context:

```text
          - listitem [ref=e252]:
            - generic [ref=e253]: About
          - listitem [ref=e254]:
            - generic [ref=e255]: Contact
      - navigation "Help" [ref=e256]:
        - heading "Help" [level=2] [ref=e257]
        - list [ref=e258]:
          - listitem [ref=e259]:
            - generic [ref=e260]: Safety
      - navigation "Legal" [ref=e261]:
        - heading "Legal" [level=2] [ref=e262]
        - list [ref=e263]:
          - listitem [ref=e264]:
            - link "Terms" [ref=e265] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e266]:
            - link "Privacy" [ref=e267] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e269]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-73 /admin/listings/$listingId/edit as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:70 stale allowance: read /admin/listings/$listingId/edit rpc get_posting_schema
failure-crawl-allowlist.txt:71 stale allowance: read /admin/listings/$listingId/edit api /api/locations/:country
failure-crawl-allowlist.txt:72 stale allowance: read /admin/listings/$listingId/edit rest locations GET
failure-crawl-allowlist.txt:73 stale allowance: read /admin/listings/$listingId/edit rpc admin_listing_detail (malformed)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:70 stale allowance: read /admin/listings/$listingId/edit rpc get_posting_schema",
+   "failure-crawl-allowlist.txt:71 stale allowance: read /admin/listings/$listingId/edit api /api/locations/:country",
+   "failure-crawl-allowlist.txt:72 stale allowance: read /admin/listings/$listingId/edit rest locations GET",
+   "failure-crawl-allowlist.txt:73 stale allowance: read /admin/listings/$listingId/edit rpc admin_listing_detail (malformed)",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:70 stale allowance: read /admin/listings/$listingId/edit rpc get_posting_schema
failure-crawl-allowlist.txt:71 stale allowance: read /admin/listings/$listingId/edit api /api/locations/:country
failure-crawl-allowlist.txt:72 stale allowance: read /admin/listings/$listingId/edit rest locations GET
failure-crawl-allowlist.txt:73 stale allowance: read /admin/listings/$listingId/edit rpc admin_listing_detail (malformed)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:70 stale allowance: read /admin/listings/$listingId/edit rpc get_posting_schema",
+   "failure-crawl-allowlist.txt:71 stale allowance: read /admin/listings/$listingId/edit api /api/locations/:country",
+   "failure-crawl-allowlist.txt:72 stale allowance: read /admin/listings/$listingId/edit rest locations GET",
+   "failure-crawl-allowlist.txt:73 stale allowance: read /admin/listings/$listingId/edit rpc admin_listing_detail (malformed)",
+ ]

   at helpers/failure-crawl-tests.ts:44

```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:74 stale allowance: read /admin/legal/$versionId rest countries GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:74 stale allowance: read /admin/legal/$versionId rest countries GET",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:74 stale allowance: read /admin/legal/$versionId rest countries GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:74 stale allowance: read /admin/legal/$versionId rest countries GET",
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
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:88 stale allowance: read /admin/legal/edit rest countries GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:88 stale allowance: read /admin/legal/edit rest countries GET",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:88 stale allowance: read /admin/legal/edit rest countries GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:88 stale allowance: read /admin/legal/edit rest countries GET",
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
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-77 /admin/translations as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:77 stale allowance: read /admin/translations rest countries GET
failure-crawl-allowlist.txt:78 stale allowance: read /admin/translations rpc admin_entity_translation_stats

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:77 stale allowance: read /admin/translations rest countries GET",
+   "failure-crawl-allowlist.txt:78 stale allowance: read /admin/translations rpc admin_entity_translation_stats",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:77 stale allowance: read /admin/translations rest countries GET
failure-crawl-allowlist.txt:78 stale allowance: read /admin/translations rpc admin_entity_translation_stats

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:77 stale allowance: read /admin/translations rest countries GET",
+   "failure-crawl-allowlist.txt:78 stale allowance: read /admin/translations rpc admin_entity_translation_stats",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:79 stale allowance: read /admin/translations/$lang rpc admin_entity_translation_stats
failure-crawl-allowlist.txt:80 stale allowance: read /admin/translations/$lang rpc admin_list_languages
failure-crawl-allowlist.txt:81 stale allowance: read /admin/translations/$lang static /i18n-usage.json

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:79 stale allowance: read /admin/translations/$lang rpc admin_entity_translation_stats",
+   "failure-crawl-allowlist.txt:80 stale allowance: read /admin/translations/$lang rpc admin_list_languages",
+   "failure-crawl-allowlist.txt:81 stale allowance: read /admin/translations/$lang static /i18n-usage.json",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:79 stale allowance: read /admin/translations/$lang rpc admin_entity_translation_stats
failure-crawl-allowlist.txt:80 stale allowance: read /admin/translations/$lang rpc admin_list_languages
failure-crawl-allowlist.txt:81 stale allowance: read /admin/translations/$lang static /i18n-usage.json

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:79 stale allowance: read /admin/translations/$lang rpc admin_entity_translation_stats",
+   "failure-crawl-allowlist.txt:80 stale allowance: read /admin/translations/$lang rpc admin_list_languages",
+   "failure-crawl-allowlist.txt:81 stale allowance: read /admin/translations/$lang static /i18n-usage.json",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-1 the row menu's Promote: while paid levels are off a level is set free; the row shows its end; the ad page's sheet names it current with its end

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('my-listing-[account id]-card')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('my-listing-[account id]-card')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('my-listing-[account id]-card')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('my-listing-[account id]-card')


  311 |
  312 |     await gotoReady(page, "/my-listings");
> 313 |     await expect(rowTwin(page, ad)).toBeVisible({ timeout: 15000 });
      |                                     ^
  314 |     await rowBox(page, ad).getByTestId(`my-listing-${ad}-more`).click();
  315 |     await expect(page.getByTestId(`my-listing-${ad}-more-promote`)).toHaveText(
  316 |       en["myListings.action.promote"],
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:313:37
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

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-2 a level set meanwhile: the sheet's choice is refused by name — sameLevel with its end, lowerLevel — and nothing is written

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('my-listing-promote')
Expected: "Promote ad"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 15000ms
  - waiting for getByTestId('my-listing-promote')

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('my-listing-promote')
Expected: "Promote ad"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 15000ms
  - waiting for getByTestId('my-listing-promote')


  290 |   async function openAdSheet(page: Page, id: string) {
  291 |     await gotoReady(page, `/my-listings/${id}`);
> 292 |     await expect(page.getByTestId("my-listing-promote")).toHaveText(
      |                                                          ^
  293 |       en["myListings.action.promote"],
  294 |       { timeout: 15000 },
  295 |     );
    at openAdSheet (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:292:58)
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

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-5 the Reach section: the included reach (not self-serve) named current on a fresh ad; sameReach and lowerReach refused by name with nothing written; a wider reach set free; then nothing wider

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('my-listing-promote')
Expected: "Promote ad"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 15000ms
  - waiting for getByTestId('my-listing-promote')

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('my-listing-promote')
Expected: "Promote ad"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 15000ms
  - waiting for getByTestId('my-listing-promote')


  290 |   async function openAdSheet(page: Page, id: string) {
  291 |     await gotoReady(page, `/my-listings/${id}`);
> 292 |     await expect(page.getByTestId("my-listing-promote")).toHaveText(
      |                                                          ^
  293 |       en["myListings.action.promote"],
  294 |       { timeout: 15000 },
  295 |     );
    at openAdSheet (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:292:58)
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

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-3 staff Days: seven days on the ad page set source staff and an end; blank on the roster is open-ended; days on the baseline are refused at the field and nothing is sent

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('listing-set-tier')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('listing-set-tier')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('listing-set-tier')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('listing-set-tier')


  554 |
  555 |     await gotoReady(page, `/admin/listings/${timed}`);
> 556 |     await expect(page.getByTestId("listing-set-tier")).toBeVisible({ timeout: 20000 });
      |                                                        ^
  557 |     await page.getByTestId("listing-set-tier").click();
  558 |     await expect(page.getByTestId("listings-tier-days-field")).toContainText(
  559 |       en["admin.listings.level.days"],
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:556:56
```

Context:

```text
          - listitem [ref=e252]:
            - generic [ref=e253]: About
          - listitem [ref=e254]:
            - generic [ref=e255]: Contact
      - navigation "Help" [ref=e256]:
        - heading "Help" [level=2] [ref=e257]
        - list [ref=e258]:
          - listitem [ref=e259]:
            - generic [ref=e260]: Safety
      - navigation "Legal" [ref=e261]:
        - heading "Legal" [level=2] [ref=e262]
        - list [ref=e263]:
          - listitem [ref=e264]:
            - link "Terms" [ref=e265] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e266]:
            - link "Privacy" [ref=e267] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e269]: © 2026 ethio.com — All rights reserved.
```
```

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-4 the staff ad page's level line: the level, its source and its end — staff with an end, staff open-ended, the launch offer, the baseline alone

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('listing-fact-tier').locator('dd')
Expected: "Regular"
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 20000ms
  - waiting for getByTestId('listing-fact-tier').locator('dd')

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('listing-fact-tier').locator('dd')
Expected: "Regular"
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 20000ms
  - waiting for getByTestId('listing-fact-tier').locator('dd')


  623 |     const show = async (expected: string) => {
  624 |       await gotoReady(page, `/admin/listings/${ad}`);
> 625 |       await expect(line()).toHaveText(expected, { timeout: 20000 });
      |                            ^
  626 |     };
  627 |
  628 |     await show(await levelNameFor(baseline, "en"));
    at show (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:625:28)
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-1 the row menu's Promote: while paid levels are off a level is set free; the row shows its end; the ad page's sheet names it current with its end

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('my-listing-[account id]')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('my-listing-[account id]')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('my-listing-[account id]')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('my-listing-[account id]')


  311 |
  312 |     await gotoReady(page, "/my-listings");
> 313 |     await expect(rowTwin(page, ad)).toBeVisible({ timeout: 15000 });
      |                                     ^
  314 |     await rowBox(page, ad).getByTestId(`my-listing-${ad}-more`).click();
  315 |     await expect(page.getByTestId(`my-listing-${ad}-more-promote`)).toHaveText(
  316 |       en["myListings.action.promote"],
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:313:37
```

Context:

```text
          - listitem [ref=e318]:
            - generic [ref=e319]: About
          - listitem [ref=e320]:
            - generic [ref=e321]: Contact
      - navigation "Help" [ref=e322]:
        - heading "Help" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - generic [ref=e326]: Safety
      - navigation "Legal" [ref=e327]:
        - heading "Legal" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - link "Terms" [ref=e331] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e332]:
            - link "Privacy" [ref=e333] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e335]: © 2026 ethio.com — All rights reserved.
```
```

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-2 a level set meanwhile: the sheet's choice is refused by name — sameLevel with its end, lowerLevel — and nothing is written

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('my-listing-promote')
Expected: "Promote ad"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 15000ms
  - waiting for getByTestId('my-listing-promote')

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('my-listing-promote')
Expected: "Promote ad"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 15000ms
  - waiting for getByTestId('my-listing-promote')


  290 |   async function openAdSheet(page: Page, id: string) {
  291 |     await gotoReady(page, `/my-listings/${id}`);
> 292 |     await expect(page.getByTestId("my-listing-promote")).toHaveText(
      |                                                          ^
  293 |       en["myListings.action.promote"],
  294 |       { timeout: 15000 },
  295 |     );
    at openAdSheet (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:292:58)
```

Context:

```text
          - listitem [ref=e318]:
            - generic [ref=e319]: About
          - listitem [ref=e320]:
            - generic [ref=e321]: Contact
      - navigation "Help" [ref=e322]:
        - heading "Help" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - generic [ref=e326]: Safety
      - navigation "Legal" [ref=e327]:
        - heading "Legal" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - link "Terms" [ref=e331] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e332]:
            - link "Privacy" [ref=e333] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e335]: © 2026 ethio.com — All rights reserved.
```
```

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-5 the Reach section: the included reach (not self-serve) named current on a fresh ad; sameReach and lowerReach refused by name with nothing written; a wider reach set free; then nothing wider

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('my-listing-promote')
Expected: "Promote ad"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 15000ms
  - waiting for getByTestId('my-listing-promote')

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('my-listing-promote')
Expected: "Promote ad"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 15000ms
  - waiting for getByTestId('my-listing-promote')


  290 |   async function openAdSheet(page: Page, id: string) {
  291 |     await gotoReady(page, `/my-listings/${id}`);
> 292 |     await expect(page.getByTestId("my-listing-promote")).toHaveText(
      |                                                          ^
  293 |       en["myListings.action.promote"],
  294 |       { timeout: 15000 },
  295 |     );
    at openAdSheet (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:292:58)
```

Context:

```text
          - listitem [ref=e318]:
            - generic [ref=e319]: About
          - listitem [ref=e320]:
            - generic [ref=e321]: Contact
      - navigation "Help" [ref=e322]:
        - heading "Help" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - generic [ref=e326]: Safety
      - navigation "Legal" [ref=e327]:
        - heading "Legal" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - link "Terms" [ref=e331] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e332]:
            - link "Privacy" [ref=e333] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e335]: © 2026 ethio.com — All rights reserved.
```
```

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-3 staff Days: seven days on the ad page set source staff and an end; blank on the roster is open-ended; days on the baseline are refused at the field and nothing is sent

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('listing-set-tier')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('listing-set-tier')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('listing-set-tier')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('listing-set-tier')


  554 |
  555 |     await gotoReady(page, `/admin/listings/${timed}`);
> 556 |     await expect(page.getByTestId("listing-set-tier")).toBeVisible({ timeout: 20000 });
      |                                                        ^
  557 |     await page.getByTestId("listing-set-tier").click();
  558 |     await expect(page.getByTestId("listings-tier-days-field")).toContainText(
  559 |       en["admin.listings.level.days"],
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:556:56
```

Context:

```text
          - listitem [ref=e323]:
            - generic [ref=e324]: About
          - listitem [ref=e325]:
            - generic [ref=e326]: Contact
      - navigation "Help" [ref=e327]:
        - heading "Help" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - generic [ref=e331]: Safety
      - navigation "Legal" [ref=e332]:
        - heading "Legal" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - link "Terms" [ref=e336] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e337]:
            - link "Privacy" [ref=e338] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e340]: © 2026 ethio.com — All rights reserved.
```
```

### my-listings-promote.spec.ts › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-4 the staff ad page's level line: the level, its source and its end — staff with an end, staff open-ended, the launch offer, the baseline alone

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('listing-fact-tier').locator('dd')
Expected: "Regular"
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 20000ms
  - waiting for getByTestId('listing-fact-tier').locator('dd')

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('listing-fact-tier').locator('dd')
Expected: "Regular"
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 20000ms
  - waiting for getByTestId('listing-fact-tier').locator('dd')


  623 |     const show = async (expected: string) => {
  624 |       await gotoReady(page, `/admin/listings/${ad}`);
> 625 |       await expect(line()).toHaveText(expected, { timeout: 20000 });
      |                            ^
  626 |     };
  627 |
  628 |     await show(await levelNameFor(baseline, "en"));
    at show (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-promote.spec.ts:625:28)
```

Context:

```text
          - listitem [ref=e323]:
            - generic [ref=e324]: About
          - listitem [ref=e325]:
            - generic [ref=e326]: Contact
      - navigation "Help" [ref=e327]:
        - heading "Help" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - generic [ref=e331]: Safety
      - navigation "Legal" [ref=e332]:
        - heading "Legal" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - link "Terms" [ref=e336] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e337]:
            - link "Privacy" [ref=e338] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e340]: © 2026 ethio.com — All rights reserved.
```
```

### overlays.spec.ts › OVERLAYS — their code after the first paint (DEC-259) › DLG-E4+OVE-4 a staff page's first download carries no Radix popover or dialog code (the overlay chunk); the first press on Filters opens its panel on the same button

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('country-filters')
Expected: "dialog"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('country-filters')

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('country-filters')
Expected: "dialog"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('country-filters')


  112 |     // Turn S6-3 (row 48): the panel is the popover from md, the sheet's bottom side on a phone.
  113 |     const trigger = page.getByTestId("country-filters");
> 114 |     await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
      |                           ^
  115 |     await expect(trigger).toHaveAttribute("aria-expanded", "false");
  116 |     await trigger.click();
  117 |     const panel = page.getByTestId("country-filters-panel");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/overlays.spec.ts:114:27
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### overlays.spec.ts › OVERLAYS — their code after the first paint (DEC-259) › DLG-E4+OVE-4 a staff page's first download carries no Radix popover or dialog code (the overlay chunk); the first press on Filters opens its panel on the same button

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('country-filters')
Expected: "dialog"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('country-filters')

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('country-filters')
Expected: "dialog"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('country-filters')


  112 |     // Turn S6-3 (row 48): the panel is the popover from md, the sheet's bottom side on a phone.
  113 |     const trigger = page.getByTestId("country-filters");
> 114 |     await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
      |                           ^
  115 |     await expect(trigger).toHaveAttribute("aria-expanded", "false");
  116 |     await trigger.click();
  117 |     const panel = page.getByTestId("country-filters-panel");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/overlays.spec.ts:114:27
```

Context:

```text
          - listitem [ref=e323]:
            - generic [ref=e324]: About
          - listitem [ref=e325]:
            - generic [ref=e326]: Contact
      - navigation "Help" [ref=e327]:
        - heading "Help" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - generic [ref=e331]: Safety
      - navigation "Legal" [ref=e332]:
        - heading "Legal" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - link "Terms" [ref=e336] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e337]:
            - link "Privacy" [ref=e338] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e340]: © 2026 ethio.com — All rights reserved.
```
```

### staff-gate.spec.ts › STAFF — the gate in front of every staff screen › STAFF-E1 a staff account with no verified factor meets the setup and no staff screen

- Source: `shard 1`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/staff-gate.spec.ts:39:5
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### staff-gate.spec.ts › STAFF — the gate in front of every staff screen › STAFF-E2 a staff account whose session has not used its factor is asked for its code before any staff screen draws

- Source: `shard 1`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/staff-gate.spec.ts:61:5
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### staff-gate.spec.ts › STAFF — the gate in front of every staff screen › STAFF-E1 a staff account with no verified factor meets the setup and no staff screen

- Source: `shard 1`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/staff-gate.spec.ts:39:5
```

Context:

```text
          - listitem [ref=e323]:
            - generic [ref=e324]: About
          - listitem [ref=e325]:
            - generic [ref=e326]: Contact
      - navigation "Help" [ref=e327]:
        - heading "Help" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - generic [ref=e331]: Safety
      - navigation "Legal" [ref=e332]:
        - heading "Legal" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - link "Terms" [ref=e336] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e337]:
            - link "Privacy" [ref=e338] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e340]: © 2026 ethio.com — All rights reserved.
```
```

### staff-gate.spec.ts › STAFF — the gate in front of every staff screen › STAFF-E2 a staff account whose session has not used its factor is asked for its code before any staff screen draws

- Source: `shard 1`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/staff-gate.spec.ts:61:5
```

Context:

```text
          - listitem [ref=e323]:
            - generic [ref=e324]: About
          - listitem [ref=e325]:
            - generic [ref=e326]: Contact
      - navigation "Help" [ref=e327]:
        - heading "Help" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - generic [ref=e331]: Safety
      - navigation "Legal" [ref=e332]:
        - heading "Legal" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - link "Terms" [ref=e336] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e337]:
            - link "Privacy" [ref=e338] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e340]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-4 the page Admin › Services › AI lists the seven features, and photo screening's switch says what off does

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')


  318 |     await signInJobSuperAdmin(page);
  319 |     await gotoReady(page, "/admin/ai");
> 320 |     await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
      |                                                        ^
  321 |     const cards = isCardTwin(page, TWIN_BOUNDARY);
  322 |     // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
  323 |     const surface: Locator = cards
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:320:56
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4

- Source: `shard 4`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('data-table-cards').getByTestId('ai-e2e-sv-mx37jcac-mjr4pg-actions').getByTestId('ai-actions-e2e-sv-mx37jcac-mjr4pg-edit')


  397 |         .getByTestId(cards ? `ai-${feature}-actions` : `ai-${feature}-actions-cell`)
  398 |         .getByTestId(`ai-actions-${feature}-edit`)
> 399 |         .click();
      |          ^
  400 |       const editor = page.getByTestId("ai-editor");
  401 |       await expect(editor).toBeVisible({ timeout: 20_000 });
  402 |       return editor;
    at openEditor (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:399:10)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:416:20
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-5 the spend by day: the last 30 days of the seven features, newest first; the page shows it under the table

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')


  465 |
  466 |     await gotoReady(page, "/admin/ai");
> 467 |     await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
      |                                                        ^
  468 |     const cards = isCardTwin(page, TWIN_BOUNDARY);
  469 |     // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
  470 |     const surface: Locator = cards
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:467:56
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-4 the page Admin › Services › AI lists the seven features, and photo screening's switch says what off does

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')


  318 |     await signInJobSuperAdmin(page);
  319 |     await gotoReady(page, "/admin/ai");
> 320 |     await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
      |                                                        ^
  321 |     const cards = isCardTwin(page, TWIN_BOUNDARY);
  322 |     // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
  323 |     const surface: Locator = cards
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:320:56
```

Context:

```text
          - listitem [ref=e313]:
            - generic [ref=e314]: About
          - listitem [ref=e315]:
            - generic [ref=e316]: Contact
      - navigation "Help" [ref=e317]:
        - heading "Help" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - generic [ref=e321]: Safety
      - navigation "Legal" [ref=e322]:
        - heading "Legal" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - link "Terms" [ref=e326] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e327]:
            - link "Privacy" [ref=e328] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e330]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4

- Source: `shard 4`
- Project: `desktop-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByRole('table', { name: 'Every AI feature with its switch, budget and spend this month' }).getByTestId('ai-e2e-sv-mx37siye-7sgj6y-actions-cell').getByTestId('ai-actions-e2e-sv-mx37siye-7sgj6y-edit')


  397 |         .getByTestId(cards ? `ai-${feature}-actions` : `ai-${feature}-actions-cell`)
  398 |         .getByTestId(`ai-actions-${feature}-edit`)
> 399 |         .click();
      |          ^
  400 |       const editor = page.getByTestId("ai-editor");
  401 |       await expect(editor).toBeVisible({ timeout: 20_000 });
  402 |       return editor;
    at openEditor (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:399:10)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:416:20
```

Context:

```text
          - listitem [ref=e313]:
            - generic [ref=e314]: About
          - listitem [ref=e315]:
            - generic [ref=e316]: Contact
      - navigation "Help" [ref=e317]:
        - heading "Help" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - generic [ref=e321]: Safety
      - navigation "Legal" [ref=e322]:
        - heading "Legal" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - link "Terms" [ref=e326] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e327]:
            - link "Privacy" [ref=e328] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e330]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-5 the spend by day: the last 30 days of the seven features, newest first; the page shows it under the table

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')


  465 |
  466 |     await gotoReady(page, "/admin/ai");
> 467 |     await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
      |                                                        ^
  468 |     const cards = isCardTwin(page, TWIN_BOUNDARY);
  469 |     // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
  470 |     const surface: Locator = cards
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:467:56
```

Context:

```text
          - listitem [ref=e323]:
            - generic [ref=e324]: About
          - listitem [ref=e325]:
            - generic [ref=e326]: Contact
      - navigation "Help" [ref=e327]:
        - heading "Help" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - generic [ref=e331]: Safety
      - navigation "Legal" [ref=e332]:
        - heading "Legal" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - link "Terms" [ref=e336] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e337]:
            - link "Privacy" [ref=e338] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e340]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-6 admin fixture: gated section nav, section page + breadcrumb, deep link

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-nav-cards').getByRole('link')
Expected: 10
Received: 0
Timeout:  15000ms

Call log:
  - Expect "toHaveCount" with timeout 15000ms
  - waiting for getByTestId('admin-nav-cards').getByRole('link')
    19 × locator resolved to 0 elements
       - unexpected value "0"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-nav-cards').getByRole('link')
Expected: 10
Received: 0
Timeout:  15000ms

Call log:
  - Expect "toHaveCount" with timeout 15000ms
  - waiting for getByTestId('admin-nav-cards').getByRole('link')
    19 × locator resolved to 0 elements
       - unexpected value "0"


  103 |
  104 |     const cards = page.getByTestId("admin-nav-cards").getByRole("link");
> 105 |     await expect(cards).toHaveCount(expected.length, { timeout: 15000 });
      |                         ^
  106 |     // U0d (INC-070): each card is a real link carrying BOTH the section title
  107 |     // and its description — the landing theme, not a bare list.
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-7 moderator fixture: two sections (All listings, audit), other deep links refused, admin tab still visible

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-panel-root')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('admin-panel-root')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-panel-root')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('admin-panel-root')


  208 |     await page.goto("/admin");
  209 |     await waitForHydration(page);
> 210 |     await expect(page.getByTestId("admin-panel-root")).toBeVisible({ timeout: 15000 });
      |                                                        ^
  211 |     await expect(page.getByTestId("admin-no-sections")).toHaveCount(0);
  212 |
  213 |     // Exactly TWO cards: All listings and Audit & Security.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:210:56
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-4 admin TAB from marketplace navigates to /admin (INC-071)

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin$/
Received string:  "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    14 × unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"

--- further error 1 ---
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin$/
Received string:  "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    14 × unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"


  265 |     // used to render here is deleted.
  266 |     await openPanel(page, "admin");
> 267 |     await expect(page).toHaveURL(/\/admin$/);
      |                        ^
  268 |     await expect(page.getByTestId("admin-landing")).toBeVisible({ timeout: 15000 });
  269 |     await expect(page.getByTestId("admin-nav-cards")).toBeVisible();
  270 |     await expect(page.getByText(en["shell.placeholderTitle"], { exact: true })).toHaveCount(0);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:267:24
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-8 regular user: /admin still redirects home

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:277:5
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-5 the Categories group carries its sub-items, expands on a sub-route and gates each one

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-categories')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('admin-section-categories')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-categories')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('admin-section-categories')


  309 |     await page.goto(visible[0]!.path);
  310 |     await waitForHydration(page);
> 311 |     await expect(page.getByTestId(`admin-section-${visible[0]!.id}`)).toBeVisible({
      |                                                                       ^
  312 |       timeout: 15000,
  313 |     });
  314 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:311:71
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › IN-1 sub-items indent when open and share one folded icon column

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-categories')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('admin-section-categories')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-categories')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('admin-section-categories')


  424 |     await signInStaff(page, staff);
  425 |     await gotoReady(page, section.path);
> 426 |     await expect(page.getByTestId(`admin-section-${section.id}`)).toBeVisible();
      |                                                                   ^
  427 |     const iconBox = async (scope: import("@playwright/test").Locator, id: string) => {
  428 |       const icon = scope.getByTestId(id).locator("svg").nth(0);
  429 |       await expect(icon).toBeVisible();
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:426:67
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-6 admin fixture: gated section nav, section page + breadcrumb, deep link

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-nav-cards').getByRole('link')
Expected: 10
Received: 0
Timeout:  15000ms

Call log:
  - Expect "toHaveCount" with timeout 15000ms
  - waiting for getByTestId('admin-nav-cards').getByRole('link')
    19 × locator resolved to 0 elements
       - unexpected value "0"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-nav-cards').getByRole('link')
Expected: 10
Received: 0
Timeout:  15000ms

Call log:
  - Expect "toHaveCount" with timeout 15000ms
  - waiting for getByTestId('admin-nav-cards').getByRole('link')
    19 × locator resolved to 0 elements
       - unexpected value "0"


  103 |
  104 |     const cards = page.getByTestId("admin-nav-cards").getByRole("link");
> 105 |     await expect(cards).toHaveCount(expected.length, { timeout: 15000 });
      |                         ^
  106 |     // U0d (INC-070): each card is a real link carrying BOTH the section title
  107 |     // and its description — the landing theme, not a bare list.
```

Context:

```text
          - listitem [ref=e313]:
            - generic [ref=e314]: About
          - listitem [ref=e315]:
            - generic [ref=e316]: Contact
      - navigation "Help" [ref=e317]:
        - heading "Help" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - generic [ref=e321]: Safety
      - navigation "Legal" [ref=e322]:
        - heading "Legal" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - link "Terms" [ref=e326] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e327]:
            - link "Privacy" [ref=e328] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e330]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-7 moderator fixture: two sections (All listings, audit), other deep links refused, admin tab still visible

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-panel-root')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('admin-panel-root')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-panel-root')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('admin-panel-root')


  208 |     await page.goto("/admin");
  209 |     await waitForHydration(page);
> 210 |     await expect(page.getByTestId("admin-panel-root")).toBeVisible({ timeout: 15000 });
      |                                                        ^
  211 |     await expect(page.getByTestId("admin-no-sections")).toHaveCount(0);
  212 |
  213 |     // Exactly TWO cards: All listings and Audit & Security.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:210:56
```

Context:

```text
          - listitem [ref=e313]:
            - generic [ref=e314]: About
          - listitem [ref=e315]:
            - generic [ref=e316]: Contact
      - navigation "Help" [ref=e317]:
        - heading "Help" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - generic [ref=e321]: Safety
      - navigation "Legal" [ref=e322]:
        - heading "Legal" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - link "Terms" [ref=e326] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e327]:
            - link "Privacy" [ref=e328] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e330]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-4 admin TAB from marketplace navigates to /admin (INC-071)

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin$/
Received string:  "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    14 × unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"

--- further error 1 ---
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/admin$/
Received string:  "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    14 × unexpected value "http://127.0.0.1:4173/legal/accept?next=%2Fadmin"


  265 |     // used to render here is deleted.
  266 |     await openPanel(page, "admin");
> 267 |     await expect(page).toHaveURL(/\/admin$/);
      |                        ^
  268 |     await expect(page.getByTestId("admin-landing")).toBeVisible({ timeout: 15000 });
  269 |     await expect(page.getByTestId("admin-nav-cards")).toBeVisible();
  270 |     await expect(page.getByText(en["shell.placeholderTitle"], { exact: true })).toHaveCount(0);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:267:24
```

Context:

```text
          - listitem [ref=e323]:
            - generic [ref=e324]: About
          - listitem [ref=e325]:
            - generic [ref=e326]: Contact
      - navigation "Help" [ref=e327]:
        - heading "Help" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - generic [ref=e331]: Safety
      - navigation "Legal" [ref=e332]:
        - heading "Legal" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - link "Terms" [ref=e336] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e337]:
            - link "Privacy" [ref=e338] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e340]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-8 regular user: /admin still redirects home

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:277:5
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › A-5 the Categories group carries its sub-items, expands on a sub-route and gates each one

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-categories')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('admin-section-categories')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-categories')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByTestId('admin-section-categories')


  309 |     await page.goto(visible[0]!.path);
  310 |     await waitForHydration(page);
> 311 |     await expect(page.getByTestId(`admin-section-${visible[0]!.id}`)).toBeVisible({
      |                                                                       ^
  312 |       timeout: 15000,
  313 |     });
  314 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:311:71
```

Context:

```text
          - listitem [ref=e313]:
            - generic [ref=e314]: About
          - listitem [ref=e315]:
            - generic [ref=e316]: Contact
      - navigation "Help" [ref=e317]:
        - heading "Help" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - generic [ref=e321]: Safety
      - navigation "Legal" [ref=e322]:
        - heading "Legal" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - link "Terms" [ref=e326] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e327]:
            - link "Privacy" [ref=e328] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e330]: © 2026 ethio.com — All rights reserved.
```
```

### admin-shell.spec.ts › Admin shell (U0) › IN-1 sub-items indent when open and share one folded icon column

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-categories')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('admin-section-categories')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-categories')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('admin-section-categories')


  424 |     await signInStaff(page, staff);
  425 |     await gotoReady(page, section.path);
> 426 |     await expect(page.getByTestId(`admin-section-${section.id}`)).toBeVisible();
      |                                                                   ^
  427 |     const iconBox = async (scope: import("@playwright/test").Locator, id: string) => {
  428 |       const icon = scope.getByTestId(id).locator("svg").nth(0);
  429 |       await expect(icon).toBeVisible();
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-shell.spec.ts:426:67
```

Context:

```text
          - listitem [ref=e313]:
            - generic [ref=e314]: About
          - listitem [ref=e315]:
            - generic [ref=e316]: Contact
      - navigation "Help" [ref=e317]:
        - heading "Help" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - generic [ref=e321]: Safety
      - navigation "Legal" [ref=e322]:
        - heading "Legal" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - link "Terms" [ref=e326] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e327]:
            - link "Privacy" [ref=e328] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e330]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-50 /admin/categories as staff: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:65 stale allowance: read /admin/categories rest countries GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:65 stale allowance: read /admin/categories rest countries GET",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:65 stale allowance: read /admin/categories rest countries GET

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:65 stale allowance: read /admin/categories rest countries GET",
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
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-catalog.spec.ts › FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) › FCR-51 /admin/attributes as staff: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: failure-crawl-allowlist.txt:63 stale allowance: read /admin/attributes rpc admin_list_categories

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:63 stale allowance: read /admin/attributes rpc admin_list_categories",
+ ]
--- further error 1 ---
Error: failure-crawl-allowlist.txt:63 stale allowance: read /admin/attributes rpc admin_list_categories

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "failure-crawl-allowlist.txt:63 stale allowance: read /admin/attributes rpc admin_list_categories",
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
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-member-public.spec.ts › FAILURE CRAWL — public pages, signed in (DEC-459 c) › FCR-20 / as member: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "/legal/accept"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "/legal/accept"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate

   at helpers/failure-crawl.ts:244

  242 |     window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
  243 |   }, path);
> 244 |   await expect.poll(() => new URL(page.url()).pathname).not.toBe(from);
      |   ^
  245 | }
  246 |
  247 | export type CrawlResult = { problems: string[]; reads: string[]; loads: number; ms: number };
    at clientNavigate (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:244:3)
    at crawlOne (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:313:7)
    at crawlPage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:275:12)
    at Object.run (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl-tests.ts:39:22)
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

### failure-crawl-member-public.spec.ts › FAILURE CRAWL — public pages, signed in (DEC-459 c) › FCR-21 /$name as member: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "/legal/accept"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "/legal/accept"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate

   at helpers/failure-crawl.ts:244

  242 |     window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
  243 |   }, path);
> 244 |   await expect.poll(() => new URL(page.url()).pathname).not.toBe(from);
      |   ^
  245 | }
  246 |
  247 | export type CrawlResult = { problems: string[]; reads: string[]; loads: number; ms: number };
    at clientNavigate (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:244:3)
    at crawlOne (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:313:7)
    at crawlPage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:275:12)
    at Object.run (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl-tests.ts:39:22)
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

### failure-crawl-member-public.spec.ts › FAILURE CRAWL — public pages, signed in (DEC-459 c) › FCR-22 /c/$slug as member: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "/legal/accept"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "/legal/accept"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate

   at helpers/failure-crawl.ts:244

  242 |     window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
  243 |   }, path);
> 244 |   await expect.poll(() => new URL(page.url()).pathname).not.toBe(from);
      |   ^
  245 | }
  246 |
  247 | export type CrawlResult = { problems: string[]; reads: string[]; loads: number; ms: number };
    at clientNavigate (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:244:3)
    at crawlOne (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:313:7)
    at crawlPage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:275:12)
    at Object.run (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl-tests.ts:39:22)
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

### failure-crawl-member-public.spec.ts › FAILURE CRAWL — public pages, signed in (DEC-459 c) › FCR-23 /l/$slug as member: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "/legal/accept"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "/legal/accept"

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate

   at helpers/failure-crawl.ts:244

  242 |     window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
  243 |   }, path);
> 244 |   await expect.poll(() => new URL(page.url()).pathname).not.toBe(from);
      |   ^
  245 | }
  246 |
  247 | export type CrawlResult = { problems: string[]; reads: string[]; loads: number; ms: number };
    at clientNavigate (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:244:3)
    at crawlOne (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:313:7)
    at crawlPage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl.ts:275:12)
    at Object.run (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/failure-crawl-tests.ts:39:22)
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

### sage-bands.spec.ts › Sage bands at 360, light › SGB-1 content bands share Sage; panel header belongs to rail (360, light)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:75:9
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

### sage-bands.spec.ts › Sage bands at 360, light › SGB-4 adjacent bands meet with one groove and one last-row drop (360, light)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:132:9
```

Context:

```text
          - listitem [ref=e246]:
            - generic [ref=e247]: About
          - listitem [ref=e248]:
            - generic [ref=e249]: Contact
      - navigation "Help" [ref=e250]:
        - heading "Help" [level=2] [ref=e251]
        - list [ref=e252]:
          - listitem [ref=e253]:
            - generic [ref=e254]: Safety
      - navigation "Legal" [ref=e255]:
        - heading "Legal" [level=2] [ref=e256]
        - list [ref=e257]:
          - listitem [ref=e258]:
            - link "Terms" [ref=e259] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e260]:
            - link "Privacy" [ref=e261] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e263]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 360, light › SGB-5 current tab and crumb share the location raised segment (360, light)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:182:9
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 360, dark › SGB-1 content bands share Sage; panel header belongs to rail (360, dark)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:75:9
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 360, dark › SGB-4 adjacent bands meet with one groove and one last-row drop (360, dark)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:132:9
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

### sage-bands.spec.ts › Sage bands at 360, dark › SGB-5 current tab and crumb share the location raised segment (360, dark)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:182:9
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 390, light › SGB-1 content bands share Sage; panel header belongs to rail (390, light)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:75:9
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 390, light › SGB-4 adjacent bands meet with one groove and one last-row drop (390, light)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:132:9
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

### sage-bands.spec.ts › Sage bands at 390, light › SGB-5 current tab and crumb share the location raised segment (390, light)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:182:9
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 390, dark › SGB-1 content bands share Sage; panel header belongs to rail (390, dark)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:75:9
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 390, dark › SGB-4 adjacent bands meet with one groove and one last-row drop (390, dark)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:132:9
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

### sage-bands.spec.ts › Sage bands at 390, dark › SGB-5 current tab and crumb share the location raised segment (390, dark)

- Source: `shard 4`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:182:9
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 834, light › SGB-1 content bands share Sage; panel header belongs to rail (834, light)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:75:9
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 834, light › SGB-4 adjacent bands meet with one groove and one last-row drop (834, light)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:132:9
```

Context:

```text
          - listitem [ref=e328]:
            - generic [ref=e329]: About
          - listitem [ref=e330]:
            - generic [ref=e331]: Contact
      - navigation "Help" [ref=e332]:
        - heading "Help" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - generic [ref=e336]: Safety
      - navigation "Legal" [ref=e337]:
        - heading "Legal" [level=2] [ref=e338]
        - list [ref=e339]:
          - listitem [ref=e340]:
            - link "Terms" [ref=e341] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e342]:
            - link "Privacy" [ref=e343] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e345]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 834, light › SGB-5 current tab and crumb share the location raised segment (834, light)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:182:9
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 834, dark › SGB-1 content bands share Sage; panel header belongs to rail (834, dark)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:75:9
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 834, dark › SGB-4 adjacent bands meet with one groove and one last-row drop (834, dark)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:132:9
```

Context:

```text
          - listitem [ref=e318]:
            - generic [ref=e319]: About
          - listitem [ref=e320]:
            - generic [ref=e321]: Contact
      - navigation "Help" [ref=e322]:
        - heading "Help" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - generic [ref=e326]: Safety
      - navigation "Legal" [ref=e327]:
        - heading "Legal" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - link "Terms" [ref=e331] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e332]:
            - link "Privacy" [ref=e333] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e335]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 834, dark › SGB-5 current tab and crumb share the location raised segment (834, dark)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:182:9
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 1440, light › SGB-1 content bands share Sage; panel header belongs to rail (1440, light)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:75:9
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 1440, light › SGB-4 adjacent bands meet with one groove and one last-row drop (1440, light)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:132:9
```

Context:

```text
          - listitem [ref=e318]:
            - generic [ref=e319]: About
          - listitem [ref=e320]:
            - generic [ref=e321]: Contact
      - navigation "Help" [ref=e322]:
        - heading "Help" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - generic [ref=e326]: Safety
      - navigation "Legal" [ref=e327]:
        - heading "Legal" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - link "Terms" [ref=e331] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e332]:
            - link "Privacy" [ref=e333] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e335]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 1440, light › SGB-5 current tab and crumb share the location raised segment (1440, light)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:182:9
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 1440, dark › SGB-1 content bands share Sage; panel header belongs to rail (1440, dark)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:75:9
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 1440, dark › SGB-4 adjacent bands meet with one groove and one last-row drop (1440, dark)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:132:9
```

Context:

```text
          - listitem [ref=e318]:
            - generic [ref=e319]: About
          - listitem [ref=e320]:
            - generic [ref=e321]: Contact
      - navigation "Help" [ref=e322]:
        - heading "Help" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - generic [ref=e326]: Safety
      - navigation "Legal" [ref=e327]:
        - heading "Legal" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - link "Terms" [ref=e331] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e332]:
            - link "Privacy" [ref=e333] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e335]: © 2026 ethio.com — All rights reserved.
```
```

### sage-bands.spec.ts › Sage bands at 1440, dark › SGB-5 current tab and crumb share the location raised segment (1440, dark)

- Source: `shard 4`
- Project: `desktop-1280`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-bands.spec.ts:182:9
```

Context:

```text
          - listitem [ref=e308]:
            - generic [ref=e309]: About
          - listitem [ref=e310]:
            - generic [ref=e311]: Contact
      - navigation "Help" [ref=e312]:
        - heading "Help" [level=2] [ref=e313]
        - list [ref=e314]:
          - listitem [ref=e315]:
            - generic [ref=e316]: Safety
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
```
```

### supabase-door.spec.ts › THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) › SBE-3 signed in: a listings page draws each card once and keeps the server's (DEC-266, INC-913)

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: the browser kept the card the server drew

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
--- further error 1 ---
Error: the browser kept the card the server drew

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false

  178 |     });
  179 |     expect(seen.most, "the page never held two copies of the card").toBe(1);
> 180 |     expect(seen.kept, "the browser kept the card the server drew").toBe(true);
      |                                                                    ^
  181 |   });
  182 |
  183 |   test("SBE-4 signed out, the client's download fails: the sign-in form says so and its button works again (INC-915)", async ({
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/supabase-door.spec.ts:180:68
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

### supabase-door.spec.ts › THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) › SBE-3 signed in: a listings page draws each card once and keeps the server's (DEC-266, INC-913)

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeAttached() failed

Locator: locator('[data-testid="feed-container"][data-ready="1"]')
Expected: attached
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeAttached" with timeout 10000ms
  - waiting for locator('[data-testid="feed-container"][data-ready="1"]')

--- further error 1 ---
Error: expect(locator).toBeAttached() failed

Locator: locator('[data-testid="feed-container"][data-ready="1"]')
Expected: attached
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeAttached" with timeout 10000ms
  - waiting for locator('[data-testid="feed-container"][data-ready="1"]')


  164 |     await signInViaSession(page, visitor.email, visitor.password);
  165 |     await gotoReady(page, `/c/${seller.leafSlug}`);
> 166 |     await expect(page.locator('[data-testid="feed-container"][data-ready="1"]')).toBeAttached();
      |                                                                                  ^
  167 |     await expect(page.getByTestId("listing-card")).toHaveCount(1);
  168 |     await expect(signedInMarker(page)).toBeVisible({ timeout: 15000 });
  169 |     const seen = await page.evaluate(() => {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/supabase-door.spec.ts:166:82
```

Context:

```text
          - listitem [ref=e318]:
            - generic [ref=e319]: About
          - listitem [ref=e320]:
            - generic [ref=e321]: Contact
      - navigation "Help" [ref=e322]:
        - heading "Help" [level=2] [ref=e323]
        - list [ref=e324]:
          - listitem [ref=e325]:
            - generic [ref=e326]: Safety
      - navigation "Legal" [ref=e327]:
        - heading "Legal" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - link "Terms" [ref=e331] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e332]:
            - link "Privacy" [ref=e333] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e335]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-4 the page Admin › Services › AI lists the seven features, and photo screening's switch says what off does

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')


  318 |     await signInJobSuperAdmin(page);
  319 |     await gotoReady(page, "/admin/ai");
> 320 |     await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
      |                                                        ^
  321 |     const cards = isCardTwin(page, TWIN_BOUNDARY);
  322 |     // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
  323 |     const surface: Locator = cards
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:320:56
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4

- Source: `repeat`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('data-table-cards').getByTestId('ai-e2e-sv-mx37jfpx-ayxem0-actions').getByTestId('ai-actions-e2e-sv-mx37jfpx-ayxem0-edit')


  397 |         .getByTestId(cards ? `ai-${feature}-actions` : `ai-${feature}-actions-cell`)
  398 |         .getByTestId(`ai-actions-${feature}-edit`)
> 399 |         .click();
      |          ^
  400 |       const editor = page.getByTestId("ai-editor");
  401 |       await expect(editor).toBeVisible({ timeout: 20_000 });
  402 |       return editor;
    at openEditor (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:399:10)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:416:20
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-5 the spend by day: the last 30 days of the seven features, newest first; the page shows it under the table

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')


  465 |
  466 |     await gotoReady(page, "/admin/ai");
> 467 |     await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
      |                                                        ^
  468 |     const cards = isCardTwin(page, TWIN_BOUNDARY);
  469 |     // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
  470 |     const surface: Locator = cards
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:467:56
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-4 the page Admin › Services › AI lists the seven features, and photo screening's switch says what off does

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')


  318 |     await signInJobSuperAdmin(page);
  319 |     await gotoReady(page, "/admin/ai");
> 320 |     await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
      |                                                        ^
  321 |     const cards = isCardTwin(page, TWIN_BOUNDARY);
  322 |     // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
  323 |     const surface: Locator = cards
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:320:56
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4

- Source: `repeat`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('data-table-cards').getByTestId('ai-e2e-sv-mx37x60q-5lni2y-actions').getByTestId('ai-actions-e2e-sv-mx37x60q-5lni2y-edit')


  397 |         .getByTestId(cards ? `ai-${feature}-actions` : `ai-${feature}-actions-cell`)
  398 |         .getByTestId(`ai-actions-${feature}-edit`)
> 399 |         .click();
      |          ^
  400 |       const editor = page.getByTestId("ai-editor");
  401 |       await expect(editor).toBeVisible({ timeout: 20_000 });
  402 |       return editor;
    at openEditor (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:399:10)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:416:20
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### admin-services.spec.ts › ADMIN › SERVICES — the AI switches and meter (D158) › SV-5 the spend by day: the last 30 days of the seven features, newest first; the page shows it under the table

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-ai')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByTestId('admin-section-ai')


  465 |
  466 |     await gotoReady(page, "/admin/ai");
> 467 |     await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
      |                                                        ^
  468 |     const cards = isCardTwin(page, TWIN_BOUNDARY);
  469 |     // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
  470 |     const surface: Locator = cards
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:467:56
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E1 device am, account en: signing in switches to en; the cookie and an open tab follow

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:117:5
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E2 an account with no language takes the device's

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:140:5
```

Context:

```text
          - listitem [ref=e238]:
            - generic [ref=e239]: ስለ እኛ
          - listitem [ref=e240]:
            - generic [ref=e241]: ያግኙን
      - navigation "እገዛ" [ref=e242]:
        - heading "እገዛ" [level=2] [ref=e243]
        - list [ref=e244]:
          - listitem [ref=e245]:
            - generic [ref=e246]: ደህንነት
      - navigation "ሕጋዊ" [ref=e247]:
        - heading "ሕጋዊ" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - link "ውሎች" [ref=e251] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e252]:
            - link "ግላዊነት" [ref=e253] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e255]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E4 an unpublished account language is ignored and kept

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:162:5
```

Context:

```text
          - listitem [ref=e238]:
            - generic [ref=e239]: ስለ እኛ
          - listitem [ref=e240]:
            - generic [ref=e241]: ያግኙን
      - navigation "እገዛ" [ref=e242]:
        - heading "እገዛ" [level=2] [ref=e243]
        - list [ref=e244]:
          - listitem [ref=e245]:
            - generic [ref=e246]: ደህንነት
      - navigation "ሕጋዊ" [ref=e247]:
        - heading "ሕጋዊ" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - link "ውሎች" [ref=e251] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e252]:
            - link "ግላዊነት" [ref=e253] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e255]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E5 sign-out keeps the current language

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:174:5
```

Context:

```text
          - listitem [ref=e238]:
            - generic [ref=e239]: ስለ እኛ
          - listitem [ref=e240]:
            - generic [ref=e241]: ያግኙን
      - navigation "እገዛ" [ref=e242]:
        - heading "እገዛ" [level=2] [ref=e243]
        - list [ref=e244]:
          - listitem [ref=e245]:
            - generic [ref=e246]: ደህንነት
      - navigation "ሕጋዊ" [ref=e247]:
        - heading "ሕጋዊ" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - link "ውሎች" [ref=e251] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e252]:
            - link "ግላዊነት" [ref=e253] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e255]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E6 impersonation leaves the staff member's own language as it was, at start and at end

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at mintPrivateSuperAdmin (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:911:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:186:39
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E1 device am, account en: signing in switches to en; the cookie and an open tab follow

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:117:5
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E2 an account with no language takes the device's

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:140:5
```

Context:

```text
          - listitem [ref=e238]:
            - generic [ref=e239]: ስለ እኛ
          - listitem [ref=e240]:
            - generic [ref=e241]: ያግኙን
      - navigation "እገዛ" [ref=e242]:
        - heading "እገዛ" [level=2] [ref=e243]
        - list [ref=e244]:
          - listitem [ref=e245]:
            - generic [ref=e246]: ደህንነት
      - navigation "ሕጋዊ" [ref=e247]:
        - heading "ሕጋዊ" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - link "ውሎች" [ref=e251] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e252]:
            - link "ግላዊነት" [ref=e253] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e255]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E4 an unpublished account language is ignored and kept

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:162:5
```

Context:

```text
          - listitem [ref=e238]:
            - generic [ref=e239]: ስለ እኛ
          - listitem [ref=e240]:
            - generic [ref=e241]: ያግኙን
      - navigation "እገዛ" [ref=e242]:
        - heading "እገዛ" [level=2] [ref=e243]
        - list [ref=e244]:
          - listitem [ref=e245]:
            - generic [ref=e246]: ደህንነት
      - navigation "ሕጋዊ" [ref=e247]:
        - heading "ሕጋዊ" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - link "ውሎች" [ref=e251] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e252]:
            - link "ግላዊነት" [ref=e253] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e255]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E5 sign-out keeps the current language

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:174:5
```

Context:

```text
          - listitem [ref=e238]:
            - generic [ref=e239]: ስለ እኛ
          - listitem [ref=e240]:
            - generic [ref=e241]: ያግኙን
      - navigation "እገዛ" [ref=e242]:
        - heading "እገዛ" [level=2] [ref=e243]
        - list [ref=e244]:
          - listitem [ref=e245]:
            - generic [ref=e246]: ደህንነት
      - navigation "ሕጋዊ" [ref=e247]:
        - heading "ሕጋዊ" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - link "ውሎች" [ref=e251] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e252]:
            - link "ግላዊነት" [ref=e253] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e255]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
```
```

### i18n-sign-in-language.spec.ts › D239 — the account's language at sign-in › D239-E6 impersonation leaves the staff member's own language as it was, at start and at end

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at mintPrivateSuperAdmin (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:911:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/i18n-sign-in-language.spec.ts:186:39
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:93:7
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-2 gate: wrong code refused, correct code lets the action through

- Source: `repeat`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('deactivate-reason')


  116 |       await gotoReady(page, `/admin/users/${target.id}`);
  117 |       await staleStepUpOnClient(page);
> 118 |       await page.getByTestId("deactivate-reason").fill("MF-2 proof");
      |                                                   ^
  119 |       await page.getByTestId("deactivate-user").click();
  120 |
  121 |       const modal = page.getByTestId("step-up-modal");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:118:51
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-3 no factor: the staff screen explains the setup and the RPC is never called

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:151:5
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-8 the gate's dialog is not in the page's first download; the first step-up fetches it and draws it on the top layer

- Source: `repeat`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('deactivate-reason')


  185 |     await gotoReady(page, `/admin/users/${target.id}`);
  186 |     await staleStepUpOnClient(page);
> 187 |     await page.getByTestId("deactivate-reason").fill("MF-8 proof");
      |                                                 ^
  188 |     expect(await asked()).toEqual({ preloaded: [], fetched: [] });
  189 |     await page.getByTestId("deactivate-user").click();
  190 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:187:49
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-4 server: permission first, then step-up — the RPC refuses regardless of UI

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:206:5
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

### mfa-stepup.spec.ts › U1f step-up authentication › MF-5 unenroll requires a fresh verification

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:238:7
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:93:7
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-2 gate: wrong code refused, correct code lets the action through

- Source: `repeat`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('deactivate-reason')


  116 |       await gotoReady(page, `/admin/users/${target.id}`);
  117 |       await staleStepUpOnClient(page);
> 118 |       await page.getByTestId("deactivate-reason").fill("MF-2 proof");
      |                                                   ^
  119 |       await page.getByTestId("deactivate-user").click();
  120 |
  121 |       const modal = page.getByTestId("step-up-modal");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:118:51
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-3 no factor: the staff screen explains the setup and the RPC is never called

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:151:5
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-8 the gate's dialog is not in the page's first download; the first step-up fetches it and draws it on the top layer

- Source: `repeat`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('deactivate-reason')


  185 |     await gotoReady(page, `/admin/users/${target.id}`);
  186 |     await staleStepUpOnClient(page);
> 187 |     await page.getByTestId("deactivate-reason").fill("MF-8 proof");
      |                                                 ^
  188 |     expect(await asked()).toEqual({ preloaded: [], fetched: [] });
  189 |     await page.getByTestId("deactivate-user").click();
  190 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:187:49
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f step-up authentication › MF-4 server: permission first, then step-up — the RPC refuses regardless of UI

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:206:5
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

### mfa-stepup.spec.ts › U1f step-up authentication › MF-5 unenroll requires a fresh verification

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:238:7
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f-4 step-up freshness › MF-6 unenrolling the only factor drops the stepped-up state

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:276:7
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f-4 step-up freshness › MF-7 a verification older than the window re-prompts

- Source: `repeat`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('deactivate-reason')


  316 |
  317 |       await gotoReady(page, `/admin/users/${target.id}`);
> 318 |       await page.getByTestId("deactivate-reason").fill("MF-7 proof");
      |                                                   ^
  319 |       await page.getByTestId("deactivate-user").click();
  320 |
  321 |       const modal = page.getByTestId("step-up-modal");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:318:51
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › U1f-4 step-up freshness › MF-6 unenrolling the only factor drops the stepped-up state

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:276:7
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › FIX-SCAN-1 step-up abort › MF-7b cancelling the prompt releases the caller and writes nothing

- Source: `repeat`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('edit-display-name')


  360 |       await gotoReady(page, `/admin/users/${target.id}`);
  361 |       await staleStepUpOnClient(page);
> 362 |       await page.getByTestId("edit-display-name").fill("MF-7b never written");
      |                                                   ^
  363 |       await page.getByTestId("edit-save").click();
  364 |
  365 |       const modal = page.getByTestId("step-up-modal");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:362:51
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › FIX-SCAN-1 step-up abort › MF-7c a no-factor identity meets the setup, and nothing is written

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:389:7
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › INC-1234 one step-up, one prompt › MF-9 one code covers a category's creation and its picture step

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at mintPrivateSuperAdmin (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:911:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:443:32
```

Context:

```text
          - listitem [ref=e236]:
            - generic [ref=e237]: About
          - listitem [ref=e238]:
            - generic [ref=e239]: Contact
      - navigation "Help" [ref=e240]:
        - heading "Help" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - generic [ref=e244]: Safety
      - navigation "Legal" [ref=e245]:
        - heading "Legal" [level=2] [ref=e246]
        - list [ref=e247]:
          - listitem [ref=e248]:
            - link "Terms" [ref=e249] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e250]:
            - link "Privacy" [ref=e251] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e253]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › INC-1147 a two-factor setup that survives a reload › MF-10 a reload mid-setup offers the setup back, and Start again begins a new one that confirms

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:501:7
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### mfa-stepup.spec.ts › INC-1147 a two-factor setup that survives a reload › MF-11 a setup that a newer start replaced says so, and the newer one still confirms

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at switchUser (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:707:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:528:7
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

### one-line-slots.spec.ts › OLS-2 a signed-in bar shows the short seller label whole

- Source: `repeat`
- Project: `mobile-360`

```text
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================
--- further error 1 ---
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "http://127.0.0.1:4173/legal/accept?next=%2F"
============================================================

   at helpers/ui.ts:604

  602 |
  603 |   // 1. The route the auth screen navigates to on password success.
> 604 |   await page.waitForURL(/\/$/, { timeout: 15000 });
      |              ^
  605 |   // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  606 |   //    the authenticated branch of app-header (stable testid, no hover/open
  607 |   //    prerequisite), unlike the signed-out "Sign in" link whose absence is
    at signIn (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:604:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/one-line-slots.spec.ts:82:3
```

Context:

```text
          - listitem [ref=e230]:
            - generic [ref=e231]: About
          - listitem [ref=e232]:
            - generic [ref=e233]: Contact
      - navigation "Help" [ref=e234]:
        - heading "Help" [level=2] [ref=e235]
        - list [ref=e236]:
          - listitem [ref=e237]:
            - generic [ref=e238]: Safety
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1078s for the test suite to run
(no place given)
```

```text
Timed out waiting 1078s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

32 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions wrongFile` (quiet) | 3 | shard 10, shard 16 |
| `categories badHeader` (quiet) | 2 | shard 15, shard 16 |
| `categories wrongFile` (quiet) | 2 | shard 15, shard 16 |
| `definitions badHeader` (quiet) | 2 | shard 10, shard 16 |
| `categories file too large` (quiet) | 1 | shard 16 |
| `categories nulByte` (quiet) | 1 | shard 16 |
| `categories unknownColumn` (quiet) | 1 | shard 16 |
| `countries badHeader` (quiet) | 1 | shard 16 |
| `countries nulByte` (quiet) | 1 | shard 16 |
| `countries tooManyRows` (quiet) | 1 | shard 16 |
| `countries unknownColumn` (quiet) | 1 | shard 16 |
| `countries wrongFile` (quiet) | 1 | shard 16 |
| `definitions nulByte` (quiet) | 1 | shard 16 |
| `definitions tooManyRows` (quiet) | 1 | shard 16 |
| `definitions unknownColumn` (quiet) | 1 | shard 16 |
| `links unknownColumn` (quiet) | 1 | shard 16 |
| `locations badHeader` (quiet) | 1 | shard 16 |
| `locations file too large` (quiet) | 1 | shard 16 |
| `locations nulByte` (quiet) | 1 | shard 16 |
| `locations unknownColumn` (quiet) | 1 | shard 16 |
| `locations wrongFile` (quiet) | 1 | shard 16 |
| `strings badHeader` (quiet) | 1 | shard 16 |
| `strings emptyFile` (quiet) | 1 | shard 16 |
| `strings nulByte` (quiet) | 1 | shard 16 |
| `strings tooManyRows` (quiet) | 1 | shard 16 |
| `strings unknownColumn` (quiet) | 1 | shard 16 |
| `strings wrongFile` (quiet) | 1 | shard 16 |

Quiet (allowlisted): definitions wrongFile ×3 · categories badHeader ×2 · categories wrongFile ×2 · definitions badHeader ×2 · categories file too large ×1 · categories nulByte ×1 · categories unknownColumn ×1 · countries badHeader ×1 · countries nulByte ×1 · countries tooManyRows ×1 · countries unknownColumn ×1 · countries wrongFile ×1 · definitions nulByte ×1 · definitions tooManyRows ×1 · definitions unknownColumn ×1 · links unknownColumn ×1 · locations badHeader ×1 · locations file too large ×1 · locations nulByte ×1 · locations unknownColumn ×1 · locations wrongFile ×1 · strings badHeader ×1 · strings emptyFile ×1 · strings nulByte ×1 · strings tooManyRows ×1 · strings unknownColumn ×1 · strings wrongFile ×1

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

5 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: email, shard 1, shard 4, repeat · unavailable: smoke, webkit, shard 2, shard 3, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| email | 2026-11-30T11:50:53.653Z | 0.3 min |
| shard 1 | 2026-11-30T11:51:25.419Z | 14.3 min |
| shard 4 | 2026-11-30T11:50:33.270Z | 21.4 min |
| repeat | 2026-11-30T11:50:59.596Z | 18.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `sage-bands.spec.ts` | 76 | 14.9 min | shard 4 |
| `admin-services.spec.ts` | 36 | 10.6 min | shard 4, repeat |
| `mfa-stepup.spec.ts` | 56 | 9.9 min | repeat |
| `my-listings-promote.spec.ts` | 10 | 6.7 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 6.2 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 24 | 5.9 min | shard 1 |
| `dialogs.spec.ts` | 24 | 4.3 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 4.0 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.9 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 24 | 2.9 min | repeat |
| `staff-gate.spec.ts` | 6 | 2.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 2.1 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 1.0 min | shard 4 |
| `overlays.spec.ts` | 8 | 1.0 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.6 min | shard 1 |
| `one-line-slots.spec.ts` | 20 | 0.6 min | repeat |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `i18n-bundle.spec.ts` | 4 | 0.0 min | repeat |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `admin-services.spec.ts` › SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4 | mobile-360 | 120.3 s |
| `admin-services.spec.ts` › SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4 | desktop-1280 | 120.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 104.3 s |
| `admin-errors.spec.ts` › ERB-1 a staff member sees the seeded group, a 1-day window leaves out a three-day-old report, the group opens, and Back keeps the window and kind | desktop-1280 | 70.2 s |
| `dialogs.spec.ts` › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected | mobile-360 | 68.7 s |
| `admin-errors.spec.ts` › ERB-1 a staff member sees the seeded group, a 1-day window leaves out a three-day-old report, the group opens, and Back keeps the window and kind | mobile-360 | 68.5 s |
| `dialogs.spec.ts` › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected | desktop-1280 | 67.9 s |
| `mfa-stepup.spec.ts` › MF-2 gate: wrong code refused, correct code lets the action through | mobile-360 | 60.2 s |
| `mfa-stepup.spec.ts` › MF-2 gate: wrong code refused, correct code lets the action through | mobile-360 | 60.2 s |
| `admin-services.spec.ts` › SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4 | mobile-360 | 60.1 s |
| `mfa-stepup.spec.ts` › MF-8 the gate's dialog is not in the page's first download; the first step-up fetches it and draws it on the top layer | mobile-360 | 60.1 s |
| `mfa-stepup.spec.ts` › MF-8 the gate's dialog is not in the page's first download; the first step-up fetches it and draws it on the top layer | mobile-360 | 60.1 s |
| `mfa-stepup.spec.ts` › MF-7b cancelling the prompt releases the caller and writes nothing | mobile-360 | 60.1 s |
| `mfa-stepup.spec.ts` › MF-7 a verification older than the window re-prompts | mobile-360 | 60.1 s |
| `admin-services.spec.ts` › SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4 | mobile-360 | 60.1 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46412395343-local-email
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46412395343-local-1
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46412395343-local-4
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

```text
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_ABORTED) ×2
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-CvyOuasX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-CvyOuasX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/staff-factor-gate-U1zImli1.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-CvyOuasX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
```

## Server errors: email

No `[ssr-error]` lines in the `email` log (or no log was uploaded).

## Client errors: email

No `[client-error]` lines in the `email` log (or no log was uploaded).

## Server errors: webkit

No `[ssr-error]` lines in the `webkit` log (or no log was uploaded).

## Client errors: webkit

```text
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15960:31)
[client-error] console.error: [client-error] gate fetch threw
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed. ×3
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/categories/tree due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2610:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2660:36) at readCategoryTree (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2950:32) at loadCategoryTree (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2988:31) at unknown (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3087:19) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTravers
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/locations due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2610:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2660:36) at fetchMarkets (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3448:32) at openMarketsOnce (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3485:60) at unknown (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3511:18) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMou
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15957:34) at unknown (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16071:23) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivel
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15960:31)
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/rpc/get_entity_bundle due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at anonymousRpc (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:549:37) at rpc (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:598:31) at fetchEntityBundle (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15799:35) at unknown (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16097:20) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivelyTraversePassiv
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/i18n/en due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at fetchUiBundle (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15874:43) at applyWithBundle (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16335:17) at unknown (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16384:19)
[client-error] console.error: [client-error] gate fetch threw
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed. ×3
[client-error] console.error: [client-error] reader-failure failed to load: Importing a module script failed. ×2
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/rpc/get_ui_bundle_parts due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at anonymousRpc (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:549:37) at rpc (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:598:31) at fetchUiBundle (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15880:35)
[client-error] console.error: [client-error] reader-failure failed to load: Importing a module script failed. ×3
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/categories/tree due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2610:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2660:36) at readCategoryTree (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2950:32) at loadCategoryTree (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2988:31) at unknown (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3087:19) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTravers
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/locations due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2610:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2660:36) at fetchMarkets (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3448:32) at openMarketsOnce (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3485:60) at unknown (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3511:18) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMou
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15957:34) at unknown (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16071:23) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivel
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15960:31)
[client-error] console.error: [client-error] gate fetch threw
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed. ×3
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

```text
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/useMutation-DkYENGuH.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal.accept-BweTbmwc.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/agree-to-document-DKnxU0WQ.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/page-shell-DTbmVwf7.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-OwU-b6sw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DWJr-tPX.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-OwU-b6sw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/useMutation-DkYENGuH.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/checkbox-C_SZC7wF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-C7BO44K3.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/staff-factor-gate-U1zImli1.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_ABORTED)
console.error: [client-error] the account's status failed to load: TypeError: Failed to fetch ×2
```

## Server errors: shard 2

No `[ssr-error]` lines in the `shard 2` log (or no log was uploaded).

## Client errors: shard 2

```text
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-CWenSbYl.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DWJr-tPX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-E-hHMtzb.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-C7BO44K3.js (net::ERR_ABORTED)
```

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

```text
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
```

## Server errors: shard 4

No `[ssr-error]` lines in the `shard 4` log (or no log was uploaded).

## Client errors: shard 4

```text
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
console.error: [client-error] gate fetch threw ×25
```

## Server errors: shard 5

No `[ssr-error]` lines in the `shard 5` log (or no log was uploaded).

## Client errors: shard 5

```text
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
```

## Server errors: shard 6

No `[ssr-error]` lines in the `shard 6` log (or no log was uploaded).

## Client errors: shard 6

```text
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
```

## Server errors: shard 7

No `[ssr-error]` lines in the `shard 7` log (or no log was uploaded).

## Client errors: shard 7

```text
[client-error] request failed: POST /rest/v1/rpc/has_password (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×3
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error) ×3
[client-error] HTTP 500 GET https://127.0.0.1:31321/auth/v1/user ({"code":"unexpected_failure","message":"Unexpected failure, please check server logs for more information"}) ×3
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/has_password ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/legal.accept-BweTbmwc.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-C7BO44K3.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_my_permissions (net::ERR_ABORTED)
[client-error] request failed: GET /assets/checkbox-C_SZC7wF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/control-class-BiCwi1tx.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-OwU-b6sw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal-text-BMbZg1Ax.js (net::ERR_ABORTED)
[client-error] request failed: GET /auth/v1/user (net::ERR_INTERNET_DISCONNECTED) ×3
[client-error] request failed: POST /rest/v1/rpc/has_password (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-CWenSbYl.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-E-hHMtzb.js (net::ERR_ABORTED)
```

## Server errors: shard 8

No `[ssr-error]` lines in the `shard 8` log (or no log was uploaded).

## Client errors: shard 8

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 403 ()
[client-error] HTTP 403 POST /rest/v1/rpc/admin_set_listing_tier ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "permissionDenied", "refusals": [{"reason": "permissionDenied"}]})
[client-error] console.error: Failed to load resource: the server responded with a status of 403 ()
[client-error] HTTP 403 POST /rest/v1/rpc/admin_set_listing_tier ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "permissionDenied", "refusals": [{"reason": "permissionDenied"}]})
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 400 POST /rest/v1/rpc/admin_move_listing ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "severeRestore", "refusals": [{"reason": "severeRestore"}]})
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 400 POST /rest/v1/rpc/admin_move_listing ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "severeRestore", "refusals": [{"reason": "severeRestore"}]})
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
```

## Server errors: shard 9

No `[ssr-error]` lines in the `shard 9` log (or no log was uploaded).

## Client errors: shard 9

```text
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
```

## Server errors: shard 10

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile ×2
```

## Client errors: shard 10

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /auth/v1/token ({"code":"refresh_token_not_found","message":"Invalid Refresh Token: Refresh Token Not Found"})
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /auth/v1/token ({"code":"refresh_token_not_found","message":"Invalid Refresh Token: Refresh Token Not Found"})
```

## Server errors: shard 11

No `[ssr-error]` lines in the `shard 11` log (or no log was uploaded).

## Client errors: shard 11

```text
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-OwU-b6sw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/agree-to-document-DKnxU0WQ.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal-text-BMbZg1Ax.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/checkbox-C_SZC7wF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/control-class-BiCwi1tx.js (net::ERR_ABORTED)
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-DcuXMpD9.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:12:19)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-CWenSbYl.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/agree-to-document-DKnxU0WQ.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal.accept-BweTbmwc.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal-text-BMbZg1Ax.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/control-class-BiCwi1tx.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_seller_line (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DWJr-tPX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-OwU-b6sw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/checkbox-C_SZC7wF.js (net::ERR_ABORTED)
```

## Server errors: shard 12

No `[ssr-error]` lines in the `shard 12` log (or no log was uploaded).

## Client errors: shard 12

No `[client-error]` lines in the `shard 12` log (or no log was uploaded).

## Server errors: shard 13

No `[ssr-error]` lines in the `shard 13` log (or no log was uploaded).

## Client errors: shard 13

No `[client-error]` lines in the `shard 13` log (or no log was uploaded).

## Server errors: shard 14

No `[ssr-error]` lines in the `shard 14` log (or no log was uploaded).

## Client errors: shard 14

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
```

## Server errors: shard 15

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## Client errors: shard 15

No `[client-error]` lines in the `shard 15` log (or no log was uploaded).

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
[client-error] request failed: GET /api/categories/tree (net::ERR_ABORTED)
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 400 () ×2
[client-error] HTTP 400 POST /rest/v1/rpc/admin_ai_spend_days ({"code":"P0D01","details":null,"hint":null,"message":"badValue:days"}) ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 400 () ×2
[client-error] HTTP 400 POST /rest/v1/rpc/admin_ai_spend_days ({"code":"P0D01","details":null,"hint":null,"message":"badValue:days"}) ×2
```

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘   2 [mobile-360] › e2e/a11y.spec.ts:65:3 › A11Y SMOKE (DEC-084, gating) › A11Y-2 wizard steps 1, 3 and 5 for a scratch seller @a11y (11.9s)
  ✘   3 [mobile-360] › e2e/a11y.spec.ts:65:3 › A11Y SMOKE (DEC-084, gating) › A11Y-2 wizard steps 1, 3 and 5 for a scratch seller @a11y (retry #1) (1.0m)
  ✘   5 [mobile-360] › e2e/admin-countries.spec.ts:261:3 › L2b countries console › CO-6 rail order: two roots are stored in position order, and the reset removes every row @global-state (21.7s)
  ✘   6 [mobile-360] › e2e/admin-countries.spec.ts:261:3 › L2b countries console › CO-6 rail order: two roots are stored in position order, and the reset removes every row @global-state (retry #1) (21.7s)
  ✘   7 [mobile-360] › e2e/admin-monetisation.spec.ts:1456:3 › P-1b Admin › Monetisation › MON-16 the order strip: a market switched on with a sellable product that has no price reads Needs a row, names a product and its market, and its link opens that product's prices @global-state (36.9s)
  ✘   8 [mobile-360] › e2e/admin-monetisation.spec.ts:1456:3 › P-1b Admin › Monetisation › MON-16 the order strip: a market switched on with a sellable product that has no price reads Needs a row, names a product and its market, and its link opens that product's prices @global-state (retry #1) (36.9s)
  ✘   9 [mobile-360] › e2e/admin-monetisation.spec.ts:1520:3 › P-1b Admin › Monetisation › MON-17 the order strip: a price added for every market clears the product from Needs a row; the strip reads Set once no pair is left @global-state (36.8s)
  ✘  10 [mobile-360] › e2e/admin-monetisation.spec.ts:1520:3 › P-1b Admin › Monetisation › MON-17 the order strip: a price added for every market clears the product from Needs a row; the strip reads Set once no pair is left @global-state (retry #1) (36.9s)
  ✘  13 [mobile-360] › e2e/admin-translations-governance.spec.ts:120:3 › U4g bulk approval, order and orphans › TR-19 approve-all approves reviewed rows and skips flagged ones @global-state (21.6s)
  ✘  14 [mobile-360] › e2e/admin-translations-governance.spec.ts:120:3 › U4g bulk approval, order and orphans › TR-19 approve-all approves reviewed rows and skips flagged ones @global-state (retry #1) (21.9s)
  ✘  16 [mobile-360] › e2e/admin-translations-governance.spec.ts:506:3 › U4g bulk approval, order and orphans › TR-21 a key missing from the synced catalog is orphaned and excluded @global-state (2.0m)
  ✘  17 [mobile-360] › e2e/admin-translations-governance.spec.ts:506:3 › U4g bulk approval, order and orphans › TR-21 a key missing from the synced catalog is orphaned and excluded @global-state (retry #1) (2.0m)
  ✘  37 [desktop-1280] › e2e/a11y.spec.ts:65:3 › A11Y SMOKE (DEC-084, gating) › A11Y-2 wizard steps 1, 3 and 5 for a scratch seller @a11y (11.9s)
  ✘  38 [desktop-1280] › e2e/a11y.spec.ts:65:3 › A11Y SMOKE (DEC-084, gating) › A11Y-2 wizard steps 1, 3 and 5 for a scratch seller @a11y (retry #1) (12.1s)
  ✘  39 [desktop-1280] › e2e/admin-categories-images.spec.ts:169:3 › C2 categories console › CI-5 bulk fill: the missing-assets run fills every seeded row @global-state (2.0m)
  ✘  40 [desktop-1280] › e2e/admin-categories-images.spec.ts:169:3 › C2 categories console › CI-5 bulk fill: the missing-assets run fills every seeded row @global-state (retry #1) (2.0m)
  ✘  41 [desktop-1280] › e2e/admin-countries.spec.ts:261:3 › L2b countries console › CO-6 rail order: two roots are stored in position order, and the reset removes every row @global-state (22.0s)
  ✘  42 [desktop-1280] › e2e/admin-countries.spec.ts:261:3 › L2b countries console › CO-6 rail order: two roots are stored in position order, and the reset removes every row @global-state (retry #1) (21.9s)
  ✘  43 [desktop-1280] › e2e/admin-monetisation.spec.ts:1456:3 › P-1b Admin › Monetisation › MON-16 the order strip: a market switched on with a sellable product that has no price reads Needs a row, names a product and its market, and its link opens that product's prices @global-state (37.0s)
  ✘  44 [desktop-1280] › e2e/admin-monetisation.spec.ts:1456:3 › P-1b Admin › Monetisation › MON-16 the order strip: a market switched on with a sellable product that has no price reads Needs a row, names a product and its market, and its link opens that product's prices @global-state (retry #1) (37.0s)
  ✘  45 [desktop-1280] › e2e/admin-monetisation.spec.ts:1520:3 › P-1b Admin › Monetisation › MON-17 the order strip: a price added for every market clears the product from Needs a row; the strip reads Set once no pair is left @global-state (37.0s)
  ✘  46 [desktop-1280] › e2e/admin-monetisation.spec.ts:1520:3 › P-1b Admin › Monetisation › MON-17 the order strip: a price added for every market clears the product from Needs a row; the strip reads Set once no pair is left @global-state (retry #1) (37.0s)
  ✘  47 [desktop-1280] › e2e/admin-translations-console.spec.ts:1014:3 › U4b translations console › TR-25 the picker creates a language with a native name and countries @global-state (21.7s)
  ✘  48 [desktop-1280] › e2e/admin-translations-console.spec.ts:1014:3 › U4b translations console › TR-25 the picker creates a language with a native name and countries @global-state (retry #1) (21.7s)
  ✘  50 [desktop-1280] › e2e/admin-translations-governance.spec.ts:120:3 › U4g bulk approval, order and orphans › TR-19 approve-all approves reviewed rows and skips flagged ones @global-state (21.7s)
  ✘  51 [desktop-1280] › e2e/admin-translations-governance.spec.ts:120:3 › U4g bulk approval, order and orphans › TR-19 approve-all approves reviewed rows and skips flagged ones @global-state (retry #1) (22.0s)
  ✘  52 [desktop-1280] › e2e/admin-translations-governance.spec.ts:305:3 › U4g bulk approval, order and orphans › TR-20 roster order is operator-editable and persists @global-state (21.8s)
  ✘  53 [desktop-1280] › e2e/admin-translations-governance.spec.ts:305:3 › U4g bulk approval, order and orphans › TR-20 roster order is operator-editable and persists @global-state (retry #1) (21.8s)
  ✘  54 [desktop-1280] › e2e/admin-translations-governance.spec.ts:506:3 › U4g bulk approval, order and orphans › TR-21 a key missing from the synced catalog is orphaned and excluded @global-state (2.0m)
  ✘  55 [desktop-1280] › e2e/admin-translations-governance.spec.ts:506:3 › U4g bulk approval, order and orphans › TR-21 a key missing from the synced catalog is orphaned and excluded @global-state (retry #1) (2.0m)
--- final 10 lines ---
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
  ✘  55 [desktop-1280] › e2e/admin-translations-governance.spec.ts:506:3 › U4g bulk approval, order and orphans › TR-21 a key missing from the synced catalog is orphaned and excluded @global-state (retry #1) (2.0m)
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
  ✓  56 [desktop-1280] › e2e/admin-translations-governance.spec.ts:617:3 › U4g bulk approval, order and orphans › TR-22 a published DB-only language renders with no compiled catalog @global-state (1.4s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_ABORTED) ×2
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-CvyOuasX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-CvyOuasX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-C2ZJWaFB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-C2pJ0r7F.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/staff-factor-gate-U1zImli1.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-CvyOuasX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-h4jUbSyw.js (net::ERR_ABORTED)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘   12 [webkit-1280] › e2e/admin-categories-images.spec.ts:44:3 › C2 categories console › CI-4 image tab: generate persists three assets and regenerate re-versions them @webkit (1.0m)
  ✘   13 [webkit-1280] › e2e/admin-categories-images.spec.ts:44:3 › C2 categories console › CI-4 image tab: generate persists three assets and regenerate re-versions them @webkit (retry #1) (1.0m)
  ✘   14 [webkit-1280] › e2e/admin-listings.spec.ts:1862:3 › ADMIN LISTINGS — the console's doors › AL-28 the photos card on the page; Remove takes one with a reason and a note, the code typed by keyboard, History says so and the seller is told (D194, D154 B4) @webkit (23.5s)
  ✘   15 [webkit-1280] › e2e/admin-listings.spec.ts:1862:3 › ADMIN LISTINGS — the console's doors › AL-28 the photos card on the page; Remove takes one with a reason and a note, the code typed by keyboard, History says so and the seller is told (D194, D154 B4) @webkit (retry #1) (23.6s)
  ✘   16 [webkit-1280] › e2e/admin-screening.spec.ts:335:3 › ADMIN SCREENING › SC-6 Preview as buyer draws the ad's category picture @webkit (1.0m)
  ✘   17 [webkit-1280] › e2e/admin-screening.spec.ts:335:3 › ADMIN SCREENING › SC-6 Preview as buyer draws the ad's category picture @webkit (retry #1) (1.0m)
  ✘   18 [webkit-1280] › e2e/admin-screening.spec.ts:994:3 › ADMIN SCREENING › SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5) @webkit (969ms)
  ✘   19 [webkit-1280] › e2e/admin-screening.spec.ts:994:3 › ADMIN SCREENING › SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5) @webkit (retry #1) (928ms)
  ✘   20 [webkit-1280] › e2e/auth-signout.spec.ts:893:3 › F1-7d the end of a session › SO-16 a sign-out and a fresh sign-in in one tab, with a second tab open, keep the fresh session (INC-1218) @webkit (17.1s)
  ✘   21 [webkit-1280] › e2e/auth-signout.spec.ts:893:3 › F1-7d the end of a session › SO-16 a sign-out and a fresh sign-in in one tab, with a second tab open, keep the fresh session (INC-1218) @webkit (retry #1) (17.1s)
  ✘   23 [webkit-1280] › e2e/dialogs.spec.ts:527:3 › the full-screen surfaces on the one primitive (turn S6-4) › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected @webkit (33.9s)
  ✘   24 [webkit-1280] › e2e/dialogs.spec.ts:527:3 › the full-screen surfaces on the one primitive (turn S6-4) › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected @webkit (retry #1) (34.4s)
  ✘   31 [webkit-1280] › e2e/layout.spec.ts:19:1 › LY-1 wide pages use most of the desktop content width @webkit (12.5s)
  ✘   32 [webkit-1280] › e2e/layout.spec.ts:19:1 › LY-1 wide pages use most of the desktop content width @webkit (retry #1) (12.4s)
  ✘   34 [webkit-1280] › e2e/layout.spec.ts:59:1 › LY-3 wizard actions are sticky only below md @webkit (12.4s)
  ✘   35 [webkit-1280] › e2e/layout.spec.ts:59:1 › LY-3 wizard actions are sticky only below md @webkit (retry #1) (12.7s)
  ✘   36 [webkit-1280] › e2e/layout.spec.ts:68:1 › LY-4 wizard aside is desktop-only @webkit (12.5s)
  ✘   37 [webkit-1280] › e2e/layout.spec.ts:68:1 › LY-4 wizard aside is desktop-only @webkit (retry #1) (12.7s)
  ✘   38 [webkit-1280] › e2e/mfa-stepup.spec.ts:87:3 › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor @private-identity @webkit (17.6s)
  ✘   39 [webkit-1280] › e2e/mfa-stepup.spec.ts:87:3 › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor @private-identity @webkit (retry #1) (17.7s)
  ✘   40 [webkit-1280] › e2e/my-listings-page.spec.ts:894:3 › MY LISTINGS — the list page (bundle 16 turn 2) › MLP-9 each row's picture fits its box in the table and in the cards, every shape (INC-1121) @webkit (18.7s)
  ✘   41 [webkit-1280] › e2e/my-listings-page.spec.ts:894:3 › MY LISTINGS — the list page (bundle 16 turn 2) › MLP-9 each row's picture fits its box in the table and in the cards, every shape (INC-1121) @webkit (retry #1) (18.5s)
  ✘   42 [webkit-1280] › e2e/photo-pipeline.spec.ts:609:3 › PHOTO PIPELINE › PP-12 a stored photo is drawn on the photo step through a link that expires @webkit (13.9s)
  ✘   43 [webkit-1280] › e2e/photo-pipeline.spec.ts:609:3 › PHOTO PIPELINE › PP-12 a stored photo is drawn on the photo step through a link that expires @webkit (retry #1) (13.9s)
  ✘   44 [webkit-1280] › e2e/photo-pipeline.spec.ts:1454:3 › PHOTO PIPELINE › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) @webkit (13.6s)
  ✘   45 [webkit-1280] › e2e/photo-pipeline.spec.ts:1454:3 › PHOTO PIPELINE › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) @webkit (retry #1) (13.7s)
  ✘   46 [webkit-1280] › e2e/post-wizard-category.spec.ts:432:3 › POSTING WIZARD › PW-3 a folder is browsable and never selectable; its leaf is (D11) @webkit (13.0s)
  ✘   47 [webkit-1280] › e2e/post-wizard-category.spec.ts:432:3 › POSTING WIZARD › PW-3 a folder is browsable and never selectable; its leaf is (D11) @webkit (retry #1) (12.9s)
  ✘   48 [webkit-1280] › e2e/post-wizard-category.spec.ts:526:3 › POSTING WIZARD › PW-4 a photo is prepared on the device, stored stripped, and removable @webkit (1.0m)
  ✘   49 [webkit-1280] › e2e/post-wizard-category.spec.ts:526:3 › POSTING WIZARD › PW-4 a photo is prepared on the device, stored stripped, and removable @webkit (retry #1) (1.0m)
--- final 10 lines ---
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
  ✘   96 [webkit-390] › e2e/admin-screening.spec.ts:335:3 › ADMIN SCREENING › SC-6 Preview as buyer draws the ad's category picture @webkit (1.0m)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
```

```text
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15960:31)
[client-error] console.error: [client-error] gate fetch threw
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed. ×3
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/categories/tree due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2610:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2660:36) at readCategoryTree (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2950:32) at loadCategoryTree (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2988:31) at unknown (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3087:19) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTravers
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/locations due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2610:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2660:36) at fetchMarkets (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3448:32) at openMarketsOnce (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3485:60) at unknown (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3511:18) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMou
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15957:34) at unknown (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16071:23) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivel
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15960:31)
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/rpc/get_entity_bundle due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at anonymousRpc (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:549:37) at rpc (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:598:31) at fetchEntityBundle (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15799:35) at unknown (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16097:20) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivelyTraversePassiv
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/i18n/en due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at fetchUiBundle (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15874:43) at applyWithBundle (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16335:17) at unknown (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16384:19)
[client-error] console.error: [client-error] gate fetch threw
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed. ×3
[client-error] console.error: [client-error] reader-failure failed to load: Importing a module script failed. ×2
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/rpc/get_ui_bundle_parts due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at anonymousRpc (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:549:37) at rpc (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:598:31) at fetchUiBundle (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15880:35)
[client-error] console.error: [client-error] reader-failure failed to load: Importing a module script failed. ×3
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/categories/tree due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2610:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2660:36) at readCategoryTree (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2950:32) at loadCategoryTree (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2988:31) at unknown (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3087:19) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTravers
[client-error] pageerror: Fetch API cannot load http://127.0.0.1:4173/api/locations due to access control checks. at requestRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2610:31) at callRoute (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:2660:36) at fetchMarkets (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3448:32) at openMarketsOnce (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3485:60) at unknown (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:3511:18) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMou
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15957:34) at unknown (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:16071:23) at commitHookEffectListMount (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:5286:26) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6196:46) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6234:51) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6195:43) at recursivelyTraversePassiveMountEffects (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6187:127) at commitPassiveMountOnFiber (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:6199:43) at recursivel
[client-error] pageerror: Fetch API cannot load https://127.0.0.1:31321/rest/v1/languages?select=code,name_en,name_native,rtl,sort&or=(enabled_public.eq.true,is_base.eq.true)&order=sort.asc due to access control checks. at fetchWithDeadline (http://127.0.0.1:4173/assets/shared-shell-OqIOCvWZ.js:167:20) at attemptOnce (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15952:34) at fetchPublicLanguages (http://127.0.0.1:4173/assets/index-Ctrzgtbu.js:15960:31)
[client-error] console.error: [client-error] gate fetch threw
[client-error] console.error: [client-error] the category glyphs failed to load: Importing a module script failed. ×3
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    2 [mobile-360] › e2e/admin-countries.spec.ts:65:3 › L2b countries console › CO-1 gating: a plain user is refused; the roster, its toolbar and the header's transfer group render for an admin (17.4s)
  ✘    3 [mobile-360] › e2e/admin-countries.spec.ts:65:3 › L2b countries console › CO-1 gating: a plain user is refused; the roster, its toolbar and the header's transfer group render for an admin (retry #1) (16.8s)
  ✘    4 [mobile-360] › e2e/admin-countries.spec.ts:88:3 › L2b countries console › CO-2 roster: every market renders, the two open ones carry the open tone, search and the status filter narrow, on the agreed toolbar (21.4s)
  ✘    5 [mobile-360] › e2e/admin-countries.spec.ts:88:3 › L2b countries console › CO-2 roster: every market renders, the two open ones carry the open tone, search and the status filter narrow, on the agreed toolbar (retry #1) (21.4s)
  ✘    6 [mobile-360] › e2e/admin-countries.spec.ts:157:3 › L2b countries console › CO-3 creation is absent from the header; the countries file is the only creation path (21.4s)
  ✘    7 [mobile-360] › e2e/admin-countries.spec.ts:157:3 › L2b countries console › CO-3 creation is absent from the header; the countries file is the only creation path (retry #1) (21.4s)
  ✘    8 [mobile-360] › e2e/admin-countries.spec.ts:167:3 › L2b countries console › CO-4 open and close: opening publishes the market's tree, closing takes it away (21.4s)
  ✘    9 [mobile-360] › e2e/admin-countries.spec.ts:167:3 › L2b countries console › CO-4 open and close: opening publishes the market's tree, closing takes it away (retry #1) (21.5s)
  ✘    1 [mobile-360] › e2e/admin-attributes-editor.spec.ts:201:3 › C3 attributes console › AT-31 a dependent definition cascades in the editor (3.0m)
  ✘   10 [mobile-360] › e2e/admin-countries.spec.ts:227:3 › L2b countries console › CO-5 profile round trip: units, currency and order are saved and read back (21.4s)
  ✘   12 [mobile-360] › e2e/admin-countries.spec.ts:227:3 › L2b countries console › CO-5 profile round trip: units, currency and order are saved and read back (retry #1) (21.5s)
  ✘   13 [mobile-360] › e2e/admin-countries.spec.ts:373:3 › L2b countries console › CO-7 transfer: the markets file round-trips through the header's Import and the undo puts it back (21.4s)
  ✘   14 [mobile-360] › e2e/admin-countries.spec.ts:373:3 › L2b countries console › CO-7 transfer: the markets file round-trips through the header's Import and the undo puts it back (retry #1) (21.4s)
  ✘   15 [mobile-360] › e2e/admin-countries.spec.ts:428:3 › L2b countries console › CO-8 geometry: nothing overflows and every verb is reachable in both twins (21.4s)
  ✘   16 [mobile-360] › e2e/admin-countries.spec.ts:428:3 › L2b countries console › CO-8 geometry: nothing overflows and every verb is reachable in both twins (retry #1) (21.5s)
  ✘   17 [mobile-360] › e2e/admin-countries.spec.ts:476:3 › L2b countries console › CO-9 the row's actions and the Columns button: Edit and the menu's market verbs, a hidden column remembered (21.4s)
  ✘   18 [mobile-360] › e2e/admin-countries.spec.ts:476:3 › L2b countries console › CO-9 the row's actions and the Columns button: Edit and the menu's market verbs, a hidden column remembered (retry #1) (21.3s)
  ✘   11 [mobile-360] › e2e/admin-attributes-editor.spec.ts:201:3 › C3 attributes console › AT-31 a dependent definition cascades in the editor (retry #1) (3.0m)
  ✘   19 [mobile-360] › e2e/admin-countries.spec.ts:522:3 › L2b countries console › CO-10 Export saves the markets file, never scoped by the roster's search: every market, a closed one included, under the file's own header uf:A23.8 (21.5s)
  ✘   21 [mobile-360] › e2e/admin-attributes-editor.spec.ts:382:3 › C3 attributes console › AT-34 a categories:view-only operator cannot set a dependency (22.2s)
  ✘   22 [mobile-360] › e2e/admin-countries.spec.ts:522:3 › L2b countries console › CO-10 Export saves the markets file, never scoped by the roster's search: every market, a closed one included, under the file's own header uf:A23.8 (retry #1) (21.5s)
  ✘   24 [mobile-360] › e2e/legal-accept.spec.ts:94:3 › Legal acceptance › LAC-1 the hard stop and the one tick, with the 18+ statement the first time (11.6s)
  ✘   23 [mobile-360] › e2e/admin-attributes-editor.spec.ts:382:3 › C3 attributes console › AT-34 a categories:view-only operator cannot set a dependency (retry #1) (22.4s)
  ✘   25 [mobile-360] › e2e/legal-accept.spec.ts:94:3 › Legal acceptance › LAC-1 the hard stop and the one tick, with the 18+ statement the first time (retry #1) (11.7s)
  ✘   28 [mobile-360] › e2e/legal-accept.spec.ts:157:3 › Legal acceptance › LAC-2 only a terms document: the Terms-only tick (11.8s)
  ✘   29 [mobile-360] › e2e/legal-accept.spec.ts:157:3 › Legal acceptance › LAC-2 only a terms document: the Terms-only tick (retry #1) (11.8s)
  ✘   31 [mobile-360] › e2e/legal-accept.spec.ts:201:3 › Legal acceptance › LAC-4 a material change brings the screen back with version 2, asking no 18+ statement again (11.7s)
  ✘   32 [mobile-360] › e2e/legal-accept.spec.ts:201:3 › Legal acceptance › LAC-4 a material change brings the screen back with version 2, asking no 18+ statement again (retry #1) (11.8s)
  ✘   34 [mobile-360] › e2e/legal-accept.spec.ts:282:3 › Legal acceptance › LAC-6 with nothing owed the same sign-in lands on the return path directly (20.7s)
  ✘   35 [mobile-360] › e2e/legal-accept.spec.ts:282:3 › Legal acceptance › LAC-6 with nothing owed the same sign-in lands on the return path directly (retry #1) (20.8s)
--- final 10 lines ---
[e2e:pool] staff e2e-pool-slocal2a-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✘  202 [desktop-1280] › e2e/admin-attributes-editor.spec.ts:382:3 › C3 attributes console › AT-34 a categories:view-only operator cannot set a dependency (22.3s)
[e2e:pool] staff e2e-pool-slocal2a-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-CWenSbYl.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DWJr-tPX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-E-hHMtzb.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-C7BO44K3.js (net::ERR_ABORTED)
```

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    1 [mobile-360] › e2e/admin-translations-governance.spec.ts:461:3 › U4g bulk approval, order and orphans › TR-20m mobile exposes both reorder controls for the parked fence (22.1s)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
  ✘    2 [mobile-360] › e2e/failure-crawl-member-listings.spec.ts:10:5 › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-40 /my-listings as member: loads clean and says every failed read (27.0s)
  ✘    3 [mobile-360] › e2e/admin-translations-governance.spec.ts:461:3 › U4g bulk approval, order and orphans › TR-20m mobile exposes both reorder controls for the parked fence (retry #1) (21.4s)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
  ✘    4 [mobile-360] › e2e/failure-crawl-member-listings.spec.ts:10:5 › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-40 /my-listings as member: loads clean and says every failed read (retry #1) (26.1s)
  ✘    5 [mobile-360] › e2e/admin-translations-governance.spec.ts:758:3 › U4g bulk approval, order and orphans › TR-29 the catalog exports as CSV and a translated CSV imports back (2.0m)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
  ✘    6 [mobile-360] › e2e/failure-crawl-member-listings.spec.ts:10:5 › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read (2.0m)
  ✘    7 [mobile-360] › e2e/admin-translations-governance.spec.ts:758:3 › U4g bulk approval, order and orphans › TR-29 the catalog exports as CSV and a translated CSV imports back (retry #1) (2.0m)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
  ✘    8 [mobile-360] › e2e/failure-crawl-member-listings.spec.ts:10:5 › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read (retry #1) (2.0m)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
  ✘   10 [mobile-360] › e2e/failure-crawl-member-listings.spec.ts:10:5 › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read (1.5m)
  ✘    9 [mobile-360] › e2e/admin-translations-governance.spec.ts:993:3 › U4g bulk approval, order and orphans › TR-32 an import is undoable while nothing has touched the rows (2.5m)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
  ✘   11 [mobile-360] › e2e/failure-crawl-member-listings.spec.ts:10:5 › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read (retry #1) (1.6m)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable) ×4
--- final 10 lines ---
✘  119 [mobile-360] › e2e/post-wizard-where.spec.ts:869:3 › POSTING WIZARD — where the ad is shown (W6b-1) › PW-100 every category offers the map; after Save the preview shows the pin (retry #1) (21.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✘  113 [desktop-1280] › e2e/admin-translations-governance.spec.ts:993:3 › U4g bulk approval, order and orphans › TR-32 an import is undoable while nothing has touched the rows (2.5m)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

```text
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
```

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    1 [mobile-360] › e2e/admin-attributes-library.spec.ts:54:3 › C3 attributes console › AT-1 gating: a plain user is refused; the library renders for an admin (17.6s)
  ✘    2 [mobile-360] › e2e/admin-translations-data.spec.ts:187:3 › U4b translations console › TR-14 the Data scope edits and approves a location name (22.1s)
  ✘    3 [mobile-360] › e2e/admin-attributes-library.spec.ts:54:3 › C3 attributes console › AT-1 gating: a plain user is refused; the library renders for an admin (retry #1) (16.9s)
  ✘    4 [mobile-360] › e2e/admin-translations-data.spec.ts:187:3 › U4b translations console › TR-14 the Data scope edits and approves a location name (retry #1) (21.5s)
  ✘    6 [mobile-360] › e2e/admin-translations-data.spec.ts:270:3 › U4b translations console › TR-24 the Data scope machine-translates one row and then every untranslated one (21.5s)
  ✘    7 [mobile-360] › e2e/admin-translations-data.spec.ts:270:3 › U4b translations console › TR-24 the Data scope machine-translates one row and then every untranslated one (retry #1) (21.5s)
  ✘    5 [mobile-360] › e2e/admin-attributes-library.spec.ts:74:3 › C3 attributes console › AT-2 definitions: a scratch attribute is created and renamed (DB truth) (1.0m)
  ✘    8 [mobile-360] › e2e/admin-translations-data.spec.ts:452:3 › U4b translations console › TR-26 the Data scope approves every machine-filled content name (21.5s)
  ✘   10 [mobile-360] › e2e/admin-translations-data.spec.ts:452:3 › U4b translations console › TR-26 the Data scope approves every machine-filled content name (retry #1) (21.5s)
  ✘   11 [mobile-360] › e2e/admin-translations-data.spec.ts:597:3 › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else (21.7s)
  ✘    9 [mobile-360] › e2e/admin-attributes-library.spec.ts:74:3 › C3 attributes console › AT-2 definitions: a scratch attribute is created and renamed (DB truth) (retry #1) (1.0m)
  ✘   12 [mobile-360] › e2e/admin-translations-data.spec.ts:597:3 › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else (retry #1) (22.7s)
  ✘   14 [mobile-360] › e2e/admin-translations-data.spec.ts:723:3 › TR-42 answer-option translations (DEC-233) › TR-42 the Data scope saves and approves an answer option, excluding switched-off options and Amharic (INC-820) (21.5s)
  ✘   13 [mobile-360] › e2e/admin-attributes-library.spec.ts:133:3 › C3 attributes console › AT-3 link manager: an attribute is linked to a scratch category and unlinked (1.0m)
  ✘   15 [mobile-360] › e2e/admin-translations-data.spec.ts:723:3 › TR-42 answer-option translations (DEC-233) › TR-42 the Data scope saves and approves an answer option, excluding switched-off options and Amharic (INC-820) (retry #1) (21.5s)
  ✘   32 [mobile-360] › e2e/legal-admin.spec.ts:211:3 › Admin Legal › LGA-1 Legal cards, facts and the permission-gated admin menu (11.3s)
  ✘   33 [mobile-360] › e2e/legal-admin.spec.ts:211:3 › Admin Legal › LGA-1 Legal cards, facts and the permission-gated admin menu (retry #1) (11.5s)
  ✘   34 [mobile-360] › e2e/legal-admin.spec.ts:267:3 › Admin Legal › LGA-2 bilingual draft round trip, preview and first-version publishing (11.5s)
  ✘   16 [mobile-360] › e2e/admin-attributes-library.spec.ts:133:3 › C3 attributes console › AT-3 link manager: an attribute is linked to a scratch category and unlinked (retry #1) (1.0m)
  ✘   35 [mobile-360] › e2e/legal-admin.spec.ts:267:3 › Admin Legal › LGA-2 bilingual draft round trip, preview and first-version publishing (retry #1) (11.4s)
  ✘   37 [mobile-360] › e2e/legal-admin.spec.ts:336:3 › Admin Legal › LGA-3 material version prefill, earliest UTC date and scheduled block (12.1s)
  ✘   38 [mobile-360] › e2e/legal-admin.spec.ts:336:3 › Admin Legal › LGA-3 material version prefill, earliest UTC date and scheduled block (retry #1) (11.6s)
  ✘   39 [mobile-360] › e2e/legal-admin.spec.ts:385:3 › Admin Legal › LGA-24 a correction publishes the new version in force at once, with no date asked uf:A17.5 (21.4s)
  ✘   36 [mobile-360] › e2e/admin-attributes-library.spec.ts:178:3 › C3 attributes console › AT-4 card picker: two ranked attributes clear the amber flag (1.0m)
  ✘   40 [mobile-360] › e2e/legal-admin.spec.ts:385:3 › Admin Legal › LGA-24 a correction publishes the new version in force at once, with no date asked uf:A17.5 (retry #1) (21.5s)
  ✘   42 [mobile-360] › e2e/legal-admin.spec.ts:418:3 › Admin Legal › LGA-23 Add country opens a new draft of that document for the chosen country; nothing is written before its Save uf:A15.4 (21.3s)
  ✘   43 [mobile-360] › e2e/legal-admin.spec.ts:418:3 › Admin Legal › LGA-23 Add country opens a new draft of that document for the chosen country; nothing is written before its Save uf:A15.4 (retry #1) (21.4s)
  ✘   41 [mobile-360] › e2e/admin-attributes-library.spec.ts:178:3 › C3 attributes console › AT-4 card picker: two ranked attributes clear the amber flag (retry #1) (1.0m)
  ✘   44 [mobile-360] › e2e/legal-admin.spec.ts:454:3 › Admin Legal › LGA-4 invalid facts refuse before any request; Cancel restores values (1.0m)
  ✘   46 [mobile-360] › e2e/legal-admin.spec.ts:454:3 › Admin Legal › LGA-4 invalid facts refuse before any request; Cancel restores values (retry #1) (1.0m)
--- final 10 lines ---
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✘  115 [mobile-360] › e2e/admin-attributes-library.spec.ts:594:3 › C3 attributes console › AT-10 Used by names the category the attribute was assigned to (DB truth) (retry #1) (2.0m)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

```text
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    2 [mobile-360] › e2e/admin-audit.spec.ts:54:3 › U3 audit & security › AS-1 gating: a plain user is refused, a moderator reads the log (17.6s)
  ✘    3 [mobile-360] › e2e/admin-audit.spec.ts:54:3 › U3 audit & security › AS-1 gating: a plain user is refused, a moderator reads the log (retry #1) (17.1s)
  ✘    4 [mobile-360] › e2e/admin-audit.spec.ts:74:3 › U3 audit & security › AS-2 filters: an action filter narrows the list (12.0s)
  ✘    5 [mobile-360] › e2e/admin-audit.spec.ts:74:3 › U3 audit & security › AS-2 filters: an action filter narrows the list (retry #1) (11.7s)
  ✘    6 [mobile-360] › e2e/admin-audit.spec.ts:119:3 › U3 audit & security › AS-3 the log on the agreed blocks: heading, toolbar, Filters with pills and dates, Columns, page size (22.7s)
  ✘    7 [mobile-360] › e2e/admin-audit.spec.ts:119:3 › U3 audit & security › AS-3 the log on the agreed blocks: heading, toolbar, Filters with pills and dates, Columns, page size (retry #1) (22.9s)
  ✘    8 [mobile-360] › e2e/admin-audit.spec.ts:199:3 › U3 audit & security › IMP-1 impersonation: super admin opens a read-only session and ends it @private-identity (17.0s)
  ✘    9 [mobile-360] › e2e/admin-audit.spec.ts:199:3 › U3 audit & security › IMP-1 impersonation: super admin opens a read-only session and ends it @private-identity (retry #1) (17.0s)
  ✘   10 [mobile-360] › e2e/admin-audit.spec.ts:273:3 › U3 audit & security › IMP-7 View as seller on a listing's page opens the seller's read-only view; on another page the bar's Open brings it back and End now ends it uf:A6.2 uf:A12.7 @private-identity (16.9s)
  ✘    1 [mobile-360] › e2e/auth-caller-gates.spec.ts:71:1 › CG-1 a deactivated account is refused at the doors that had no gate @private-identity (3.0m)
  ✘   11 [mobile-360] › e2e/admin-audit.spec.ts:273:3 › U3 audit & security › IMP-7 View as seller on a listing's page opens the seller's read-only view; on another page the bar's Open brings it back and End now ends it uf:A6.2 uf:A12.7 @private-identity (retry #1) (16.9s)
  ✘   13 [mobile-360] › e2e/admin-audit.spec.ts:320:3 › U3 audit & security › IMP-2 dual-actor audit: start and end are both recorded @private-identity (17.6s)
  ✘   14 [mobile-360] › e2e/admin-audit.spec.ts:320:3 › U3 audit & security › IMP-2 dual-actor audit: start and end are both recorded @private-identity (retry #1) (16.9s)
  ✘   15 [mobile-360] › e2e/admin-audit.spec.ts:349:3 › U3 audit & security › IMP-3 server refusals: self and a super-admin target @private-identity (16.9s)
  ✘   16 [mobile-360] › e2e/admin-audit.spec.ts:349:3 › U3 audit & security › IMP-3 server refusals: self and a super-admin target @private-identity (retry #1) (16.9s)
  ✘   17 [mobile-360] › e2e/admin-audit.spec.ts:383:3 › U3 audit & security › IMP-5 server refusal: a caller who is not a super admin @private-identity (17.1s)
  ✘   18 [mobile-360] › e2e/admin-audit.spec.ts:383:3 › U3 audit & security › IMP-5 server refusal: a caller who is not a super admin @private-identity (retry #1) (17.2s)
  ✘   19 [mobile-360] › e2e/admin-audit.spec.ts:408:3 › U3 audit & security › IMP-6 the active-session check runs for staff only, never on a member's page @private-identity (17.2s)
  ✘   20 [mobile-360] › e2e/admin-audit.spec.ts:408:3 › U3 audit & security › IMP-6 the active-session check runs for staff only, never on a member's page @private-identity (retry #1) (17.1s)
  ✘   23 [mobile-360] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-60 /admin/users as staff: loads clean and says every failed read (12.2s)
  ✘   24 [mobile-360] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-60 /admin/users as staff: loads clean and says every failed read (retry #1) (12.4s)
  ✘   12 [mobile-360] › e2e/auth-caller-gates.spec.ts:71:1 › CG-1 a deactivated account is refused at the doors that had no gate @private-identity (retry #1) (3.0m)
  ✘   25 [mobile-360] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read (13.2s)
  ✘   29 [mobile-360] › e2e/mfa-stepup.spec.ts:87:3 › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor @private-identity @webkit (16.9s)
  ✘   30 [mobile-360] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read (retry #1) (12.7s)
  ✘   31 [mobile-360] › e2e/mfa-stepup.spec.ts:87:3 › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor @private-identity @webkit (retry #1) (17.2s)
  ✘   35 [mobile-360] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-65 /admin/audit as staff: loads clean and says every failed read (12.2s)
  ✘   36 [mobile-360] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-65 /admin/audit as staff: loads clean and says every failed read (retry #1) (12.0s)
  ✘   37 [mobile-360] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-66 /admin/screening as staff: loads clean and says every failed read (11.9s)
  ✘   34 [mobile-360] › e2e/mfa-stepup.spec.ts:104:3 › U1f step-up authentication › MF-2 gate: wrong code refused, correct code lets the action through @private-identity (1.0m)
--- final 10 lines ---
-  138 [desktop-1280] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-63 /admin/roles/$roleId as staff: loads clean and says every failed read
  -  139 [desktop-1280] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-65 /admin/audit as staff: loads clean and says every failed read
  -  140 [desktop-1280] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-66 /admin/screening as staff: loads clean and says every failed read
  -  141 [desktop-1280] › e2e/failure-crawl-admin-people.spec.ts:10:5 › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-67 /admin/ai as staff: loads clean and says every failed read
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘  142 [desktop-1280] › e2e/mfa-stepup.spec.ts:87:3 › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor @private-identity @webkit (16.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    1 [mobile-360] › e2e/account-saved.spec.ts:20:3 › Account saved › SAVED-1 (AS-1) saved ads newest first, sold ribbon, unavailable card, Remove and sign-in return (13.2s)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-DcuXMpD9.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:12:19) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-BSDqDEH6.js:79:40
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] console.error: [seller-review] my_seller_line ReaderError: Database connection error. at readFailed (http://127.0.0.1:4173/assets/reader-failure-DcuXMpD9.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:12:19) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-BSDqDEH6.js:79:40
[client-error] console.error: [seller-review] my_seller_line ReaderError: my_seller_line: under_review at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:14:67) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-BSDqDEH6.js:79:40
  ✘    2 [mobile-360] › e2e/failure-crawl-member-account.spec.ts:10:5 › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-30 /account as member: loads clean and says every failed read (17.6s)
  ✘    3 [mobile-360] › e2e/account-saved.spec.ts:20:3 › Account saved › SAVED-1 (AS-1) saved ads newest first, sold ribbon, unavailable card, Remove and sign-in return (retry #1) (12.1s)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-DcuXMpD9.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:12:19) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-BSDqDEH6.js:79:40
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] console.error: [seller-review] my_seller_line ReaderError: Database connection error. at readFailed (http://127.0.0.1:4173/assets/reader-failure-DcuXMpD9.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:12:19) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-BSDqDEH6.js:79:40
[client-error] console.error: [seller-review] my_seller_line ReaderError: my_seller_line: under_review at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:14:67) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-BSDqDEH6.js:79:40
  ✘    4 [mobile-360] › e2e/failure-crawl-member-account.spec.ts:10:5 › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-30 /account as member: loads clean and says every failed read (retry #1) (17.0s)
  ✘    5 [mobile-360] › e2e/account-saved.spec.ts:97:3 › Account saved › SAVED-2 (AS-2) an empty saved list says so (11.6s)
  ✘    7 [mobile-360] › e2e/account-saved.spec.ts:97:3 › Account saved › SAVED-2 (AS-2) an empty saved list says so (retry #1) (11.9s)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
  ✘    6 [mobile-360] › e2e/failure-crawl-member-account.spec.ts:10:5 › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-31 /account/legal as member: loads clean and says every failed read (17.2s)
  ✘   13 [mobile-360] › e2e/i18n-sign-in-language.spec.ts:87:3 › D239 — the account's language at sign-in › D239-E1 device am, account en: signing in switches to en; the cookie and an open tab follow (18.0s)
  ✘   16 [mobile-360] › e2e/i18n-sign-in-language.spec.ts:87:3 › D239 — the account's language at sign-in › D239-E1 device am, account en: signing in switches to en; the cookie and an open tab follow (retry #1) (17.9s)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
  ✘   17 [mobile-360] › e2e/failure-crawl-member-account.spec.ts:10:5 › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-33 /account/saved as member: loads clean and says every failed read (16.7s)
  ✘   18 [mobile-360] › e2e/i18n-sign-in-language.spec.ts:135:3 › D239 — the account's language at sign-in › D239-E2 an account with no language takes the device's (17.0s)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
  ✘   19 [mobile-360] › e2e/failure-crawl-member-account.spec.ts:10:5 › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-33 /account/saved as member: loads clean and says every failed read (retry #1) (16.5s)
  ✘   20 [mobile-360] › e2e/i18n-sign-in-language.spec.ts:135:3 › D239 — the account's language at sign-in › D239-E2 an account with no language takes the device's (retry #1) (17.0s)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×3
--- final 10 lines ---
✘  252 [mobile-360] › e2e/post-wizard-bundle2.spec.ts:1670:3 › POSTING WIZARD — bundle 2 place and contact › PW-144 leaving the contact step makes one identity call, or none when nothing changed (retry #1) (21.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✘  253 [desktop-1280] › e2e/post-wizard-bundle2.spec.ts:251:3 › POSTING WIZARD — bundle 2 place and contact › PW-178 a late read of the place text never replaces a newer save (retry #1) (21.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘  254 [mobile-360] › e2e/post-wizard-bundle2.spec.ts:1715:3 › POSTING WIZARD — bundle 2 place and contact › PW-185 a Next pressed while the contact step is still reading waits for it, then reaches review (21.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

```text
[client-error] request failed: POST /rest/v1/rpc/has_password (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×3
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error) ×3
[client-error] HTTP 500 GET https://127.0.0.1:31321/auth/v1/user ({"code":"unexpected_failure","message":"Unexpected failure, please check server logs for more information"}) ×3
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/has_password ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/legal.accept-BweTbmwc.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-C7BO44K3.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_my_permissions (net::ERR_ABORTED)
[client-error] request failed: GET /assets/checkbox-C_SZC7wF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/control-class-BiCwi1tx.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-OwU-b6sw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal-text-BMbZg1Ax.js (net::ERR_ABORTED)
[client-error] request failed: GET /auth/v1/user (net::ERR_INTERNET_DISCONNECTED) ×3
[client-error] request failed: POST /rest/v1/rpc/has_password (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-CWenSbYl.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-E-hHMtzb.js (net::ERR_ABORTED)
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    2 [mobile-360] › e2e/admin-categories-home.spec.ts:80:3 › Bundle 7 category doors › CT-38 a retired category with a child is not deleted until the child moves away (1.0m)
  ✘    3 [mobile-360] › e2e/admin-categories-images.spec.ts:44:3 › C2 categories console › CI-4 image tab: generate persists three assets and regenerate re-versions them @webkit (1.0m)
  ✘    4 [mobile-360] › e2e/admin-categories-home.spec.ts:80:3 › Bundle 7 category doors › CT-38 a retired category with a child is not deleted until the child moves away (retry #1) (1.0m)
  ✘    5 [mobile-360] › e2e/admin-categories-images.spec.ts:44:3 › C2 categories console › CI-4 image tab: generate persists three assets and regenerate re-versions them @webkit (retry #1) (1.0m)
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
  ✘   17 [mobile-360] › e2e/admin-listings.spec.ts:600:3 › ADMIN LISTINGS — the console's doors › AL-8 Restore: not by the owner, not without a second factor; a severe removal by a super admin only @private-identity (19.8s)
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
  ✘   18 [mobile-360] › e2e/admin-listings.spec.ts:600:3 › ADMIN LISTINGS — the console's doors › AL-8 Restore: not by the owner, not without a second factor; a severe removal by a super admin only @private-identity (retry #1) (20.0s)
  ✘    6 [mobile-360] › e2e/admin-categories-home.spec.ts:117:3 › Bundle 7 category doors › CT-39 the badge sits on the home path, and Make primary moves it (1.0m)
  ✘   21 [mobile-360] › e2e/admin-listings.spec.ts:727:3 › ADMIN LISTINGS — the console's doors › AL-10 All listings page: the blocks, the views, the seller filter, newest first, drafts never (22.0s)
  ✘   22 [mobile-360] › e2e/admin-listings.spec.ts:727:3 › ADMIN LISTINGS — the console's doors › AL-10 All listings page: the blocks, the views, the seller filter, newest first, drafts never (retry #1) (22.2s)
  ✘   20 [mobile-360] › e2e/admin-categories-home.spec.ts:117:3 › Bundle 7 category doors › CT-39 the badge sits on the home path, and Make primary moves it (retry #1) (1.0m)
  ✘   23 [mobile-360] › e2e/admin-listings.spec.ts:812:3 › ADMIN LISTINGS — the console's doors › AL-11 All listings page with listings:view and no other listing right: the public name, never the e-mail, no moves (23.1s)
  ✘   25 [mobile-360] › e2e/admin-listings.spec.ts:812:3 › ADMIN LISTINGS — the console's doors › AL-11 All listings page with listings:view and no other listing right: the public name, never the e-mail, no moves (retry #1) (23.5s)
  ✘   26 [mobile-360] › e2e/admin-listings.spec.ts:909:3 › ADMIN LISTINGS — the console's doors › AL-13 Remove then Restore from the row: a reason first, then Removed, then Waiting for review (22.5s)
  ✘   24 [mobile-360] › e2e/admin-categories-home.spec.ts:184:3 › Bundle 7 category doors › CT-40 the delete door's refusals read as words, never as keys (1.0m)
  ✘   27 [mobile-360] › e2e/admin-listings.spec.ts:909:3 › ADMIN LISTINGS — the console's doors › AL-13 Remove then Restore from the row: a reason first, then Removed, then Waiting for review (retry #1) (23.3s)
  ✘   29 [mobile-360] › e2e/admin-listings.spec.ts:964:3 › ADMIN LISTINGS — the console's doors › AL-14 Send back to review: Other needs a note, and the note reaches the audit and the seller (22.4s)
  ✘   28 [mobile-360] › e2e/admin-categories-home.spec.ts:184:3 › Bundle 7 category doors › CT-40 the delete door's refusals read as words, never as keys (retry #1) (1.0m)
  ✘   30 [mobile-360] › e2e/admin-listings.spec.ts:964:3 › ADMIN LISTINGS — the console's doors › AL-14 Send back to review: Other needs a note, and the note reaches the audit and the seller (retry #1) (22.3s)
  ✘   32 [mobile-360] › e2e/admin-listings.spec.ts:1004:3 › ADMIN LISTINGS — the console's doors › AL-15 Tick-boxes: Remove two listings at once, then Restore both from the Removed view (22.4s)
  ✘   33 [mobile-360] › e2e/admin-listings.spec.ts:1004:3 › ADMIN LISTINGS — the console's doors › AL-15 Tick-boxes: Remove two listings at once, then Restore both from the Removed view (retry #1) (22.4s)
  ✘   31 [mobile-360] › e2e/admin-categories-home.spec.ts:229:3 › Bundle 7 category doors › CT-41 the admin's own client cannot write the eight door tables; the doors still can (1.0m)
  ✘   35 [mobile-360] › e2e/admin-listings.spec.ts:1171:3 › ADMIN LISTINGS — the console's doors › AL-17 The listing's page: opened from All listings, Remove with a reason, the history's newest line, the buyer's view (22.4s)
  ✘   37 [mobile-360] › e2e/admin-listings.spec.ts:1171:3 › ADMIN LISTINGS — the console's doors › AL-17 The listing's page: opened from All listings, Remove with a reason, the history's newest line, the buyer's view (retry #1) (22.3s)
  ✘   36 [mobile-360] › e2e/admin-categories-home.spec.ts:229:3 › Bundle 7 category doors › CT-41 the admin's own client cannot write the eight door tables; the doors still can (retry #1) (1.0m)
  ✘   38 [mobile-360] › e2e/admin-listings.spec.ts:1235:3 › ADMIN LISTINGS — the console's doors › AL-18 The listing's page with listings:view alone: no e-mail, no moves, a staff line without a name, drafts not found (23.3s)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
--- final 10 lines ---
[e2e:pool] staff e2e-pool-slocal8a-011 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✘  195 [desktop-1280] › e2e/admin-listings.spec.ts:812:3 › ADMIN LISTINGS — the console's doors › AL-11 All listings page with listings:view and no other listing right: the public name, never the e-mail, no moves (23.3s)
[e2e:pool] staff e2e-pool-slocal8a-011 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 403 ()
[client-error] HTTP 403 POST /rest/v1/rpc/admin_set_listing_tier ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "permissionDenied", "refusals": [{"reason": "permissionDenied"}]})
[client-error] console.error: Failed to load resource: the server responded with a status of 403 ()
[client-error] HTTP 403 POST /rest/v1/rpc/admin_set_listing_tier ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "permissionDenied", "refusals": [{"reason": "permissionDenied"}]})
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 400 POST /rest/v1/rpc/admin_move_listing ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "severeRestore", "refusals": [{"reason": "severeRestore"}]})
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 400 POST /rest/v1/rpc/admin_move_listing ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "severeRestore", "refusals": [{"reason": "severeRestore"}]})
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    1 [mobile-360] › e2e/admin-ai-calls.spec.ts:12:1 › ACR-E1 staff history filters through the real door and renders its exact page (13.0s)
  ✘    2 [mobile-360] › e2e/auth-signout.spec.ts:63:3 › U0j sign-out hard reset › SO-1 admin: one click signs out and resets to the marketplace (14.5s)
  ✘    3 [mobile-360] › e2e/admin-ai-calls.spec.ts:12:1 › ACR-E1 staff history filters through the real door and renders its exact page (retry #1) (12.4s)
  ✘    4 [mobile-360] › e2e/auth-signout.spec.ts:63:3 › U0j sign-out hard reset › SO-1 admin: one click signs out and resets to the marketplace (retry #1) (13.2s)
  ✘    7 [mobile-360] › e2e/auth-signout.spec.ts:87:3 › U0j sign-out hard reset › SO-2 settings: confirmed sign-out empties the gated surface (17.5s)
  ✘    8 [mobile-360] › e2e/choice-lists.spec.ts:367:7 › choice lists at 360, light › CL-E3 the account list and the panel switch (360, light) (18.9s)
  ✘    9 [mobile-360] › e2e/auth-signout.spec.ts:87:3 › U0j sign-out hard reset › SO-2 settings: confirmed sign-out empties the gated surface (retry #1) (16.9s)
[client-error] console.error: [client-error] gate fetch threw
  ✘   10 [mobile-360] › e2e/choice-lists.spec.ts:367:7 › choice lists at 360, light › CL-E3 the account list and the panel switch (360, light) (retry #1) (18.0s)
  ✘   11 [mobile-360] › e2e/auth-signout.spec.ts:99:3 › U0j sign-out hard reset › SO-3 live guard: a same-tab client sign-out evacuates /admin (13.4s)
[client-error] console.error: [client-error] gate fetch threw
  ✘   12 [mobile-360] › e2e/choice-lists.spec.ts:389:7 › choice lists at 360, light › CL-E10 the account menu's parts equal the other lists' (360, light) (18.9s)
  ✘   13 [mobile-360] › e2e/auth-signout.spec.ts:99:3 › U0j sign-out hard reset › SO-3 live guard: a same-tab client sign-out evacuates /admin (retry #1) (13.1s)
  ✘   15 [mobile-360] › e2e/auth-signout.spec.ts:118:3 › U0j sign-out hard reset › SO-3b reload path: a cleared token means /admin never renders on mount (13.2s)
[client-error] console.error: [client-error] gate fetch threw
  ✘   14 [mobile-360] › e2e/choice-lists.spec.ts:389:7 › choice lists at 360, light › CL-E10 the account menu's parts equal the other lists' (360, light) (retry #1) (19.0s)
  ✘   16 [mobile-360] › e2e/auth-signout.spec.ts:118:3 › U0j sign-out hard reset › SO-3b reload path: a cleared token means /admin never renders on mount (retry #1) (14.3s)
[client-error] console.error: [client-error] gate fetch threw
  ✘   18 [mobile-360] › e2e/choice-lists.spec.ts:448:7 › choice lists at 360, light › CL-E5 the currency picker (360, light) (1.0m)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
  ✘   23 [mobile-360] › e2e/auth-signout.spec.ts:408:3 › U0k session policy › SP-1 idle: the warning appears, then the session is hard-reset (20.9s)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
  ✘   25 [mobile-360] › e2e/auth-signout.spec.ts:408:3 › U0k session policy › SP-1 idle: the warning appears, then the session is hard-reset (retry #1) (21.2s)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
  ✘   26 [mobile-360] › e2e/auth-signout.spec.ts:421:3 › U0k session policy › SP-9 the notice after an idle sign-out says why, and Dismiss takes it away uf:S6d.2 (21.2s)
[client-error] console.error: [client-error] gate fetch threw
  ✘   24 [mobile-360] › e2e/choice-lists.spec.ts:448:7 › choice lists at 360, light › CL-E5 the currency picker (360, light) (retry #1) (1.0m)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
  ✘   27 [mobile-360] › e2e/auth-signout.spec.ts:421:3 › U0k session policy › SP-9 the notice after an idle sign-out says why, and Dismiss takes it away uf:S6d.2 (retry #1) (21.2s)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
--- final 10 lines ---
[e2e:pool] staff e2e-pool-slocal9a-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘  168 [desktop-1280] › e2e/auth-signout.spec.ts:470:3 › U0k session policy › SP-4 cross-tab: signing out in one tab evacuates the other (retry #1) (18.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✘  169 [desktop-1280] › e2e/auth-signout.spec.ts:493:3 › U0k session policy › SP-6 stale stamps from a previous session never sign the new one out (17.0s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✘  170 [desktop-1280] › e2e/auth-signout.spec.ts:493:3 › U0k session policy › SP-6 stale stamps from a previous session never sign the new one out (retry #1) (16.9s)
```

```text
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-CiRU2qCB.js (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-Bgw2uN_9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_entity_bundle (net::ERR_ABORTED)
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    2 [mobile-360] › e2e/admin-guides.spec.ts:125:3 › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not (22.5s)
  ✘    3 [mobile-360] › e2e/admin-guides.spec.ts:125:3 › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not (retry #1) (21.6s)
  ✘    4 [mobile-360] › e2e/admin-guides.spec.ts:168:3 › Admin › the Guide on every block (P-1c, D313) › AG-2 a Guide opens with its four parts in order; the column lines are the shown columns in order; a hidden column loses its line (21.6s)
  ✘    5 [mobile-360] › e2e/admin-guides.spec.ts:168:3 › Admin › the Guide on every block (P-1c, D313) › AG-2 a Guide opens with its four parts in order; the column lines are the shown columns in order; a hidden column loses its line (retry #1) (21.7s)
  ✘    6 [mobile-360] › e2e/admin-guides.spec.ts:213:3 › Admin › the Guide on every block (P-1c, D313) › AG-3 the next link closes the sheet and lands on the named block: the hash, the frame in view, the focus on it (21.7s)
  ✘    7 [mobile-360] › e2e/admin-guides.spec.ts:213:3 › Admin › the Guide on every block (P-1c, D313) › AG-3 the next link closes the sheet and lands on the named block: the hash, the frame in view, the focus on it (retry #1) (21.7s)
  ✘    8 [mobile-360] › e2e/admin-guides.spec.ts:233:3 › Admin › the Guide on every block (P-1c, D313) › AG-4 Escape closes the Guide and hands the focus back to its control (21.7s)
  ✘    9 [mobile-360] › e2e/admin-guides.spec.ts:233:3 › Admin › the Guide on every block (P-1c, D313) › AG-4 Escape closes the Guide and hands the focus back to its control (retry #1) (21.8s)
  ✘   10 [mobile-360] › e2e/admin-guides.spec.ts:246:3 › Admin › the Guide on every block (P-1c, D313) › AG-5 under Amharic the Guide's parts and texts come from the Amharic guide layer (21.7s)
  ✘   11 [mobile-360] › e2e/admin-guides.spec.ts:246:3 › Admin › the Guide on every block (P-1c, D313) › AG-5 under Amharic the Guide's parts and texts come from the Amharic guide layer (retry #1) (21.6s)
  ✘    1 [mobile-360] › e2e/admin-attributes-import.spec.ts:168:3 › C3 attributes console › AT-20 a real-export round trip is a no-op (4.0m)
  ✘   12 [mobile-360] › e2e/admin-guides.spec.ts:276:3 › Admin › the Guide on every block (P-1c, D313) › AG-6 a next whose section the signed-in person may not open leads to the admin landing: no refusal notice, no error, nothing written (22.7s)
  ✘   14 [mobile-360] › e2e/admin-guides.spec.ts:276:3 › Admin › the Guide on every block (P-1c, D313) › AG-6 a next whose section the signed-in person may not open leads to the admin landing: no refusal notice, no error, nothing written (retry #1) (22.8s)
  ✘   15 [mobile-360] › e2e/admin-guides.spec.ts:301:3 › Admin › the Guide on every block (P-1c, D313) › AG-7 the guide layer and the sheet's code are not downloaded before the first open; once opened, a second Guide asks for nothing more (21.7s)
  ✘   16 [mobile-360] › e2e/admin-guides.spec.ts:301:3 › Admin › the Guide on every block (P-1c, D313) › AG-7 the guide layer and the sheet's code are not downloaded before the first open; once opened, a second Guide asks for nothing more (retry #1) (21.8s)
  ✘   17 [mobile-360] › e2e/admin-screening.spec.ts:230:3 › ADMIN SCREENING › SC-1 the queue lists an ad waiting for review (1.0m)
  ✘   18 [mobile-360] › e2e/admin-screening.spec.ts:230:3 › ADMIN SCREENING › SC-1 the queue lists an ad waiting for review (retry #1) (1.0m)
  ✘   13 [mobile-360] › e2e/admin-attributes-import.spec.ts:168:3 › C3 attributes console › AT-20 a real-export round trip is a no-op (retry #1) (4.0m)
  ✘   19 [mobile-360] › e2e/admin-screening.spec.ts:243:3 › ADMIN SCREENING › SC-2 Approve puts the ad on the site (1.0m)
  ✘   28 [mobile-360] › e2e/admin-screening.spec.ts:243:3 › ADMIN SCREENING › SC-2 Approve puts the ad on the site (retry #1) (1.0m)
  ✘   29 [mobile-360] › e2e/admin-screening.spec.ts:262:3 › ADMIN SCREENING › SC-3 Reject keeps the ad off (1.0m)
  ✘   27 [mobile-360] › e2e/admin-attributes-import.spec.ts:728:3 › C3 attributes console › AT-72 unit_am imports as the last column and a file without it leaves it alone (3.0m)
  ✘   30 [mobile-360] › e2e/admin-screening.spec.ts:262:3 › ADMIN SCREENING › SC-3 Reject keeps the ad off (retry #1) (1.0m)
  ✘   32 [mobile-360] › e2e/admin-screening.spec.ts:287:3 › ADMIN SCREENING › SC-4 a person with no role cannot decide (17.5s)
  ✘   33 [mobile-360] › e2e/admin-screening.spec.ts:287:3 › ADMIN SCREENING › SC-4 a person with no role cannot decide (retry #1) (17.5s)
  ✘   34 [mobile-360] › e2e/admin-screening.spec.ts:305:3 › ADMIN SCREENING › SC-16 a reviewer without a fresh second factor cannot decide (17.5s)
  ✘   35 [mobile-360] › e2e/admin-screening.spec.ts:305:3 › ADMIN SCREENING › SC-16 a reviewer without a fresh second factor cannot decide (retry #1) (17.7s)
  ✘   36 [mobile-360] › e2e/admin-screening.spec.ts:324:3 › ADMIN SCREENING › SC-5 an empty search shows the empty message (1.0m)
  ✘   31 [mobile-360] › e2e/admin-attributes-import.spec.ts:728:3 › C3 attributes console › AT-72 unit_am imports as the last column and a file without it leaves it alone (retry #1) (3.0m)
  ✘   37 [mobile-360] › e2e/admin-screening.spec.ts:324:3 › ADMIN SCREENING › SC-5 an empty search shows the empty message (retry #1) (1.0m)
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘   81 [mobile-360] › e2e/admin-screening.spec.ts:692:3 › ADMIN SCREENING › SC-14 Reject at the foot of the preview closes it and keeps the ad off (retry #1) (1.0m)
[e2e:pool] staff e2e-pool-slocal10a-011 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘   82 [mobile-360] › e2e/post-wizard-finder.spec.ts:125:3 › POSTING WIZARD — the category finder (W7) › PW-86 a failing finder leaves the name matches on screen, with the notice (1.0m)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile ×2
```

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /auth/v1/token ({"code":"refresh_token_not_found","message":"Invalid Refresh Token: Refresh Token Not Found"})
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /auth/v1/token ({"code":"refresh_token_not_found","message":"Invalid Refresh Token: Refresh Token Not Found"})
```

## shard 11: no results file

shard 11: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    2 [mobile-360] › e2e/admin-categories-console.spec.ts:106:3 › C2 categories console › CT-1 gating: a plain user is refused; the section renders for an admin (18.3s)
  ✘    8 [mobile-360] › e2e/ad-page.spec.ts:203:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-15 the seller's ad page links to the buyer's view (12.3s)
  ✘    9 [mobile-360] › e2e/admin-categories-console.spec.ts:106:3 › C2 categories console › CT-1 gating: a plain user is refused; the section renders for an admin (retry #1) (17.4s)
  ✘   10 [mobile-360] › e2e/ad-page.spec.ts:203:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-15 the seller's ad page links to the buyer's view (retry #1) (12.7s)
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-DcuXMpD9.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:12:19)
  ✘   12 [mobile-360] › e2e/ad-page.spec.ts:218:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-17 a view counts once per browser session; reloads in the session do not; another session from the same address does; the owner never; the seller's page shows the count; the route refuses a bad id (16.1s)
  ✘   11 [mobile-360] › e2e/admin-categories-console.spec.ts:124:3 › C2 categories console › CT-2 roster: the ratified tree renders, search narrows it, nothing overflows (24.7s)
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-DcuXMpD9.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:12:19)
  ✘   13 [mobile-360] › e2e/ad-page.spec.ts:218:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-17 a view counts once per browser session; reloads in the session do not; another session from the same address does; the owner never; the seller's page shows the count; the route refuses a bad id (retry #1) (15.1s)
  ✘   14 [mobile-360] › e2e/admin-categories-console.spec.ts:124:3 › C2 categories console › CT-2 roster: the ratified tree renders, search narrows it, nothing overflows (retry #1) (23.3s)
  ✘   17 [mobile-360] › e2e/ad-page.spec.ts:422:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6) (13.0s)
  ✘   18 [mobile-360] › e2e/admin-categories-console.spec.ts:153:3 › C2 categories console › CT-31 the roster filter groups children under their parent, marks retired rows, and scopes the roster to a subtree (1.0m)
  ✘   19 [mobile-360] › e2e/ad-page.spec.ts:422:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6) (retry #1) (1.0m)
  ✘   21 [mobile-360] › e2e/ad-page.spec.ts:503:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart (12.1s)
  ✘   22 [mobile-360] › e2e/ad-page.spec.ts:503:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart (retry #1) (12.0s)
  ✘   20 [mobile-360] › e2e/admin-categories-console.spec.ts:153:3 › C2 categories console › CT-31 the roster filter groups children under their parent, marks retired rows, and scopes the roster to a subtree (retry #1) (1.0m)
  ✘   23 [mobile-360] › e2e/ad-page.spec.ts:581:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-29 Report on the buyer's page: signed out, the link signs in and comes back to #report; signed in, the dialog sends a reason and a note once and thanks; a second report says already reported; the owner's page has no Report (1.0m)
  ✘   24 [mobile-360] › e2e/admin-categories-console.spec.ts:273:3 › C2 categories console › CT-3 create + edit: a scratch category is born and renamed through step-up (1.0m)
  ✘   25 [mobile-360] › e2e/ad-page.spec.ts:581:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-29 Report on the buyer's page: signed out, the link signs in and comes back to #report; signed in, the dialog sends a reason and a note once and thanks; a second report says already reported; the owner's page has no Report (retry #1) (1.0m)
  ✘   27 [mobile-360] › e2e/ad-page.spec.ts:645:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-30 Share: rows and links, Copy and QR counted by channel, native sharing where supported, buyer and owner counters (14.9s)
  ✘   26 [mobile-360] › e2e/admin-categories-console.spec.ts:273:3 › C2 categories console › CT-3 create + edit: a scratch category is born and renamed through step-up (retry #1) (1.0m)
  ✘   28 [mobile-360] › e2e/ad-page.spec.ts:645:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-30 Share: rows and links, Copy and QR counted by channel, native sharing where supported, buyer and owner counters (retry #1) (14.9s)
  ✘   29 [mobile-360] › e2e/admin-categories-console.spec.ts:305:3 › C2 categories console › CT-4 visibility window: a future window is stored as DB truth (1.0m)
  ✘   32 [mobile-360] › e2e/ad-page.spec.ts:790:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-33 the seller's own ad page shares a live ad only (1.0m)
  ✘   33 [mobile-360] › e2e/admin-categories-console.spec.ts:305:3 › C2 categories console › CT-4 visibility window: a future window is stored as DB truth (retry #1) (1.0m)
  ✘   34 [mobile-360] › e2e/ad-page.spec.ts:790:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-33 the seller's own ad page shares a live ad only (retry #1) (1.0m)
  ✘   42 [mobile-360] › e2e/ad-page.spec.ts:1213:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-40 an address never reveals: only the visitor's own tap does (D201 §14) (12.6s)
  ✘   43 [mobile-360] › e2e/ad-page.spec.ts:1213:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-40 an address never reveals: only the visitor's own tap does (D201 §14) (retry #1) (13.0s)
  ✘   35 [mobile-360] › e2e/admin-categories-console.spec.ts:336:3 › C2 categories console › CT-5 exclusions: saving a country set writes the exclusion rows (1.0m)
  ✘   45 [mobile-360] › e2e/ad-page.spec.ts:1361:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-43 the buyer reads his own map words (15.2s)
--- final 10 lines ---
[e2e:pool] staff e2e-pool-slocal11a-000 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✘  107 [mobile-360] › e2e/admin-users.spec.ts:604:3 › D189 deactivated staff › AU-14 a deactivated staff account holds no permission: the staff door refuses it and has_permission answers false (D189) (1.0m)
[e2e:pool] staff e2e-pool-slocal11a-000 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

```text
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-OwU-b6sw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/agree-to-document-DKnxU0WQ.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal-text-BMbZg1Ax.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/checkbox-C_SZC7wF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/control-class-BiCwi1tx.js (net::ERR_ABORTED)
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-DcuXMpD9.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-7PAZ8dOm.js:12:19)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-CWenSbYl.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/agree-to-document-DKnxU0WQ.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal.accept-BweTbmwc.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/legal-text-BMbZg1Ax.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/control-class-BiCwi1tx.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_seller_line (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-DWJr-tPX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-OwU-b6sw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/checkbox-C_SZC7wF.js (net::ERR_ABORTED)
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    7 [mobile-360] › e2e/admin-attributes-links.spec.ts:452:3 › C3 attributes console › AT-38 an inherited echo does not collide with a direct row (32.6s)
  ✘    4 [mobile-360] › e2e/admin-screening-reject.spec.ts:122:3 › ADMIN SCREENING REJECT › SRJ-1 a Reject with no reason is not sent: the dialog asks for one (1.0m)
  ✘    8 [mobile-360] › e2e/admin-attributes-links.spec.ts:452:3 › C3 attributes console › AT-38 an inherited echo does not collide with a direct row (retry #1) (32.5s)
  ✘    9 [mobile-360] › e2e/admin-screening-reject.spec.ts:122:3 › ADMIN SCREENING REJECT › SRJ-1 a Reject with no reason is not sent: the dialog asks for one (retry #1) (1.0m)
  ✘   11 [mobile-360] › e2e/admin-attributes-links.spec.ts:605:3 › C3 attributes console › AT-42 toggling Required keeps the card rank and never loses the link (1.0m)
  ✘   12 [mobile-360] › e2e/admin-screening-reject.spec.ts:134:3 › ADMIN SCREENING REJECT › SRJ-2 Other with no note is not sent: the dialog asks for the note (1.0m)
  ✘   13 [mobile-360] › e2e/admin-attributes-links.spec.ts:605:3 › C3 attributes console › AT-42 toggling Required keeps the card rank and never loses the link (retry #1) (1.0m)
  ✘   14 [mobile-360] › e2e/admin-screening-reject.spec.ts:134:3 › ADMIN SCREENING REJECT › SRJ-2 Other with no note is not sent: the dialog asks for the note (retry #1) (1.0m)
  ✘   15 [mobile-360] › e2e/admin-attributes-links.spec.ts:683:3 › C3 attributes console › AT-80 a second card tick waits for the first and both attributes stay on the card (1.0m)
  ✘   16 [mobile-360] › e2e/admin-screening-reject.spec.ts:146:3 › ADMIN SCREENING REJECT › SRJ-3 a reason and a note reject the ad; the audit row and the seller's notice name both (1.0m)
  ✘   17 [mobile-360] › e2e/admin-attributes-links.spec.ts:683:3 › C3 attributes console › AT-80 a second card tick waits for the first and both attributes stay on the card (retry #1) (1.0m)
  ✘   18 [mobile-360] › e2e/admin-screening-reject.spec.ts:146:3 › ADMIN SCREENING REJECT › SRJ-3 a reason and a note reject the ad; the audit row and the seller's notice name both (retry #1) (1.0m)
  ✘   20 [mobile-360] › e2e/admin-screening-reject.spec.ts:168:3 › ADMIN SCREENING REJECT › SRJ-4 the ticked ads take one reason, one notice each (1.0m)
  ✘   21 [mobile-360] › e2e/admin-screening-reject.spec.ts:168:3 › ADMIN SCREENING REJECT › SRJ-4 the ticked ads take one reason, one notice each (retry #1) (1.0m)
  ✘   19 [mobile-360] › e2e/admin-attributes-links.spec.ts:782:3 › C3 attributes console › AT-59 the link editor's Save reflects change, saved and error (3.0m)
  ✘   22 [mobile-360] › e2e/admin-screening-reject.spec.ts:202:3 › ADMIN SCREENING REJECT › SRJ-5 an Approve asks for no reason (1.0m)
  ✘   24 [mobile-360] › e2e/admin-screening-reject.spec.ts:202:3 › ADMIN SCREENING REJECT › SRJ-5 an Approve asks for no reason (retry #1) (1.0m)
  ✘   25 [mobile-360] › e2e/admin-translations-console.spec.ts:106:3 › U4b translations console › TR-1 gating: a permissionless user is refused; a super admin sees the roster (16.7s)
  ✘   26 [mobile-360] › e2e/admin-translations-console.spec.ts:106:3 › U4b translations console › TR-1 gating: a permissionless user is refused; a super admin sees the roster (retry #1) (16.8s)
  ✘   27 [mobile-360] › e2e/admin-translations-console.spec.ts:128:3 › U4b translations console › TR-38 the roster on the agreed blocks: heading, Columns, the footer (11.4s)
  ✘   28 [mobile-360] › e2e/admin-translations-console.spec.ts:128:3 › U4b translations console › TR-38 the roster on the agreed blocks: heading, Columns, the footer (retry #1) (11.4s)
  ✘   23 [mobile-360] › e2e/admin-attributes-links.spec.ts:782:3 › C3 attributes console › AT-59 the link editor's Save reflects change, saved and error (retry #1) (3.0m)
  ✘   29 [mobile-360] › e2e/admin-translations-console.spec.ts:151:3 › U4b translations console › TR-2 roster shows every language including admin-only ones (11.4s)
  ✘   31 [mobile-360] › e2e/admin-translations-console.spec.ts:151:3 › U4b translations console › TR-2 roster shows every language including admin-only ones (retry #1) (11.7s)
  ✘   34 [mobile-360] › e2e/admin-translations-console.spec.ts:168:3 › U4b translations console › TR-3 the strings page lists keys with source and status (11.4s)
  ✘   35 [mobile-360] › e2e/admin-translations-console.spec.ts:168:3 › U4b translations console › TR-3 the strings page lists keys with source and status (retry #1) (11.4s)
  ✘   36 [mobile-360] › e2e/admin-translations-console.spec.ts:184:3 › U4b translations console › TR-4 scope: a translator outside the language is refused by the SERVER (1.0m)
  ✘   37 [mobile-360] › e2e/admin-translations-console.spec.ts:184:3 › U4b translations console › TR-4 scope: a translator outside the language is refused by the SERVER (retry #1) (1.0m)
  ✘   33 [mobile-360] › e2e/admin-attributes-links.spec.ts:1152:3 › C3 attributes console › AT-61 the import dialog previews and confirms a links-only file (3.0m)
  ✘   38 [mobile-360] › e2e/admin-translations-console.spec.ts:204:3 › U4b translations console › TR-5 filters live in the URL and survive a reload (1.0m)
--- final 10 lines ---
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘   60 [mobile-360] › e2e/admin-translations-console.spec.ts:504:3 › U4b translations console › TR-10 translator card proves both permission states (21.7s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    1 [mobile-360] › e2e/admin-roles.spec.ts:134:3 › U2 roles console › RP-1 gating: moderator refused, admin sees the list, signed-out deep link redirects (12.9s)
  ✘    2 [mobile-360] › e2e/admin-monetisation.spec.ts:488:3 › P-1b Admin › Monetisation › MON-1 the menu entry, the order strip and the three blocks on both twins, no horizontal overflow; a level opens to its perks and prices; the real rows are read (21.9s)
  ✘    3 [mobile-360] › e2e/admin-roles.spec.ts:134:3 › U2 roles console › RP-1 gating: moderator refused, admin sees the list, signed-out deep link redirects (retry #1) (12.3s)
  ✘    4 [mobile-360] › e2e/admin-monetisation.spec.ts:488:3 › P-1b Admin › Monetisation › MON-1 the menu entry, the order strip and the three blocks on both twins, no horizontal overflow; a level opens to its perks and prices; the real rows are read (retry #1) (21.4s)
  ✘    6 [mobile-360] › e2e/admin-monetisation.spec.ts:553:3 › P-1b Admin › Monetisation › MON-2 gating: a reviewer has no entry and a deep link is turned away; a packages:view-only staff sees the blocks without a verb; the doors refuse both by name (22.4s)
  ✘    5 [mobile-360] › e2e/admin-roles.spec.ts:168:3 › U2 roles console › RP-2 create: a super admin creates a custom role through step-up (1.0m)
  ✘    7 [mobile-360] › e2e/admin-monetisation.spec.ts:553:3 › P-1b Admin › Monetisation › MON-2 gating: a reviewer has no entry and a deep link is turned away; a packages:view-only staff sees the blocks without a verb; the doors refuse both by name (retry #1) (22.3s)
  ✘    9 [mobile-360] › e2e/admin-monetisation.spec.ts:632:3 › P-1b Admin › Monetisation › MON-3 /admin/packages and /admin/coverage send their reader to the console (21.5s)
  ✘   10 [mobile-360] › e2e/admin-monetisation.spec.ts:632:3 › P-1b Admin › Monetisation › MON-3 /admin/packages and /admin/coverage send their reader to the console (retry #1) (21.4s)
  ✘    8 [mobile-360] › e2e/admin-roles.spec.ts:168:3 › U2 roles console › RP-2 create: a super admin creates a custom role through step-up (retry #1) (1.0m)
  ✘   11 [mobile-360] › e2e/admin-monetisation.spec.ts:644:3 › P-1b Admin › Monetisation › MON-4 a level is created with its perks and both names, shown under the language switch, edited, and attributed to its author and editor by name (21.5s)
  ✘   13 [mobile-360] › e2e/admin-monetisation.spec.ts:644:3 › P-1b Admin › Monetisation › MON-4 a level is created with its perks and both names, shown under the language switch, edited, and attributed to its author and editor by name (retry #1) (21.5s)
  ✘   14 [mobile-360] › e2e/admin-monetisation.spec.ts:765:3 › P-1b Admin › Monetisation › MON-5 a reach row is created without perks, shown in the Reach block, and refused by name when perks are sent to it (21.4s)
  ✘   12 [mobile-360] › e2e/admin-roles.spec.ts:181:3 › U2 roles console › RP-3 matrix: grant then revoke a benign permission, persisted across reload (1.0m)
  ✘   15 [mobile-360] › e2e/admin-monetisation.spec.ts:765:3 › P-1b Admin › Monetisation › MON-5 a reach row is created without perks, shown in the Reach block, and refused by name when perks are sent to it (retry #1) (21.5s)
  ✘   17 [mobile-360] › e2e/admin-monetisation.spec.ts:817:3 › P-1b Admin › Monetisation › MON-6 per-category perks inside the level's row: Add override names the level; a root's days and a market's days-and-photos are saved through the door; level_perks_for answers by precedence for days AND max_photos; the cleared cell falls back (36.7s)
  ✘   16 [mobile-360] › e2e/admin-roles.spec.ts:181:3 › U2 roles console › RP-3 matrix: grant then revoke a benign permission, persisted across reload (retry #1) (1.0m)
  ✘   19 [mobile-360] › e2e/admin-roles.spec.ts:211:3 › U2 roles console › RP-4 system lock: super_admin role is read-only in UI and refused by the RPCs (11.4s)
  ✘   20 [mobile-360] › e2e/admin-roles.spec.ts:211:3 › U2 roles console › RP-4 system lock: super_admin role is read-only in UI and refused by the RPCs (retry #1) (11.4s)
  ✘   18 [mobile-360] › e2e/admin-monetisation.spec.ts:817:3 › P-1b Admin › Monetisation › MON-6 per-category perks inside the level's row: Add override names the level; a root's days and a market's days-and-photos are saved through the door; level_perks_for answers by precedence for days AND max_photos; the cleared cell falls back (retry #1) (36.7s)
  ✘   22 [mobile-360] › e2e/admin-monetisation.spec.ts:951:3 › P-1b Admin › Monetisation › MON-7 a season: a root ending in ten days caps the level's days and names season_until; an ended season answers 0 (21.6s)
  ✘   23 [mobile-360] › e2e/admin-monetisation.spec.ts:951:3 › P-1b Admin › Monetisation › MON-7 a season: a root ending in ten days caps the level's days and names season_until; an ended season answers 0 (retry #1) (21.5s)
  ✘   21 [mobile-360] › e2e/admin-roles.spec.ts:251:3 › U2 roles console › RP-5 delete guards: members block deletion; typed confirm deletes (1.0m)
  ✘   24 [mobile-360] › e2e/admin-monetisation.spec.ts:984:3 › P-1b Admin › Monetisation › MON-8 Add price inside the product's row names the product; the saved row reads Market · Category with its credit cost; a price for every market and a narrower one; the row's search narrows (21.5s)
  ✘   26 [mobile-360] › e2e/admin-monetisation.spec.ts:984:3 › P-1b Admin › Monetisation › MON-8 Add price inside the product's row names the product; the saved row reads Market · Category with its credit cost; a price for every market and a narrower one; the row's search narrows (retry #1) (21.5s)
  ✘   27 [mobile-360] › e2e/admin-monetisation.spec.ts:1067:3 › P-1b Admin › Monetisation › MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow (21.5s)
  ✘   25 [mobile-360] › e2e/admin-roles.spec.ts:251:3 › U2 roles console › RP-5 delete guards: members block deletion; typed confirm deletes (retry #1) (1.0m)
  ✘   29 [mobile-360] › e2e/admin-roles.spec.ts:283:3 › U2 roles console › RP-6 revocation path: unenrolling the factor refuses the next change @private-identity (16.6s)
  ✘   28 [mobile-360] › e2e/admin-monetisation.spec.ts:1067:3 › P-1b Admin › Monetisation › MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow (retry #1) (21.6s)
  ✘   30 [mobile-360] › e2e/admin-roles.spec.ts:283:3 › U2 roles console › RP-6 revocation path: unenrolling the factor refuses the next change @private-identity (retry #1) (16.9s)
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘   89 [mobile-360] › e2e/post-wizard-pricing.spec.ts:465:3 › POSTING WIZARD › PW-57 a per-quintal basis keeps the period once and reviews as a price per quintal (retry #1) (1.0m)
  ✘   90 [mobile-360] › e2e/post-wizard-units.spec.ts:62:3 › POSTING WIZARD — UNITS › PW-161 a number's unit reads in English, and in Amharic under Amharic (1.0m)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    2 [mobile-360] › e2e/admin-locations.spec.ts:115:3 › L2a locations console › LT-1 gating: a plain user is refused; the roster, its toolbar and the header's actions render for an admin (19.6s)
  ✘    1 [mobile-360] › e2e/admin-attributes-safety.spec.ts:156:3 › Bundle 7 attribute safety › AT-81 the editor names the listings holding an answer a type change removes (24.5s)
  ✘    3 [mobile-360] › e2e/admin-locations.spec.ts:115:3 › L2a locations console › LT-1 gating: a plain user is refused; the roster, its toolbar and the header's actions render for an admin (retry #1) (17.6s)
  ✘    4 [mobile-360] › e2e/admin-attributes-safety.spec.ts:156:3 › Bundle 7 attribute safety › AT-81 the editor names the listings holding an answer a type change removes (retry #1) (22.6s)
  ✘    5 [mobile-360] › e2e/admin-locations.spec.ts:173:3 › L2a locations console › LT-2 roster: the seeded ET tree renders, an alias narrows the search, the level filter scopes, nothing overflows (22.3s)
  ✘    6 [mobile-360] › e2e/admin-attributes-safety.spec.ts:188:3 › Bundle 7 attribute safety › AT-73 Remove from a category names the listings that hold an answer, and removes (22.7s)
  ✘    7 [mobile-360] › e2e/admin-locations.spec.ts:173:3 › L2a locations console › LT-2 roster: the seeded ET tree renders, an alias narrows the search, the level filter scopes, nothing overflows (retry #1) (22.2s)
  ✘    8 [mobile-360] › e2e/admin-attributes-safety.spec.ts:188:3 › Bundle 7 attribute safety › AT-73 Remove from a category names the listings that hold an answer, and removes (retry #1) (22.8s)
  ✘    9 [mobile-360] › e2e/admin-locations.spec.ts:251:3 › L2a locations console › LT-3 create chain: region → city → sub-city are born retired with their ancestry filled, and activate top-down (22.2s)
  ✘   10 [mobile-360] › e2e/admin-attributes-safety.spec.ts:239:3 › Bundle 7 attribute safety › AT-73b a failed holders read shows its error, keeps the confirm disabled and removes nothing (22.2s)
  ✘   11 [mobile-360] › e2e/admin-locations.spec.ts:251:3 › L2a locations console › LT-3 create chain: region → city → sub-city are born retired with their ancestry filled, and activate top-down (retry #1) (22.2s)
  ✘   12 [mobile-360] › e2e/admin-attributes-safety.spec.ts:239:3 › Bundle 7 attribute safety › AT-73b a failed holders read shows its error, keeps the confirm disabled and removes nothing (retry #1) (22.2s)
  ✘   13 [mobile-360] › e2e/admin-locations.spec.ts:362:3 › L2a locations console › LT-4 path rule: retiring a scratch region hides its active descendants from the public tree (22.2s)
  ✘   14 [mobile-360] › e2e/admin-attributes-safety.spec.ts:286:3 › Bundle 7 attribute safety › AT-74 a merge is refused while a listing holds a source's answer, and merges when none does (22.7s)
  ✘   15 [mobile-360] › e2e/admin-locations.spec.ts:362:3 › L2a locations console › LT-4 path rule: retiring a scratch region hides its active descendants from the public tree (retry #1) (22.3s)
  ✘   16 [mobile-360] › e2e/admin-attributes-safety.spec.ts:286:3 › Bundle 7 attribute safety › AT-74 a merge is refused while a listing holds a source's answer, and merges when none does (retry #1) (22.7s)
  ✘   17 [mobile-360] › e2e/admin-locations.spec.ts:436:3 › L2a locations console › LT-5 delete guard: a parent is refused, then the chain deletes deepest-first with the typed address (22.3s)
  ✘   18 [mobile-360] › e2e/admin-attributes-safety.spec.ts:333:3 › Bundle 7 attribute safety › AT-75 the import preview names the holders of an unlinked question and a removed answer (22.7s)
  ✘   19 [mobile-360] › e2e/admin-locations.spec.ts:436:3 › L2a locations console › LT-5 delete guard: a parent is refused, then the chain deletes deepest-first with the typed address (retry #1) (22.3s)
  ✘   20 [mobile-360] › e2e/admin-attributes-safety.spec.ts:333:3 › Bundle 7 attribute safety › AT-75 the import preview names the holders of an unlinked question and a removed answer (retry #1) (22.6s)
  ✘   21 [mobile-360] › e2e/admin-locations.spec.ts:518:3 › L2a locations console › LT-6 step-up: an unproven factor cannot move a row; once proven the move carries the descendants @private-identity (17.5s)
  ✘   23 [mobile-360] › e2e/admin-locations.spec.ts:518:3 › L2a locations console › LT-6 step-up: an unproven factor cannot move a row; once proven the move carries the descendants @private-identity (retry #1) (17.5s)
  ✘   24 [mobile-360] › e2e/admin-locations.spec.ts:613:3 › L2a locations console › LT-7 import round trip: a three-row file previews, commits, exports, deletes and undoes with the original ids (22.1s)
  ✘   22 [mobile-360] › e2e/admin-attributes-safety.spec.ts:376:3 › Bundle 7 attribute safety › AT-76 the order control refuses a child above its parent and accepts the right order (1.0m)
  ✘   25 [mobile-360] › e2e/admin-locations.spec.ts:613:3 › L2a locations console › LT-7 import round trip: a three-row file previews, commits, exports, deletes and undoes with the original ids (retry #1) (22.1s)
  ✘   27 [mobile-360] › e2e/admin-locations.spec.ts:753:3 › L2a locations console › LT-15 an imported place name is in the name table after commit and gone after undo (22.2s)
  ✘   28 [mobile-360] › e2e/admin-locations.spec.ts:753:3 › L2a locations console › LT-15 an imported place name is in the name table after commit and gone after undo (retry #1) (22.2s)
  ✘   26 [mobile-360] › e2e/admin-attributes-safety.spec.ts:376:3 › Bundle 7 attribute safety › AT-76 the order control refuses a child above its parent and accepts the right order (retry #1) (1.0m)
  ✘   29 [mobile-360] › e2e/admin-locations.spec.ts:807:3 › L2a locations console › LT-7b the editor round-trips a row without dropping a stored field (22.4s)
  ✘   31 [mobile-360] › e2e/admin-locations.spec.ts:807:3 › L2a locations console › LT-7b the editor round-trips a row without dropping a stored field (retry #1) (22.2s)
--- final 10 lines ---
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[client-error] console.error: Failed to load resource: the server responded with a status of 401 ()
[client-error] console.error: Failed to load resource: the server responded with a status of 401 ()
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"})
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"})
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘  206 [desktop-1280] › e2e/feed-screens.spec.ts:567:3 › FEED SCREENS › FS-19 a sign-in ended in another tab lands the listings page on Home with the notice; the listings page's Sign in brings the person back to it; an idle sign-out lands on Home too uf:S1.21 (retry #1) (26.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
[client-error] console.error: Failed to load resource: the server responded with a status of 401 () ×2
[client-error] HTTP 401 POST /rest/v1/rpc/my_legal_status ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_legal_status"}) ×2
```

## shard 15: no results file

shard 15: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘    1 [mobile-360] › e2e/admin-listings-detail.spec.ts:118:3 › ADMIN LISTINGS — one listing › AL-34 Allow on the listing's photos card shows a photo kept for review to buyers, through the second factor uf:A6.5 (27.5s)
  ✘    3 [mobile-360] › e2e/admin-listings-detail.spec.ts:118:3 › ADMIN LISTINGS — one listing › AL-34 Allow on the listing's photos card shows a photo kept for review to buyers, through the second factor uf:A6.5 (retry #1) (22.5s)
  ✘    2 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:62:3 › C2 categories console › CT-12 lifecycle: a retired category is reactivated through step-up (1.0m)
  ✘    4 [mobile-360] › e2e/admin-listings-detail.spec.ts:148:3 › ADMIN LISTINGS — one listing › AL-35 the edit page opened directly by a staff member who may view but not enforce does not open: the staff home says so and nothing is written (INC-1363) uf:A7.6 (23.4s)
  ✘    6 [mobile-360] › e2e/admin-listings-detail.spec.ts:148:3 › ADMIN LISTINGS — one listing › AL-35 the edit page opened directly by a staff member who may view but not enforce does not open: the staff home says so and nothing is written (INC-1363) uf:A7.6 (retry #1) (23.4s)
  ✘    5 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:62:3 › C2 categories console › CT-12 lifecycle: a retired category is reactivated through step-up (retry #1) (1.0m)
  ✘   17 [mobile-360] › e2e/offline.spec.ts:15:3 › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself (12.4s)
  ✘   18 [mobile-360] › e2e/offline.spec.ts:15:3 › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself (retry #1) (11.9s)
  ✘   16 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:157:3 › C2 categories console › CT-13 lifecycle: a typed-slug delete removes the row and its dependents (1.0m)
  ✘   28 [mobile-360] › e2e/post-wizard-place.spec.ts:276:3 › POSTING WIZARD › PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan (1.0m)
  ✘   29 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:157:3 › C2 categories console › CT-13 lifecycle: a typed-slug delete removes the row and its dependents (retry #1) (1.0m)
  ✘   31 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:237:3 › C2 categories console › CT-14 catch-all law: never a parent, refused server-side, no move verbs (21.8s)
  ✘   30 [mobile-360] › e2e/post-wizard-place.spec.ts:276:3 › POSTING WIZARD › PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan (retry #1) (1.0m)
  ✘   32 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:237:3 › C2 categories console › CT-14 catch-all law: never a parent, refused server-side, no move verbs (retry #1) (21.9s)
  ✘   33 [mobile-360] › e2e/post-wizard-place.spec.ts:419:3 › POSTING WIZARD › PW-12 who: the alias is checked against the door, messages cannot be switched off, and a shown channel is stored (1.0m)
  ✘   34 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:294:3 › C2 categories console › CT-15 reorder: Move up flips the order with no step-up, catch-all last (1.0m)
  ✘   35 [mobile-360] › e2e/post-wizard-place.spec.ts:419:3 › POSTING WIZARD › PW-12 who: the alias is checked against the door, messages cannot be switched off, and a shown channel is stored (retry #1) (1.0m)
  ✘   36 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:294:3 › C2 categories console › CT-15 reorder: Move up flips the order with no step-up, catch-all last (retry #1) (1.0m)
  ✘   37 [mobile-360] › e2e/post-wizard-place.spec.ts:509:3 › POSTING WIZARD › PW-112 who: a new post opens with the last post's channels, stored on the draft unchanged (1.0m)
  ✘   38 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:424:3 › C2 categories console › CT-44 a second Move up waits for the first and lands from the new order (1.0m)
  ✘   39 [mobile-360] › e2e/post-wizard-place.spec.ts:509:3 › POSTING WIZARD › PW-112 who: a new post opens with the last post's channels, stored on the draft unchanged (retry #1) (1.0m)
  ✘   40 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:424:3 › C2 categories console › CT-44 a second Move up waits for the first and lands from the new order (retry #1) (1.0m)
  ✘   41 [mobile-360] › e2e/post-wizard-place.spec.ts:553:3 › POSTING WIZARD › PW-13 review: the preview shows what was answered, and Publish lands in review — never live (1.0m)
  ✘   42 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:527:3 › C2 categories console › CT-16 return path: closing a secondary dialog returns to the open editor (1.0m)
  ✘   43 [mobile-360] › e2e/post-wizard-place.spec.ts:553:3 › POSTING WIZARD › PW-13 review: the preview shows what was answered, and Publish lands in review — never live (retry #1) (1.0m)
  ✘   44 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:527:3 › C2 categories console › CT-16 return path: closing a secondary dialog returns to the open editor (retry #1) (1.0m)
  ✘   46 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:573:3 › C2 categories console › CT-17 create flow: two steps, chained countries + position, image (1.0m)
  ✘   47 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:573:3 › C2 categories console › CT-17 create flow: two steps, chained countries + position, image (retry #1) (1.0m)
  ✘   45 [mobile-360] › e2e/post-wizard-place.spec.ts:648:3 › POSTING WIZARD › PW-30 review and buyer preview render option labels, units, multi-values and booleans (2.9m)
  ✘   49 [mobile-360] › e2e/post-wizard-place.spec.ts:648:3 › POSTING WIZARD › PW-30 review and buyer preview render option labels, units, multi-values and booleans (retry #1) (2.9m)
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
  ✘   70 [mobile-360] › e2e/post-wizard-place.spec.ts:999:3 › POSTING WIZARD › PW-80 a city is required: marked before Next, refused and scrolled to on Next, cleared by a city (1.0m)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✘   73 [mobile-360] › e2e/post-wizard-place.spec.ts:999:3 › POSTING WIZARD › PW-80 a city is required: marked before Next, refused and scrolled to on Next, cleared by a city (retry #1) (1.0m)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (30) ---
  ✘   14 [mobile-360] › e2e/ad-page-doors.spec.ts:382:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6) (950ms)
  ✘   17 [mobile-360] › e2e/ad-page-doors.spec.ts:382:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6) (retry #1) (1.1s)
  ✘   19 [mobile-360] › e2e/ad-page-doors.spec.ts:459:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a) (1.2s)
  ✘   21 [mobile-360] › e2e/ad-page-doors.spec.ts:459:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a) (retry #1) (999ms)
  ✘   22 [mobile-360] › e2e/ad-page-doors.spec.ts:546:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-22 a new account is held to five reveals its first day (D201 §6b) (703ms)
  ✘   23 [mobile-360] › e2e/ad-page-doors.spec.ts:546:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-22 a new account is held to five reveals its first day (D201 §6b) (retry #1) (704ms)
  ✘   20 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE attributes › @private-identity IG-3 attributes: a changed file cannot be committed and previews are rate limited (16.6s)
  ✘   29 [mobile-360] › e2e/locale-format.spec.ts:40:1 › LF-E1 an Amharic account sees the full Amharic month on My listings (11.6s)
  ✘   30 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE attributes › @private-identity IG-3 attributes: a changed file cannot be committed and previews are rate limited (retry #1) (16.6s)
  ✘   31 [mobile-360] › e2e/locale-format.spec.ts:40:1 › LF-E1 an Amharic account sees the full Amharic month on My listings (retry #1) (11.9s)
  ✘   34 [mobile-360] › e2e/name-check-queue.spec.ts:68:3 › SCREENING — the seller names held for review (N1b-3, INC-977) › NCQ-E2E-1 Allow: a held name is listed with what it imitates; staff allow it under step-up; buyers see it again (732ms)
  ✘   36 [mobile-360] › e2e/name-check-queue.spec.ts:68:3 › SCREENING — the seller names held for review (N1b-3, INC-977) › NCQ-E2E-1 Allow: a held name is listed with what it imitates; staff allow it under step-up; buyers see it again (retry #1) (714ms)
  ✘   37 [mobile-360] › e2e/name-check-queue.spec.ts:121:3 › SCREENING — the seller names held for review (N1b-3, INC-977) › NCQ-E2E-2 Rename: the row opens the user's editor; staff rename; the new name is not held and buyers see it (527ms)
  ✘   38 [mobile-360] › e2e/name-check-queue.spec.ts:121:3 › SCREENING — the seller names held for review (N1b-3, INC-977) › NCQ-E2E-2 Rename: the row opens the user's editor; staff rename; the new name is not held and buyers see it (retry #1) (546ms)
  ✘   39 [mobile-360] › e2e/name-check-queue.spec.ts:168:3 › SCREENING — the seller names held for review (N1b-3, INC-977) › NCQ-E2E-4 a name the AI could not check five times: listed as such, still shown to buyers; staff allow it (J-1, INC-1002) (541ms)
  ✘   40 [mobile-360] › e2e/name-check-queue.spec.ts:168:3 › SCREENING — the seller names held for review (N1b-3, INC-977) › NCQ-E2E-4 a name the AI could not check five times: listed as such, still shown to buyers; staff allow it (J-1, INC-1002) (retry #1) (535ms)
  ✘   35 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE categories › @private-identity IG-3 categories: a changed file cannot be committed and previews are rate limited (16.6s)
  ✘   41 [mobile-360] › e2e/post-wizard-category.spec.ts:192:3 › POSTING WIZARD › PW-1 the shell renders one step of eight, Back and Next both closed (11.7s)
  ✘   43 [mobile-360] › e2e/post-wizard-category.spec.ts:192:3 › POSTING WIZARD › PW-1 the shell renders one step of eight, Back and Next both closed (retry #1) (11.6s)
  ✘   42 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE categories › @private-identity IG-3 categories: a changed file cannot be committed and previews are rate limited (retry #1) (16.6s)
  ✘   47 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE translations › @private-identity IG-3 translations: a changed file cannot be committed and previews are rate limited (16.4s)
  ✘   48 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE translations › @private-identity IG-3 translations: a changed file cannot be committed and previews are rate limited (retry #1) (16.5s)
  ✘   44 [mobile-360] › e2e/post-wizard-category.spec.ts:217:3 › POSTING WIZARD › PW-2 search-to-leaf chooses a category and creates the draft at once (1.0m)
  ✘   52 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE locations-countries › @private-identity IG-3 locations-countries: a changed file cannot be committed and previews are rate limited (16.4s)
  ✘   54 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE locations-countries › @private-identity IG-3 locations-countries: a changed file cannot be committed and previews are rate limited (retry #1) (16.9s)
  ✘   57 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE locations-locations › @private-identity IG-3 locations-locations: a changed file cannot be committed and previews are rate limited (16.4s)
  ✘   58 [mobile-360] › e2e/import-security.spec.ts:798:5 › IMPORT-GATE locations-locations › @private-identity IG-3 locations-locations: a changed file cannot be committed and previews are rate limited (retry #1) (16.5s)
  ✘   53 [mobile-360] › e2e/post-wizard-category.spec.ts:217:3 › POSTING WIZARD › PW-2 search-to-leaf chooses a category and creates the draft at once (retry #1) (1.0m)
  ✘   62 [mobile-360] › e2e/post-wizard-category.spec.ts:241:3 › POSTING WIZARD › PW-52 a category with an icon name shows its glyph; one without shows none (D38) (21.7s)
  ✘   63 [mobile-360] › e2e/post-wizard-category.spec.ts:241:3 › POSTING WIZARD › PW-52 a category with an icon name shows its glyph; one without shows none (D38) (retry #1) (21.7s)
--- final 10 lines ---
✘  117 [mobile-360] › e2e/post-wizard-category.spec.ts:1277:3 › POSTING WIZARD › PW-187 Post from the home page never shows the home page inside the form's frame (INC-581) (21.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
  ✘  118 [mobile-360] › e2e/post-wizard-category.spec.ts:1277:3 › POSTING WIZARD › PW-187 Post from the home page never shows the home page inside the form's frame (INC-581) (retry #1) (11.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✘  116 [mobile-360] › e2e/post-wizard-specs.spec.ts:778:5 › POSTING WIZARD › PW-77 the first refused field's label lands below the header (D2, no-preference) (retry #1) (1.0m)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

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

```text
[client-error] request failed: GET /api/categories/tree (net::ERR_ABORTED)
```
