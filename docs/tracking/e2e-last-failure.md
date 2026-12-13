# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49081256027
- Commit: `557e970995a14b82bf7f116594e0e7bd0817e76f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-938e7b6d55b1… (0 read)
- Repeat: 34 of 34 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 984 s
- Measured lane spread (DEC-375 b): mean 561 s, largest 742 s (lane 3, +32 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-13T07:40:59.964Z
- Passed: 3291 · Skipped: 452 · Failed: 3
- Gating failures: 3 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 3
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### posting-routes.spec.ts › POSTING ROUTES › PR-25 a successful publish stamps the seller's statement (bundle 4 step 19)

- Source: `shard 6`
- Project: `desktop-1280`

```text
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
--- further error 1 ---
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

   at helpers/posting.ts:234

  232 |  */
  233 | export function reapStep(label: string, error: { message: string } | null): void {
> 234 |   if (error) throw new Error(`[e2e:reap] ${label} failed: ${error.message}`);
      |                    ^
  235 | }
  236 |
  237 | export async function destroyPostableCategory(slug: string): Promise<void> {
    at reapStep (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:234:20)
    at destroyListingsOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:318:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:91:47
```

Context:

```text
            - generic [ref=e330]: Contact
      - navigation "Help" [ref=e331]:
        - heading "Help" [level=2] [ref=e332]
        - list [ref=e333]:
          - listitem [ref=e334]:
            - generic [ref=e335]: Safety
          - listitem [ref=e336]:
            - link "Why ads are refused" [ref=e337] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e338]:
        - heading "Legal" [level=2] [ref=e339]
        - list [ref=e340]:
          - listitem [ref=e341]:
            - link "Terms" [ref=e342] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e343]:
            - link "Privacy" [ref=e344] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e346]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
--- further error 1 ---
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

   at helpers/posting.ts:234

  232 |  */
  233 | export function reapStep(label: string, error: { message: string } | null): void {
> 234 |   if (error) throw new Error(`[e2e:reap] ${label} failed: ${error.message}`);
      |                    ^
  235 | }
  236 |
  237 | export async function destroyPostableCategory(slug: string): Promise<void> {
    at reapStep (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:234:20)
    at destroyListingsOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:318:3)
    at destroy (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:121:35)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:410:5
```

Context:

```text
            - generic [ref=e232]: Contact
      - navigation "Help" [ref=e233]:
        - heading "Help" [level=2] [ref=e234]
        - list [ref=e235]:
          - listitem [ref=e236]:
            - generic [ref=e237]: Safety
          - listitem [ref=e238]:
            - link "Why ads are refused" [ref=e239] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e240]:
        - heading "Legal" [level=2] [ref=e241]
        - list [ref=e242]:
          - listitem [ref=e243]:
            - link "Terms" [ref=e244] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e245]:
            - link "Privacy" [ref=e246] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e248]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
--- further error 1 ---
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

   at helpers/posting.ts:234

  232 |  */
  233 | export function reapStep(label: string, error: { message: string } | null): void {
> 234 |   if (error) throw new Error(`[e2e:reap] ${label} failed: ${error.message}`);
      |                    ^
  235 | }
  236 |
  237 | export async function destroyPostableCategory(slug: string): Promise<void> {
    at reapStep (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:234:20)
    at destroyListingsOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:318:3)
    at destroy (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:121:35)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:410:5
```

Context: context file not found for `legal-certify-Legal-certification-LG-16-publish_listing-refuses-without-the-exact-certified-set-and-records-the-certification-a-draft-with-no-statement-publishes-as-today-desktop-1280` — Playwright's name `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-desktop-1280`; this run carried 8 context file(s); of the same spec: `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-desktop-1280-repeat2`, `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-mobile-360`, `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-mobile-360-retry1`

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 4` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed
- FLAKY (passed on retry) · `mobile-360` · source `shard 6` · posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117) — Error: "deadlock detected"
- FLAKY (passed on retry) · `mobile-360` · source `shard 6` · posting-routes.spec.ts › POSTING ROUTES › PR-44 a business with its name and no first or last name publishes (INC-423) — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  32 |     await expect(line).toHaveCount(0);
  33 |     await expect(page.getByTestId("saved-empty")).toBeVisible();
