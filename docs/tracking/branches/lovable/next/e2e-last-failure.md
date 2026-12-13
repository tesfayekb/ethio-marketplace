# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49076596897
- Commit: `1a22ed3774fe2f242b05a6561bc85ac25488500e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8dc093dfe0b4… (0 read)
- Repeat: 34 of 34 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1050 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2 recorded no results
- Written (UTC): 2026-12-13T06:47:37.350Z
- Passed: 3009 · Skipped: 353 · Failed: 6
- Gating failures: 6 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: shard 1, shard 2
- Errors outside any test (INC-589): none

## Gating failures

### legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today

- Source: `repeat`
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

### legal-certify.spec.ts › Legal certification › LG-21 the statement is certified once per ad: edits, renewals and photos ask again only for a new version

- Source: `repeat`
- Project: `mobile-360`

```text
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"

  819 |       p_changes: { title: `e2e once ${rand()}` },
  820 |     });
> 821 |     expect(edited.error, JSON.stringify(edited)).toBeNull();
      |                                                  ^
  822 |     expect((edited.data as Row)["ok"]).toBe(true);
  823 |     expect((await certificationsOf(a)).map((row) => row["action"])).toEqual(["publish"]);
  824 |     await makeState(a, "active");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:821:50
```

Context: context file not found for `legal-certify-Legal-certification-LG-21-the-statement-is-certified-once-per-ad-edits-renewals-and-photos-ask-again-only-for-a-new-version-mobile-360` — Playwright's name `legal-certify-Legal-certif-795c8-gain-only-for-a-new-version-mobile-360`; this run carried 7 context file(s); of the same spec: `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-mobile-360`, `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-mobile-360-repeat4`, `legal-certify-Legal-certif-795c8-gain-only-for-a-new-version-mobile-360-repeat1`, `legal-certify-Legal-certif-795c8-gain-only-for-a-new-version-desktop-1280`, `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-desktop-1280-repeat4`

### legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today

- Source: `repeat`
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

### legal-certify.spec.ts › Legal certification › LG-21 the statement is certified once per ad: edits, renewals and photos ask again only for a new version

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"

  819 |       p_changes: { title: `e2e once ${rand()}` },
  820 |     });
> 821 |     expect(edited.error, JSON.stringify(edited)).toBeNull();
      |                                                  ^
  822 |     expect((edited.data as Row)["ok"]).toBe(true);
  823 |     expect((await certificationsOf(a)).map((row) => row["action"])).toEqual(["publish"]);
  824 |     await makeState(a, "active");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:821:50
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

Context: context file not found for `legal-certify-Legal-certification-LG-16-publish_listing-refuses-without-the-exact-certified-set-and-records-the-certification-a-draft-with-no-statement-publishes-as-today-desktop-1280` — Playwright's name `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-desktop-1280`; this run carried 7 context file(s); of the same spec: `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-mobile-360`, `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-mobile-360-repeat4`, `legal-certify-Legal-certif-795c8-gain-only-for-a-new-version-mobile-360-repeat1`, `legal-certify-Legal-certif-795c8-gain-only-for-a-new-version-desktop-1280`, `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-desktop-1280-repeat4`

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

Context: context file not found for `legal-certify-Legal-certification-LG-16-publish_listing-refuses-without-the-exact-certified-set-and-records-the-certification-a-draft-with-no-statement-publishes-as-today-desktop-1280` — Playwright's name `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-desktop-1280`; this run carried 7 context file(s); of the same spec: `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-mobile-360`, `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-mobile-360-repeat4`, `legal-certify-Legal-certif-795c8-gain-only-for-a-new-version-mobile-360-repeat1`, `legal-certify-Legal-certif-795c8-gain-only-for-a-new-version-desktop-1280`, `legal-certify-Legal-certif-4e792-tatement-publishes-as-today-desktop-1280-repeat4`

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 4` · posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117) — Error: "deadlock detected"

