# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49068714967
- Commit: `40f09022cdebe6a9b9fe69214cc4dbccb03b0436`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c37f36325ba6… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 587 s, largest 712 s (lane 11, +21 %); within the 25 % limit
- Written (UTC): 2026-12-13T05:15:06.775Z
- Passed: 3024 · Skipped: 448 · Failed: 5
- Gating failures: 5 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today

- Source: `shard 1`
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

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-37 /dev/tall as member: loads clean and says every failed read

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: /dev/tall rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)
/dev/tall rpc my_notices_unseen (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/dev/tall rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)",
+   "/dev/tall rpc my_notices_unseen (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /dev/tall rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)
/dev/tall rpc my_notices_unseen (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/dev/tall rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)",
+   "/dev/tall rpc my_notices_unseen (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e214]: Contact
      - navigation "Help" [ref=e215]:
        - heading "Help" [level=2] [ref=e216]
        - list [ref=e217]:
          - listitem [ref=e218]:
            - generic [ref=e219]: Safety
          - listitem [ref=e220]:
            - link "Why ads are refused" [ref=e221] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e222]:
        - heading "Legal" [level=2] [ref=e223]
        - list [ref=e224]:
          - listitem [ref=e225]:
            - link "Terms" [ref=e226] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e227]:
            - link "Privacy" [ref=e228] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e230]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-70 /admin/ as staff: loads clean and says every failed read

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: /admin/ rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)
/admin/ rpc my_notices_unseen (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/ rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/ rpc my_notices_unseen (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/ rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)
/admin/ rpc my_notices_unseen (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/ rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/ rpc my_notices_unseen (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e387]: Contact
      - navigation "Help" [ref=e388]:
        - heading "Help" [level=2] [ref=e389]
        - list [ref=e390]:
          - listitem [ref=e391]:
            - generic [ref=e392]: Safety
          - listitem [ref=e393]:
            - link "Why ads are refused" [ref=e394] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e395]:
        - heading "Legal" [level=2] [ref=e396]
        - list [ref=e397]:
          - listitem [ref=e398]:
            - link "Terms" [ref=e399] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e400]:
            - link "Privacy" [ref=e401] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e403]: © 2026 ethio.com — All rights reserved.
```
```

### auth-signout.spec.ts › U0j sign-out hard reset › SO-4 signed-out marketplace carries no gated UI

- Source: `shard 16`
- Project: `mobile-360`

```text
Error: auth-derived queries survived the hard reset

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "[\"auth-derived\",\"notices\",\"unseen\"]",
+ ]
--- further error 1 ---
Error: auth-derived queries survived the hard reset

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "[\"auth-derived\",\"notices\",\"unseen\"]",
+ ]

  169 |         .map((q) => JSON.stringify(q.queryKey));
  170 |     });
> 171 |     expect(survivors, "auth-derived queries survived the hard reset").toEqual([]);
      |                                                                       ^
  172 |   });
  173 |
  174 |   test("SO-11 a sign-out whose server cannot be reached still ends the session on this device (DEC-268)", async ({
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-signout.spec.ts:171:71
```

Context:

```text
            - generic [ref=e384]: Contact
      - navigation "Help" [ref=e385]:
        - heading "Help" [level=2] [ref=e386]
        - list [ref=e387]:
          - listitem [ref=e388]:
            - generic [ref=e389]: Safety
          - listitem [ref=e390]:
            - link "Why ads are refused" [ref=e391] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e392]:
        - heading "Legal" [level=2] [ref=e393]
        - list [ref=e394]:
          - listitem [ref=e395]:
            - link "Terms" [ref=e396] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e397]:
            - link "Privacy" [ref=e398] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e400]: © 2026 ethio.com — All rights reserved.
```
```

### auth-signout.spec.ts › U0j sign-out hard reset › SO-4 signed-out marketplace carries no gated UI

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: auth-derived queries survived the hard reset

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "[\"auth-derived\",\"notices\",\"unseen\"]",
+ ]
--- further error 1 ---
Error: auth-derived queries survived the hard reset

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "[\"auth-derived\",\"notices\",\"unseen\"]",
+ ]

  169 |         .map((q) => JSON.stringify(q.queryKey));
  170 |     });
> 171 |     expect(survivors, "auth-derived queries survived the hard reset").toEqual([]);
      |                                                                       ^
  172 |   });
  173 |
  174 |   test("SO-11 a sign-out whose server cannot be reached still ends the session on this device (DEC-268)", async ({
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-signout.spec.ts:171:71
```

Context:

