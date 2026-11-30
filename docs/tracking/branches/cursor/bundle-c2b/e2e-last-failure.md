# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46334999439
- Commit: `09cdfece8b3e043b7e26f6b0b724f6345ef2cd0a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-abb7bb915a39… (0 read)
- Repeat: 91 of 964 tests repeated — specs directly changed 1/1, importers of a changed helper 7/59; budget 894 s
- Measured lane spread (DEC-375 b): mean 574 s, largest 963 s (lane 14, +68 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T01:50:24.481Z
- Passed: 3045 · Skipped: 439 · Failed: 99
- Gating failures: 99 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### admin-screening.spec.ts › ADMIN SCREENING › SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5)

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1008 |         cover: { made: [17, 17] },
  1009 |       });
> 1010 |       expect(warned.payload["ok"], JSON.stringify(warned.payload)).toBe(true);
       |                                                                    ^
  1011 |       const plain = await uploadPhoto(page, {
  1012 |         listingId: ad.id,
  1013 |         token,
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-screening.spec.ts:1010:68
```

Context: context file not found for `admin-screening-ADMIN-SCREENING-SC-21-Photo-changes-on-live-ads-a-seller-s-additions-edit-and-removal-are-listed-with-their-warnings-and-marked-reviewed-D154-B5-webkit-1280` — Playwright's name `admin-screening-ADMIN-SCRE-68460-nd-marked-reviewed-D154-B5--webkit-1280`; this run carried 28 context file(s); of the same spec: none

### admin-screening.spec.ts › ADMIN SCREENING › SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5)

- Source: `webkit`
- Project: `webkit-390`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1008 |         cover: { made: [17, 17] },
  1009 |       });