## Flaky bodies (DEC-078)

### posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117)

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: "deadlock detected"

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: "deadlock detected"

expect(received).toBeNull()

Received: "deadlock detected"

  1103 |     const dated = await publishedDraft(page, token, cat.id, city.id, { posterExpiresAt: date });
  1104 |     const activated = await reviewMove(reviewer, dated, "active");
> 1105 |     expect(activated.error, JSON.stringify(activated.error)).toBeNull();
       |                                                              ^
  1106 |     const times = await listingTimes(dated);
  1107 |     expect(
  1108 |       new Date(String(times?.expires_at)).getTime(),
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:1105:62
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

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (18 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

104 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] second refused transport` | 15 | shard 4, shard 6, repeat |
| `screening-start screening job [account id] first refused transport` | 13 | shard 4, shard 6, shard 15, repeat |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 2, shard 4 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 11 |
| `screening-start screening job [account id] apply refused transport` | 4 | repeat |
| `categories file too large` (quiet) | 2 | shard 4 |
| `categories nulByte` (quiet) | 2 | shard 4 |
| `categories unknownColumn` (quiet) | 2 | shard 4 |
| `countries badHeader` (quiet) | 2 | shard 4 |
| `countries nulByte` (quiet) | 2 | shard 4 |
| `countries tooManyRows` (quiet) | 2 | shard 4 |
| `countries unknownColumn` (quiet) | 2 | shard 4 |
| `countries wrongFile` (quiet) | 2 | shard 4 |
| `definitions nulByte` (quiet) | 2 | shard 4 |
| `definitions tooManyRows` (quiet) | 2 | shard 4 |
| `definitions unknownColumn` (quiet) | 2 | shard 4 |
| `links unknownColumn` (quiet) | 2 | shard 4 |
| `locations badHeader` (quiet) | 2 | shard 4 |
| `locations file too large` (quiet) | 2 | shard 4 |
| `locations nulByte` (quiet) | 2 | shard 4 |
| `locations unknownColumn` (quiet) | 2 | shard 4 |
| `locations wrongFile` (quiet) | 2 | shard 4 |
| `strings badHeader` (quiet) | 2 | shard 4 |
| `strings emptyFile` (quiet) | 2 | shard 4 |
| `strings nulByte` (quiet) | 2 | shard 4 |
| `strings tooManyRows` (quiet) | 2 | shard 4 |
| `strings unknownColumn` (quiet) | 2 | shard 4 |
| `strings wrongFile` (quiet) | 2 | shard 4 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] second refused transport

- Count: 15 · Sources: shard 4, shard 6, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×5 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×5 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×5 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×4 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×3 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 13 · Sources: shard 4, shard 6, shard 15, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×5 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×5 · LG-16 publish_listing refuses without the exact certified set and records the ce ×3 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×3 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · @private-identity IG-3 locations-locations: a changed file cannot be committed a ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 2, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 4 · Sources: repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 162 of 162

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: shard 1, shard 2

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-13T06:30:32.605Z | 7.2 min |
| email | 2026-12-13T06:35:30.659Z | 0.4 min |
| webkit | 2026-12-13T06:30:07.227Z | 11.5 min |
| shard 3 | 2026-12-13T06:30:57.518Z | 8.2 min |
| shard 4 | 2026-12-13T06:30:02.721Z | 7.5 min |
| shard 5 | 2026-12-13T06:31:47.178Z | 9.4 min |
| shard 6 | 2026-12-13T06:30:15.805Z | 7.6 min |
| shard 7 | 2026-12-13T06:31:03.304Z | 10.0 min |
| shard 8 | 2026-12-13T06:31:00.301Z | 7.9 min |
| shard 9 | 2026-12-13T06:30:28.883Z | 9.3 min |
| shard 10 | 2026-12-13T06:30:58.014Z | 9.5 min |
| shard 11 | 2026-12-13T06:30:36.657Z | 9.3 min |
| shard 12 | 2026-12-13T06:31:34.122Z | 8.0 min |
| shard 13 | 2026-12-13T06:30:36.356Z | 12.6 min |
| shard 14 | 2026-12-13T06:30:17.836Z | 8.5 min |
| shard 15 | 2026-12-13T06:33:53.399Z | 7.8 min |
| shard 16 | 2026-12-13T06:32:13.978Z | 10.1 min |
| repeat | 2026-12-13T06:32:07.720Z | 14.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `legal-certify.spec.ts` | 300 | 12.6 min | shard 6, repeat |
| `failure-crawl-admin-system.spec.ts` | 30 | 11.0 min | shard 13 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.0 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 16 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 7 |
| `admin-services.spec.ts` | 48 | 7.1 min | smoke, shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 9 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 4 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 6 |
| `feed-screens.spec.ts` | 42 | 4.8 min | webkit, shard 13 |
| `failure-crawl-public.spec.ts` | 30 | 4.7 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 12 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 14 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 4.5 min | smoke, shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 7 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 8 |
| `choice-lists.spec.ts` | 96 | 3.6 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 4 |
| `dialogs.spec.ts` | 12 | 2.9 min | webkit |
| `admin-guides.spec.ts` | 24 | 2.8 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 10 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.6 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 5 |
| `legal-pages.spec.ts` | 84 | 2.5 min | shard 16, repeat |
| `one-line-slots-admin.spec.ts` | 18 | 2.3 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 10 |
| `page-head.spec.ts` | 20 | 1.4 min | repeat |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 16 |
| `press.spec.ts` | 22 | 1.2 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 13 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 3 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `admin-monetisation.spec.ts` | 4 | 0.9 min | smoke |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 12 |
| `settings.spec.ts` | 16 | 0.8 min | shard 11 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 12 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 6 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 10 |
| `sage-tiers.spec.ts` | 12 | 0.5 min | webkit |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `i18n-bundle.spec.ts` | 4 | 0.5 min | smoke |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 9 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 8 |
| `app-worker.spec.ts` | 8 | 0.5 min | webkit |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 3 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 15 |
| `layout.spec.ts` | 8 | 0.3 min | webkit |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 12 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 12 | 0.1 min | smoke |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 69.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.7 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 64.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 62.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 57.7 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 49076596897-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49076596897-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 49076596897-local-webkit
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49076596897-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 3, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49076596897-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49076596897-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49076596897-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 4, fresh 21)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 49076596897-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 43 (pool 3, fresh 40)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 49076596897-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49076596897-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49076596897-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49076596897-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 49076596897-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 49076596897-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 49076596897-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 66 (pool 4, fresh 62)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 65 user(s) owned by process 49076596897-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 49076596897-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 49076596897-local-repeat
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).

## Server errors: shard 2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
```

## Client errors: shard 2

No `[client-error]` lines in the `shard 2` log (or no log was uploaded).

## Server errors: repeat

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport ×3
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×3
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport ×2
```

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  259 [desktop-1280] › e2e/shell.spec.ts:2902:3 › L4b location picker › LS-4 a closed market is not guessed (748ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  260 [desktop-1280] › e2e/shell.spec.ts:2916:3 › L4b location picker › LS-5 no header and no cookie: no guess, and the markets route caches (751ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓  261 [desktop-1280] › e2e/shell.spec.ts:3016:3 › L4b location picker › LS-6 the nearest curated metro wins by geometry (6.9s)
  ✓  255 [mobile-360] › e2e/shell.spec.ts:3967:3 › in-place category menu (bundle 21 turn 5) › PK-1 the forced peek opens without focus, folds, and shows again on every load (13.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[a11y] FCR-57 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[a11y] FCR-57 desktop serious=0 critical=0
[a11y-verdict] FCR-57 mobile gating=none allowed=none
[a11y-verdict] FCR-57 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
```
