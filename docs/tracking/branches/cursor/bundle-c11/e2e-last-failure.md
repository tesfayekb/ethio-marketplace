# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46797235223
- Commit: `947a9d90df0df2d81c5857c1544191af35cbd14a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-38d7f060cc68… (0 read)
- Repeat: 16 of 16 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 950 s
- Measured lane spread (DEC-375 b): mean 493 s, largest 585 s (lane 10, +19 %); within the 25 % limit
- Written (UTC): 2026-12-02T03:04:22.899Z
- Passed: 2838 · Skipped: 423 · Failed: 6
- Gating failures: 6 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### admin-roles.spec.ts › U2 roles console › RP-7 registration: DEC-016 permissions appear as grantable rows

- Source: `shard 7`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')


  333 |     const { secret } = await signInJobSuperAdmin(page);
  334 |     await createRoleViaUi(page, secret);
> 335 |     await expect(page.getByTestId("role-permission-profiles:create")).toBeVisible();
      |                                                                       ^
  336 |     await expect(page.getByTestId("role-permission-profiles:delete")).toBeVisible();
  337 |     await expect(page.getByTestId("role-permission-impersonation:use")).toBeVisible();
  338 |     // Registered, never granted here (impersonation ships at U3 with guardrails).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-roles.spec.ts:335:71
```

Context:

```text
          - listitem [ref=e677]:
            - generic [ref=e678]: About
          - listitem [ref=e679]:
            - generic [ref=e680]: Contact
      - navigation "Help" [ref=e681]:
        - heading "Help" [level=2] [ref=e682]
        - list [ref=e683]:
          - listitem [ref=e684]:
            - generic [ref=e685]: Safety
      - navigation "Legal" [ref=e686]:
        - heading "Legal" [level=2] [ref=e687]
        - list [ref=e688]:
          - listitem [ref=e689]:
            - link "Terms" [ref=e690] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e691]:
            - link "Privacy" [ref=e692] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e694]: © 2026 ethio.com — All rights reserved.
```
```

### admin-roles.spec.ts › U2 roles console › RP-7 registration: DEC-016 permissions appear as grantable rows

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')


  333 |     const { secret } = await signInJobSuperAdmin(page);
  334 |     await createRoleViaUi(page, secret);
> 335 |     await expect(page.getByTestId("role-permission-profiles:create")).toBeVisible();
      |                                                                       ^
  336 |     await expect(page.getByTestId("role-permission-profiles:delete")).toBeVisible();
  337 |     await expect(page.getByTestId("role-permission-impersonation:use")).toBeVisible();
  338 |     // Registered, never granted here (impersonation ships at U3 with guardrails).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-roles.spec.ts:335:71
```

Context:

```text
          - listitem [ref=e648]:
            - generic [ref=e649]: About
          - listitem [ref=e650]:
            - generic [ref=e651]: Contact
      - navigation "Help" [ref=e652]:
        - heading "Help" [level=2] [ref=e653]
        - list [ref=e654]:
          - listitem [ref=e655]:
            - generic [ref=e656]: Safety
      - navigation "Legal" [ref=e657]:
        - heading "Legal" [level=2] [ref=e658]
        - list [ref=e659]:
          - listitem [ref=e660]:
            - link "Terms" [ref=e661] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e662]:
            - link "Privacy" [ref=e663] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e665]: © 2026 ethio.com — All rights reserved.
```
```

### admin-roles.spec.ts › U2 roles console › RP-7 registration: DEC-016 permissions appear as grantable rows

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')


  333 |     const { secret } = await signInJobSuperAdmin(page);
  334 |     await createRoleViaUi(page, secret);
> 335 |     await expect(page.getByTestId("role-permission-profiles:create")).toBeVisible();
      |                                                                       ^
  336 |     await expect(page.getByTestId("role-permission-profiles:delete")).toBeVisible();
  337 |     await expect(page.getByTestId("role-permission-impersonation:use")).toBeVisible();
  338 |     // Registered, never granted here (impersonation ships at U3 with guardrails).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-roles.spec.ts:335:71
```