> 1010 |       expect(warned.payload["ok"], JSON.stringify(warned.payload)).toBe(true);
       |                                                                    ^
  1011 |       const plain = await uploadPhoto(page, {
  1012 |         listingId: ad.id,
  1013 |         token,
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-screening.spec.ts:1010:68
```

Context: context file not found for `admin-screening-ADMIN-SCREENING-SC-21-Photo-changes-on-live-ads-a-seller-s-additions-edit-and-removal-are-listed-with-their-warnings-and-marked-reviewed-D154-B5-webkit-390` — Playwright's name `admin-screening-ADMIN-SCRE-68460-nd-marked-reviewed-D154-B5--webkit-390`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-12 a stored photo is drawn on the photo step through a link that expires

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  597 |       const listingId = await draft(page, token, user.id);
  598 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 599 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  600 |
  601 |       await gotoReady(page, `/post/${listingId}`);
  602 |       await expect(
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:599:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-12-a-stored-photo-is-drawn-on-the-photo-step-through-a-link-that-expires-webkit-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-18dfa-through-a-link-that-expires-webkit-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121)

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    2 × locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "uploading"
    - locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "preparing"
    60 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    2 × locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "uploading"
    - locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "preparing"
    60 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  1461 |       await expect(tiles).toHaveCount(shapes.length, { timeout: 45_000 });
  1462 |       for (const tile of await tiles.all()) {
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-35-photos-of-every-shape-fit-the-photo-step-the-preview-s-gallery-and-the-viewer-INC-1121-webkit-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-f7455-ry-and-the-viewer-INC-1121--webkit-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-12 a stored photo is drawn on the photo step through a link that expires

- Source: `webkit`
- Project: `webkit-390`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  597 |       const listingId = await draft(page, token, user.id);
  598 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 599 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  600 |
  601 |       await gotoReady(page, `/post/${listingId}`);
  602 |       await expect(
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:599:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-12-a-stored-photo-is-drawn-on-the-photo-step-through-a-link-that-expires-webkit-390` — Playwright's name `photo-pipeline-PHOTO-PIPEL-18dfa-through-a-link-that-expires-webkit-390`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121)

- Source: `webkit`
- Project: `webkit-390`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    2 × locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "uploading"
    - locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "preparing"
    60 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    2 × locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "uploading"
    - locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "preparing"
    60 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  1461 |       await expect(tiles).toHaveCount(shapes.length, { timeout: 45_000 });
  1462 |       for (const tile of await tiles.all()) {
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-35-photos-of-every-shape-fit-the-photo-step-the-preview-s-gallery-and-the-viewer-INC-1121-webkit-390` — Playwright's name `photo-pipeline-PHOTO-PIPEL-f7455-ry-and-the-viewer-INC-1121--webkit-390`; this run carried 28 context file(s); of the same spec: none

### post-wizard-category.spec.ts › POSTING WIZARD › PW-4 a photo is prepared on the device, stored stripped, and removable

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: PW-4: the tile never reached the stored state

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PW-4: the tile never reached the stored state with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: PW-4: the tile never reached the stored state

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PW-4: the tile never reached the stored state with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  557 |       const tile = page.getByTestId("post-photo-tile");
  558 |       // The device encodes, then sends; the tile reaches `stored` on its own.
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-4-a-photo-is-prepared-on-the-device-stored-stripped-and-removable-webkit-1280` — Playwright's name `post-wizard-category-POSTI-3bd93-ored-stripped-and-removable-webkit-1280`; this run carried 28 context file(s); of the same spec: none

### post-wizard-category.spec.ts › POSTING WIZARD › PW-4 a photo is prepared on the device, stored stripped, and removable

- Source: `webkit`
- Project: `webkit-390`

```text
Error: PW-4: the tile never reached the stored state

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PW-4: the tile never reached the stored state with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: PW-4: the tile never reached the stored state

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PW-4: the tile never reached the stored state with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  557 |       const tile = page.getByTestId("post-photo-tile");
  558 |       // The device encodes, then sends; the tile reaches `stored` on its own.
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-4-a-photo-is-prepared-on-the-device-stored-stripped-and-removable-webkit-390` — Playwright's name `post-wizard-category-POSTI-3bd93-ored-stripped-and-removable-webkit-390`; this run carried 28 context file(s); of the same spec: none

### legal-doors.spec.ts › Legal doors › LG-3 finality: a published scratch row refuses updates, deletes only for the service role's cleanup; the draft doors behave

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: [e2e:legal] seed document: badValue:country
--- further error 1 ---
Error: [e2e:legal] seed document: badValue:country

   at helpers/legal-scratch.ts:33

  31 |
  32 | function failed(scope: string, error: Failure, phase: string): void {
> 33 |   if (error) throw new Error(`[e2e:${scope}] ${phase}: ${error.message}`);
     |                    ^
  34 | }
  35 |
  36 | function refuseKind(scope: string, kind: string): never {
    at failed (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:33:20)
    at seedLegalDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:60:3)
    at seedFixture (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:90:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:348:19
```

Context: context file not found for `legal-doors-Legal-doors-LG-3-finality-a-published-scratch-row-refuses-updates-deletes-only-for-the-service-role-s-cleanup-the-draft-doors-behave-mobile-360` — Playwright's name `legal-doors-Legal-doors-LG-1f83d-anup-the-draft-doors-behave-mobile-360`; this run carried 28 context file(s); of the same spec: none

### legal-doors.spec.ts › Legal doors › LG-4 accept_legal writes the caller's own row with language, adult statement and session method; every refusal named

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: [e2e:legal] seed document: badValue:country
--- further error 1 ---
Error: [e2e:legal] seed document: badValue:country

   at helpers/legal-scratch.ts:33

  31 |
  32 | function failed(scope: string, error: Failure, phase: string): void {
> 33 |   if (error) throw new Error(`[e2e:${scope}] ${phase}: ${error.message}`);
     |                    ^
  34 | }
  35 |
  36 | function refuseKind(scope: string, kind: string): never {
    at failed (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:33:20)
    at seedLegalDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:60:3)
    at seedFixture (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:90:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:484:21
```

Context: context file not found for `legal-doors-Legal-doors-LG-4-accept_legal-writes-the-caller-s-own-row-with-language-adult-statement-and-session-method-every-refusal-named-mobile-360` — Playwright's name `legal-doors-Legal-doors-LG-081bf--method-every-refusal-named-mobile-360`; this run carried 28 context file(s); of the same spec: none

### legal-doors.spec.ts › Legal doors › LG-5 my_legal_status lists the version in force until accepted, again after a material version, and scopes country documents to the home country

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: [e2e:legal] seed document: badValue:country
--- further error 1 ---
Error: [e2e:legal] seed document: badValue:country

   at helpers/legal-scratch.ts:33

  31 |
  32 | function failed(scope: string, error: Failure, phase: string): void {
> 33 |   if (error) throw new Error(`[e2e:${scope}] ${phase}: ${error.message}`);
     |                    ^
  34 | }
  35 |
  36 | function refuseKind(scope: string, kind: string): never {
    at failed (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:33:20)
    at seedLegalDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:60:3)
    at seedFixture (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:90:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:603:21
```

Context: context file not found for `legal-doors-Legal-doors-LG-5-my_legal_status-lists-the-version-in-force-until-accepted-again-after-a-material-version-and-scopes-country-documents-to-the-home-country-mobile-360` — Playwright's name `legal-doors-Legal-doors-LG-d3b38-cuments-to-the-home-country-mobile-360`; this run carried 28 context file(s); of the same spec: none

### legal-doors.spec.ts › Legal doors › LG-3 finality: a published scratch row refuses updates, deletes only for the service role's cleanup; the draft doors behave

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: [e2e:legal] seed document: badValue:country
--- further error 1 ---
Error: [e2e:legal] seed document: badValue:country

   at helpers/legal-scratch.ts:33

  31 |
  32 | function failed(scope: string, error: Failure, phase: string): void {
> 33 |   if (error) throw new Error(`[e2e:${scope}] ${phase}: ${error.message}`);
     |                    ^
  34 | }
  35 |
  36 | function refuseKind(scope: string, kind: string): never {
    at failed (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:33:20)
    at seedLegalDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:60:3)
    at seedFixture (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:90:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:348:19
```

Context: context file not found for `legal-doors-Legal-doors-LG-3-finality-a-published-scratch-row-refuses-updates-deletes-only-for-the-service-role-s-cleanup-the-draft-doors-behave-desktop-1280` — Playwright's name `legal-doors-Legal-doors-LG-1f83d-anup-the-draft-doors-behave-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### legal-doors.spec.ts › Legal doors › LG-4 accept_legal writes the caller's own row with language, adult statement and session method; every refusal named

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: [e2e:legal] seed document: badValue:country
--- further error 1 ---
Error: [e2e:legal] seed document: badValue:country

   at helpers/legal-scratch.ts:33

  31 |
  32 | function failed(scope: string, error: Failure, phase: string): void {
> 33 |   if (error) throw new Error(`[e2e:${scope}] ${phase}: ${error.message}`);
     |                    ^
  34 | }
  35 |
  36 | function refuseKind(scope: string, kind: string): never {
    at failed (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:33:20)
    at seedLegalDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:60:3)
    at seedFixture (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:90:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:484:21
```

Context: context file not found for `legal-doors-Legal-doors-LG-4-accept_legal-writes-the-caller-s-own-row-with-language-adult-statement-and-session-method-every-refusal-named-desktop-1280` — Playwright's name `legal-doors-Legal-doors-LG-081bf--method-every-refusal-named-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### legal-doors.spec.ts › Legal doors › LG-5 my_legal_status lists the version in force until accepted, again after a material version, and scopes country documents to the home country

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: [e2e:legal] seed document: badValue:country
--- further error 1 ---
Error: [e2e:legal] seed document: badValue:country

   at helpers/legal-scratch.ts:33

  31 |
  32 | function failed(scope: string, error: Failure, phase: string): void {
> 33 |   if (error) throw new Error(`[e2e:${scope}] ${phase}: ${error.message}`);
     |                    ^
  34 | }
  35 |
  36 | function refuseKind(scope: string, kind: string): never {
    at failed (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:33:20)
    at seedLegalDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:60:3)
    at seedFixture (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:90:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-doors.spec.ts:603:21
```

Context: context file not found for `legal-doors-Legal-doors-LG-5-my_legal_status-lists-the-version-in-force-until-accepted-again-after-a-material-version-and-scopes-country-documents-to-the-home-country-desktop-1280` — Playwright's name `legal-doors-Legal-doors-LG-d3b38-cuments-to-the-home-country-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### posting-routes.spec.ts › POSTING ROUTES › PR-50 photos on drafts stop past 50 in 7 days with no ad submitted, and come back once one is (D185)

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toContainEqual(expected) // deep equality

Expected value: {"field": "photos", "reason": "publishFirst"}
Received array: []
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toContainEqual(expected) // deep equality

Expected value: {"field": "photos", "reason": "publishFirst"}
Received array: []

  1358 |
  1359 |       const stopped = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 1360 |       expect(reasons(stopped.payload), JSON.stringify(stopped.payload)).toContainEqual({
       |                                                                         ^
  1361 |         field: "photos",
  1362 |         reason: "publishFirst",
  1363 |       });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:1360:73
```

Context:

```text
          - listitem [ref=e228]:
            - generic [ref=e229]: About
          - listitem [ref=e230]:
            - generic [ref=e231]: Contact
      - navigation "Help" [ref=e232]:
        - heading "Help" [level=2] [ref=e233]
        - list [ref=e234]:
          - listitem [ref=e235]:
            - generic [ref=e236]: Safety
      - navigation "Legal" [ref=e237]:
        - heading "Legal" [level=2] [ref=e238]
        - list [ref=e239]:
          - listitem [ref=e240]:
            - link "Terms" [ref=e241] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e242]:
            - link "Privacy" [ref=e243] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e245]: © 2026 ethio.com — All rights reserved.
```
```

### posting-routes.spec.ts › POSTING ROUTES › PR-50 photos on drafts stop past 50 in 7 days with no ad submitted, and come back once one is (D185)

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toContainEqual(expected) // deep equality

Expected value: {"field": "photos", "reason": "publishFirst"}
Received array: []
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toContainEqual(expected) // deep equality

Expected value: {"field": "photos", "reason": "publishFirst"}
Received array: []

  1358 |
  1359 |       const stopped = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 1360 |       expect(reasons(stopped.payload), JSON.stringify(stopped.payload)).toContainEqual({
       |                                                                         ^
  1361 |         field: "photos",
  1362 |         reason: "publishFirst",
  1363 |       });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:1360:73
```

Context:

```text
          - listitem [ref=e306]:
            - generic [ref=e307]: About
          - listitem [ref=e308]:
            - generic [ref=e309]: Contact
      - navigation "Help" [ref=e310]:
        - heading "Help" [level=2] [ref=e311]
        - list [ref=e312]:
          - listitem [ref=e313]:
            - generic [ref=e314]: Safety
      - navigation "Legal" [ref=e315]:
        - heading "Legal" [level=2] [ref=e316]
        - list [ref=e317]:
          - listitem [ref=e318]:
            - link "Terms" [ref=e319] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e320]:
            - link "Privacy" [ref=e321] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e323]: © 2026 ethio.com — All rights reserved.
```
```

### post-wizard-category.spec.ts › POSTING WIZARD › PW-4 a photo is prepared on the device, stored stripped, and removable

- Source: `shard 7`
- Project: `mobile-360`

```text
Error: PW-4: the tile never reached the stored state

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PW-4: the tile never reached the stored state with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    3 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    45 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: PW-4: the tile never reached the stored state

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PW-4: the tile never reached the stored state with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    3 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    45 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-4-a-photo-is-prepared-on-the-device-stored-stripped-and-removable-mobile-360` — Playwright's name `post-wizard-category-POSTI-3bd93-ored-stripped-and-removable-mobile-360`; this run carried 28 context file(s); of the same spec: none

### post-wizard-category.spec.ts › POSTING WIZARD › PW-141 Photos coming soon: the tick shows only with no photo, is saved, draws the ribbon, and goes when a photo is added (bundle 4 steps 14, 15)

- Source: `shard 7`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  696 |     await expect(page.getByTestId("post-step-2")).toBeVisible({ timeout: 20_000 });
  697 |     await page.getByTestId("post-photos-input").setInputFiles(FIXTURE);
> 698 |     await expect(page.getByTestId("post-photo-tile")).toHaveAttribute("data-state", "stored", {
      |                                                       ^
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-141-Photos-coming-soon-the-tick-shows-only-with-no-photo-is-saved-draws-the-ribbon-and-goes-when-a-photo-is-added-bundle-4-steps-14-15-mobile-360` — Playwright's name `post-wizard-category-POSTI-5c6b1-added-bundle-4-steps-14-15--mobile-360`; this run carried 28 context file(s); of the same spec: none

### post-wizard-category.spec.ts › POSTING WIZARD › PW-54 the wizard walks category, specifications, photos, details and resumes at the first unfinished step

- Source: `shard 7`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  772 |     await expect(header, "PW-54: photos are not position 3").toContainText(/\b3\b[^0-9]*\b8\b/);
  773 |     await page.getByTestId("post-photos-input").setInputFiles(FIXTURE);
> 774 |     await expect(page.getByTestId("post-photo-tile")).toHaveAttribute("data-state", "stored", {
      |                                                       ^
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-54-the-wizard-walks-category-specifications-photos-details-and-resumes-at-the-first-unfinished-step-mobile-360` — Playwright's name `post-wizard-category-POSTI-75ef6-t-the-first-unfinished-step-mobile-360`; this run carried 28 context file(s); of the same spec: none

### post-wizard-category.spec.ts › POSTING WIZARD › PW-4 a photo is prepared on the device, stored stripped, and removable

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: PW-4: the tile never reached the stored state

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PW-4: the tile never reached the stored state with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: PW-4: the tile never reached the stored state

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PW-4: the tile never reached the stored state with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  557 |       const tile = page.getByTestId("post-photo-tile");
  558 |       // The device encodes, then sends; the tile reaches `stored` on its own.
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-4-a-photo-is-prepared-on-the-device-stored-stripped-and-removable-desktop-1280` — Playwright's name `post-wizard-category-POSTI-3bd93-ored-stripped-and-removable-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### post-wizard-category.spec.ts › POSTING WIZARD › PW-141 Photos coming soon: the tick shows only with no photo, is saved, draws the ribbon, and goes when a photo is added (bundle 4 steps 14, 15)

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    3 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    3 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    44 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  696 |     await expect(page.getByTestId("post-step-2")).toBeVisible({ timeout: 20_000 });
  697 |     await page.getByTestId("post-photos-input").setInputFiles(FIXTURE);
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-141-Photos-coming-soon-the-tick-shows-only-with-no-photo-is-saved-draws-the-ribbon-and-goes-when-a-photo-is-added-bundle-4-steps-14-15-desktop-1280` — Playwright's name `post-wizard-category-POSTI-5c6b1-added-bundle-4-steps-14-15--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### post-wizard-category.spec.ts › POSTING WIZARD › PW-54 the wizard walks category, specifications, photos, details and resumes at the first unfinished step

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    3 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    45 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    3 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    45 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  772 |     await expect(header, "PW-54: photos are not position 3").toContainText(/\b3\b[^0-9]*\b8\b/);
  773 |     await page.getByTestId("post-photos-input").setInputFiles(FIXTURE);
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-54-the-wizard-walks-category-specifications-photos-details-and-resumes-at-the-first-unfinished-step-desktop-1280` — Playwright's name `post-wizard-category-POSTI-75ef6-t-the-first-unfinished-step-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### admin-screening.spec.ts › ADMIN SCREENING › SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5)

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1008 |         cover: { made: [17, 17] },
  1009 |       });
> 1010 |       expect(warned.payload["ok"], JSON.stringify(warned.payload)).toBe(true);
       |                                                                    ^
  1011 |       const plain = await uploadPhoto(page, {
  1012 |         listingId: ad.id,
  1013 |         token,
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-screening.spec.ts:1010:68
```

Context: context file not found for `admin-screening-ADMIN-SCREENING-SC-21-Photo-changes-on-live-ads-a-seller-s-additions-edit-and-removal-are-listed-with-their-warnings-and-marked-reviewed-D154-B5-mobile-360` — Playwright's name `admin-screening-ADMIN-SCRE-68460-nd-marked-reviewed-D154-B5--mobile-360`; this run carried 28 context file(s); of the same spec: none

### admin-screening.spec.ts › ADMIN SCREENING › SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5)

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1008 |         cover: { made: [17, 17] },
  1009 |       });
> 1010 |       expect(warned.payload["ok"], JSON.stringify(warned.payload)).toBe(true);
       |                                                                    ^
  1011 |       const plain = await uploadPhoto(page, {
  1012 |         listingId: ad.id,
  1013 |         token,
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-screening.spec.ts:1010:68
```

Context: context file not found for `admin-screening-ADMIN-SCREENING-SC-21-Photo-changes-on-live-ads-a-seller-s-additions-edit-and-removal-are-listed-with-their-warnings-and-marked-reviewed-D154-B5-desktop-1280` — Playwright's name `admin-screening-ADMIN-SCRE-68460-nd-marked-reviewed-D154-B5--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### legal-certify.spec.ts › Legal certification › LG-15 my_listing_certification lists the statements for all countries and the ad's countries, never another country's; another seller is refused

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: [e2e:certify] seed document: badValue:country
--- further error 1 ---
Error: [e2e:certify] seed document: badValue:country

   at helpers/legal-scratch.ts:33

  31 |
  32 | function failed(scope: string, error: Failure, phase: string): void {
> 33 |   if (error) throw new Error(`[e2e:${scope}] ${phase}: ${error.message}`);
     |                    ^
  34 | }
  35 |
  36 | function refuseKind(scope: string, kind: string): never {
    at failed (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:33:20)
    at seedLegalDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:60:3)
    at seedDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:116:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:398:5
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

### legal-certify.spec.ts › Legal certification › LG-19 a photo added to a published ad needs the certification; a draft's photo does not

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 409
Received: 500
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: 409
Received: 500

  711 |     const statement = await seedDocument(s, `e2e-pub-${hex(a)}`, null, "Statement");
  712 |     const bare = await uploadPhoto(page, { listingId: a, token, cover: { name: "gps.jpg" } });
> 713 |     expect(bare.status).toBe(409);
      |                         ^
  714 |     expect(reasons(bare.payload)).toEqual([{ field: "legal", reason: "certificationRequired" }]);
  715 |     expect(await photoRowsOf(a)).toHaveLength(0);
  716 |     const accepted = await uploadPhoto(page, {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:713:25
```

Context:

```text
          - listitem [ref=e228]:
            - generic [ref=e229]: About
          - listitem [ref=e230]:
            - generic [ref=e231]: Contact
      - navigation "Help" [ref=e232]:
        - heading "Help" [level=2] [ref=e233]
        - list [ref=e234]:
          - listitem [ref=e235]:
            - generic [ref=e236]: Safety
      - navigation "Legal" [ref=e237]:
        - heading "Legal" [level=2] [ref=e238]
        - list [ref=e239]:
          - listitem [ref=e240]:
            - link "Terms" [ref=e241] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e242]:
            - link "Privacy" [ref=e243] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e245]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-27 an owed acceptance refuses a photo added to a published ad; no photo row is written

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 409
Received: 500
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: 409
Received: 500

  959 |     const before = await photoRowsOf(listingId);
  960 |     const refused = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 961 |     expect(refused.status).toBe(409);
      |                            ^
  962 |     expect(reasons(refused.payload)).toEqual([{ field: "legal", reason: "acceptanceRequired" }]);
  963 |     expect(await photoRowsOf(listingId)).toEqual(before);
  964 |     const accepted = await me.rpc("accept_legal", {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:961:28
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

### legal-certify.spec.ts › Legal certification › LG-28 while an acceptance is owed, the table guard refuses the seller's own changes to a live ad and nothing is written

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  349 |   for (let i = 0; i < 2; i++) {
  350 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 351 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
      |                                                                      ^
  352 |   }
  353 |   const photos = await photoRowsOf(listingId);
  354 |   expect(photos).toHaveLength(2);
    at twoPhotos (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:351:70)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:981:20
```

Context:

```text
          - listitem [ref=e228]:
            - generic [ref=e229]: About
          - listitem [ref=e230]:
            - generic [ref=e231]: Contact
      - navigation "Help" [ref=e232]:
        - heading "Help" [level=2] [ref=e233]
        - list [ref=e234]:
          - listitem [ref=e235]:
            - generic [ref=e236]: Safety
      - navigation "Legal" [ref=e237]:
        - heading "Legal" [level=2] [ref=e238]
        - list [ref=e239]:
          - listitem [ref=e240]:
            - link "Terms" [ref=e241] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e242]:
            - link "Privacy" [ref=e243] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e245]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-29 taking an ad down is never held: while an acceptance is owed the seller marks one ad sold, closes one, removes one, and removes a photo

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  349 |   for (let i = 0; i < 2; i++) {
  350 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 351 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
      |                                                                      ^
  352 |   }
  353 |   const photos = await photoRowsOf(listingId);
  354 |   expect(photos).toHaveLength(2);
    at twoPhotos (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:351:70)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:1111:22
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

### legal-certify.spec.ts › Legal certification › LG-30 a draft stays the seller's own while an acceptance is owed: its pin, photos-soon, cover and a draft save change

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  349 |   for (let i = 0; i < 2; i++) {
  350 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 351 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
      |                                                                      ^
  352 |   }
  353 |   const photos = await photoRowsOf(listingId);
  354 |   expect(photos).toHaveLength(2);
    at twoPhotos (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:351:70)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:1173:20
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

### legal-certify.spec.ts › Legal certification › LG-15 my_listing_certification lists the statements for all countries and the ad's countries, never another country's; another seller is refused

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: [e2e:certify] seed document: badValue:country
--- further error 1 ---
Error: [e2e:certify] seed document: badValue:country

   at helpers/legal-scratch.ts:33

  31 |
  32 | function failed(scope: string, error: Failure, phase: string): void {
> 33 |   if (error) throw new Error(`[e2e:${scope}] ${phase}: ${error.message}`);
     |                    ^
  34 | }
  35 |
  36 | function refuseKind(scope: string, kind: string): never {
    at failed (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:33:20)
    at seedLegalDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/legal-scratch.ts:60:3)
    at seedDocument (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:116:22)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:398:5
```

Context:

```text
          - listitem [ref=e316]:
            - generic [ref=e317]: About
          - listitem [ref=e318]:
            - generic [ref=e319]: Contact
      - navigation "Help" [ref=e320]:
        - heading "Help" [level=2] [ref=e321]
        - list [ref=e322]:
          - listitem [ref=e323]:
            - generic [ref=e324]: Safety
      - navigation "Legal" [ref=e325]:
        - heading "Legal" [level=2] [ref=e326]
        - list [ref=e327]:
          - listitem [ref=e328]:
            - link "Terms" [ref=e329] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e330]:
            - link "Privacy" [ref=e331] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e333]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-19 a photo added to a published ad needs the certification; a draft's photo does not

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 409
Received: 500
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: 409
Received: 500

  711 |     const statement = await seedDocument(s, `e2e-pub-${hex(a)}`, null, "Statement");
  712 |     const bare = await uploadPhoto(page, { listingId: a, token, cover: { name: "gps.jpg" } });
> 713 |     expect(bare.status).toBe(409);
      |                         ^
  714 |     expect(reasons(bare.payload)).toEqual([{ field: "legal", reason: "certificationRequired" }]);
  715 |     expect(await photoRowsOf(a)).toHaveLength(0);
  716 |     const accepted = await uploadPhoto(page, {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:713:25
```

Context:

```text
          - listitem [ref=e322]:
            - generic [ref=e323]: About
          - listitem [ref=e324]:
            - generic [ref=e325]: Contact
      - navigation "Help" [ref=e326]:
        - heading "Help" [level=2] [ref=e327]
        - list [ref=e328]:
          - listitem [ref=e329]:
            - generic [ref=e330]: Safety
      - navigation "Legal" [ref=e331]:
        - heading "Legal" [level=2] [ref=e332]
        - list [ref=e333]:
          - listitem [ref=e334]:
            - link "Terms" [ref=e335] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e336]:
            - link "Privacy" [ref=e337] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e339]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-27 an owed acceptance refuses a photo added to a published ad; no photo row is written

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 409
Received: 500
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: 409
Received: 500

  959 |     const before = await photoRowsOf(listingId);
  960 |     const refused = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 961 |     expect(refused.status).toBe(409);
      |                            ^
  962 |     expect(reasons(refused.payload)).toEqual([{ field: "legal", reason: "acceptanceRequired" }]);
  963 |     expect(await photoRowsOf(listingId)).toEqual(before);
  964 |     const accepted = await me.rpc("accept_legal", {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:961:28
```

Context:

```text
          - listitem [ref=e306]:
            - generic [ref=e307]: About
          - listitem [ref=e308]:
            - generic [ref=e309]: Contact
      - navigation "Help" [ref=e310]:
        - heading "Help" [level=2] [ref=e311]
        - list [ref=e312]:
          - listitem [ref=e313]:
            - generic [ref=e314]: Safety
      - navigation "Legal" [ref=e315]:
        - heading "Legal" [level=2] [ref=e316]
        - list [ref=e317]:
          - listitem [ref=e318]:
            - link "Terms" [ref=e319] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e320]:
            - link "Privacy" [ref=e321] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e323]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-28 while an acceptance is owed, the table guard refuses the seller's own changes to a live ad and nothing is written

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  349 |   for (let i = 0; i < 2; i++) {
  350 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 351 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
      |                                                                      ^
  352 |   }
  353 |   const photos = await photoRowsOf(listingId);
  354 |   expect(photos).toHaveLength(2);
    at twoPhotos (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:351:70)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:981:20
```

Context:

```text
          - listitem [ref=e314]:
            - generic [ref=e315]: About
          - listitem [ref=e316]:
            - generic [ref=e317]: Contact
      - navigation "Help" [ref=e318]:
        - heading "Help" [level=2] [ref=e319]
        - list [ref=e320]:
          - listitem [ref=e321]:
            - generic [ref=e322]: Safety
      - navigation "Legal" [ref=e323]:
        - heading "Legal" [level=2] [ref=e324]
        - list [ref=e325]:
          - listitem [ref=e326]:
            - link "Terms" [ref=e327] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e328]:
            - link "Privacy" [ref=e329] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e331]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-29 taking an ad down is never held: while an acceptance is owed the seller marks one ad sold, closes one, removes one, and removes a photo

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  349 |   for (let i = 0; i < 2; i++) {
  350 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 351 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
      |                                                                      ^
  352 |   }
  353 |   const photos = await photoRowsOf(listingId);
  354 |   expect(photos).toHaveLength(2);
    at twoPhotos (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:351:70)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:1111:22
```

Context:

```text
          - listitem [ref=e306]:
            - generic [ref=e307]: About
          - listitem [ref=e308]:
            - generic [ref=e309]: Contact
      - navigation "Help" [ref=e310]:
        - heading "Help" [level=2] [ref=e311]
        - list [ref=e312]:
          - listitem [ref=e313]:
            - generic [ref=e314]: Safety
      - navigation "Legal" [ref=e315]:
        - heading "Legal" [level=2] [ref=e316]
        - list [ref=e317]:
          - listitem [ref=e318]:
            - link "Terms" [ref=e319] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e320]:
            - link "Privacy" [ref=e321] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e323]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-30 a draft stays the seller's own while an acceptance is owed: its pin, photos-soon, cover and a draft save change

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  349 |   for (let i = 0; i < 2; i++) {
  350 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 351 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
      |                                                                      ^
  352 |   }
  353 |   const photos = await photoRowsOf(listingId);
  354 |   expect(photos).toHaveLength(2);
    at twoPhotos (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:351:70)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:1173:20
