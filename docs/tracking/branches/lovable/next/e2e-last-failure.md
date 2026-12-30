# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52653327402
- Commit: `dd909946569e59c47ad6bbe99ad88427aeee4797`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e7f3083ec58b… (0 read)
- Repeat: 22 of 22 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1219 s
- Measured lane spread (DEC-375 b): mean 650 s, largest 764 s (lane 9, +18 %); within the 25 % limit
- Written (UTC): 2026-12-30T01:41:29.775Z
- Passed: 3558 · Skipped: 478 · Failed: 6
- Gating failures: 6 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 3
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### post-wizard-specs.spec.ts › POSTING WIZARD › PW-145 an over-limit options read says so under its control, and a second open loads the list

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('[data-testid="post-attr-control"][data-attr="e2e_post_local-14_0_b5g09h_select"]')
Expected: "failed"
Received: "ready"
Timeout:  20000ms

Call log:
  - Expect "toHaveAttribute" with timeout 20000ms
  - waiting for locator('[data-testid="post-attr-control"][data-attr="e2e_post_local-14_0_b5g09h_select"]')
    24 × locator resolved to <select data-locked="0" data-waiting="0" data-options="ready" data-testid="post-attr-control" data-attr="e2e_post_local-14_0_b5g09h_select" id="post-attr-e2e_post_local-14_0_b5g09h_select" class="min-h-11 w-full rounded-md border bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border-input">…</select>
       - unexpected value "ready"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('[data-testid="post-attr-control"][data-attr="e2e_post_local-14_0_b5g09h_select"]')
Expected: "failed"
Received: "ready"
Timeout:  20000ms

Call log:
  - Expect "toHaveAttribute" with timeout 20000ms
  - waiting for locator('[data-testid="post-attr-control"][data-attr="e2e_post_local-14_0_b5g09h_select"]')
    24 × locator resolved to <select data-locked="0" data-waiting="0" data-options="ready" data-testid="post-attr-control" data-attr="e2e_post_local-14_0_b5g09h_select" id="post-attr-e2e_post_local-14_0_b5g09h_select" class="min-h-11 w-full rounded-md border bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border-input">…</select>
       - unexpected value "ready"


  394 |     );
  395 |     if ((await picker.getAttribute("data-options")) === "idle") await picker.focus();