> 34 |     await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
     |                                                        ^
  35 |   });
  36 | });
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-ByfDiSAp.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] request failed: GET /assets/sw-register-ByfDiSAp.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-Dk7KuD4M.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e166]: Contact
      - navigation "Help" [ref=e167]:
        - heading "Help" [level=2] [ref=e168]
        - list [ref=e169]:
          - listitem [ref=e170]:
            - generic [ref=e171]: Safety
          - listitem [ref=e172]:
            - link "Why ads are refused" [ref=e173] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e174]:
        - heading "Legal" [level=2] [ref=e175]
        - list [ref=e176]:
          - listitem [ref=e177]:
            - link "Terms" [ref=e178] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e179]:
            - link "Privacy" [ref=e180] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e182]: © 2026 ethio.com — All rights reserved.
```
```

### posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117)

- Source: `shard 6`
- Project: `mobile-360`

```text
Error: "deadlock detected"

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: "deadlock detected"

expect(received).toBeNull()

Received: "deadlock detected"

  1093 |     const open = await publishedDraft(page, token, cat.id, city.id);
  1094 |     const opened = await reviewMove(reviewer, open, "active");
> 1095 |     expect(opened.error, JSON.stringify(opened.error)).toBeNull();
       |                                                        ^
  1096 |     expect(
  1097 |       (await listingTimes(open))?.expires_at,
  1098 |       "PR-23: an ad with no limit got an end",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:1095:56
```

Context:

```text
            - generic [ref=e231]: Contact
      - navigation "Help" [ref=e232]:
        - heading "Help" [level=2] [ref=e233]
        - list [ref=e234]:
          - listitem [ref=e235]:
            - generic [ref=e236]: Safety
          - listitem [ref=e237]:
            - link "Why ads are refused" [ref=e238] [cursor=pointer]:
              - /url: /why-refused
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

### posting-routes.spec.ts › POSTING ROUTES › PR-44 a business with its name and no first or last name publishes (INC-423)

- Source: `shard 6`
- Project: `mobile-360`

```text
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
--- further error 1 ---
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

   at helpers/posting.ts:234

  232 |  */
  233 | export function reapStep(label: string, error: { message: string } | null): void {
> 234 |   if (error) throw new Error(`[e2e:reap] ${label} failed: ${error.message}`);
      |                    ^
  235 | }
  236 |
  237 | export async function destroyPostableCategory(slug: string): Promise<void> {
    at reapStep (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:234:20)
    at destroyListingsOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:318:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:91:47
```

Context:

```text
            - generic [ref=e249]: Contact
      - navigation "Help" [ref=e250]:
        - heading "Help" [level=2] [ref=e251]
        - list [ref=e252]:
          - listitem [ref=e253]:
            - generic [ref=e254]: Safety
          - listitem [ref=e255]:
            - link "Why ads are refused" [ref=e256] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e257]:
        - heading "Legal" [level=2] [ref=e258]
        - list [ref=e259]:
          - listitem [ref=e260]:
            - link "Terms" [ref=e261] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e262]:
            - link "Privacy" [ref=e263] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e265]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

