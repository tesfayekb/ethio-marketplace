# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46450841896
- Commit: `ee901bed2c3907efbd44d77d428e4fabaf6a2624`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-4c182f644589… (0 read)
- Repeat: 8 of 62 tests repeated — specs directly changed 0/0, importers of a changed helper 2/7; budget 960 s
- Measured lane spread (DEC-375 b): mean 532 s, largest 708 s (lane 2, +33 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T15:59:36.581Z
- Passed: 2744 · Skipped: 439 · Failed: 14
- Gating failures: 14 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 14
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### post-wizard-category.spec.ts › POSTING WIZARD › PW-3 a folder is browsable and never selectable; its leaf is (D11)

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('post-step-3')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('post-step-3')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('post-step-3')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('post-step-3')


  492 |       await leafRow.click();
  493 |       // The leaf advances by itself; the chip names the whole path, parent first.
> 494 |       await expect(page.getByTestId("post-step-3")).toBeVisible();
      |                                                     ^
  495 |       await expect(page.getByTestId("post-category-chip-path")).toContainText(parent.slug);
  496 |       await expect(page.getByTestId("post-category-chip-path")).toContainText(child.slug);
  497 |       // D39 — the stand-in lives on the photos step, which follows specifications.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-category.spec.ts:494:53
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-3-a-folder-is-browsable-and-never-selectable-its-leaf-is-D11-webkit-1280` — Playwright's name `post-wizard-category-POSTI-b6d76-selectable-its-leaf-is-D11--webkit-1280`; this run carried 21 context file(s); of the same spec: none

### post-wizard-category.spec.ts › POSTING WIZARD › PW-3 a folder is browsable and never selectable; its leaf is (D11)

- Source: `webkit`
- Project: `webkit-390`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('post-step-3')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('post-step-3')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('post-step-3')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('post-step-3')


  492 |       await leafRow.click();
  493 |       // The leaf advances by itself; the chip names the whole path, parent first.
> 494 |       await expect(page.getByTestId("post-step-3")).toBeVisible();
      |                                                     ^
  495 |       await expect(page.getByTestId("post-category-chip-path")).toContainText(parent.slug);
  496 |       await expect(page.getByTestId("post-category-chip-path")).toContainText(child.slug);
  497 |       // D39 — the stand-in lives on the photos step, which follows specifications.
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-category.spec.ts:494:53
```

Context: context file not found for `post-wizard-category-POSTING-WIZARD-PW-3-a-folder-is-browsable-and-never-selectable-its-leaf-is-D11-webkit-390` — Playwright's name `post-wizard-category-POSTI-b6d76-selectable-its-leaf-is-D11--webkit-390`; this run carried 21 context file(s); of the same spec: none

### post-wizard-bundle2.spec.ts › POSTING WIZARD — bundle 2 place and contact › PW-128 a number typed before the phone library arrives is saved only once read

- Source: `shard 7`
- Project: `mobile-360`

```text
Error: PW-128: a number was saved before the library read it

expect(received).toBe(expected) // Object.is equality

Expected: ""
Received: "+251911234567"
--- further error 1 ---
Error: PW-128: a number was saved before the library read it

expect(received).toBe(expected) // Object.is equality

Expected: ""
Received: "+251911234567"

  1196 |     const phoneOf = async () =>
  1197 |       ((await contactPrefOf(listingId))["phone"] as { value?: string } | undefined)?.value ?? "";
> 1198 |     expect(await phoneOf(), "PW-128: a number was saved before the library read it").toBe("");
       |                                                                                      ^
  1199 |     release();
  1200 |     await expect
  1201 |       .poll(phoneOf, {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-bundle2.spec.ts:1198:86
```

Context: context file not found for `post-wizard-bundle2-POSTING-WIZARD-bundle-2-place-and-contact-PW-128-a-number-typed-before-the-phone-library-arrives-is-saved-only-once-read-mobile-360` — Playwright's name `post-wizard-bundle2-POSTIN-9f54e-ves-is-saved-only-once-read-mobile-360`; this run carried 21 context file(s); of the same spec: none

### post-wizard-bundle2.spec.ts › POSTING WIZARD — bundle 2 place and contact › PW-128 a number typed before the phone library arrives is saved only once read

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: PW-128: a number was saved before the library read it

expect(received).toBe(expected) // Object.is equality

Expected: ""
Received: "+251911234567"
--- further error 1 ---
Error: PW-128: a number was saved before the library read it

expect(received).toBe(expected) // Object.is equality

Expected: ""
Received: "+251911234567"

  1196 |     const phoneOf = async () =>
  1197 |       ((await contactPrefOf(listingId))["phone"] as { value?: string } | undefined)?.value ?? "";
> 1198 |     expect(await phoneOf(), "PW-128: a number was saved before the library read it").toBe("");
       |                                                                                      ^
  1199 |     release();
  1200 |     await expect
  1201 |       .poll(phoneOf, {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-bundle2.spec.ts:1198:86
```

Context: context file not found for `post-wizard-bundle2-POSTING-WIZARD-bundle-2-place-and-contact-PW-128-a-number-typed-before-the-phone-library-arrives-is-saved-only-once-read-desktop-1280` — Playwright's name `post-wizard-bundle2-POSTIN-9f54e-ves-is-saved-only-once-read-desktop-1280`; this run carried 21 context file(s); of the same spec: none

### supabase-door.spec.ts › THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) › SBE-6 signed in, the client's download fails: the visitor is unknown, never signed out — no Sign in, the notice offers Refresh, and Settings shows its error view, never the sign-in page (INC-914)

- Source: `shard 8`
- Project: `mobile-360`

```text
Error: the app reloaded once for the failed chunk (INC-640)

expect(received).toBe(expected) // Object.is equality

Expected: 2
Received: 1

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: the app reloaded once for the failed chunk (INC-640)

expect(received).toBe(expected) // Object.is equality

Expected: 2
Received: 1

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate

   at helpers/on-demand.ts:46

  44 |   // Not gotoReady: the reload can land while it waits, and a destroyed page is not this test's subject.
  45 |   await page.goto(path);
> 46 |   await expect
     |   ^
  47 |     .poll(() => loads, { message: "the app reloaded once for the failed chunk (INC-640)" })
  48 |     .toBe(2);
  49 |   await waitForHydration(page);
    at openAfterTheOneReload (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/on-demand.ts:46:3)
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

### supabase-door.spec.ts › THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) › SBE-6 signed in, the client's download fails: the visitor is unknown, never signed out — no Sign in, the notice offers Refresh, and Settings shows its error view, never the sign-in page (INC-914)

- Source: `shard 8`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('on-demand-failed')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('on-demand-failed')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')


  205 |     await refuseClientDownload(page);
  206 |     await openAfterTheOneReload(page, "/");
> 207 |     await expect(page.getByTestId("on-demand-failed")).toBeVisible();
      |                                                        ^
  208 |     await expect(page.getByTestId("on-demand-refresh")).toBeVisible();
  209 |     await expect(signInMarker(page), "a signed-in visitor is never shown Sign in").toHaveCount(0);
  210 |     await expect(signedInMarker(page)).toHaveCount(0);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/supabase-door.spec.ts:207:56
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

### press.spec.ts › The chosen mark moves at once › PS-2 the chosen item is current before its page lands; the frame waits

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('account-page-shell')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('account-page-shell')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('account-page-shell')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('account-page-shell')
    14 × locator resolved to 1 element
       - unexpected value "1"


  289 |       await expect(account).toHaveAttribute("aria-current", "page");
  290 |       await expect(home).not.toHaveAttribute("aria-current", /.*/);
> 291 |       await expect(page.getByTestId("account-page-shell")).toHaveCount(0);
      |                                                            ^
  292 |       await release();
  293 |       await expect(page.getByTestId("account-page-shell")).toBeVisible({ timeout: 15000 });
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

### press.spec.ts › The chosen mark moves at once › PS-7 a chosen panel tab is current before its page lands; the old tab is not

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('account-page-shell')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('account-page-shell')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('account-page-shell')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('account-page-shell')
    14 × locator resolved to 1 element
       - unexpected value "1"


  393 |     await expect(marketplace).toHaveAttribute("aria-selected", "false");
  394 |     // INC-581: the body still shows the feed while the chosen page's code is held.
> 395 |     await expect(page.getByTestId("account-page-shell")).toHaveCount(0);
      |                                                          ^
  396 |     await release();
  397 |     await expect(page.getByTestId("account-page-shell")).toBeVisible({ timeout: 15000 });
```

Context:

```text
          - listitem [ref=e250]:
            - generic [ref=e251]: About
          - listitem [ref=e252]:
            - generic [ref=e253]: Contact
      - navigation "Help" [ref=e254]:
        - heading "Help" [level=2] [ref=e255]
        - list [ref=e256]:
          - listitem [ref=e257]:
            - generic [ref=e258]: Safety
      - navigation "Legal" [ref=e259]:
        - heading "Legal" [level=2] [ref=e260]
        - list [ref=e261]:
          - listitem [ref=e262]:
            - link "Terms" [ref=e263] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e264]:
            - link "Privacy" [ref=e265] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e267]: © 2026 ethio.com — All rights reserved.
```
```

### press.spec.ts › The chosen mark moves at once › PS-9 the panel switcher checks the chosen panel before its page lands; the heading waits

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('app-rail').getByTestId('panel-header-title')
Expected: "Marketplace"
Received: "Account"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('app-rail').getByTestId('panel-header-title')
    14 × locator resolved to <span data-testid="panel-header-title" class="text-xs font-bold uppercase tracking-[1.2px] text-band-label">…</span>
       - unexpected value "Account"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('app-rail').getByTestId('panel-header-title')
Expected: "Marketplace"
Received: "Account"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('app-rail').getByTestId('panel-header-title')
    14 × locator resolved to <span data-testid="panel-header-title" class="text-xs font-bold uppercase tracking-[1.2px] text-band-label">…</span>
       - unexpected value "Account"


  431 |     await expect(option("marketplace")).toHaveAttribute("aria-checked", "false");
  432 |     // INC-581: the heading names the panel shown, and the body is still the feed.
> 433 |     await expect(title).toHaveText(en["panel.marketplace"]);
      |                         ^
  434 |     await expect(page.getByTestId("account-page-shell")).toHaveCount(0);
  435 |     await page.keyboard.press("Escape");
```

Context:

```text
                  - text: Terms
              - listitem:
                - link:
                  - /url: /privacy
                  - text: Privacy
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - menu "Switch section" [active] [ref=e1]:
    - group [ref=e2]:
      - menuitemradio "Marketplace" [ref=e3]:
        - img [ref=e5]
        - generic [ref=e10]: Marketplace
      - menuitemradio "Seller Centre" [ref=e11]:
        - img [ref=e13]
        - generic [ref=e17]: Seller Centre
      - menuitemradio "Account" [checked] [ref=e18]:
        - img [ref=e21]
        - img [ref=e23]
        - generic [ref=e28]: Account
```
```

### press.spec.ts › The chosen mark moves at once › PS-2 the chosen item is current before its page lands; the frame waits

- Source: `shard 10`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('account-page-shell')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('account-page-shell')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('account-page-shell')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('account-page-shell')


  304 |       await expect(overview).not.toHaveAttribute("aria-current", /.*/);
  305 |       // INC-581: the body — and the frame around it — still shows the old page.
> 306 |       await expect(page.getByTestId("account-page-shell")).toBeVisible();
      |                                                            ^
  307 |       await expect(page.getByTestId("settings-page-shell")).toHaveCount(0);
  308 |       await release();
  309 |       await expect(page.getByTestId("settings-page-shell")).toBeVisible({ timeout: 15000 });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/press.spec.ts:306:60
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

### press.spec.ts › The chosen mark moves at once › PS-7 a chosen panel tab is current before its page lands; the old tab is not

- Source: `shard 10`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('account-page-shell')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('account-page-shell')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('account-page-shell')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('account-page-shell')
    14 × locator resolved to 1 element
       - unexpected value "1"


  393 |     await expect(marketplace).toHaveAttribute("aria-selected", "false");
  394 |     // INC-581: the body still shows the feed while the chosen page's code is held.
> 395 |     await expect(page.getByTestId("account-page-shell")).toHaveCount(0);
      |                                                          ^
  396 |     await release();
  397 |     await expect(page.getByTestId("account-page-shell")).toBeVisible({ timeout: 15000 });
```

Context:

```text
          - listitem [ref=e250]:
            - generic [ref=e251]: About
          - listitem [ref=e252]:
            - generic [ref=e253]: Contact
      - navigation "Help" [ref=e254]:
        - heading "Help" [level=2] [ref=e255]
        - list [ref=e256]:
          - listitem [ref=e257]:
            - generic [ref=e258]: Safety
      - navigation "Legal" [ref=e259]:
        - heading "Legal" [level=2] [ref=e260]
        - list [ref=e261]:
          - listitem [ref=e262]:
            - link "Terms" [ref=e263] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e264]:
            - link "Privacy" [ref=e265] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e267]: © 2026 ethio.com — All rights reserved.