> 396 |     await expect(picker).toHaveAttribute("data-options", "failed", { timeout: 20_000 });
      |                          ^
  397 |     expect(refused, "PW-145: the route was never refused").toBe(1);
  398 |     const line = page.locator(
```

Context: context file not found for `post-wizard-specs-POSTING-WIZARD-PW-145-an-over-limit-options-read-says-so-under-its-control-and-a-second-open-loads-the-list-mobile-360` — Playwright's name `post-wizard-specs-POSTING--00e71--second-open-loads-the-list-mobile-360`; this run carried 0 context file(s); of the same spec: none

### post-wizard-specs.spec.ts › POSTING WIZARD › PW-156 with no place, market or confirmed home, {country} reads the fallback words

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('post-specs')
Expected substring: "Plug used in your country"
Received string:    "These details are what buyers filter and search by.Plug used in Ethiopia*RequiredSold in Ethiopia shops.Up to 40 characters.e2e_post_local-14_4_tqyu1j numberOptionalkmBetween 1 and 9.e2e_post_local-14_4_tqyu1j boolOptionale2e_post_local-14_4_tqyu1j boole2e_post_local-14_4_tqyu1j selectOptionalChoosee2e_post_local-14_4_tqyu1j_a labele2e_post_local-14_4_tqyu1j_b labele2e_post_local-14_4_tqyu1j multiOptionale2e_post_local-14_4_tqyu1j_a labele2e_post_local-14_4_tqyu1j_b labelChoose all that apply."
Timeout: 10000ms

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for getByTestId('post-specs')
    14 × locator resolved to <div data-options="1" class="space-y-5" data-testid="post-specs">…</div>
       - unexpected value "These details are what buyers filter and search by.Plug used in Ethiopia*RequiredSold in Ethiopia shops.Up to 40 characters.e2e_post_local-14_4_tqyu1j numberOptionalkmBetween 1 and 9.e2e_post_local-14_4_tqyu1j boolOptionale2e_post_local-14_4_tqyu1j boole2e_post_local-14_4_tqyu1j selectOptionalChoosee2e_post_local-14_4_tqyu1j_a labele2e_post_local-14_4_tqyu1j_b labele2e_post_local-14_4_tqyu1j multiOptionale2e_post_local-14_4_tqyu1j_a labele2e_post_local-14_4_tqyu1j_b labelChoose all that apply."

--- further error 1 ---
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('post-specs')
Expected substring: "Plug used in your country"
Received string:    "These details are what buyers filter and search by.Plug used in Ethiopia*RequiredSold in Ethiopia shops.Up to 40 characters.e2e_post_local-14_4_tqyu1j numberOptionalkmBetween 1 and 9.e2e_post_local-14_4_tqyu1j boolOptionale2e_post_local-14_4_tqyu1j boole2e_post_local-14_4_tqyu1j selectOptionalChoosee2e_post_local-14_4_tqyu1j_a labele2e_post_local-14_4_tqyu1j_b labele2e_post_local-14_4_tqyu1j multiOptionale2e_post_local-14_4_tqyu1j_a labele2e_post_local-14_4_tqyu1j_b labelChoose all that apply."
Timeout: 10000ms

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for getByTestId('post-specs')
    14 × locator resolved to <div data-options="1" class="space-y-5" data-testid="post-specs">…</div>
       - unexpected value "These details are what buyers filter and search by.Plug used in Ethiopia*RequiredSold in Ethiopia shops.Up to 40 characters.e2e_post_local-14_4_tqyu1j numberOptionalkmBetween 1 and 9.e2e_post_local-14_4_tqyu1j boolOptionale2e_post_local-14_4_tqyu1j boole2e_post_local-14_4_tqyu1j selectOptionalChoosee2e_post_local-14_4_tqyu1j_a labele2e_post_local-14_4_tqyu1j_b labele2e_post_local-14_4_tqyu1j multiOptionale2e_post_local-14_4_tqyu1j_a labele2e_post_local-14_4_tqyu1j_b labelChoose all that apply."


  2560 |     const form = page.getByTestId("post-specs");
  2561 |     await expect(form).not.toContainText("{country}");
> 2562 |     await expect(form).toContainText(`Plug used in ${en["post.catalog.yourCountry"]}`);
       |                        ^
  2563 |   });
  2564 |
```

Context: context file not found for `post-wizard-specs-POSTING-WIZARD-PW-156-with-no-place-market-or-confirmed-home-country-reads-the-fallback-words-mobile-360` — Playwright's name `post-wizard-specs-POSTING--f2ae2-ry-reads-the-fallback-words-mobile-360`; this run carried 0 context file(s); of the same spec: none

### post-wizard-specs.spec.ts › POSTING WIZARD › PW-145 an over-limit options read says so under its control, and a second open loads the list

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('[data-testid="post-attr-control"][data-attr="e2e_post_local-14_8_zxqq3m_select"]')
Expected: "failed"
Received: "ready"
Timeout:  20000ms

Call log:
  - Expect "toHaveAttribute" with timeout 20000ms
  - waiting for locator('[data-testid="post-attr-control"][data-attr="e2e_post_local-14_8_zxqq3m_select"]')
    24 × locator resolved to <select data-locked="0" data-waiting="0" data-options="ready" data-testid="post-attr-control" data-attr="e2e_post_local-14_8_zxqq3m_select" id="post-attr-e2e_post_local-14_8_zxqq3m_select" class="min-h-11 w-full rounded-md border bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border-input">…</select>
       - unexpected value "ready"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('[data-testid="post-attr-control"][data-attr="e2e_post_local-14_8_zxqq3m_select"]')
Expected: "failed"
Received: "ready"
Timeout:  20000ms

Call log:
  - Expect "toHaveAttribute" with timeout 20000ms
  - waiting for locator('[data-testid="post-attr-control"][data-attr="e2e_post_local-14_8_zxqq3m_select"]')
    24 × locator resolved to <select data-locked="0" data-waiting="0" data-options="ready" data-testid="post-attr-control" data-attr="e2e_post_local-14_8_zxqq3m_select" id="post-attr-e2e_post_local-14_8_zxqq3m_select" class="min-h-11 w-full rounded-md border bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border-input">…</select>
       - unexpected value "ready"


  394 |     );
  395 |     if ((await picker.getAttribute("data-options")) === "idle") await picker.focus();