```

Context:

```text
          - listitem [ref=e314]:
            - generic [ref=e315]: About
          - listitem [ref=e316]:
            - generic [ref=e317]: Contact
      - navigation "Help" [ref=e318]:
        - heading "Help" [level=2] [ref=e319]
        - list [ref=e320]:
          - listitem [ref=e321]:
            - generic [ref=e322]: Safety
      - navigation "Legal" [ref=e323]:
        - heading "Legal" [level=2] [ref=e324]
        - list [ref=e325]:
          - listitem [ref=e326]:
            - link "Terms" [ref=e327] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e328]:
            - link "Privacy" [ref=e329] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e331]: © 2026 ethio.com — All rights reserved.
```
```

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-1 a JPEG carrying GPS, XMP and ICC is stored as image data only (REQ-036)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  186 |
  187 |     const answer = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 188 |     expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
      |                                                           ^
  189 |     expect(answer.payload["ok"], JSON.stringify(answer.payload)).toBe(true);
  190 |
  191 |     // DB truth (J4): the row, and the DEC-009 gate it carries.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:188:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-1-a-JPEG-carrying-GPS-XMP-and-ICC-is-stored-as-image-data-only-REQ-036-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-e01d4-as-image-data-only-REQ-036--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-2 a PNG and a WebP carrying metadata chunks are stored as image data only

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: meta.png: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: meta.png: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  225 |       const listingId = await draft(page, token, user.id);
  226 |       const answer = await uploadPhoto(page, { listingId, token, cover: { name } });
