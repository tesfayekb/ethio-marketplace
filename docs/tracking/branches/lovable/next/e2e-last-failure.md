# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47227300191
- Commit: `01abd13d6b79e830797a70684ac80451fb6f9f15`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-39f31fe4f964… (0 read)
- Repeat: 50 of 97 tests repeated — specs directly changed 2/5, importers of a changed helper 0/0; budget 905 s
- Measured lane spread (DEC-375 b): mean 527 s, largest 696 s (lane 12, +32 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-03T23:48:00.973Z
- Passed: 2998 · Skipped: 441 · Failed: 8
- Gating failures: 8 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-22 a new account is held to five reveals its first day (D201 §6b)

- Source: `shard 2`
- Project: `mobile-360`

```text
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('listing-detail-counts')
Expected substring: "1 contacts"
Received string:    "0 views · 0 shares · 0 saves · 1 contact"
Timeout: 10000ms

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for getByTestId('listing-detail-counts')
    12 × locator resolved to <p data-state="ready" data-testid="listing-detail-counts" class="text-sm text-muted-foreground">…</p>
       - unexpected value "0 views · 0 shares · 0 saves · 1 contact"

--- further error 1 ---
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('listing-detail-counts')
Expected substring: "1 contacts"
Received string:    "0 views · 0 shares · 0 saves · 1 contact"
Timeout: 10000ms

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for getByTestId('listing-detail-counts')
    12 × locator resolved to <p data-state="ready" data-testid="listing-detail-counts" class="text-sm text-muted-foreground">…</p>
       - unexpected value "0 views · 0 shares · 0 saves · 1 contact"


  587 |     await signInViaSession(page, seller.email, seller.password);
  588 |     await gotoReady(page, `/my-listings/${ads[0]!.id}`);
> 589 |     await expect(page.getByTestId("listing-detail-counts")).toContainText("1 contacts");
      |                                                             ^
  590 |   });
  591 |
```

Context:

```text
          - listitem [ref=e222]:
            - generic [ref=e223]: About
          - listitem [ref=e224]:
            - generic [ref=e225]: Contact
      - navigation "Help" [ref=e226]:
        - heading "Help" [level=2] [ref=e227]
        - list [ref=e228]:
          - listitem [ref=e229]:
            - generic [ref=e230]: Safety
      - navigation "Legal" [ref=e231]:
        - heading "Legal" [level=2] [ref=e232]
        - list [ref=e233]:
          - listitem [ref=e234]:
            - link "Terms" [ref=e235] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e236]:
            - link "Privacy" [ref=e237] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e239]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-22 a new account is held to five reveals its first day (D201 §6b)

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('listing-detail-counts')
Expected substring: "1 contacts"
Received string:    "0 views · 0 shares · 0 saves · 1 contact"
Timeout: 10000ms

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for getByTestId('listing-detail-counts')
    14 × locator resolved to <p data-state="ready" data-testid="listing-detail-counts" class="text-sm text-muted-foreground">…</p>
       - unexpected value "0 views · 0 shares · 0 saves · 1 contact"

--- further error 1 ---
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('listing-detail-counts')
Expected substring: "1 contacts"
Received string:    "0 views · 0 shares · 0 saves · 1 contact"
Timeout: 10000ms

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for getByTestId('listing-detail-counts')
    14 × locator resolved to <p data-state="ready" data-testid="listing-detail-counts" class="text-sm text-muted-foreground">…</p>
       - unexpected value "0 views · 0 shares · 0 saves · 1 contact"


  587 |     await signInViaSession(page, seller.email, seller.password);
  588 |     await gotoReady(page, `/my-listings/${ads[0]!.id}`);
> 589 |     await expect(page.getByTestId("listing-detail-counts")).toContainText("1 contacts");
      |                                                             ^
  590 |   });
  591 |
```

Context:

```text
          - listitem [ref=e272]:
            - generic [ref=e273]: About
          - listitem [ref=e274]:
            - generic [ref=e275]: Contact
      - navigation "Help" [ref=e276]:
        - heading "Help" [level=2] [ref=e277]
        - list [ref=e278]:
          - listitem [ref=e279]:
            - generic [ref=e280]: Safety
      - navigation "Legal" [ref=e281]:
        - heading "Legal" [level=2] [ref=e282]
        - list [ref=e283]:
          - listitem [ref=e284]:
            - link "Terms" [ref=e285] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e286]:
            - link "Privacy" [ref=e287] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e289]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart

- Source: `shard 16`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"


  564 |       expect(result.data).toMatchObject({ ok: true, saved: true, count: 1 });
  565 |       await owner.reload();
> 566 |       await expect(count).toHaveText("1 saves");
      |                           ^
  567 |       // F1-7a (INC-1191) — the page asks the viewer's state once, and the seller's own answer takes
  568 |       // the heart away on load: no Save is offered to a seller, no refused write is the way to learn it.
```

Context:

```text
          - listitem [ref=e282]:
            - generic [ref=e283]: About
          - listitem [ref=e284]:
            - generic [ref=e285]: Contact
      - navigation "Help" [ref=e286]:
        - heading "Help" [level=2] [ref=e287]
        - list [ref=e288]:
          - listitem [ref=e289]:
            - generic [ref=e290]: Safety
      - navigation "Legal" [ref=e291]:
        - heading "Legal" [level=2] [ref=e292]
        - list [ref=e293]:
          - listitem [ref=e294]:
            - link "Terms" [ref=e295] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e296]:
            - link "Privacy" [ref=e297] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e299]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"


  564 |       expect(result.data).toMatchObject({ ok: true, saved: true, count: 1 });
  565 |       await owner.reload();
> 566 |       await expect(count).toHaveText("1 saves");
      |                           ^
  567 |       // F1-7a (INC-1191) — the page asks the viewer's state once, and the seller's own answer takes
  568 |       // the heart away on load: no Save is offered to a seller, no refused write is the way to learn it.
```

Context:

```text
          - listitem [ref=e359]:
            - generic [ref=e360]: About
          - listitem [ref=e361]:
            - generic [ref=e362]: Contact
      - navigation "Help" [ref=e363]:
        - heading "Help" [level=2] [ref=e364]
        - list [ref=e365]:
          - listitem [ref=e366]:
            - generic [ref=e367]: Safety
      - navigation "Legal" [ref=e368]:
        - heading "Legal" [level=2] [ref=e369]
        - list [ref=e370]:
          - listitem [ref=e371]:
            - link "Terms" [ref=e372] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e373]:
            - link "Privacy" [ref=e374] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e376]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"


  564 |       expect(result.data).toMatchObject({ ok: true, saved: true, count: 1 });
  565 |       await owner.reload();
> 566 |       await expect(count).toHaveText("1 saves");
      |                           ^
  567 |       // F1-7a (INC-1191) — the page asks the viewer's state once, and the seller's own answer takes
  568 |       // the heart away on load: no Save is offered to a seller, no refused write is the way to learn it.
```

Context:

```text
          - listitem [ref=e282]:
            - generic [ref=e283]: About
          - listitem [ref=e284]:
            - generic [ref=e285]: Contact
      - navigation "Help" [ref=e286]:
        - heading "Help" [level=2] [ref=e287]
        - list [ref=e288]:
          - listitem [ref=e289]:
            - generic [ref=e290]: Safety
      - navigation "Legal" [ref=e291]:
        - heading "Legal" [level=2] [ref=e292]
        - list [ref=e293]:
          - listitem [ref=e294]:
            - link "Terms" [ref=e295] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e296]:
            - link "Privacy" [ref=e297] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e299]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"


  564 |       expect(result.data).toMatchObject({ ok: true, saved: true, count: 1 });
  565 |       await owner.reload();
> 566 |       await expect(count).toHaveText("1 saves");
      |                           ^
  567 |       // F1-7a (INC-1191) — the page asks the viewer's state once, and the seller's own answer takes
  568 |       // the heart away on load: no Save is offered to a seller, no refused write is the way to learn it.
```

Context:

```text
          - listitem [ref=e282]:
            - generic [ref=e283]: About
          - listitem [ref=e284]:
            - generic [ref=e285]: Contact
      - navigation "Help" [ref=e286]:
        - heading "Help" [level=2] [ref=e287]
        - list [ref=e288]:
          - listitem [ref=e289]:
            - generic [ref=e290]: Safety
      - navigation "Legal" [ref=e291]:
        - heading "Legal" [level=2] [ref=e292]
        - list [ref=e293]:
          - listitem [ref=e294]:
            - link "Terms" [ref=e295] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e296]:
            - link "Privacy" [ref=e297] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e299]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"


  564 |       expect(result.data).toMatchObject({ ok: true, saved: true, count: 1 });
  565 |       await owner.reload();
> 566 |       await expect(count).toHaveText("1 saves");
      |                           ^
  567 |       // F1-7a (INC-1191) — the page asks the viewer's state once, and the seller's own answer takes
  568 |       // the heart away on load: no Save is offered to a seller, no refused write is the way to learn it.
```

Context:

```text
          - listitem [ref=e359]:
            - generic [ref=e360]: About
          - listitem [ref=e361]:
            - generic [ref=e362]: Contact
      - navigation "Help" [ref=e363]:
        - heading "Help" [level=2] [ref=e364]
        - list [ref=e365]:
          - listitem [ref=e366]:
            - generic [ref=e367]: Safety
      - navigation "Legal" [ref=e368]:
        - heading "Legal" [level=2] [ref=e369]
        - list [ref=e370]:
          - listitem [ref=e371]:
            - link "Terms" [ref=e372] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e373]:
            - link "Privacy" [ref=e374] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e376]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-testid="listing-detail-count"][data-count="saves"]')
Expected: "1 saves"
Received: "1 save"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for locator('[data-testid="listing-detail-count"][data-count="saves"]')
    11 × locator resolved to <span data-count="saves" data-testid="listing-detail-count">1 save</span>
       - unexpected value "1 save"


  564 |       expect(result.data).toMatchObject({ ok: true, saved: true, count: 1 });
  565 |       await owner.reload();
> 566 |       await expect(count).toHaveText("1 saves");
      |                           ^
  567 |       // F1-7a (INC-1191) — the page asks the viewer's state once, and the seller's own answer takes
  568 |       // the heart away on load: no Save is offered to a seller, no refused write is the way to learn it.
```

Context:

```text
          - listitem [ref=e359]:
            - generic [ref=e360]: About
          - listitem [ref=e361]:
            - generic [ref=e362]: Contact
      - navigation "Help" [ref=e363]:
        - heading "Help" [level=2] [ref=e364]
        - list [ref=e365]:
          - listitem [ref=e366]:
            - generic [ref=e367]: Safety
      - navigation "Legal" [ref=e368]:
        - heading "Legal" [level=2] [ref=e369]
        - list [ref=e370]:
          - listitem [ref=e371]:
            - link "Terms" [ref=e372] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e373]:
            - link "Privacy" [ref=e374] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e376]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 12, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 12 |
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

134 page×project check(s): serious=13 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-50 mobile serious=1 critical=0 · FCR-50 desktop serious=1 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=1 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=2 critical=0 · FCR-3 desktop serious=2 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-65 mobile serious=0 critical=0 · FCR-11 mobile serious=1 critical=0 · FCR-65 desktop serious=0 critical=0 · FCR-11 desktop serious=1 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=2 critical=0 · FCR-22 desktop serious=2 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-03T23:30:10.688Z | 5.0 min |
| email | 2026-12-03T23:29:37.885Z | 0.3 min |
| webkit | 2026-12-03T23:34:26.586Z | 10.3 min |
| shard 1 | 2026-12-03T23:29:55.876Z | 8.1 min |
| shard 2 | 2026-12-03T23:30:33.397Z | 8.7 min |
| shard 3 | 2026-12-03T23:29:41.131Z | 7.6 min |
| shard 4 | 2026-12-03T23:30:36.591Z | 9.8 min |
| shard 5 | 2026-12-03T23:34:04.533Z | 7.0 min |
| shard 6 | 2026-12-03T23:30:31.648Z | 8.5 min |
| shard 7 | 2026-12-03T23:30:12.066Z | 8.0 min |
| shard 8 | 2026-12-03T23:30:43.028Z | 9.0 min |
| shard 9 | 2026-12-03T23:30:35.178Z | 9.3 min |
| shard 10 | 2026-12-03T23:32:21.015Z | 8.2 min |
| shard 11 | 2026-12-03T23:30:12.708Z | 8.7 min |
| shard 12 | 2026-12-03T23:30:34.781Z | 11.6 min |
| shard 13 | 2026-12-03T23:30:34.295Z | 8.5 min |
| shard 14 | 2026-12-03T23:32:40.969Z | 9.6 min |
| shard 15 | 2026-12-03T23:31:55.910Z | 7.2 min |
| shard 16 | 2026-12-03T23:30:28.798Z | 10.8 min |
| repeat | 2026-12-03T23:30:50.504Z | 16.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 16.8 min | webkit, shard 16, repeat |
| `shell.spec.ts` | 234 | 9.2 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 54 | 8.4 min | shard 13, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.7 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 6 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 8 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 12 |
| `import-security.spec.ts` | 36 | 6.1 min | shard 12 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 14 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 5 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 14 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.4 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 4.3 min | smoke, shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.8 min | webkit, shard 6 |
| `admin-translations-governance.spec.ts` | 24 | 3.7 min | smoke, shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 10 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 11 |
| `failure-crawl-public.spec.ts` | 28 | 3.1 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 8 |
| `legal-certify.spec.ts` | 48 | 2.7 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 2.4 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.4 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 16 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 15 |
| `admin-guides.spec.ts` | 14 | 2.0 min | shard 6 |
| `one-line-slots-admin.spec.ts` | 10 | 1.8 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 1.2 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 10 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 15 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 13 |
| `settings.spec.ts` | 16 | 1.0 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 11 |
| `my-listings-page.spec.ts` | 24 | 0.9 min | webkit, shard 3 |
| `press.spec.ts` | 22 | 0.9 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 2 |
| `admin-services.spec.ts` | 12 | 0.8 min | shard 12 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 16 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 9 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 14 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 3 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `rbac.spec.ts` | 6 | 0.3 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 284.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 62.0 s |
| `failure-crawl-admin-system.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 61.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.8 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 47227300191-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47227300191-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 47227300191-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47227300191-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47227300191-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47227300191-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 3, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47227300191-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47227300191-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 2, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47227300191-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47227300191-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 47227300191-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47227300191-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47227300191-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47227300191-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47227300191-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 47227300191-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 3, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 47227300191-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 3, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47227300191-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47227300191-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 47227300191-local-repeat
```

## Server errors: shard 2

No `[ssr-error]` lines in the `shard 2` log (or no log was uploaded).

## Client errors: shard 2

No `[client-error]` lines in the `shard 2` log (or no log was uploaded).

## Server errors: shard 16

No `[ssr-error]` lines in the `shard 16` log (or no log was uploaded).

## Client errors: shard 16

No `[client-error]` lines in the `shard 16` log (or no log was uploaded).

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