> 396 |     await expect(picker).toHaveAttribute("data-options", "failed", { timeout: 20_000 });
      |                          ^
  397 |     expect(refused, "PW-145: the route was never refused").toBe(1);
  398 |     const line = page.locator(
```

Context: context file not found for `post-wizard-specs-POSTING-WIZARD-PW-145-an-over-limit-options-read-says-so-under-its-control-and-a-second-open-loads-the-list-desktop-1280` — Playwright's name `post-wizard-specs-POSTING--00e71--second-open-loads-the-list-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### post-wizard-specs.spec.ts › POSTING WIZARD › PW-156 with no place, market or confirmed home, {country} reads the fallback words

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('post-specs')
Expected substring: "Plug used in your country"
Received string:    "These details are what buyers filter and search by.Plug used in Ethiopia*RequiredSold in Ethiopia shops.Up to 40 characters.e2e_post_local-14_10_c8l0n1 numberOptionalkmBetween 1 and 9.e2e_post_local-14_10_c8l0n1 boolOptionale2e_post_local-14_10_c8l0n1 boole2e_post_local-14_10_c8l0n1 selectOptionalChoosee2e_post_local-14_10_c8l0n1_a labele2e_post_local-14_10_c8l0n1_b labele2e_post_local-14_10_c8l0n1 multiOptionale2e_post_local-14_10_c8l0n1_a labele2e_post_local-14_10_c8l0n1_b labelChoose all that apply."
Timeout: 10000ms

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for getByTestId('post-specs')
    14 × locator resolved to <div data-options="1" class="space-y-5" data-testid="post-specs">…</div>
       - unexpected value "These details are what buyers filter and search by.Plug used in Ethiopia*RequiredSold in Ethiopia shops.Up to 40 characters.e2e_post_local-14_10_c8l0n1 numberOptionalkmBetween 1 and 9.e2e_post_local-14_10_c8l0n1 boolOptionale2e_post_local-14_10_c8l0n1 boole2e_post_local-14_10_c8l0n1 selectOptionalChoosee2e_post_local-14_10_c8l0n1_a labele2e_post_local-14_10_c8l0n1_b labele2e_post_local-14_10_c8l0n1 multiOptionale2e_post_local-14_10_c8l0n1_a labele2e_post_local-14_10_c8l0n1_b labelChoose all that apply."

--- further error 1 ---
Error: expect(locator).toContainText(expected) failed

Locator: getByTestId('post-specs')
Expected substring: "Plug used in your country"
Received string:    "These details are what buyers filter and search by.Plug used in Ethiopia*RequiredSold in Ethiopia shops.Up to 40 characters.e2e_post_local-14_10_c8l0n1 numberOptionalkmBetween 1 and 9.e2e_post_local-14_10_c8l0n1 boolOptionale2e_post_local-14_10_c8l0n1 boole2e_post_local-14_10_c8l0n1 selectOptionalChoosee2e_post_local-14_10_c8l0n1_a labele2e_post_local-14_10_c8l0n1_b labele2e_post_local-14_10_c8l0n1 multiOptionale2e_post_local-14_10_c8l0n1_a labele2e_post_local-14_10_c8l0n1_b labelChoose all that apply."
Timeout: 10000ms

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for getByTestId('post-specs')
    14 × locator resolved to <div data-options="1" class="space-y-5" data-testid="post-specs">…</div>
       - unexpected value "These details are what buyers filter and search by.Plug used in Ethiopia*RequiredSold in Ethiopia shops.Up to 40 characters.e2e_post_local-14_10_c8l0n1 numberOptionalkmBetween 1 and 9.e2e_post_local-14_10_c8l0n1 boolOptionale2e_post_local-14_10_c8l0n1 boole2e_post_local-14_10_c8l0n1 selectOptionalChoosee2e_post_local-14_10_c8l0n1_a labele2e_post_local-14_10_c8l0n1_b labele2e_post_local-14_10_c8l0n1 multiOptionale2e_post_local-14_10_c8l0n1_a labele2e_post_local-14_10_c8l0n1_b labelChoose all that apply."


  2560 |     const form = page.getByTestId("post-specs");
  2561 |     await expect(form).not.toContainText("{country}");
> 2562 |     await expect(form).toContainText(`Plug used in ${en["post.catalog.yourCountry"]}`);
       |                        ^
  2563 |   });
  2564 |