99 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] second refused transport` | 16 | shard 2, shard 6, shard 10, repeat |
| `screening-start screening job [account id] first refused transport` | 12 | shard 2, shard 6, shard 10, repeat |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 6, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 13 |
| `categories file too large` (quiet) | 2 | shard 13 |
| `categories nulByte` (quiet) | 2 | shard 13 |
| `categories unknownColumn` (quiet) | 2 | shard 13 |
| `countries badHeader` (quiet) | 2 | shard 13 |
| `countries nulByte` (quiet) | 2 | shard 13 |
| `countries tooManyRows` (quiet) | 2 | shard 13 |
| `countries unknownColumn` (quiet) | 2 | shard 13 |
| `countries wrongFile` (quiet) | 2 | shard 13 |
| `definitions nulByte` (quiet) | 2 | shard 13 |
| `definitions tooManyRows` (quiet) | 2 | shard 13 |
| `definitions unknownColumn` (quiet) | 2 | shard 13 |
| `links unknownColumn` (quiet) | 2 | shard 13 |
| `locations badHeader` (quiet) | 2 | shard 13 |
| `locations file too large` (quiet) | 2 | shard 13 |
| `locations nulByte` (quiet) | 2 | shard 13 |
| `locations unknownColumn` (quiet) | 2 | shard 13 |
| `locations wrongFile` (quiet) | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] second refused transport

- Count: 16 · Sources: shard 2, shard 6, shard 10, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×6 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×6 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×5 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×5 · LG-16 publish_listing refuses without the exact certified set and records the ce ×3 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 12 · Sources: shard 2, shard 6, shard 10, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×5 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×5 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×4 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×4 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 6, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · AT-36 a secondary parent confers nothing, a primary parent confers ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-13T07:23:54.897Z | 6.8 min |
| email | 2026-12-13T07:23:45.700Z | 0.3 min |
| webkit | 2026-12-13T07:27:46.758Z | 11.0 min |
| shard 1 | 2026-12-13T07:28:30.721Z | 11.4 min |
| shard 2 | 2026-12-13T07:25:03.551Z | 11.6 min |
| shard 3 | 2026-12-13T07:24:44.334Z | 12.4 min |
| shard 4 | 2026-12-13T07:24:27.895Z | 8.5 min |
| shard 5 | 2026-12-13T07:23:57.714Z | 10.2 min |
| shard 6 | 2026-12-13T07:26:15.350Z | 8.4 min |
| shard 7 | 2026-12-13T07:23:51.277Z | 7.7 min |
| shard 8 | 2026-12-13T07:26:05.837Z | 6.9 min |
| shard 9 | 2026-12-13T07:24:50.734Z | 9.9 min |
| shard 10 | 2026-12-13T07:24:43.281Z | 9.0 min |
| shard 11 | 2026-12-13T07:24:12.313Z | 7.8 min |
| shard 12 | 2026-12-13T07:24:16.405Z | 9.2 min |
| shard 13 | 2026-12-13T07:24:30.704Z | 9.4 min |
| shard 14 | 2026-12-13T07:24:22.286Z | 8.1 min |
| shard 15 | 2026-12-13T07:24:57.513Z | 11.0 min |
| shard 16 | 2026-12-13T07:24:28.153Z | 8.1 min |
| repeat | 2026-12-13T07:25:03.198Z | 13.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `legal-certify.spec.ts` | 250 | 12.8 min | shard 10, repeat |
| `shell.spec.ts` | 234 | 11.0 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `admin-services.spec.ts` | 48 | 7.4 min | smoke, shard 15 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 6 |
| `admin-roles.spec.ts` | 32 | 6.4 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 13 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 7 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 12 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 7 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 14 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 11 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 5 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.4 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 11 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 2 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 4.1 min | smoke, shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 1 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 4 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.5 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 13 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 5 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.8 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 2 |
| `admin-guides.spec.ts` | 24 | 2.4 min | shard 13 |
| `legal-pages.spec.ts` | 70 | 2.4 min | shard 10, repeat |
| `one-line-slots-admin.spec.ts` | 18 | 2.2 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 12 |
| `page-head.spec.ts` | 20 | 1.6 min | shard 8, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 7 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 6 |
| `press.spec.ts` | 22 | 1.4 min | shard 9 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 7 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 1 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 6 |
| `settings.spec.ts` | 16 | 0.9 min | shard 15 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 9 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 14 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 4 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 9 |
| `offline.spec.ts` | 2 | 0.3 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 13 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 71.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 63.0 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 49081256027-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49081256027-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 49081256027-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 49081256027-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49081256027-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 45 (pool 3, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 49081256027-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 3, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 49081256027-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49081256027-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49081256027-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 49081256027-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 21 (pool 3, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 49081256027-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49081256027-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 65 user(s) owned by process 49081256027-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49081256027-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49081256027-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 2, fresh 25)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 49081256027-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 4, fresh 15)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 49081256027-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 49081256027-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 40 (pool 4, fresh 36)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 49081256027-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 49081256027-local-repeat
```

## Server errors: shard 6

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×4
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
```

## Client errors: shard 6

No `[client-error]` lines in the `shard 6` log (or no log was uploaded).

## Server errors: shard 10

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×4
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Client errors: shard 10

No `[client-error]` lines in the `shard 10` log (or no log was uploaded).

## Server errors: repeat

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×3
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