```
```

### press.spec.ts › The chosen mark moves at once › PS-9 the panel switcher checks the chosen panel before its page lands; the heading waits

- Source: `shard 10`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('app-rail').getByTestId('panel-header-title')
Expected: "Marketplace"
Received: "Account"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('app-rail').getByTestId('panel-header-title')
    14 × locator resolved to <span data-testid="panel-header-title" class="text-xs font-bold uppercase tracking-[1.2px] text-band-label">…</span>
       - unexpected value "Account"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('app-rail').getByTestId('panel-header-title')
Expected: "Marketplace"
Received: "Account"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('app-rail').getByTestId('panel-header-title')
    14 × locator resolved to <span data-testid="panel-header-title" class="text-xs font-bold uppercase tracking-[1.2px] text-band-label">…</span>
       - unexpected value "Account"


  431 |     await expect(option("marketplace")).toHaveAttribute("aria-checked", "false");
  432 |     // INC-581: the heading names the panel shown, and the body is still the feed.
> 433 |     await expect(title).toHaveText(en["panel.marketplace"]);
      |                         ^
  434 |     await expect(page.getByTestId("account-page-shell")).toHaveCount(0);
  435 |     await page.keyboard.press("Escape");
```

Context:

```text
                  - text: Terms
              - listitem:
                - link:
                  - /url: /privacy
                  - text: Privacy
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - menu "Switch section" [active] [ref=e1]:
    - group [ref=e2]:
      - menuitemradio "Marketplace" [ref=e3]:
        - img [ref=e5]
        - generic [ref=e10]: Marketplace
      - menuitemradio "Seller Centre" [ref=e11]:
        - img [ref=e13]
        - generic [ref=e17]: Seller Centre
      - menuitemradio "Account" [checked] [ref=e18]:
        - img [ref=e21]
        - img [ref=e23]
        - generic [ref=e28]: Account