```

Context: context file not found for `post-wizard-specs-POSTING-WIZARD-PW-156-with-no-place-market-or-confirmed-home-country-reads-the-fallback-words-desktop-1280` — Playwright's name `post-wizard-specs-POSTING--f2ae2-ry-reads-the-fallback-words-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### post-wizard-place.spec.ts › POSTING WIZARD › PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="post-category-hit"][data-category="[account id]"]')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('[data-testid="post-category-hit"][data-category="[account id]"]')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="post-category-hit"][data-category="[account id]"]')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('[data-testid="post-category-hit"][data-category="[account id]"]')


  206 |     await page.getByTestId("post-category-search").fill(slug);
  207 |     const hit = page.locator(`[data-testid="post-category-hit"][data-category="${categoryId}"]`);
> 208 |     await expect(hit).toBeVisible();
      |                       ^
  209 |     await hit.click();
  210 |     if (expectSaved) {
  211 |       await expect(page.getByTestId("post-save-state")).toHaveAttribute("data-state", "saved");
    at chooseBySearch (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-place.spec.ts:208:23)
```

Context: context file not found for `post-wizard-place-POSTING-WIZARD-PW-11-where-the-market-is-prefilled-from-the-edge-a-city-with-sub-cities-offers-all-of-it-and-a-second-place-is-refused-by-the-plan-mobile-360` — Playwright's name `post-wizard-place-POSTING--47508-lace-is-refused-by-the-plan-mobile-360`; this run carried 0 context file(s); of the same spec: none

### post-wizard-place.spec.ts › POSTING WIZARD › PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="post-category-hit"][data-category="[account id]"]')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('[data-testid="post-category-hit"][data-category="[account id]"]')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="post-category-hit"][data-category="[account id]"]')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('[data-testid="post-category-hit"][data-category="[account id]"]')


  206 |     await page.getByTestId("post-category-search").fill(slug);
  207 |     const hit = page.locator(`[data-testid="post-category-hit"][data-category="${categoryId}"]`);
> 208 |     await expect(hit).toBeVisible();
      |                       ^
  209 |     await hit.click();
  210 |     if (expectSaved) {
  211 |       await expect(page.getByTestId("post-save-state")).toHaveAttribute("data-state", "saved");
    at chooseBySearch (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-place.spec.ts:208:23)
```

Context: context file not found for `post-wizard-place-POSTING-WIZARD-PW-11-where-the-market-is-prefilled-from-the-edge-a-city-with-sub-cities-offers-all-of-it-and-a-second-place-is-refused-by-the-plan-desktop-1280` — Playwright's name `post-wizard-place-POSTING--47508-lace-is-refused-by-the-plan-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 4` · admin-users.spec.ts › D189 deactivated staff › AU-14 a deactivated staff account holds no permission: the staff door refuses it and has_permission answers false (D189) — Test timeout of 60000ms exceeded.
- FLAKY (passed on retry) · `mobile-360` · source `shard 14` · post-wizard-specs.spec.ts › POSTING WIZARD › PW-106 an empty Other write-in is refused and focused on Next (INC-369) — Error: expect(locator).toBeVisible() failed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 16` · post-wizard-place.spec.ts › POSTING WIZARD › PW-112 who: a new post opens with the last post's channels, stored on the draft unchanged — Error: expect(locator).toBeVisible() failed

## Flaky bodies (DEC-078)

### admin-users.spec.ts › D189 deactivated staff › AU-14 a deactivated staff account holds no permission: the staff door refuses it and has_permission answers false (D189)

- Source: `shard 4`
- Project: `desktop-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: [e2e:browser-client] the page's database client never arrived: the app hands it over after mount (DEC-261) and none was there within 15000 ms (page.waitForFunction: Target page, context or browser has been closed)

   at helpers/browser-client.ts:89

  87 |     await page.waitForFunction(() => Boolean(window.__ethioSupabase), undefined, { timeout });
  88 |   } catch (error) {
> 89 |     throw new Error(clientNeverArrived(timeout, error));
     |           ^
  90 |   }
  91 | }
  92 |
    at awaitBrowserClient (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/browser-client.ts:89:11)
    at inBrowserClient (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/browser-client.ts:112:3)
    at expectAal2 (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:1375:13)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-users.spec.ts:627:5