> 227 |       expect(answer.status, `${name}: ${JSON.stringify(answer.payload)}`).toBe(200);
      |                                                                           ^
  228 |       expect(answer.payload["ok"], `${name}: ${JSON.stringify(answer.payload)}`).toBe(true);
  229 |
  230 |       const rows = await photoRowsOf(listingId);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:227:75
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-2-a-PNG-and-a-WebP-carrying-metadata-chunks-are-stored-as-image-data-only-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-0aed8-e-stored-as-image-data-only-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-3 a PDF renamed .jpg is refused unsupportedFormat

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  252 |       cover: { name: "notimage.pdf", as: "photo.jpg" },
  253 |     });
> 254 |     expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
      |                                                           ^
  255 |     expect(reasons(answer.payload)).toEqual([{ field: "cover", reason: "unsupportedFormat" }]);
  256 |     expect(await photoRowsOf(listingId), "PP-3: nothing may be registered").toHaveLength(0);
  257 |   });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:254:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-3-a-PDF-renamed-jpg-is-refused-unsupportedFormat-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-869bf-s-refused-unsupportedFormat-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-4 a variant over its size dial is refused by name

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  270 |       thumb: { name: "gps.jpg" },
  271 |     });
> 272 |     expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
      |                                                           ^
  273 |     expect(reasons(answer.payload)).toEqual([{ field: "thumb", reason: "tooLarge" }]);
  274 |     expect(await photoRowsOf(listingId), "PP-4: nothing may be registered").toHaveLength(0);
  275 |     expect(await objectsUnder(user.id, listingId), "PP-4: no object may be left").toEqual([]);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:272:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-4-a-variant-over-its-size-dial-is-refused-by-name-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-44a81-ize-dial-is-refused-by-name-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-5 the policy pass refuses the cover and stores nothing

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  286 |       cover: { made: [11, 11] },
  287 |     });
> 288 |     expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
      |                                                           ^
  289 |     expect(reasons(answer.payload)).toEqual([{ field: "cover", reason: "nudity" }]);
  290 |     expect(await photoRowsOf(listingId), "PP-5: nothing may be registered").toHaveLength(0);
  291 |     expect(await objectsUnder(user.id, listingId), "PP-5: nothing may be stored").toEqual([]);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:288:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-5-the-policy-pass-refuses-the-cover-and-stores-nothing-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-22289-he-cover-and-stores-nothing-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-6 another seller's listing answers as an absent one does (404)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 404
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 404
Received: 500

  311 |         cover: { name: "meta.png" },
  312 |       });