Context:

```text
          - listitem [ref=e677]:
            - generic [ref=e678]: About
          - listitem [ref=e679]:
            - generic [ref=e680]: Contact
      - navigation "Help" [ref=e681]:
        - heading "Help" [level=2] [ref=e682]
        - list [ref=e683]:
          - listitem [ref=e684]:
            - generic [ref=e685]: Safety
      - navigation "Legal" [ref=e686]:
        - heading "Legal" [level=2] [ref=e687]
        - list [ref=e688]:
          - listitem [ref=e689]:
            - link "Terms" [ref=e690] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e691]:
            - link "Privacy" [ref=e692] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e694]: © 2026 ethio.com — All rights reserved.
```
```

### admin-roles.spec.ts › U2 roles console › RP-7 registration: DEC-016 permissions appear as grantable rows

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')


  333 |     const { secret } = await signInJobSuperAdmin(page);
  334 |     await createRoleViaUi(page, secret);
> 335 |     await expect(page.getByTestId("role-permission-profiles:create")).toBeVisible();
      |                                                                       ^
  336 |     await expect(page.getByTestId("role-permission-profiles:delete")).toBeVisible();
  337 |     await expect(page.getByTestId("role-permission-impersonation:use")).toBeVisible();
  338 |     // Registered, never granted here (impersonation ships at U3 with guardrails).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-roles.spec.ts:335:71
```

Context:

```text
          - listitem [ref=e677]:
            - generic [ref=e678]: About
          - listitem [ref=e679]:
            - generic [ref=e680]: Contact
      - navigation "Help" [ref=e681]:
        - heading "Help" [level=2] [ref=e682]
        - list [ref=e683]:
          - listitem [ref=e684]:
            - generic [ref=e685]: Safety
      - navigation "Legal" [ref=e686]:
        - heading "Legal" [level=2] [ref=e687]
        - list [ref=e688]:
          - listitem [ref=e689]:
            - link "Terms" [ref=e690] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e691]:
            - link "Privacy" [ref=e692] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e694]: © 2026 ethio.com — All rights reserved.
```
```

### admin-roles.spec.ts › U2 roles console › RP-7 registration: DEC-016 permissions appear as grantable rows

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')


  333 |     const { secret } = await signInJobSuperAdmin(page);
  334 |     await createRoleViaUi(page, secret);
> 335 |     await expect(page.getByTestId("role-permission-profiles:create")).toBeVisible();
      |                                                                       ^
  336 |     await expect(page.getByTestId("role-permission-profiles:delete")).toBeVisible();
  337 |     await expect(page.getByTestId("role-permission-impersonation:use")).toBeVisible();
  338 |     // Registered, never granted here (impersonation ships at U3 with guardrails).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-roles.spec.ts:335:71
```

Context:

```text
          - listitem [ref=e648]:
            - generic [ref=e649]: About
          - listitem [ref=e650]:
            - generic [ref=e651]: Contact
      - navigation "Help" [ref=e652]:
        - heading "Help" [level=2] [ref=e653]
        - list [ref=e654]:
          - listitem [ref=e655]:
            - generic [ref=e656]: Safety
      - navigation "Legal" [ref=e657]:
        - heading "Legal" [level=2] [ref=e658]
        - list [ref=e659]:
          - listitem [ref=e660]:
            - link "Terms" [ref=e661] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e662]:
            - link "Privacy" [ref=e663] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e665]: © 2026 ethio.com — All rights reserved.
```
```

### admin-roles.spec.ts › U2 roles console › RP-7 registration: DEC-016 permissions appear as grantable rows

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('role-permission-profiles:create')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('role-permission-profiles:create')


  333 |     const { secret } = await signInJobSuperAdmin(page);
  334 |     await createRoleViaUi(page, secret);
> 335 |     await expect(page.getByTestId("role-permission-profiles:create")).toBeVisible();
      |                                                                       ^
  336 |     await expect(page.getByTestId("role-permission-profiles:delete")).toBeVisible();
  337 |     await expect(page.getByTestId("role-permission-impersonation:use")).toBeVisible();
  338 |     // Registered, never granted here (impersonation ships at U3 with guardrails).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-roles.spec.ts:335:71
```