```

Context: context file not found for `admin-users-D189-deactivated-staff-AU-14-a-deactivated-staff-account-holds-no-permission-the-staff-door-refuses-it-and-has_permission-answers-false-D189-desktop-1280` — Playwright's name `admin-users-D189-deactivat-6a5ce-mission-answers-false-D189--desktop-1280`; this run carried 0 context file(s); of the same spec: none

### post-wizard-specs.spec.ts › POSTING WIZARD › PW-106 an empty Other write-in is refused and focused on Next (INC-369)

- Source: `shard 14`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="post-category-hit"][data-category="[account id]"]')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('[data-testid="post-category-hit"][data-category="[account id]"]')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="post-category-hit"][data-category="[account id]"]')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('[data-testid="post-category-hit"][data-category="[account id]"]')


  148 |     await page.getByTestId("post-category-search").fill(slug);
  149 |     const hit = page.locator(`[data-testid="post-category-hit"][data-category="${categoryId}"]`);
> 150 |     await expect(hit).toBeVisible();
      |                       ^
  151 |     await hit.click();
  152 |     if (expectSaved) {
  153 |       await expect(page.getByTestId("post-save-state")).toHaveAttribute("data-state", "saved");
    at chooseBySearch (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-specs.spec.ts:150:23)
```

Context: context file not found for `post-wizard-specs-POSTING-WIZARD-PW-106-an-empty-Other-write-in-is-refused-and-focused-on-Next-INC-369-mobile-360` — Playwright's name `post-wizard-specs-POSTING--8b043-nd-focused-on-Next-INC-369--mobile-360`; this run carried 0 context file(s); of the same spec: none

### post-wizard-place.spec.ts › POSTING WIZARD › PW-112 who: a new post opens with the last post's channels, stored on the draft unchanged

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="post-category-hit"][data-category="[account id]"]')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('[data-testid="post-category-hit"][data-category="[account id]"]')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="post-category-hit"][data-category="[account id]"]')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for locator('[data-testid="post-category-hit"][data-category="[account id]"]')


  206 |     await page.getByTestId("post-category-search").fill(slug);
  207 |     const hit = page.locator(`[data-testid="post-category-hit"][data-category="${categoryId}"]`);