```text
        - link "Medical Equipment" [ref=e314] [cursor=pointer]:
          - /url: /c/medical-equipment
          - img [ref=e316]
          - generic [ref=e321]: Medical Equipment
      - listitem [ref=e322]:
        - link "Tools & Site Machinery" [ref=e323] [cursor=pointer]:
          - /url: /c/construction-tools
          - img [ref=e325]
          - generic [ref=e332]: Tools & Site Machinery
      - listitem [ref=e333]:
        - link "Industrial Machinery" [ref=e334] [cursor=pointer]:
          - /url: /c/industrial-equipment
          - img [ref=e336]
          - generic [ref=e339]: Industrial Machinery
      - listitem [ref=e340]:
        - link "Other Commercial Equipment" [ref=e341] [cursor=pointer]:
          - /url: /c/other-commercial-equipment
          - img [ref=e343]
          - generic [ref=e348]: Other Commercial Equipment
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 1, shard 13 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 1, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 14 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 1, shard 3, shard 13 |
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

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 1, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · SJA-13 on a lane that opens the gates, an appeal the second AI reads clean is ov ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 1, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · CT-13 lifecycle: a typed-slug delete removes the row and its dependents ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 1, shard 3, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-13T04:55:48.706Z | 6.8 min |
| email | 2026-12-13T04:56:09.057Z | 0.4 min |
| webkit | 2026-12-13T04:55:47.830Z | 11.4 min |
| shard 1 | 2026-12-13T04:55:20.809Z | 11.1 min |
| shard 2 | 2026-12-13T04:55:48.052Z | 10.0 min |
| shard 3 | 2026-12-13T04:56:04.517Z | 9.5 min |
| shard 4 | 2026-12-13T04:55:23.902Z | 8.7 min |
| shard 5 | 2026-12-13T04:58:51.322Z | 9.9 min |
| shard 6 | 2026-12-13T04:55:48.623Z | 8.6 min |
| shard 7 | 2026-12-13T04:56:01.005Z | 8.5 min |
| shard 8 | 2026-12-13T04:55:25.067Z | 8.0 min |
| shard 9 | 2026-12-13T04:56:23.128Z | 10.5 min |
| shard 10 | 2026-12-13T04:56:27.667Z | 10.8 min |
| shard 11 | 2026-12-13T04:56:13.685Z | 11.9 min |
| shard 12 | 2026-12-13T04:59:01.005Z | 9.1 min |
| shard 13 | 2026-12-13T04:56:17.939Z | 11.3 min |
| shard 14 | 2026-12-13T04:59:03.350Z | 10.0 min |
| shard 15 | 2026-12-13T04:55:29.210Z | 9.5 min |
| shard 16 | 2026-12-13T04:55:56.476Z | 9.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 30 | 10.9 min | shard 1 |
| `shell.spec.ts` | 234 | 9.7 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.7 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.2 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.8 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 7.1 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 6.1 min | shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 6 |
| `admin-services.spec.ts` | 48 | 5.7 min | smoke, shard 16 |
| `photo-pipeline.spec.ts` | 74 | 5.7 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 13 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 5.0 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 14 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 5 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 4 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 15 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 2 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 3.8 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.6 min | shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 14 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 8 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 5 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 2.4 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.0 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 1 |
| `phone-frame.spec.ts` | 28 | 1.9 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 11 |
| `my-listings-page.spec.ts` | 24 | 1.7 min | webkit, shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 5 |
| `press.spec.ts` | 22 | 1.6 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 9 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 10 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 2 |
| `settings.spec.ts` | 16 | 0.9 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 12 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 16 |
| `screening-words.spec.ts` | 8 | 0.9 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 1 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 15 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 11 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 3 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.3 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-recent.spec.ts` | 2 | 0.3 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 4 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 157.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 112.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.7 s |
| `failure-crawl-member-account.spec.ts` › FCR-37 /dev/tall as member: loads clean and says every failed read | mobile-360 | 81.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.9 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 49068714967-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49068714967-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 49068714967-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49068714967-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49068714967-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49068714967-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49068714967-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49068714967-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49068714967-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 3, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 49068714967-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49068714967-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 49068714967-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49068714967-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 49 (pool 4, fresh 45)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 49068714967-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 106 (pool 4, fresh 102)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 131 user(s) owned by process 49068714967-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49068714967-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 49068714967-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49068714967-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 49068714967-local-16
```

## Server errors: shard 1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).

## Server errors: shard 3

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×2
```

## Client errors: shard 3

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/profiles?select=display_name%2Caccount_status&user_id=eq.[account id] ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/profiles?select=display_name%2Caccount_status&user_id=eq.[account id] ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/profiles?select=display_name%2Caccount_status&user_id=eq.[account id] ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/profiles?select=display_name%2Caccount_status&user_id=eq.[account id] ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: [client-error] the account's status failed to load: Database connection error.
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/profiles?select=preferred_language&user_id=eq.[account id] ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] notices.unseenRead failed to load: TypeError: Failed to fetch
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notices_unseen ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: [client-error] notices.unseenRead failed to load: Database connection error.
[client-error] request failed: POST /rest/v1/rpc/my_notices_unseen (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED) ×5
[client-error] request failed: POST /rest/v1/rpc/my_notices_unseen (net::ERR_INTERNET_DISCONNECTED)
console.error: [client-error] the account's status failed to load: TypeError: Failed to fetch ×2
```

## Server errors: shard 11

No `[ssr-error]` lines in the `shard 11` log (or no log was uploaded).

## Client errors: shard 11

```text
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_jobs_health ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_jobs_health ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/legal_review_overdue ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/legal_review_overdue ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/legal_review_overdue ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/legal_review_overdue ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
[client-error] HTTP 500 GET https://127.0.0.1:31321/auth/v1/user ({"code":"unexpected_failure","message":"Unexpected failure, please check server logs for more information"})
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED) ×2
[client-error] request failed: POST /rest/v1/rpc/my_notices_unseen (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: GET /auth/v1/user (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: shard 16

No `[ssr-error]` lines in the `shard 16` log (or no log was uploaded).

## Client errors: shard 16

```text
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED) ×4
```