```
```

### on-demand-failure.spec.ts › ON-DEMAND FAILURE — a failed download says so and offers a refresh (INC-911) › ODE-1 a menu whose code cannot download: the notice says so, the page stays, Close hides it and Refresh reloads

- Source: `shard 13`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('on-demand-failed')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('on-demand-failed')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')


  29 |     await trigger.click();
  30 |     const notice = page.getByTestId("on-demand-failed");
> 31 |     await expect(notice).toBeVisible();
     |                          ^
  32 |     await expect(notice).toContainText(en["common.loadFailed"]);
  33 |     await expect(page.getByTestId("on-demand-refresh")).toHaveText(en["common.refreshPage"]);
  34 |     await expect(page.getByRole("menu")).toHaveCount(0);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/on-demand-failure.spec.ts:31:26
```

Context:

```text
            - heading [level=2]: Legal
            - list:
              - listitem:
                - link:
                  - /url: /terms
                  - text: Terms
              - listitem:
                - link:
                  - /url: /privacy
                  - text: Privacy
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - menu "Country" [active] [ref=e1]:
    - group [ref=e2]:
      - menuitemradio "Any area" [checked] [ref=e3]:
        - img [ref=e6]
        - text: Any area
      - menuitemradio "Ethiopia" [ref=e8]: Ethiopia
      - menuitemradio "United States" [ref=e10]: United States
```
```

### on-demand-failure.spec.ts › ON-DEMAND FAILURE — a failed download says so and offers a refresh (INC-911) › ODE-1 a menu whose code cannot download: the notice says so, the page stays, Close hides it and Refresh reloads

- Source: `shard 13`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('on-demand-failed')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('on-demand-failed')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')


  29 |     await trigger.click();
  30 |     const notice = page.getByTestId("on-demand-failed");
> 31 |     await expect(notice).toBeVisible();
     |                          ^
  32 |     await expect(notice).toContainText(en["common.loadFailed"]);
  33 |     await expect(page.getByTestId("on-demand-refresh")).toHaveText(en["common.refreshPage"]);
  34 |     await expect(page.getByRole("menu")).toHaveCount(0);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/on-demand-failure.spec.ts:31:26
```

Context:

```text
            - heading [level=2]: Legal
            - list:
              - listitem:
                - link:
                  - /url: /terms
                  - text: Terms
              - listitem:
                - link:
                  - /url: /privacy
                  - text: Privacy
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - menu "Country" [active] [ref=e1]:
    - group [ref=e2]:
      - menuitemradio "Any area" [checked] [ref=e3]:
        - img [ref=e6]
        - text: Any area
      - menuitemradio "Ethiopia" [ref=e8]: Ethiopia
      - menuitemradio "United States" [ref=e10]: United States
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 2` · shell.spec.ts › app shell › the self-drawing spinner renders while the feed loads — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › app shell › an empty category shows the invitation alone, never the old box (D215) — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › app shell › the feed body is centred with equal left and right gutters — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › app shell › FT-1 the footer brand and three link columns fit every width — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › corner-block grid › the lockup's second line spans the wordmark exactly — Error: browserContext.close: Test ended.
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › tablet chrome (md = 768px) › tablets get the persistent rail and the FULL controls — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › rail scroll regions (U0f) › FT-5 at 360 the footer's content sits within an equal 8 px inset above and below (D253) — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › desktop layout laws (U0g) › C1: the subband stays beneath the top band while content scrolls — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › L4b location picker › LS-3 an open market is guessed from the edge country, never saved — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · shell.spec.ts › L4b location picker › LS-6 the nearest curated metro wins by geometry — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `mobile-360` · source `shard 3` · i18n-layers.spec.ts › STRINGS LAYERS — what a page's first download carries (DEC-258) › SLE-2 a page that declares the member layer draws its strings once they are in — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 7` · primitives-law.spec.ts › display primitives law (test-once responsiveness) › L9 cardUntil=lg keeps cards at 768 until lg — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `mobile-360` · source `shard 8` · i18n-coverage.spec.ts › i18n chrome coverage (Amharic) › the mobile drawer renders no English fallback — Error: browser.newContext: Target page, context or browser has been closed
- FLAKY (passed on retry) · `mobile-360` · source `shard 14` · ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog — Error: expect(locator).toContainText(expected) failed

