# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50224044392
- Commit: `ca2e9802e1944f3099f719bddc59fbade199e159`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c939e4685a87… (0 read)
- Repeat: 32 of 111 tests repeated — specs directly changed 1/1, importers of a changed helper 2/12; budget 1048 s
- Measured lane spread (DEC-375 b): mean 584 s, largest 716 s (lane 16, +23 %); within the 25 % limit
- Written (UTC): 2026-12-18T04:42:06.608Z
- Passed: 3163 · Skipped: 473 · Failed: 5
- Gating failures: 5 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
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

### failure-crawl-admin-system-site.spec.ts › FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) › FCR-100 /admin/settings as staff: loads clean and says every failed read

- Source: `shard 15`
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

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-94 /account/notifications as member: loads clean and says every failed read

- Source: `shard 16`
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

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 7, shard 8, shard 13 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 8 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 11 |
| `screening-start screening job [account id] apply refused transport` | 4 | shard 8, shard 15 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 13 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 7, shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-4 accept_legal writes the caller's own row with language, adult statement and ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 4 · Sources: shard 8, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-34 a scratch market holding a scratch document with one published version is  ×2 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×1 · PW-127 picking a home country only selects; Next refuses until it is confirmed ×1 · PW-129 Next waits for the identity read instead of refusing ×1 · PW-132 a non-Latin seller name shows the Latin line as the refusal ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 6 violation(s) on 6 page check(s)

- FCR-99 mobile: list×1
- FCR-99 desktop: list×1
- FCR-100 mobile: list×1
- FCR-100 desktop: list×1
- FCR-100 mobile: list×1
- FCR-100 desktop: list×1

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 170 of 176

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
| smoke | 2026-12-18T04:25:34.146Z | 5.3 min |
| email | 2026-12-18T04:25:52.174Z | 0.4 min |
| webkit | 2026-12-18T04:27:08.027Z | 11.3 min |
| shard 1 | 2026-12-18T04:26:08.129Z | 10.1 min |
| shard 2 | 2026-12-18T04:26:53.135Z | 8.3 min |
| shard 3 | 2026-12-18T04:26:00.410Z | 10.6 min |
| shard 4 | 2026-12-18T04:26:19.141Z | 10.3 min |
| shard 5 | 2026-12-18T04:25:55.359Z | 8.7 min |
| shard 6 | 2026-12-18T04:26:01.165Z | 10.8 min |
| shard 7 | 2026-12-18T04:25:05.553Z | 8.0 min |
| shard 8 | 2026-12-18T04:28:28.991Z | 11.4 min |
| shard 9 | 2026-12-18T04:25:05.391Z | 8.9 min |
| shard 10 | 2026-12-18T04:30:45.323Z | 10.5 min |
| shard 11 | 2026-12-18T04:25:18.516Z | 8.2 min |
| shard 12 | 2026-12-18T04:26:06.349Z | 11.3 min |
| shard 13 | 2026-12-18T04:25:25.042Z | 9.0 min |
| shard 14 | 2026-12-18T04:25:29.699Z | 8.9 min |
| shard 15 | 2026-12-18T04:25:30.835Z | 8.6 min |
| shard 16 | 2026-12-18T04:26:05.398Z | 11.9 min |
| repeat | 2026-12-18T04:26:30.848Z | 13.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 18.7 min | smoke, shard 10, repeat |
| `shell.spec.ts` | 234 | 10.4 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 14 | 9.3 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 6.6 min | shard 12 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 7 |
| `failure-crawl-admin-system-site.spec.ts` | 18 | 6.2 min | shard 15, repeat |
| `admin-categories-console.spec.ts` | 34 | 6.1 min | shard 8 |
| `ad-page.spec.ts` | 104 | 6.0 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 5.7 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.5 min | webkit, shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 5.5 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.4 min | shard 12 |
| `admin-locations.spec.ts` | 46 | 5.1 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 4.9 min | shard 12 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 10 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 3 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 9 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 18 | 4.0 min | shard 16 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.7 min | webkit, shard 3 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 9 |
| `admin-translations-governance.spec.ts` | 32 | 3.7 min | smoke, shard 1 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 3.6 min | shard 2 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 11 |
| `admin-guides.spec.ts` | 24 | 3.0 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 4 |
| `one-line-slots-admin.spec.ts` | 20 | 2.8 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 4 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 6 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 2 |
| `press.spec.ts` | 22 | 1.5 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 4 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 8 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 2 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 15 |
| `submenu.spec.ts` | 42 | 0.9 min | smoke, shard 4, repeat |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 15 |
| `settings.spec.ts` | 16 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 11 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 10 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 69.9 s |
| `failure-crawl-member-account.spec.ts` › FCR-94 /account/notifications as member: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 62.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50224044392-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50224044392-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50224044392-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 4, fresh 37)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 50224044392-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50224044392-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 4, fresh 23)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50224044392-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50224044392-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 50224044392-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50224044392-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 50224044392-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 50224044392-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 50224044392-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 3, fresh 38)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 50224044392-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 4, fresh 37)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 50224044392-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 3, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50224044392-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50224044392-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50224044392-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 63 (pool 4, fresh 59)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 50224044392-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50224044392-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 2, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 22 user(s) owned by process 50224044392-local-repeat
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 50224044392-local-repeat
```

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

```text
[client-error] request failed: GET /assets/notices-service-JwqPGWDq.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/invite-card-DG2rusE1.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-card-photos-BdDFRAOD.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/get_my_permissions (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-CT-4zR5W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-BFF7OKq5.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_unseen (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-PP6EOjqq.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-CkAih4kF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-BQlZlY3J.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-B7HmLOll.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: shard 15

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Client errors: shard 15

```text
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/page-head-client-DaIa0X5o.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/dist-B7HmLOll.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-Dzho3jpe.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-CkAih4kF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-BrjlBMn7.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/page-card-Dh_wdGv7.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-CT-4zR5W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-PP6EOjqq.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/input-fpDGSY2n.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-BYj8chhp.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: shard 16

No `[ssr-error]` lines in the `shard 16` log (or no log was uploaded).

## Client errors: shard 16

```text
[client-error] request failed: POST /rest/v1/rpc/my_panel_notices (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_panel_notices ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-B7HmLOll.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-CkAih4kF.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-BFF7OKq5.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_unseen (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-PP6EOjqq.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-BQlZlY3J.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_panel_notices (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

```text
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: GET /assets/page-head-client-DaIa0X5o.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_notice_prefs ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/staff-factor-gate-CzPyXbv0.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-service-Co5jlqpG.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/use-impersonation-D0oXzbmz.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-BrjlBMn7.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-end-refusals-Dzho3jpe.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/useMutation-hfEROzyd.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_jobs_health (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/legal_review_overdue (net::ERR_ABORTED)
[client-error] request failed: GET /assets/mfa-refusals-Bzj0MLFj.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_notice_prefs (net::ERR_INTERNET_DISCONNECTED)
```