> 313 |       expect(answer.status, JSON.stringify(answer.payload)).toBe(404);
      |                                                             ^
  314 |       expect(reasons(answer.payload)).toEqual([{ field: "listingId", reason: "notYourListing" }]);
  315 |       expect(await photoRowsOf(listingId), "PP-6: nothing may be registered").toHaveLength(0);
  316 |     } finally {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:313:61
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-6-another-seller-s-listing-answers-as-an-absent-one-does-404-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-88770--as-an-absent-one-does-404--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-7 the photo past the ad's level cap is refused tooManyPhotos

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: upload 1: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: upload 1: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  326 |     for (let index = 0; index < cap; index += 1) {
  327 |       const answer = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 328 |       expect(answer.status, `upload ${index + 1}: ${JSON.stringify(answer.payload)}`).toBe(200);
      |                                                                                       ^
  329 |       expect(answer.payload["ok"], `upload ${index + 1}: ${JSON.stringify(answer.payload)}`).toBe(
  330 |         true,
  331 |       );
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:328:87
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-7-the-photo-past-the-ad-s-level-cap-is-refused-tooManyPhotos-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-93e5e-ap-is-refused-tooManyPhotos-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-8 DELETE removes the row and the objects; POST makes a photo the cover

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  348 |
  349 |     const first = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 350 |     expect(first.status, JSON.stringify(first.payload)).toBe(200);
      |                                                         ^
  351 |     const second = await uploadPhoto(page, { listingId, token, cover: { name: "meta.webp" } });
  352 |     expect(second.status, JSON.stringify(second.payload)).toBe(200);
  353 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:350:57
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-8-DELETE-removes-the-row-and-the-objects-POST-makes-a-photo-the-cover-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-86a2e-OST-makes-a-photo-the-cover-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-34 another account's DELETE on an active ad's photo changes nothing

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  402 |     objects.push({ userId: user.id, listingId });
  403 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 404 |     expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                               ^
  405 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
  406 |     const before = await photoRowsOf(listingId);
  407 |     expect(before, "PP-34: one photo uploaded").toHaveLength(1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:404:63
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-34-another-account-s-DELETE-on-an-active-ad-s-photo-changes-nothing-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-76ed5--ad-s-photo-changes-nothing-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-12 a stored photo is drawn on the photo step through a link that expires

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  597 |       const listingId = await draft(page, token, user.id);
  598 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 599 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  600 |
  601 |       await gotoReady(page, `/post/${listingId}`);
  602 |       await expect(
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:599:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-12-a-stored-photo-is-drawn-on-the-photo-step-through-a-link-that-expires-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-18dfa-through-a-link-that-expires-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-13 photo links: the owner and staff get them; another seller and no session do not

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  643 |       cover: { name: "gps.jpg" },
  644 |     });
> 645 |     expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                               ^
  646 |     const rows = await photoRowsOf(listingId);
  647 |     expect(rows, "PP-13: the door registered no photo row").toHaveLength(1);
  648 |     const photoId = rows[0]!.id;
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:645:63
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-13-photo-links-the-owner-and-staff-get-them-another-seller-and-no-session-do-not-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-86e15-eller-and-no-session-do-not-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-14 a photo removed while it uploads, or while it waits its turn, never comes back

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: PP-14: the held send was not stored: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: PP-14: the held send was not stored: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  749 |     release();
  750 |     const stored = (await (await answer).json()) as Record<string, unknown>;
> 751 |     expect(stored["ok"], `PP-14: the held send was not stored: ${JSON.stringify(stored)}`).toBe(
      |                                                                                            ^
  752 |       true,
  753 |     );
  754 |     // … and the step deletes it at once.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:751:92
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-14-a-photo-removed-while-it-uploads-or-while-it-waits-its-turn-never-comes-back-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-e6596-s-its-turn-never-comes-back-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-15 a photo stored in an earlier visit can be made the cover, which moves it first, and removed

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  791 |     for (const name of ["meta.png", "meta.webp"] as const) {
  792 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 793 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  794 |     }
  795 |     const rows = await photoRowsOf(listingId);
  796 |     expect(rows, "PP-15: two photos were uploaded").toHaveLength(2);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:793:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-15-a-photo-stored-in-an-earlier-visit-can-be-made-the-cover-which-moves-it-first-and-removed-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-0fa8a--moves-it-first-and-removed-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-16 a photo dropped on the step is added like a picked one

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: PP-16: the dropped photo was not stored

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PP-16: the dropped photo was not stored with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    2 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    46 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: PP-16: the dropped photo was not stored

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PP-16: the dropped photo was not stored with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    2 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    46 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-16-a-photo-dropped-on-the-step-is-added-like-a-picked-one-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-42cc2--is-added-like-a-picked-one-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-17 Move earlier and Move later put a photo at its place, and the first is the cover

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  892 |     for (const name of ["meta.png", "meta.webp", "gps.jpg"] as const) {
  893 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 894 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  895 |     }
  896 |     const rows = await photoRowsOf(listingId);
  897 |     expect(rows, "PP-17: three photos were uploaded").toHaveLength(3);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:894:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-17-Move-earlier-and-Move-later-put-a-photo-at-its-place-and-the-first-is-the-cover-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-890a4--and-the-first-is-the-cover-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-19 Next and Back wait while a photo is sent, and the cover carries its ribbon

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    2 × locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "uploading"
    - locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "preparing"
    46 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    2 × locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "uploading"
    - locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "preparing"
    46 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  1031 |
  1032 |     release();
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-19-Next-and-Back-wait-while-a-photo-is-sent-and-the-cover-carries-its-ribbon-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-02885-he-cover-carries-its-ribbon-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-20 a draft begun on /post takes its own address, and a reload opens it again

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  1099 |     ).toEqual([listingId]);
  1100 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 1101 |     expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
       |                                                               ^
  1102 |
  1103 |     await page.reload();
  1104 |     const shown = async () => {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1101:63
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-20-a-draft-begun-on-post-takes-its-own-address-and-a-reload-opens-it-again-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-1cf21-and-a-reload-opens-it-again-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-21 a published ad's cover photo reaches the feed card, signed for a visitor without a session

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  1165 |     objects.push({ userId: user.id, listingId });
  1166 |     const shown = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 1167 |     expect(shown.status, JSON.stringify(shown.payload)).toBe(200);
       |                                                         ^
  1168 |     const coverId = String(shown.payload["photoId"] ?? "");
  1169 |     const draftId = await draft(page, token, user.id);
  1170 |     const hidden = await uploadPhoto(page, {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1167:57
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-21-a-published-ad-s-cover-photo-reaches-the-feed-card-signed-for-a-visitor-without-a-session-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-1b301-a-visitor-without-a-session-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-22 the buyer's preview is a gallery: thumbnails, arrows, a swipe and a full-screen viewer

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  1232 |     for (const name of ["gps.jpg", "meta.png", "meta.webp"] as const) {
  1233 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 1234 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
       |                                                                 ^
  1235 |     }
  1236 |     const rows = await photoRowsOf(listingId);
  1237 |     expect(rows, "PP-22: three photos were uploaded").toHaveLength(3);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1234:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-22-the-buyer-s-preview-is-a-gallery-thumbnails-arrows-a-swipe-and-a-full-screen-viewer-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-5eb1a-pe-and-a-full-screen-viewer-mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-23 the gallery draws the middle size, and on a computer a wide photo's top meets the first thumbnail (D162, INC-613)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    3 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    60 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    3 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    60 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  1349 |     await expect(tiles).toHaveCount(2, { timeout: 45_000 });
  1350 |     for (const tile of await tiles.all()) {
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-23-the-gallery-draws-the-middle-size-and-on-a-computer-a-wide-photo-s-top-meets-the-first-thumbnail-D162-INC-613-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-63be5-rst-thumbnail-D162-INC-613--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    59 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    59 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  1461 |       await expect(tiles).toHaveCount(shapes.length, { timeout: 45_000 });
  1462 |       for (const tile of await tiles.all()) {
> 1463 |         await expect(tile).toHaveAttribute("data-state", "stored", { timeout: 60_000 });
       |                            ^
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-35-photos-of-every-shape-fit-the-photo-step-the-preview-s-gallery-and-the-viewer-INC-1121-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-f7455-ry-and-the-viewer-INC-1121--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-24 a middle size over its cap is refused by name and nothing is stored (D162)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toEqual(expected) // deep equality

- Expected  - 6
+ Received  + 1

- Array [
-   Object {
-     "field": "mid",
-     "reason": "tooLarge",
-   },
- ]
+ Array []
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toEqual(expected) // deep equality

- Expected  - 6
+ Received  + 1

- Array [
-   Object {
-     "field": "mid",
-     "reason": "tooLarge",
-   },
- ]
+ Array []

  1511 |     });
  1512 |     const payload = (await response.json()) as Record<string, unknown>;
> 1513 |     expect(reasons(payload), JSON.stringify(payload)).toEqual([
       |                                                       ^
  1514 |       { field: "mid", reason: "tooLarge" },
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-24-a-middle-size-over-its-cap-is-refused-by-name-and-nothing-is-stored-D162-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-8fa41-and-nothing-is-stored-D162--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-25 an edited photo takes the old photo's place; its objects go; at the cap it is still taken (D154 B2)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1542 |     for (const name of ["meta.png", "meta.webp"] as const) {
  1543 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 1544 |       expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                        ^
  1545 |     }
  1546 |     const before = await photoRowsOf(listingId);
  1547 |     expect(before, "PP-25: two photos were uploaded").toHaveLength(2);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1544:72
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-25-an-edited-photo-takes-the-old-photo-s-place-its-objects-go-at-the-cap-it-is-still-taken-D154-B2-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-2fc14--it-is-still-taken-D154-B2--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-26 a refused edit leaves the old photo as it was; a photo not on the listing is gone (D154 B2)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1623 |     const otherId = await draft(page, token, user.id);
  1624 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 1625 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                      ^
  1626 |     const [photo] = await photoRowsOf(listingId);
  1627 |     const keys = ["cover", "card", "thumb"].map((variant) =>
  1628 |       keyOf(photo!, variant as "cover" | "card" | "thumb"),
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1625:70
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-26-a-refused-edit-leaves-the-old-photo-as-it-was-a-photo-not-on-the-listing-is-gone-D154-B2-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-2112b-he-listing-is-gone-D154-B2--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-27 Edit turns a photo and crops the cover, each saved in its place (D154 B2)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1684 |     for (const name of ["meta.png", "meta.webp"] as const) {
  1685 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 1686 |       expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                        ^
  1687 |     }
  1688 |     const [first, second] = await photoRowsOf(listingId);
  1689 |     expect([first!.width, second!.width], "PP-27: the fixtures are 320 px wide").toEqual([
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1686:72
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-27-Edit-turns-a-photo-and-crops-the-cover-each-saved-in-its-place-D154-B2-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-24fb0-saved-in-its-place-D154-B2--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-28 a refused edit keeps the editor open with its reason and the photo as it was (D154 B2)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1754 |     const listingId = await draft(page, token, user.id);
  1755 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 1756 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                      ^
  1757 |     const [photo] = await photoRowsOf(listingId);
  1758 |
  1759 |     // The edit's upload answers a refusal: what the AI screen would say of it.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1756:70
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-28-a-refused-edit-keeps-the-editor-open-with-its-reason-and-the-photo-as-it-was-D154-B2-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-cb41c-he-photo-as-it-was-D154-B2--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-29 a photo that may not fit the ad is stored with a warning the seller sees and no visitor reads (D154 B3)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  1826 |     const listingId = await draft(page, token, user.id);
  1827 |     const warned = await uploadPhoto(page, { listingId, token, cover: { made: [17, 17] } });
> 1828 |     expect(warned.status, JSON.stringify(warned.payload)).toBe(200);
       |                                                           ^
  1829 |     expect(warned.payload["ok"], JSON.stringify(warned.payload)).toBe(true);
  1830 |     expect(warned.payload["warnings"]).toEqual(["not_relevant"]);
  1831 |     expect(warned.payload["unscreened"]).toBe(true);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1828:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-29-a-photo-that-may-not-fit-the-ad-is-stored-with-a-warning-the-seller-sees-and-no-visitor-reads-D154-B3-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-01965-d-no-visitor-reads-D154-B3--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-30 Remove background is on the cover only; the preview lies on the house background; Keep stores it as the cover (D159)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1915 |     for (const name of ["meta.png", "meta.webp"] as const) {
  1916 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 1917 |       expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                        ^
  1918 |     }
  1919 |     const [first, second] = await photoRowsOf(listingId);
  1920 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1917:72
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-30-Remove-background-is-on-the-cover-only-the-preview-lies-on-the-house-background-Keep-stores-it-as-the-cover-D159-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-9d802-tores-it-as-the-cover-D159--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-31 the background route: the seller's own cover only, two tries an ad, then spent; nothing stored (D159)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  2005 |     for (const name of ["meta.png", "meta.webp"] as const) {
  2006 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 2007 |       expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                        ^
  2008 |     }
  2009 |     const [first, second] = await photoRowsOf(listingId);
  2010 |     const call = (body: Record<string, unknown>, bearer: string | null = token) =>
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:2007:72
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-31-the-background-route-the-seller-s-own-cover-only-two-tries-an-ad-then-spent-nothing-stored-D159-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-a2e57--spent-nothing-stored-D159--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-32 a failed or unsure photo is kept hidden with its review; nudity is refused and stored nowhere (D178, D183)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  2061 |       cover: { name: "marker-13px.jpg" },
  2062 |     });
> 2063 |     expect(failed.status, JSON.stringify(failed.payload)).toBe(200);
       |                                                           ^
  2064 |     expect(failed.payload["ok"], JSON.stringify(failed.payload)).toBe(true);
  2065 |     expect(failed.payload["unscreened"]).toBe(true);
  2066 |     expect(failed.payload["review"]).toEqual({ label: "fail", code: "not_a_photo" });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:2063:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-32-a-failed-or-unsure-photo-is-kept-hidden-with-its-review-nudity-is-refused-and-stored-nowhere-D178-D183-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-99c80-d-stored-nowhere-D178-D183--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-33 the seller is told why a photo is hidden: the rule it may break, or an unsure check (D178)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  2150 |       cover: { name: "marker-13px.jpg" },
  2151 |     });
> 2152 |     expect(failed.payload["ok"], JSON.stringify(failed.payload)).toBe(true);
       |                                                                  ^
  2153 |     const unsure = await uploadPhoto(page, { listingId, token, cover: { made: [19, 19] } });
  2154 |     expect(unsure.payload["ok"], JSON.stringify(unsure.payload)).toBe(true);
  2155 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:2152:66
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-33-the-seller-is-told-why-a-photo-is-hidden-the-rule-it-may-break-or-an-unsure-check-D178-mobile-360` — Playwright's name `photo-pipeline-PHOTO-PIPEL-2c05a-ak-or-an-unsure-check-D178--mobile-360`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-1 a JPEG carrying GPS, XMP and ICC is stored as image data only (REQ-036)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  186 |
  187 |     const answer = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 188 |     expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
      |                                                           ^
  189 |     expect(answer.payload["ok"], JSON.stringify(answer.payload)).toBe(true);
  190 |
  191 |     // DB truth (J4): the row, and the DEC-009 gate it carries.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:188:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-1-a-JPEG-carrying-GPS-XMP-and-ICC-is-stored-as-image-data-only-REQ-036-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-e01d4-as-image-data-only-REQ-036--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-2 a PNG and a WebP carrying metadata chunks are stored as image data only

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: meta.png: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: meta.png: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  225 |       const listingId = await draft(page, token, user.id);
  226 |       const answer = await uploadPhoto(page, { listingId, token, cover: { name } });
> 227 |       expect(answer.status, `${name}: ${JSON.stringify(answer.payload)}`).toBe(200);
      |                                                                           ^
  228 |       expect(answer.payload["ok"], `${name}: ${JSON.stringify(answer.payload)}`).toBe(true);
  229 |
  230 |       const rows = await photoRowsOf(listingId);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:227:75
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-2-a-PNG-and-a-WebP-carrying-metadata-chunks-are-stored-as-image-data-only-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-0aed8-e-stored-as-image-data-only-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-3 a PDF renamed .jpg is refused unsupportedFormat

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  252 |       cover: { name: "notimage.pdf", as: "photo.jpg" },
  253 |     });
> 254 |     expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
      |                                                           ^
  255 |     expect(reasons(answer.payload)).toEqual([{ field: "cover", reason: "unsupportedFormat" }]);
  256 |     expect(await photoRowsOf(listingId), "PP-3: nothing may be registered").toHaveLength(0);
  257 |   });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:254:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-3-a-PDF-renamed-jpg-is-refused-unsupportedFormat-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-869bf-s-refused-unsupportedFormat-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-4 a variant over its size dial is refused by name

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  270 |       thumb: { name: "gps.jpg" },
  271 |     });
> 272 |     expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
      |                                                           ^
  273 |     expect(reasons(answer.payload)).toEqual([{ field: "thumb", reason: "tooLarge" }]);
  274 |     expect(await photoRowsOf(listingId), "PP-4: nothing may be registered").toHaveLength(0);
  275 |     expect(await objectsUnder(user.id, listingId), "PP-4: no object may be left").toEqual([]);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:272:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-4-a-variant-over-its-size-dial-is-refused-by-name-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-44a81-ize-dial-is-refused-by-name-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-5 the policy pass refuses the cover and stores nothing

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  286 |       cover: { made: [11, 11] },
  287 |     });
> 288 |     expect(answer.status, JSON.stringify(answer.payload)).toBe(200);
      |                                                           ^
  289 |     expect(reasons(answer.payload)).toEqual([{ field: "cover", reason: "nudity" }]);
  290 |     expect(await photoRowsOf(listingId), "PP-5: nothing may be registered").toHaveLength(0);
  291 |     expect(await objectsUnder(user.id, listingId), "PP-5: nothing may be stored").toEqual([]);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:288:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-5-the-policy-pass-refuses-the-cover-and-stores-nothing-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-22289-he-cover-and-stores-nothing-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-6 another seller's listing answers as an absent one does (404)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 404
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 404
Received: 500

  311 |         cover: { name: "meta.png" },
  312 |       });
> 313 |       expect(answer.status, JSON.stringify(answer.payload)).toBe(404);
      |                                                             ^
  314 |       expect(reasons(answer.payload)).toEqual([{ field: "listingId", reason: "notYourListing" }]);
  315 |       expect(await photoRowsOf(listingId), "PP-6: nothing may be registered").toHaveLength(0);
  316 |     } finally {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:313:61
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-6-another-seller-s-listing-answers-as-an-absent-one-does-404-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-88770--as-an-absent-one-does-404--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-7 the photo past the ad's level cap is refused tooManyPhotos

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: upload 1: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: upload 1: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  326 |     for (let index = 0; index < cap; index += 1) {
  327 |       const answer = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 328 |       expect(answer.status, `upload ${index + 1}: ${JSON.stringify(answer.payload)}`).toBe(200);
      |                                                                                       ^
  329 |       expect(answer.payload["ok"], `upload ${index + 1}: ${JSON.stringify(answer.payload)}`).toBe(
  330 |         true,
  331 |       );
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:328:87
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-7-the-photo-past-the-ad-s-level-cap-is-refused-tooManyPhotos-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-93e5e-ap-is-refused-tooManyPhotos-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-8 DELETE removes the row and the objects; POST makes a photo the cover

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  348 |
  349 |     const first = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 350 |     expect(first.status, JSON.stringify(first.payload)).toBe(200);
      |                                                         ^
  351 |     const second = await uploadPhoto(page, { listingId, token, cover: { name: "meta.webp" } });
  352 |     expect(second.status, JSON.stringify(second.payload)).toBe(200);
  353 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:350:57
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-8-DELETE-removes-the-row-and-the-objects-POST-makes-a-photo-the-cover-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-86a2e-OST-makes-a-photo-the-cover-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-34 another account's DELETE on an active ad's photo changes nothing

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  402 |     objects.push({ userId: user.id, listingId });
  403 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 404 |     expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                               ^
  405 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
  406 |     const before = await photoRowsOf(listingId);
  407 |     expect(before, "PP-34: one photo uploaded").toHaveLength(1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:404:63
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-34-another-account-s-DELETE-on-an-active-ad-s-photo-changes-nothing-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-76ed5--ad-s-photo-changes-nothing-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-12 a stored photo is drawn on the photo step through a link that expires

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  597 |       const listingId = await draft(page, token, user.id);
  598 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "gps.jpg" } });
> 599 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  600 |
  601 |       await gotoReady(page, `/post/${listingId}`);
  602 |       await expect(
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:599:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-12-a-stored-photo-is-drawn-on-the-photo-step-through-a-link-that-expires-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-18dfa-through-a-link-that-expires-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-13 photo links: the owner and staff get them; another seller and no session do not

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  643 |       cover: { name: "gps.jpg" },
  644 |     });
> 645 |     expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                               ^
  646 |     const rows = await photoRowsOf(listingId);
  647 |     expect(rows, "PP-13: the door registered no photo row").toHaveLength(1);
  648 |     const photoId = rows[0]!.id;
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:645:63
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-13-photo-links-the-owner-and-staff-get-them-another-seller-and-no-session-do-not-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-86e15-eller-and-no-session-do-not-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-14 a photo removed while it uploads, or while it waits its turn, never comes back

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: PP-14: the held send was not stored: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: PP-14: the held send was not stored: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  749 |     release();
  750 |     const stored = (await (await answer).json()) as Record<string, unknown>;
> 751 |     expect(stored["ok"], `PP-14: the held send was not stored: ${JSON.stringify(stored)}`).toBe(
      |                                                                                            ^
  752 |       true,
  753 |     );
  754 |     // … and the step deletes it at once.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:751:92
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-14-a-photo-removed-while-it-uploads-or-while-it-waits-its-turn-never-comes-back-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-e6596-s-its-turn-never-comes-back-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-15 a photo stored in an earlier visit can be made the cover, which moves it first, and removed

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  791 |     for (const name of ["meta.png", "meta.webp"] as const) {
  792 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 793 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  794 |     }
  795 |     const rows = await photoRowsOf(listingId);
  796 |     expect(rows, "PP-15: two photos were uploaded").toHaveLength(2);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:793:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-15-a-photo-stored-in-an-earlier-visit-can-be-made-the-cover-which-moves-it-first-and-removed-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-0fa8a--moves-it-first-and-removed-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-16 a photo dropped on the step is added like a picked one

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: PP-16: the dropped photo was not stored

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PP-16: the dropped photo was not stored with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    2 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    46 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: PP-16: the dropped photo was not stored

expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - PP-16: the dropped photo was not stored with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    2 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    - locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "uploading"
    46 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-16-a-photo-dropped-on-the-step-is-added-like-a-picked-one-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-42cc2--is-added-like-a-picked-one-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-17 Move earlier and Move later put a photo at its place, and the first is the cover

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  892 |     for (const name of ["meta.png", "meta.webp", "gps.jpg"] as const) {
  893 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 894 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  895 |     }
  896 |     const rows = await photoRowsOf(listingId);
  897 |     expect(rows, "PP-17: three photos were uploaded").toHaveLength(3);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:894:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-17-Move-earlier-and-Move-later-put-a-photo-at-its-place-and-the-first-is-the-cover-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-890a4--and-the-first-is-the-cover-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-18 a photo dragged onto another photo takes its place (computer)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  965 |     for (const name of ["meta.png", "meta.webp", "gps.jpg"] as const) {
  966 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 967 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
      |                                                                 ^
  968 |     }
  969 |     const rows = await photoRowsOf(listingId);
  970 |     const [a, b, c] = [rows[0]!.id, rows[1]!.id, rows[2]!.id];
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:967:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-18-a-photo-dragged-onto-another-photo-takes-its-place-computer-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-fe44d-o-takes-its-place-computer--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-19 Next and Back wait while a photo is sent, and the cover carries its ribbon

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    2 × locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "uploading"
    - locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "preparing"
    46 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile')
Expected: "stored"
Received: "failed"
Timeout:  45000ms

Call log:
  - Expect "toHaveAttribute" with timeout 45000ms
  - waiting for getByTestId('post-photo-tile')
    2 × locator resolved to <li data-photo-id="" data-state="uploading" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "uploading"
    - locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
    - unexpected value "preparing"
    46 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  1031 |
  1032 |     release();
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-19-Next-and-Back-wait-while-a-photo-is-sent-and-the-cover-carries-its-ribbon-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-02885-he-cover-carries-its-ribbon-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-20 a draft begun on /post takes its own address, and a reload opens it again

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  1099 |     ).toEqual([listingId]);
  1100 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 1101 |     expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
       |                                                               ^
  1102 |
  1103 |     await page.reload();
  1104 |     const shown = async () => {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1101:63
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-20-a-draft-begun-on-post-takes-its-own-address-and-a-reload-opens-it-again-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-1cf21-and-a-reload-opens-it-again-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-21 a published ad's cover photo reaches the feed card, signed for a visitor without a session

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  1165 |     objects.push({ userId: user.id, listingId });
  1166 |     const shown = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 1167 |     expect(shown.status, JSON.stringify(shown.payload)).toBe(200);
       |                                                         ^
  1168 |     const coverId = String(shown.payload["photoId"] ?? "");
  1169 |     const draftId = await draft(page, token, user.id);
  1170 |     const hidden = await uploadPhoto(page, {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1167:57
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-21-a-published-ad-s-cover-photo-reaches-the-feed-card-signed-for-a-visitor-without-a-session-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-1b301-a-visitor-without-a-session-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-22 the buyer's preview is a gallery: thumbnails, arrows, a swipe and a full-screen viewer

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  1232 |     for (const name of ["gps.jpg", "meta.png", "meta.webp"] as const) {
  1233 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 1234 |       expect(uploaded.status, JSON.stringify(uploaded.payload)).toBe(200);
       |                                                                 ^
  1235 |     }
  1236 |     const rows = await photoRowsOf(listingId);
  1237 |     expect(rows, "PP-22: three photos were uploaded").toHaveLength(3);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1234:65
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-22-the-buyer-s-preview-is-a-gallery-thumbnails-arrows-a-swipe-and-a-full-screen-viewer-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-5eb1a-pe-and-a-full-screen-viewer-desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-23 the gallery draws the middle size, and on a computer a wide photo's top meets the first thumbnail (D162, INC-613)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    59 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    59 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  1349 |     await expect(tiles).toHaveCount(2, { timeout: 45_000 });
  1350 |     for (const tile of await tiles.all()) {
> 1351 |       await expect(tile).toHaveAttribute("data-state", "stored", { timeout: 60_000 });
       |                          ^
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-23-the-gallery-draws-the-middle-size-and-on-a-computer-a-wide-photo-s-top-meets-the-first-thumbnail-D162-INC-613-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-63be5-rst-thumbnail-D162-INC-613--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    59 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-photo-tile').first()
Expected: "stored"
Received: "failed"
Timeout:  60000ms

Call log:
  - Expect "toHaveAttribute" with timeout 60000ms
  - waiting for getByTestId('post-photo-tile').first()
    4 × locator resolved to <li data-photo-id="" data-state="preparing" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
      - unexpected value "preparing"
    59 × locator resolved to <li data-photo-id="" data-state="failed" data-testid="post-photo-tile" class="space-y-2 rounded-md border border-border p-2">…</li>
       - unexpected value "failed"


  1461 |       await expect(tiles).toHaveCount(shapes.length, { timeout: 45_000 });
  1462 |       for (const tile of await tiles.all()) {
> 1463 |         await expect(tile).toHaveAttribute("data-state", "stored", { timeout: 60_000 });
       |                            ^
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-35-photos-of-every-shape-fit-the-photo-step-the-preview-s-gallery-and-the-viewer-INC-1121-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-f7455-ry-and-the-viewer-INC-1121--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-24 a middle size over its cap is refused by name and nothing is stored (D162)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toEqual(expected) // deep equality

- Expected  - 6
+ Received  + 1

- Array [
-   Object {
-     "field": "mid",
-     "reason": "tooLarge",
-   },
- ]
+ Array []
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toEqual(expected) // deep equality

- Expected  - 6
+ Received  + 1

- Array [
-   Object {
-     "field": "mid",
-     "reason": "tooLarge",
-   },
- ]
+ Array []

  1511 |     });
  1512 |     const payload = (await response.json()) as Record<string, unknown>;
> 1513 |     expect(reasons(payload), JSON.stringify(payload)).toEqual([
       |                                                       ^
  1514 |       { field: "mid", reason: "tooLarge" },
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-24-a-middle-size-over-its-cap-is-refused-by-name-and-nothing-is-stored-D162-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-8fa41-and-nothing-is-stored-D162--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-25 an edited photo takes the old photo's place; its objects go; at the cap it is still taken (D154 B2)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1542 |     for (const name of ["meta.png", "meta.webp"] as const) {
  1543 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 1544 |       expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                        ^
  1545 |     }
  1546 |     const before = await photoRowsOf(listingId);
  1547 |     expect(before, "PP-25: two photos were uploaded").toHaveLength(2);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1544:72
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-25-an-edited-photo-takes-the-old-photo-s-place-its-objects-go-at-the-cap-it-is-still-taken-D154-B2-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-2fc14--it-is-still-taken-D154-B2--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-26 a refused edit leaves the old photo as it was; a photo not on the listing is gone (D154 B2)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1623 |     const otherId = await draft(page, token, user.id);
  1624 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 1625 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                      ^
  1626 |     const [photo] = await photoRowsOf(listingId);
  1627 |     const keys = ["cover", "card", "thumb"].map((variant) =>
  1628 |       keyOf(photo!, variant as "cover" | "card" | "thumb"),
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1625:70
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-26-a-refused-edit-leaves-the-old-photo-as-it-was-a-photo-not-on-the-listing-is-gone-D154-B2-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-2112b-he-listing-is-gone-D154-B2--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-27 Edit turns a photo and crops the cover, each saved in its place (D154 B2)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1684 |     for (const name of ["meta.png", "meta.webp"] as const) {
  1685 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 1686 |       expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                        ^
  1687 |     }
  1688 |     const [first, second] = await photoRowsOf(listingId);
  1689 |     expect([first!.width, second!.width], "PP-27: the fixtures are 320 px wide").toEqual([
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1686:72
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-27-Edit-turns-a-photo-and-crops-the-cover-each-saved-in-its-place-D154-B2-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-24fb0-saved-in-its-place-D154-B2--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-28 a refused edit keeps the editor open with its reason and the photo as it was (D154 B2)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1754 |     const listingId = await draft(page, token, user.id);
  1755 |     const uploaded = await uploadPhoto(page, { listingId, token, cover: { name: "meta.png" } });
> 1756 |     expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                      ^
  1757 |     const [photo] = await photoRowsOf(listingId);
  1758 |
  1759 |     // The edit's upload answers a refusal: what the AI screen would say of it.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1756:70
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-28-a-refused-edit-keeps-the-editor-open-with-its-reason-and-the-photo-as-it-was-D154-B2-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-cb41c-he-photo-as-it-was-D154-B2--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-29 a photo that may not fit the ad is stored with a warning the seller sees and no visitor reads (D154 B3)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  1826 |     const listingId = await draft(page, token, user.id);
  1827 |     const warned = await uploadPhoto(page, { listingId, token, cover: { made: [17, 17] } });
> 1828 |     expect(warned.status, JSON.stringify(warned.payload)).toBe(200);
       |                                                           ^
  1829 |     expect(warned.payload["ok"], JSON.stringify(warned.payload)).toBe(true);
  1830 |     expect(warned.payload["warnings"]).toEqual(["not_relevant"]);
  1831 |     expect(warned.payload["unscreened"]).toBe(true);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1828:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-29-a-photo-that-may-not-fit-the-ad-is-stored-with-a-warning-the-seller-sees-and-no-visitor-reads-D154-B3-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-01965-d-no-visitor-reads-D154-B3--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-30 Remove background is on the cover only; the preview lies on the house background; Keep stores it as the cover (D159)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  1915 |     for (const name of ["meta.png", "meta.webp"] as const) {
  1916 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 1917 |       expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                        ^
  1918 |     }
  1919 |     const [first, second] = await photoRowsOf(listingId);
  1920 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:1917:72
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-30-Remove-background-is-on-the-cover-only-the-preview-lies-on-the-house-background-Keep-stores-it-as-the-cover-D159-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-9d802-tores-it-as-the-cover-D159--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-31 the background route: the seller's own cover only, two tries an ad, then spent; nothing stored (D159)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  2005 |     for (const name of ["meta.png", "meta.webp"] as const) {
  2006 |       const uploaded = await uploadPhoto(page, { listingId, token, cover: { name } });
> 2007 |       expect(uploaded.payload["ok"], JSON.stringify(uploaded.payload)).toBe(true);
       |                                                                        ^
  2008 |     }
  2009 |     const [first, second] = await photoRowsOf(listingId);
  2010 |     const call = (body: Record<string, unknown>, bearer: string | null = token) =>
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:2007:72
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-31-the-background-route-the-seller-s-own-cover-only-two-tries-an-ad-then-spent-nothing-stored-D159-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-a2e57--spent-nothing-stored-D159--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-32 a failed or unsure photo is kept hidden with its review; nudity is refused and stored nowhere (D178, D183)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 500

  2061 |       cover: { name: "marker-13px.jpg" },
  2062 |     });
> 2063 |     expect(failed.status, JSON.stringify(failed.payload)).toBe(200);
       |                                                           ^
  2064 |     expect(failed.payload["ok"], JSON.stringify(failed.payload)).toBe(true);
  2065 |     expect(failed.payload["unscreened"]).toBe(true);
  2066 |     expect(failed.payload["review"]).toEqual({ label: "fail", code: "not_a_photo" });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:2063:59
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-32-a-failed-or-unsure-photo-is-kept-hidden-with-its-review-nudity-is-refused-and-stored-nowhere-D178-D183-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-99c80-d-stored-nowhere-D178-D183--desktop-1280`; this run carried 28 context file(s); of the same spec: none

### photo-pipeline.spec.ts › PHOTO PIPELINE › PP-33 the seller is told why a photo is hidden: the rule it may break, or an unsure check (D178)

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
--- further error 1 ---
Error: {"error":"server error","incident":"[account id]"}

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined

  2150 |       cover: { name: "marker-13px.jpg" },
  2151 |     });
> 2152 |     expect(failed.payload["ok"], JSON.stringify(failed.payload)).toBe(true);
       |                                                                  ^
  2153 |     const unsure = await uploadPhoto(page, { listingId, token, cover: { made: [19, 19] } });
  2154 |     expect(unsure.payload["ok"], JSON.stringify(unsure.payload)).toBe(true);
  2155 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/photo-pipeline.spec.ts:2152:66
```

Context: context file not found for `photo-pipeline-PHOTO-PIPELINE-PP-33-the-seller-is-told-why-a-photo-is-hidden-the-rule-it-may-break-or-an-unsure-check-D178-desktop-1280` — Playwright's name `photo-pipeline-PHOTO-PIPEL-2c05a-ak-or-an-unsure-check-D178--desktop-1280`; this run carried 28 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

320 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `[incident [account id]] listing read: permission denied for table listings` | 258 | webkit, shard 4, shard 7, shard 11, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 13, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 15 |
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

Off the allowlist:

### [incident [account id]] listing read: permission denied for table listings

- Count: 258 · Sources: webkit, shard 4, shard 7, shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PP-35 photos of every shape fit the photo step, the preview's gallery and the vi ×43 · PP-12 a stored photo is drawn on the photo step through a link that expires @web ×15 · PP-24 a middle size over its cap is refused by name and nothing is stored (D162) ×14 · PP-19 Next and Back wait while a photo is sent, and the cover carries its ribbon ×12 · PW-3 a folder is browsable and never selectable; its leaf is (D11) @webkit ×12 · SC-21 Photo changes on live ads: a seller's additions, edit and removal are list ×12

```text
[WebServer] [req [account id]] [ssr-error] /api/upload/photo [incident [account id]] listing read: permission denied for table listings
```

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T01:34:20.049Z | 4.7 min |
| email | 2026-11-30T01:30:49.870Z | 0.3 min |
| webkit | 2026-11-30T01:31:34.240Z | 17.8 min |
| shard 1 | 2026-11-30T01:30:58.338Z | 7.5 min |
| shard 2 | 2026-11-30T01:30:44.901Z | 9.7 min |
| shard 3 | 2026-11-30T01:31:37.073Z | 8.6 min |
| shard 4 | 2026-11-30T01:31:23.910Z | 8.1 min |
| shard 5 | 2026-11-30T01:31:43.876Z | 9.1 min |
| shard 6 | 2026-11-30T01:39:46.859Z | 6.9 min |
| shard 7 | 2026-11-30T01:31:44.315Z | 15.6 min |
| shard 8 | 2026-11-30T01:31:21.143Z | 8.3 min |
| shard 9 | 2026-11-30T01:34:00.491Z | 8.5 min |
| shard 10 | 2026-11-30T01:31:23.519Z | 9.1 min |
| shard 11 | 2026-11-30T01:32:01.435Z | 10.3 min |
| shard 12 | 2026-11-30T01:31:51.361Z | 9.7 min |
| shard 13 | 2026-11-30T01:31:17.008Z | 7.7 min |
| shard 14 | 2026-11-30T01:31:09.138Z | 16.0 min |
| shard 15 | 2026-11-30T01:33:16.367Z | 8.1 min |
| shard 16 | 2026-11-30T01:34:08.212Z | 9.7 min |
| repeat | 2026-11-30T01:32:10.551Z | 14.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `photo-pipeline.spec.ts` | 74 | 23.7 min | webkit, shard 14 |
| `post-wizard-category.spec.ts` | 54 | 16.2 min | webkit, shard 7 |
| `ad-page.spec.ts` | 312 | 12.6 min | webkit, shard 3, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.4 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.7 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 6.9 min | webkit, shard 10 |
| `admin-audit.spec.ts` | 54 | 6.8 min | shard 12, repeat |
| `admin-roles.spec.ts` | 30 | 6.5 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 12 |
| `admin-categories-console.spec.ts` | 34 | 6.1 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 6 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 9 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 8 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 4 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.3 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 5 |
| `legal-certify.spec.ts` | 48 | 3.8 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 8 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 3.5 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 9 |
| `admin-monetisation.spec.ts` | 34 | 3.2 min | smoke, shard 2 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 4 |
| `failure-crawl-public.spec.ts` | 26 | 2.9 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 5 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 12 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 10 |
| `ad-page-doors.spec.ts` | 90 | 1.5 min | shard 12, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 10 | 1.4 min | shard 10 |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 5 |
| `admin-guides.spec.ts` | 14 | 1.2 min | shard 14 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `press.spec.ts` | 22 | 1.0 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 1 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 3 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 1 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 10 |
| `settings.spec.ts` | 16 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 11 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 10 |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 4, repeat |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 16 |
| `feed-index.spec.ts` | 90 | 0.5 min | shard 2, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 5 |
| `door-refusals.spec.ts` | 42 | 0.4 min | shard 3, repeat |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 2 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `locale-format.spec.ts` | 6 | 0.2 min | shard 12, repeat |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 3 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 8, repeat |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 282.2 s |
| `photo-pipeline.spec.ts` › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) | webkit-1280 | 129.5 s |
| `photo-pipeline.spec.ts` › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) | webkit-390 | 128.2 s |
| `photo-pipeline.spec.ts` › PP-23 the gallery draws the middle size, and on a computer a wide photo's top meets the first thumbnail (D162, INC-613) | desktop-1280 | 126.9 s |
| `photo-pipeline.spec.ts` › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) | desktop-1280 | 126.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.1 s |
| `photo-pipeline.spec.ts` › PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) | mobile-360 | 126.0 s |
| `photo-pipeline.spec.ts` › PP-23 the gallery draws the middle size, and on a computer a wide photo's top meets the first thumbnail (D162, INC-613) | mobile-360 | 125.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.9 s |
| `post-wizard-category.spec.ts` › PW-141 Photos coming soon: the tick shows only with no photo, is saved, draws the ribbon, and goes when a photo is added (bundle 4 steps 14, 15) | mobile-360 | 107.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.4 s |
| `post-wizard-category.spec.ts` › PW-141 Photos coming soon: the tick shows only with no photo, is saved, draws the ribbon, and goes when a photo is added (bundle 4 steps 14, 15) | desktop-1280 | 104.6 s |
| `post-wizard-category.spec.ts` › PW-4 a photo is prepared on the device, stored stripped, and removable | desktop-1280 | 99.1 s |
| `post-wizard-category.spec.ts` › PW-4 a photo is prepared on the device, stored stripped, and removable | webkit-1280 | 97.8 s |
| `post-wizard-category.spec.ts` › PW-4 a photo is prepared on the device, stored stripped, and removable | webkit-390 | 97.6 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46334999439-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46334999439-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46334999439-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46334999439-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46334999439-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46334999439-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 35 (pool 4, fresh 31)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 46334999439-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46334999439-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46334999439-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 4, fresh 21)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 46334999439-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46334999439-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46334999439-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46334999439-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 31 (pool 2, fresh 29)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 38 user(s) owned by process 46334999439-local-repeat
```

## Server errors: webkit

```text
[WebServer] [req [account id]] [ssr-error] /api/upload/photo [incident [account id]] listing read: permission denied for table listings ×40
```

## Client errors: webkit

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
```

## Server errors: shard 4

```text
[WebServer] [req [account id]] [ssr-error] /api/upload/photo [incident [account id]] listing read: permission denied for table listings ×4
```

## Client errors: shard 4

No `[client-error]` lines in the `shard 4` log (or no log was uploaded).

## Server errors: shard 7

```text
[WebServer] [req [account id]] [ssr-error] /api/upload/photo [incident [account id]] listing read: permission denied for table listings ×24
```

## Client errors: shard 7

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
```

## Server errors: shard 11

```text
[WebServer] [req [account id]] [ssr-error] /api/upload/photo [incident [account id]] listing read: permission denied for table listings ×24
```

## Client errors: shard 11

No `[client-error]` lines in the `shard 11` log (or no log was uploaded).

## Server errors: shard 14

```text
[WebServer] [req [account id]] [ssr-error] /api/upload/photo [incident [account id]] listing read: permission denied for table listings ×166
```

## Client errors: shard 14

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 POST http://127.0.0.1:4173/api/upload/photo ({"error":"server error","incident":"[account id]"})
```