## Flaky bodies (DEC-078)

### shell.spec.ts › app shell › the self-drawing spinner renders while the feed loads

- Source: `shard 2`
- Project: `mobile-360`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-qM0DG0 --remote-debugging-pipe --no-startup-window
<launched> pid=9080
[pid=9080][err] [1130/154453.431175:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=9080][err] [1130/154457.263010:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154457.313915:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154458.480052:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154458.527699:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154459.732845:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154459.782818:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154510.468588:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154510.505767:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154511.882670:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154511.920415:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154516.339340:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154516.378008:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154517.661493:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154517.729155:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154525.016815:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154525.044103:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154526.125206:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154526.163571:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154531.604246:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154531.637789:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154532.783862:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154532.846130:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154533.240064:INFO:CONSOLE:1018] "[catalog-finder] falling back to name matches ReaderError: rateLimited", source: http://127.0.0.1:4173/assets/wizard-Bj3G-rD0.js (1018)
[pid=9080][err] [1130/154538.662349:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154538.691203:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154539.814800:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154539.868047:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154540.218447:INFO:CONSOLE:1018] "[catalog-finder] falling back to name matches ReaderError: rateLimited", source: http://127.0.0.1:4173/assets/wizard-Bj3G-rD0.js (1018)
[pid=9080][err] [1130/154555.139493:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154555.170593:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154556.283985:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154556.350502:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=9080][err] [1130/154559.701565:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=9080][err] [1130/154559.723826:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
```

Context: context file not found for `shell-app-shell-the-self-drawing-spinner-renders-while-the-feed-loads-mobile-360` — Playwright's name `shell-app-shell-the-self-d-ec21d-enders-while-the-feed-loads-mobile-360`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › app shell › an empty category shows the invitation alone, never the old box (D215)

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

[pid=18373][err] [1130/154924.994923:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154925.003804:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154925.581596:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154925.601867:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154926.573782:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154926.625325:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154927.462410:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154927.477044:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154928.254959:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154928.273334:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154930.081876:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154930.134989:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154931.251500:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154931.279091:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154931.682363:INFO:CONSOLE:15221] "[session] ended: signOut none none visible", source: http://127.0.0.1:4173/assets/index-f11usexD.js (15221)
[pid=18373][err] [1130/154933.433415:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154933.452081:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154934.202964:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154934.230545:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154936.086184:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154936.107756:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154936.874896:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154936.894866:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154937.694403:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154937.717213:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154940.097288:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154940.118878:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154940.917500:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154940.951678:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154944.393583:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154944.421484:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154945.240626:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154945.273456:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154950.836336:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154950.857606:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=18373][err] [1130/154951.689595:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=18373][err] [1130/154951.724228:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
```

Context: context file not found for `shell-app-shell-an-empty-category-shows-the-invitation-alone-never-the-old-box-D215-desktop-1280` — Playwright's name `shell-app-shell-an-empty-c-a7ff3-one-never-the-old-box-D215--desktop-1280`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › app shell › the feed body is centred with equal left and right gutters

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-9i5hij --remote-debugging-pipe --no-startup-window
<launched> pid=27357
[pid=27357][err] [1130/155123.456657:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=27357][err] [1130/155124.104166:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27357][err] [1130/155124.155111:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27357][err] [1130/155125.109782:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27357][err] [1130/155125.155918:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27357][err] [1130/155125.637109:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27357][err] [1130/155126.390326:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27357][err] [1130/155126.443919:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27357][err] [1130/155127.302397:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27357][err] [1130/155127.352683:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27357][err] [1130/155128.870244:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27357][err] [1130/155128.919857:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27357][err] [1130/155129.771572:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27357][err] [1130/155129.823395:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27357][err] Received signal 11 SEGV_MAPERR 0000000001b0
[pid=27357][err] #0 0x55e476fe675a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2d6a759)
[pid=27357][err] #1 0x55e47b04ca74 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6dd0a73)
[pid=27357][err] #2 0x7fb95f445330 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x4532f)
[pid=27357][err] #3 0x55e47a67ea49 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6402a48)
[pid=27357][err] #4 0x55e47a64499e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x63c899d)
[pid=27357][err] #5 0x55e47a49d939 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6221938)
[pid=27357][err] #6 0x55e4778ee709 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3672708)
[pid=27357][err] #7 0x55e4778ee5f3 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x36725f2)
[pid=27357][err] #8 0x55e4778f0ca2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674ca1)
[pid=27357][err] #9 0x55e4778f014a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674149)
[pid=27357][err] #10 0x55e47a5f61b5 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x637a1b4)
[pid=27357][err] #11 0x55e475c8b435 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a0f434)
[pid=27357][err] #12 0x55e475c8ea1d (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a12a1c)
[pid=27357][err] #13 0x55e4762bc971 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040970)
[pid=27357][err] #14 0x55e4762bc101 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040100)
[pid=27357][err] #15 0x55e4781aff3f (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3f33f3e)
[pid=27357][err] #16 0x55e47825a5b6 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde5b5)
[pid=27357][err] #17 0x55e47825a736 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde735)
[pid=27357][err] #18 0x55e47825f681 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fe3680)
[pid=27357][err] #19 0x55e47825ab3e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fdeb3d)
```

Context: context file not found for `shell-app-shell-the-feed-body-is-centred-with-equal-left-and-right-gutters-desktop-1280` — Playwright's name `shell-app-shell-the-feed-b-2f145-qual-left-and-right-gutters-desktop-1280`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › app shell › FT-1 the footer brand and three link columns fit every width

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-xdTirB --remote-debugging-pipe --no-startup-window
<launched> pid=27598
[pid=27598][err] [1130/155132.280364:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=27598][err] [1130/155132.950356:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27598][err] [1130/155132.996366:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27598][err] [1130/155136.166497:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27598][err] [1130/155136.215633:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27598][err] [1130/155136.250887:INFO:CONSOLE:19657] "failure-notice location-error server (reader pending)", source: http://127.0.0.1:4173/assets/index-f11usexD.js (19657)
[pid=27598][err] [1130/155136.282616:INFO:CONSOLE:19657] "failure-notice location-error network", source: http://127.0.0.1:4173/assets/index-f11usexD.js (19657)
[pid=27598][err] [1130/155137.084469:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27598][err] [1130/155137.132750:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27598][err] Received signal 11 SEGV_MAPERR 0000000001b0
[pid=27598][err] #0 0x55a1ce3de75a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2d6a759)
[pid=27598][err] #1 0x55a1d2444a74 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6dd0a73)
[pid=27598][err] #2 0x7f4190e45330 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x4532f)
[pid=27598][err] #3 0x55a1d1a76a49 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6402a48)
[pid=27598][err] #4 0x55a1d1a3c99e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x63c899d)
[pid=27598][err] #5 0x55a1d1895939 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6221938)
[pid=27598][err] #6 0x55a1cece6709 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3672708)
[pid=27598][err] #7 0x55a1cece65f3 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x36725f2)
[pid=27598][err] #8 0x55a1cece8ca2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674ca1)
[pid=27598][err] #9 0x55a1cece814a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674149)
[pid=27598][err] #10 0x55a1d19ee1b5 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x637a1b4)
[pid=27598][err] #11 0x55a1cd083435 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a0f434)
[pid=27598][err] #12 0x55a1cd086a1d (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a12a1c)
[pid=27598][err] #13 0x55a1cd6b4971 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040970)
[pid=27598][err] #14 0x55a1cd6b4101 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040100)
[pid=27598][err] #15 0x55a1cf5a7f3f (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3f33f3e)
[pid=27598][err] #16 0x55a1cf6525b6 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde5b5)
[pid=27598][err] #17 0x55a1cf652736 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde735)
[pid=27598][err] #18 0x55a1cf657681 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fe3680)
[pid=27598][err] #19 0x55a1cf652b3e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fdeb3d)
[pid=27598][err] #20 0x55a1cf650f4e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fdcf4d)
[pid=27598][err] #21 0x55a1d23ee027 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6d7a026)
[pid=27598][err] #22 0x55a1d00bfaf2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x4a4baf1)
[pid=27598][err] #23 0x7f4190e2a1ca (/usr/lib/x86_64-linux-gnu/libc.so.6+0x2a1c9)
[pid=27598][err] #24 0x7f4190e2a28b (/usr/lib/x86_64-linux-gnu/libc.so.6+0x2a28a)
```

Context: context file not found for `shell-app-shell-FT-1-the-footer-brand-and-three-link-columns-fit-every-width-desktop-1280` — Playwright's name `shell-app-shell-FT-1-the-f-0ea14-ink-columns-fit-every-width-desktop-1280`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › corner-block grid › the lockup's second line spans the wordmark exactly

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browserContext.close: Test ended.
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-z0TqX9 --remote-debugging-pipe --no-startup-window
<launched> pid=27805
[pid=27805][err] [1130/155139.564875:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=27805][err] [1130/155140.238070:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27805][err] [1130/155140.287390:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27805][err] [1130/155141.277371:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27805][err] [1130/155141.325071:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27805][err] [1130/155142.173005:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27805][err] [1130/155142.226728:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27805][err] [1130/155143.069788:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=27805][err] [1130/155143.117683:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=27805][err] Received signal 11 SEGV_MAPERR 0000000001b0
[pid=27805][err] #0 0x55fd06d9375a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2d6a759)
[pid=27805][err] #1 0x55fd0adf9a74 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6dd0a73)
[pid=27805][err] #2 0x7f22a2445330 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x4532f)
[pid=27805][err] #3 0x55fd0a42ba49 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6402a48)
[pid=27805][err] #4 0x55fd0a3f199e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x63c899d)
[pid=27805][err] #5 0x55fd0a24a939 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6221938)
[pid=27805][err] #6 0x55fd0769b709 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3672708)
[pid=27805][err] #7 0x55fd0769b5f3 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x36725f2)
[pid=27805][err] #8 0x55fd0769dca2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674ca1)
[pid=27805][err] #9 0x55fd0769d14a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674149)
[pid=27805][err] #10 0x55fd0a3a31b5 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x637a1b4)
[pid=27805][err] #11 0x55fd05a38435 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a0f434)
[pid=27805][err] #12 0x55fd05a3ba1d (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a12a1c)
[pid=27805][err] #13 0x55fd06069971 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040970)
[pid=27805][err] #14 0x55fd06069101 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040100)
[pid=27805][err] #15 0x55fd07f5cf3f (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3f33f3e)
[pid=27805][err] #16 0x55fd080075b6 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde5b5)
[pid=27805][err] #17 0x55fd08007736 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde735)
[pid=27805][err] #18 0x55fd0800c681 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fe3680)
[pid=27805][err] #19 0x55fd08007b3e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fdeb3d)
[pid=27805][err] #20 0x55fd08005f4e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fdcf4d)
[pid=27805][err] #21 0x55fd0ada3027 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6d7a026)
[pid=27805][err] #22 0x55fd08a74af2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x4a4baf1)
[pid=27805][err] #23 0x7f22a242a1ca (/usr/lib/x86_64-linux-gnu/libc.so.6+0x2a1c9)
[pid=27805][err] #24 0x7f22a242a28b (/usr/lib/x86_64-linux-gnu/libc.so.6+0x2a28a)
```

Context: context file not found for `shell-corner-block-grid-the-lockup-s-second-line-spans-the-wordmark-exactly-desktop-1280` — Playwright's name `shell-corner-block-grid-th-53305--spans-the-wordmark-exactly-desktop-1280`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › tablet chrome (md = 768px) › tablets get the persistent rail and the FULL controls

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-DNB25V --remote-debugging-pipe --no-startup-window
<launched> pid=28020
[pid=28020][err] [1130/155145.655879:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=28020][err] [1130/155146.309504:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28020][err] [1130/155146.358429:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28020][err] [1130/155147.231848:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28020][err] [1130/155147.281177:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28020][err] [1130/155148.018402:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28020][err] [1130/155148.061899:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28020][err] [1130/155149.195106:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28020][err] [1130/155149.242752:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28020][err] [1130/155150.354660:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28020][err] [1130/155150.408900:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28020][err] [1130/155152.239915:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28020][err] [1130/155152.296707:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28020][err] [1130/155153.550631:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28020][err] [1130/155153.616492:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28020][err] [1130/155155.012161:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28020][err] [1130/155155.091545:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28020][err] Received signal 11 SEGV_MAPERR 0000000001b0
[pid=28020][err] #0 0x55ffa9c6e75a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2d6a759)
[pid=28020][err] #1 0x55ffadcd4a74 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6dd0a73)
[pid=28020][err] #2 0x7fd22da45330 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x4532f)
[pid=28020][err] #3 0x55ffad306a49 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6402a48)
[pid=28020][err] #4 0x55ffad2cc99e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x63c899d)
[pid=28020][err] #5 0x55ffad125939 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6221938)
[pid=28020][err] #6 0x55ffaa576709 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3672708)
[pid=28020][err] #7 0x55ffaa5765f3 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x36725f2)
[pid=28020][err] #8 0x55ffaa578ca2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674ca1)
[pid=28020][err] #9 0x55ffaa57814a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674149)
[pid=28020][err] #10 0x55ffad27e1b5 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x637a1b4)
[pid=28020][err] #11 0x55ffa8913435 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a0f434)
[pid=28020][err] #12 0x55ffa8916a1d (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a12a1c)
[pid=28020][err] #13 0x55ffa8f44971 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040970)
[pid=28020][err] #14 0x55ffa8f44101 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040100)
[pid=28020][err] #15 0x55ffaae37f3f (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3f33f3e)
[pid=28020][err] #16 0x55ffaaee25b6 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde5b5)
```

Context: context file not found for `shell-tablet-chrome-md-768px-tablets-get-the-persistent-rail-and-the-FULL-controls-desktop-1280` — Playwright's name `shell-tablet-chrome-md-768-6c793--rail-and-the-FULL-controls-desktop-1280`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › rail scroll regions (U0f) › FT-5 at 360 the footer's content sits within an equal 8 px inset above and below (D253)

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-Q3c0dI --remote-debugging-pipe --no-startup-window
<launched> pid=28438
[pid=28438][err] [1130/155158.530000:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=28438][err] [1130/155159.474057:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155159.535476:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155201.044738:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155201.101870:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155202.512264:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155202.566986:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155203.840455:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155203.899339:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155204.970444:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155205.054988:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155209.037021:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155209.085659:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155211.532219:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155211.642510:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155212.013351:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155213.315224:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155213.330839:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155214.049030:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155214.136937:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155215.297880:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155215.320497:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155216.047525:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155216.103654:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155217.165771:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155217.215588:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155218.312660:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155218.360009:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155220.579881:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155220.621411:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155221.448370:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155221.550871:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155222.707413:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=28438][err] [1130/155222.756914:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=28438][err] [1130/155223.896309:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
```

Context: context file not found for `shell-rail-scroll-regions-U0f-FT-5-at-360-the-footer-s-content-sits-within-an-equal-8-px-inset-above-and-below-D253-desktop-1280` — Playwright's name `shell-rail-scroll-regions--b83c6-inset-above-and-below-D253--desktop-1280`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › desktop layout laws (U0g) › C1: the subband stays beneath the top band while content scrolls

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-RPYlYK --remote-debugging-pipe --no-startup-window
<launched> pid=29826
[pid=29826][err] [1130/155239.476099:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=29826][err] [1130/155240.086981:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=29826][err] [1130/155240.132824:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=29826][err] [1130/155241.841110:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=29826][err] [1130/155241.887842:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=29826][err] [1130/155244.029861:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=29826][err] [1130/155244.047784:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=29826][err] [1130/155244.630424:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=29826][err] [1130/155245.838387:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=29826][err] [1130/155245.861201:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=29826][err] [1130/155246.970263:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=29826][err] [1130/155247.000974:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=29826][err] [1130/155247.927954:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=29826][err] [1130/155247.982871:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=29826][err] Received signal 11 SEGV_MAPERR 0000000001b0
[pid=29826][err] #0 0x555e2fc5b75a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2d6a759)
[pid=29826][err] #1 0x555e33cc1a74 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6dd0a73)
[pid=29826][err] #2 0x7fa7ad045330 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x4532f)
[pid=29826][err] #3 0x555e332f3a49 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6402a48)
[pid=29826][err] #4 0x555e332b999e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x63c899d)
[pid=29826][err] #5 0x555e33112939 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6221938)
[pid=29826][err] #6 0x555e30563709 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3672708)
[pid=29826][err] #7 0x555e305635f3 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x36725f2)
[pid=29826][err] #8 0x555e30565ca2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674ca1)
[pid=29826][err] #9 0x555e3056514a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674149)
[pid=29826][err] #10 0x555e3326b1b5 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x637a1b4)
[pid=29826][err] #11 0x555e2e900435 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a0f434)
[pid=29826][err] #12 0x555e2f358de1 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2467de0)
[pid=29826][err] #13 0x7fa7adc79635 (/usr/lib/x86_64-linux-gnu/libglib-2.0.so.0.8000.0+0x5d634)
[pid=29826][err] #14 0x7fa7adcd8bf7 (/usr/lib/x86_64-linux-gnu/libglib-2.0.so.0.8000.0+0xbcbf6)
[pid=29826][err] #15 0x7fa7adc78ad3 (/usr/lib/x86_64-linux-gnu/libglib-2.0.so.0.8000.0+0x5cad2)
[pid=29826][err] #16 0x555e2e9039b9 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a129b8)
[pid=29826][err] #17 0x555e2ef31971 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040970)
[pid=29826][err] #18 0x555e2ef31101 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040100)
[pid=29826][err] #19 0x555e30e24f3f (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3f33f3e)
```

Context: context file not found for `shell-desktop-layout-laws-U0g-C1-the-subband-stays-beneath-the-top-band-while-content-scrolls-desktop-1280` — Playwright's name `shell-desktop-layout-laws--cd5bb--band-while-content-scrolls-desktop-1280`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › L4b location picker › LS-3 an open market is guessed from the edge country, never saved

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-nqm0rY --remote-debugging-pipe --no-startup-window
<launched> pid=30202
[pid=30202][err] [1130/155251.527595:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=30202][err] [1130/155252.274790:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155252.274824:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155253.522882:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155253.528446:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155254.647737:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155254.662518:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155256.183424:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155256.196018:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155257.467386:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155257.532716:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155258.705085:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155258.761574:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155300.227187:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155300.294393:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155302.480397:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155302.571673:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155303.669942:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155303.723083:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155304.475234:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155305.668357:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155306.651692:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155307.940271:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155307.996003:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155308.680414:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155309.446977:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155310.901152:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155312.343777:INFO:CONSOLE:15221] "[session] ended: signOut none 1 visible", source: http://127.0.0.1:4173/assets/index-f11usexD.js (15221)
[pid=30202][err] [1130/155313.853927:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155313.924229:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155315.392438:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155315.555857:INFO:CONSOLE:15221] "[session] ended: signOut none 1 visible", source: http://127.0.0.1:4173/assets/index-f11usexD.js (15221)
[pid=30202][err] [1130/155316.833720:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=30202][err] [1130/155316.854916:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=30202][err] [1130/155317.946699:INFO:CONSOLE:16338] "[i18n] bundle fallback for am: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
```

Context: context file not found for `shell-L4b-location-picker-LS-3-an-open-market-is-guessed-from-the-edge-country-never-saved-desktop-1280` — Playwright's name `shell-L4b-location-picker--8c9a8-he-edge-country-never-saved-desktop-1280`; this run carried 21 context file(s); of the same spec: none

### shell.spec.ts › L4b location picker › LS-6 the nearest curated metro wins by geometry

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: browser.newContext: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell --disable-field-trial-config --disable-background-networking --disable-background-timer-throttling --disable-backgrounding-occluded-windows --disable-back-forward-cache --disable-breakpad --disable-client-side-phishing-detection --disable-component-extensions-with-background-pages --disable-component-update --no-default-browser-check --disable-default-apps --disable-dev-shm-usage --disable-extensions --disable-features=AvoidUnnecessaryBeforeUnloadCheckSync,BoundaryEventDispatchTracksNodeRemoval,DestroyProfileOnBrowserClose,DialMediaRouteProvider,GlobalMediaControls,HttpsUpgrades,LensOverlay,MediaRouter,PaintHolding,ThirdPartyStoragePartitioning,Translate,AutoDeElevate,RenderDocument,OptimizationHints --enable-features=CDPScreenshotNewSurface --allow-pre-commit-input --disable-hang-monitor --disable-ipc-flooding-protection --disable-popup-blocking --disable-prompt-on-repost --disable-renderer-backgrounding --force-color-profile=srgb --metrics-recording-only --no-first-run --password-store=basic --use-mock-keychain --no-service-autorun --export-tagged-pdf --disable-search-engine-choice-screen --unsafely-disable-devtools-self-xss-warnings --edge-skip-compat-layer-relaunch --enable-automation --disable-infobars --disable-search-engine-choice-screen --disable-sync --enable-unsafe-swiftshader --headless --hide-scrollbars --mute-audio --blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4 --no-sandbox --user-data-dir=/tmp/playwright_chromiumdev_profile-RVswwk --remote-debugging-pipe --no-startup-window
<launched> pid=31467
[pid=31467][err] [1130/155343.269702:WARNING:sandbox/policy/linux/sandbox_linux.cc:405] InitializeSandbox() called with multiple threads in process gpu-process.
[pid=31467][err] [1130/155343.926452:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=31467][err] [1130/155343.971085:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=31467][err] [1130/155344.854062:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=31467][err] [1130/155344.904107:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=31467][err] [1130/155345.738026:INFO:CONSOLE:16338] "[i18n] bundle fallback for en: bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16338)
[pid=31467][err] [1130/155345.788319:INFO:CONSOLE:16100] "[i18n] entity bundle fallback for en: entity bundle is empty", source: http://127.0.0.1:4173/assets/index-f11usexD.js (16100)
[pid=31467][err] Received signal 11 SEGV_MAPERR 0000000001b0
[pid=31467][err] #0 0x555e1b34675a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2d6a759)
[pid=31467][err] #1 0x555e1f3aca74 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6dd0a73)
[pid=31467][err] #2 0x7f5e0fa45330 (/usr/lib/x86_64-linux-gnu/libc.so.6+0x4532f)
[pid=31467][err] #3 0x555e1e9dea49 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6402a48)
[pid=31467][err] #4 0x555e1e9a499e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x63c899d)
[pid=31467][err] #5 0x555e1e7fd939 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6221938)
[pid=31467][err] #6 0x555e1bc4e709 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3672708)
[pid=31467][err] #7 0x555e1bc4e5f3 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x36725f2)
[pid=31467][err] #8 0x555e1bc50ca2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674ca1)
[pid=31467][err] #9 0x555e1bc5014a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3674149)
[pid=31467][err] #10 0x555e1e9561b5 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x637a1b4)
[pid=31467][err] #11 0x555e19feb435 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a0f434)
[pid=31467][err] #12 0x555e19feea1d (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x1a12a1c)
[pid=31467][err] #13 0x555e1a61c971 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040970)
[pid=31467][err] #14 0x555e1a61c101 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x2040100)
[pid=31467][err] #15 0x555e1c50ff3f (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3f33f3e)
[pid=31467][err] #16 0x555e1c5ba5b6 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde5b5)
[pid=31467][err] #17 0x555e1c5ba736 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fde735)
[pid=31467][err] #18 0x555e1c5bf681 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fe3680)
[pid=31467][err] #19 0x555e1c5bab3e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fdeb3d)
[pid=31467][err] #20 0x555e1c5b8f4e (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x3fdcf4d)
[pid=31467][err] #21 0x555e1f356027 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x6d7a026)
[pid=31467][err] #22 0x555e1d027af2 (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x4a4baf1)
[pid=31467][err] #23 0x7f5e0fa2a1ca (/usr/lib/x86_64-linux-gnu/libc.so.6+0x2a1c9)
[pid=31467][err] #24 0x7f5e0fa2a28b (/usr/lib/x86_64-linux-gnu/libc.so.6+0x2a28a)
[pid=31467][err] #25 0x555e1cb6712a (/home/runner/.cache/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-linux64/chrome-headless-shell+0x458b129)
[pid=31467][err]   r8: 0000000000000070  r9: 000000000000002f r10: 0000000000000009 r11: 00003d94006cc640
```

Context: context file not found for `shell-L4b-location-picker-LS-6-the-nearest-curated-metro-wins-by-geometry-desktop-1280` — Playwright's name `shell-L4b-location-picker--83294-ated-metro-wins-by-geometry-desktop-1280`; this run carried 21 context file(s); of the same spec: none

- i18n-layers.spec.ts › STRINGS LAYERS — what a page's first download carries (DEC-258) › SLE-2 a page that declares the member layer draws its strings once they are in · `mobile-360` · source `shard 3` — body omitted: cap
- primitives-law.spec.ts › display primitives law (test-once responsiveness) › L9 cardUntil=lg keeps cards at 768 until lg · `desktop-1280` · source `shard 7` — body omitted: cap
- i18n-coverage.spec.ts › i18n chrome coverage (Amharic) › the mobile drawer renders no English fallback · `mobile-360` · source `shard 8` — body omitted: cap
- ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog · `mobile-360` · source `shard 14` — body omitted: cap

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 15 |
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

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T15:42:49.615Z | 4.7 min |
| email | 2026-11-30T15:42:35.647Z | 0.3 min |
| webkit | 2026-11-30T15:40:53.590Z | 11.1 min |
| shard 1 | 2026-11-30T15:46:57.001Z | 11.6 min |
| shard 2 | 2026-11-30T15:44:47.551Z | 11.8 min |
| shard 3 | 2026-11-30T15:43:47.886Z | 8.6 min |
| shard 4 | 2026-11-30T15:42:24.956Z | 7.2 min |
| shard 5 | 2026-11-30T15:40:29.481Z | 9.1 min |
| shard 6 | 2026-11-30T15:48:22.763Z | 9.3 min |
| shard 7 | 2026-11-30T15:42:01.903Z | 8.9 min |
| shard 8 | 2026-11-30T15:43:17.214Z | 7.4 min |
| shard 9 | 2026-11-30T15:50:19.296Z | 7.8 min |
| shard 10 | 2026-11-30T15:41:51.499Z | 8.9 min |
| shard 11 | 2026-11-30T15:40:08.313Z | 7.6 min |
| shard 12 | 2026-11-30T15:41:24.451Z | 8.6 min |
| shard 13 | 2026-11-30T15:40:31.176Z | 8.5 min |
| shard 14 | 2026-11-30T15:42:04.522Z | 10.4 min |
| shard 15 | 2026-11-30T15:43:07.660Z | 8.2 min |
| shard 16 | 2026-11-30T15:40:25.702Z | 7.8 min |
| repeat | 2026-11-30T15:43:49.234Z | 14.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 42 | 21.1 min | shard 6, repeat |
| `failure-crawl-admin-content.spec.ts` | 24 | 11.4 min | shard 1 |
| `shell.spec.ts` | 234 | 11.2 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.3 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.3 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.7 min | shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 8 |
| `ad-page.spec.ts` | 104 | 6.4 min | webkit, shard 14 |
| `photo-pipeline.spec.ts` | 74 | 6.3 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 34 | 6.3 min | shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 10 |
| `auth-signout.spec.ts` | 48 | 5.7 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 30 | 5.5 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 15 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 5.1 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `post-wizard-category.spec.ts` | 54 | 4.6 min | webkit, shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 6 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 7 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 12 |
| `press.spec.ts` | 22 | 3.5 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 13 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 12 |
| `legal-certify.spec.ts` | 48 | 3.1 min | shard 2 |
| `failure-crawl-public.spec.ts` | 32 | 3.0 min | shard 11, repeat |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 7 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 11 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 1.4 min | webkit, shard 16 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 1.3 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 1 |
| `supabase-door.spec.ts` | 12 | 1.2 min | shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 14 |
| `settings.spec.ts` | 16 | 1.0 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 6 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 14 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 13 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.8 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 4 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 281.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 108.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 98.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 98.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 82.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 81.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 67.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.1 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46450841896-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46450841896-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 46450841896-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46450841896-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 2, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 3, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46450841896-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46450841896-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46450841896-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46450841896-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 46450841896-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 35 (pool 3, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 46450841896-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 3, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46450841896-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46450841896-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46450841896-local-repeat
```

## Server errors: webkit

No `[ssr-error]` lines in the `webkit` log (or no log was uploaded).

## Client errors: webkit

```text
[client-error] refused POST /api/listings/draft: ok=false (residency:residencyUnknown) ×4
```

## Server errors: shard 7

No `[ssr-error]` lines in the `shard 7` log (or no log was uploaded).

## Client errors: shard 7

No `[client-error]` lines in the `shard 7` log (or no log was uploaded).

## Server errors: shard 8

No `[ssr-error]` lines in the `shard 8` log (or no log was uploaded).

## Client errors: shard 8

```text
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] console.error: [client-error] the session failed to load: Cannot read properties of undefined (reading 'supabase')
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_FAILED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
console.error: [client-error] the session failed to load: Cannot read properties of undefined (reading 'supabase')
```

## Server errors: shard 10

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## Client errors: shard 10

```text
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-aT_aMdsw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-1Svh5dWm.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-bUNRHwiv.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-aT_aMdsw.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-1Svh5dWm.js (net::ERR_ABORTED)
console.error: [client-error] gate fetch threw ×10
```

## Server errors: shard 13

No `[ssr-error]` lines in the `shard 13` log (or no log was uploaded).

## Client errors: shard 13

```text
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /assets/overlays-impl-Cy2wqrAJ.js (net::ERR_FAILED)
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /assets/overlays-impl-Cy2wqrAJ.js (net::ERR_FAILED)
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /assets/overlays-impl-Cy2wqrAJ.js (net::ERR_FAILED)
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /assets/overlays-impl-Cy2wqrAJ.js (net::ERR_FAILED)
```