> 208 |     await expect(hit).toBeVisible();
      |                       ^
  209 |     await hit.click();
  210 |     if (expectSaved) {
  211 |       await expect(page.getByTestId("post-save-state")).toHaveAttribute("data-state", "saved");
    at chooseBySearch (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-place.spec.ts:208:23)
```

Context: context file not found for `post-wizard-place-POSTING-WIZARD-PW-112-who-a-new-post-opens-with-the-last-post-s-channels-stored-on-the-draft-unchanged-desktop-1280` — Playwright's name `post-wizard-place-POSTING--d2ba0-ored-on-the-draft-unchanged-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 3, shard 4 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 1, shard 3, shard 6 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 9 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 9 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 1 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 5 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 1 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 3, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 1, shard 3, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FCR-54 /admin/coverage as staff: loads clean and says every failed read ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-44 the v2 definition cells commit, export and round-trip unchanged ×1 · SRJ-5 an Approve asks for no reason ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-30T01:22:22.371Z | 6.2 min |
| email | 2026-12-30T01:23:02.190Z | 0.4 min |
| webkit | 2026-12-30T01:25:30.803Z | 10.7 min |
| shard 1 | 2026-12-30T01:22:28.811Z | 10.8 min |
| shard 2 | 2026-12-30T01:22:43.954Z | 10.9 min |
| shard 3 | 2026-12-30T01:23:09.991Z | 12.7 min |
| shard 4 | 2026-12-30T01:25:06.126Z | 11.0 min |
| shard 5 | 2026-12-30T01:27:54.678Z | 12.0 min |
| shard 6 | 2026-12-30T01:22:25.746Z | 9.2 min |
| shard 7 | 2026-12-30T01:22:04.293Z | 9.8 min |
| shard 8 | 2026-12-30T01:23:21.770Z | 11.2 min |
| shard 9 | 2026-12-30T01:23:28.689Z | 12.7 min |
| shard 10 | 2026-12-30T01:27:47.735Z | 10.3 min |
| shard 11 | 2026-12-30T01:23:11.749Z | 10.4 min |
| shard 12 | 2026-12-30T01:23:13.738Z | 10.3 min |
| shard 13 | 2026-12-30T01:23:23.557Z | 11.0 min |
| shard 14 | 2026-12-30T01:23:07.757Z | 12.2 min |
| shard 15 | 2026-12-30T01:22:15.688Z | 9.1 min |
| shard 16 | 2026-12-30T01:22:20.801Z | 9.8 min |
| repeat | 2026-12-30T01:24:11.505Z | 16.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `post-wizard-place.spec.ts` | 160 | 19.1 min | shard 16, repeat |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.7 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 1 |
| `shell.spec.ts` | 234 | 10.0 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.5 min | shard 4 |
| `admin-services.spec.ts` | 48 | 8.7 min | smoke, shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 8.3 min | shard 14 |
| `admin-listings.spec.ts` | 82 | 7.7 min | webkit, shard 9 |
| `admin-translations-console.spec.ts` | 50 | 7.3 min | smoke, shard 8 |
| `import-security.spec.ts` | 36 | 6.7 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 11 |
| `admin-categories-console.spec.ts` | 36 | 6.3 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 5.9 min | webkit, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 12 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 7 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.7 min | shard 13 |
| `admin-users.spec.ts` | 28 | 5.5 min | shard 4 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 13 |
| `admin-attributes-editor.spec.ts` | 38 | 5.1 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 11 |
| `failure-crawl-public.spec.ts` | 38 | 4.8 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 15 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 5 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 11 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 14 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.1 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 1 |
| `admin-attributes-import.spec.ts` | 44 | 3.5 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 3 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.4 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 26 | 3.3 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 16 |
| `post-wizard-market.spec.ts` | 16 | 3.2 min | shard 11, repeat |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 3 |
| `admin-guides.spec.ts` | 28 | 3.0 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 15 |
| `search-rules.spec.ts` | 14 | 2.7 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 4 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 1 |
| `phone-frame.spec.ts` | 30 | 2.0 min | shard 10 |
| `find-bar.spec.ts` | 14 | 2.0 min | shard 4 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 15 |
| `saved-searches.spec.ts` | 30 | 1.8 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `press.spec.ts` | 22 | 1.5 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 14 |
| `posting-routes-catalog.spec.ts` | 32 | 1.2 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 8 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 7 |
| `search.spec.ts` | 42 | 1.1 min | webkit, shard 6 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 9 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 16 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 2 |
| `settings.spec.ts` | 16 | 0.9 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 7 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 8 |
| `find.spec.ts` | 26 | 0.7 min | shard 5 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 12 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 2 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 6 |
| `admin-errors.spec.ts` | 4 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 13 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 3 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 15 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 2 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 2 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 8 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `shops.spec.ts` | 6 | 0.2 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 15 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 11 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 4 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.5 s |
| `admin-users.spec.ts` › AU-14 a deactivated staff account holds no permission: the staff door refuses it and has_permission answers false (D189) | desktop-1280 | 79.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 79.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 66.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.0 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52653327402-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52653327402-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52653327402-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 52653327402-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 3, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 52653327402-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 75 (pool 4, fresh 71)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 52653327402-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 44 user(s) owned by process 52653327402-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 3, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52653327402-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 52653327402-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 52653327402-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 52653327402-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 4, fresh 40)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 52653327402-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 52653327402-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 96 (pool 4, fresh 92)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 111 user(s) owned by process 52653327402-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 52653327402-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 80 (pool 4, fresh 76)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 105 user(s) owned by process 52653327402-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 52653327402-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 74 (pool 4, fresh 70)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 52653327402-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 105 (pool 4, fresh 101)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 121 user(s) owned by process 52653327402-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 52653327402-local-repeat
```

## Server errors: shard 14

No `[ssr-error]` lines in the `shard 14` log (or no log was uploaded).

## Client errors: shard 14

No `[client-error]` lines in the `shard 14` log (or no log was uploaded).

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