Context:

```text
          - listitem [ref=e648]:
            - generic [ref=e649]: About
          - listitem [ref=e650]:
            - generic [ref=e651]: Contact
      - navigation "Help" [ref=e652]:
        - heading "Help" [level=2] [ref=e653]
        - list [ref=e654]:
          - listitem [ref=e655]:
            - generic [ref=e656]: Safety
      - navigation "Legal" [ref=e657]:
        - heading "Legal" [level=2] [ref=e658]
        - list [ref=e659]:
          - listitem [ref=e660]:
            - link "Terms" [ref=e661] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e662]:
            - link "Privacy" [ref=e663] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e665]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 3, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 16 |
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

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-02T02:47:30.930Z | 4.9 min |
| email | 2026-12-02T02:47:58.541Z | 0.3 min |
| webkit | 2026-12-02T02:48:03.328Z | 14.8 min |
| shard 1 | 2026-12-02T02:50:21.257Z | 8.3 min |
| shard 2 | 2026-12-02T02:51:23.998Z | 6.6 min |
| shard 3 | 2026-12-02T02:50:16.741Z | 7.9 min |
| shard 4 | 2026-12-02T02:54:30.917Z | 7.6 min |
| shard 5 | 2026-12-02T02:47:29.203Z | 8.6 min |
| shard 6 | 2026-12-02T02:47:28.445Z | 8.5 min |
| shard 7 | 2026-12-02T02:47:44.910Z | 8.6 min |
| shard 8 | 2026-12-02T02:47:36.809Z | 7.6 min |
| shard 9 | 2026-12-02T02:48:02.590Z | 9.0 min |
| shard 10 | 2026-12-02T02:52:15.351Z | 9.8 min |
| shard 11 | 2026-12-02T02:48:42.400Z | 8.1 min |
| shard 12 | 2026-12-02T02:54:59.278Z | 8.1 min |
| shard 13 | 2026-12-02T02:47:25.637Z | 7.4 min |
| shard 14 | 2026-12-02T02:48:20.240Z | 9.5 min |
| shard 15 | 2026-12-02T02:51:51.255Z | 7.9 min |
| shard 16 | 2026-12-02T02:51:19.382Z | 8.0 min |
| repeat | 2026-12-02T02:48:15.859Z | 13.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-roles.spec.ts` | 96 | 20.1 min | shard 7, repeat |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `admin-translations-console.spec.ts` | 48 | 7.5 min | smoke, shard 9 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.3 min | shard 3 |
| `dialogs.spec.ts` | 36 | 7.1 min | webkit, shard 7 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.0 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 6 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 10 |
| `ad-page.spec.ts` | 104 | 6.3 min | webkit, shard 10 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 13 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 11 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 2 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 8 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 1 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.9 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 6 |
| `admin-translations-governance.spec.ts` | 24 | 3.6 min | smoke, shard 2 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 12 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 13 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 6 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 16 |
| `admin-guides.spec.ts` | 14 | 2.1 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 16 |
| `legal-certify.spec.ts` | 48 | 1.7 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 13 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 1 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 13 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 7 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 2 |
| `press.spec.ts` | 22 | 0.9 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 2 |
| `settings.spec.ts` | 16 | 0.8 min | shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 1 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 9 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 11 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 16 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 283.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 56.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 56.4 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46797235223-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46797235223-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46797235223-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46797235223-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 4 (pool 2, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 3, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46797235223-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46797235223-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 4, fresh 15)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46797235223-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 46797235223-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46797235223-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 46797235223-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46797235223-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 46797235223-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 46797235223-local-repeat
```

## Server errors: shard 7

No `[ssr-error]` lines in the `shard 7` log (or no log was uploaded).

## Client errors: shard 7

No `[client-error]` lines in the `shard 7` log (or no log was uploaded).

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
