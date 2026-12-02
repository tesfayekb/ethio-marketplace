# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46804438638
- Commit: `a8caa1c6b6beaa65d256589071aaef16149a006f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8bc003336ef0… (0 read)
- Repeat: 19 of 114 tests repeated — specs directly changed 3/3, importers of a changed helper 0/9; budget 950 s
- Measured lane spread (DEC-375 b): mean 506 s, largest 837 s (lane 4, +65 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-02T04:10:51.739Z
- Passed: 2759 · Skipped: 399 · Failed: 7
- Gating failures: 7 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: webkit (INFRA: install-chromium-s-system-libraries)
- Infrastructure: 1 lane(s) died before any test at install-chromium-s-system-libraries — ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh webkit ran past its 1500s deadline on try 1 of 1
- Errors outside any test (INC-589): none

## Gating failures

### failure-crawl-member-listings.spec.ts › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: /my-listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/my-listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /my-listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/my-listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)",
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
          - listitem [ref=e219]:
            - generic [ref=e220]: About
          - listitem [ref=e221]:
            - generic [ref=e222]: Contact
      - navigation "Help" [ref=e223]:
        - heading "Help" [level=2] [ref=e224]
        - list [ref=e225]:
          - listitem [ref=e226]:
            - generic [ref=e227]: Safety
      - navigation "Legal" [ref=e228]:
        - heading "Legal" [level=2] [ref=e229]
        - list [ref=e230]:
          - listitem [ref=e231]:
            - link "Terms" [ref=e232] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e233]:
            - link "Privacy" [ref=e234] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e236]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-member-listings.spec.ts › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: /my-listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/my-listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /my-listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/my-listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)",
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
          - listitem [ref=e288]:
            - generic [ref=e289]: About
          - listitem [ref=e290]:
            - generic [ref=e291]: Contact
      - navigation "Help" [ref=e292]:
        - heading "Help" [level=2] [ref=e293]
        - list [ref=e294]:
          - listitem [ref=e295]:
            - generic [ref=e296]: Safety
      - navigation "Legal" [ref=e297]:
        - heading "Legal" [level=2] [ref=e298]
        - list [ref=e299]:
          - listitem [ref=e300]:
            - link "Terms" [ref=e301] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e302]:
            - link "Privacy" [ref=e303] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e305]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-people.spec.ts › FAILURE CRAWL — the staff console's people pages (DEC-459 c) › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: /admin/users/$userId rpc admin_get_translator_scope (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/users/$userId rpc admin_get_translator_scope (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/users/$userId rpc admin_get_translator_scope (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/users/$userId rpc admin_get_translator_scope (malformed): the read failed and the screen said nothing (no failure notice)",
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
          - listitem [ref=e387]:
            - generic [ref=e388]: About
          - listitem [ref=e389]:
            - generic [ref=e390]: Contact
      - navigation "Help" [ref=e391]:
        - heading "Help" [level=2] [ref=e392]
        - list [ref=e393]:
          - listitem [ref=e394]:
            - generic [ref=e395]: Safety
      - navigation "Legal" [ref=e396]:
        - heading "Legal" [level=2] [ref=e397]
        - list [ref=e398]:
          - listitem [ref=e399]:
            - link "Terms" [ref=e400] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e401]:
            - link "Privacy" [ref=e402] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e404]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-system.spec.ts › FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) › FCR-77 /admin/translations as staff: loads clean and says every failed read

- Source: `shard 8`
- Project: `mobile-360`

```text
Error: /admin/translations api /api/translate (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/translations api /api/translate (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/translations api /api/translate (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/translations api /api/translate (malformed): the read failed and the screen said nothing (no failure notice)",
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
          - listitem [ref=e576]:
            - generic [ref=e577]: About
          - listitem [ref=e578]:
            - generic [ref=e579]: Contact
      - navigation "Help" [ref=e580]:
        - heading "Help" [level=2] [ref=e581]
        - list [ref=e582]:
          - listitem [ref=e583]:
            - generic [ref=e584]: Safety
      - navigation "Legal" [ref=e585]:
        - heading "Legal" [level=2] [ref=e586]
        - list [ref=e587]:
          - listitem [ref=e588]:
            - link "Terms" [ref=e589] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e590]:
            - link "Privacy" [ref=e591] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e593]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-70 /admin/ as staff: loads clean and says every failed read

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: /admin/ auth user (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/ auth user (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/ auth user (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/ auth user (malformed): the read failed and the screen said nothing (no failure notice)",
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
          - listitem [ref=e278]:
            - generic [ref=e279]: About
          - listitem [ref=e280]:
            - generic [ref=e281]: Contact
      - navigation "Help" [ref=e282]:
        - heading "Help" [level=2] [ref=e283]
        - list [ref=e284]:
          - listitem [ref=e285]:
            - generic [ref=e286]: Safety
      - navigation "Legal" [ref=e287]:
        - heading "Legal" [level=2] [ref=e288]
        - list [ref=e289]:
          - listitem [ref=e290]:
            - link "Terms" [ref=e291] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e292]:
            - link "Privacy" [ref=e293] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e295]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: /admin/listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)",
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
          - listitem [ref=e408]:
            - generic [ref=e409]: About
          - listitem [ref=e410]:
            - generic [ref=e411]: Contact
      - navigation "Help" [ref=e412]:
        - heading "Help" [level=2] [ref=e413]
        - list [ref=e414]:
          - listitem [ref=e415]:
            - generic [ref=e416]: Safety
      - navigation "Legal" [ref=e417]:
        - heading "Legal" [level=2] [ref=e418]
        - list [ref=e419]:
          - listitem [ref=e420]:
            - link "Terms" [ref=e421] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e422]:
            - link "Privacy" [ref=e423] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e425]: © 2026 ethio.com — All rights reserved.
```
```

### failure-crawl-admin-content.spec.ts › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-73 /admin/listings/$listingId/edit as staff: loads clean and says every failed read

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: /admin/listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/admin/listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)",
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
          - listitem [ref=e449]:
            - generic [ref=e450]: About
          - listitem [ref=e451]:
            - generic [ref=e452]: Contact
      - navigation "Help" [ref=e453]:
        - heading "Help" [level=2] [ref=e454]
        - list [ref=e455]:
          - listitem [ref=e456]:
            - generic [ref=e457]: Safety
      - navigation "Legal" [ref=e458]:
        - heading "Legal" [level=2] [ref=e459]
        - list [ref=e460]:
          - listitem [ref=e461]:
            - link "Terms" [ref=e462] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e463]:
            - link "Privacy" [ref=e464] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e466]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: webkit

`webkit`: log unavailable.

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

Logs read: smoke, email, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: webkit

`webkit`: log unavailable.

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: webkit

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-02T03:45:22.049Z | 4.9 min |
| email | 2026-12-02T03:45:14.877Z | 0.3 min |
| shard 1 | 2026-12-02T03:45:23.695Z | 8.3 min |
| shard 2 | 2026-12-02T03:48:52.799Z | 6.2 min |
| shard 3 | 2026-12-02T03:47:34.307Z | 9.7 min |
| shard 4 | 2026-12-02T03:49:05.705Z | 14.0 min |
| shard 5 | 2026-12-02T03:45:15.019Z | 10.1 min |
| shard 6 | 2026-12-02T03:47:09.001Z | 7.8 min |
| shard 7 | 2026-12-02T03:48:43.184Z | 7.7 min |
| shard 8 | 2026-12-02T03:45:29.677Z | 8.0 min |
| shard 9 | 2026-12-02T03:45:44.769Z | 8.2 min |
| shard 10 | 2026-12-02T03:50:35.600Z | 9.3 min |
| shard 11 | 2026-12-02T03:45:33.571Z | 7.7 min |
| shard 12 | 2026-12-02T03:47:25.390Z | 8.1 min |
| shard 13 | 2026-12-02T03:48:30.374Z | 7.3 min |
| shard 14 | 2026-12-02T03:45:51.406Z | 7.3 min |
| shard 15 | 2026-12-02T03:50:19.807Z | 7.6 min |
| shard 16 | 2026-12-02T03:46:40.025Z | 7.7 min |
| repeat | 2026-12-02T03:45:54.611Z | 14.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-roles.spec.ts` | 96 | 16.8 min | shard 7, repeat |
| `failure-crawl-member-listings.spec.ts` | 10 | 13.6 min | shard 4 |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.5 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.2 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 9 |
| `admin-translations-governance.spec.ts` | 32 | 6.4 min | smoke, shard 2, repeat |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 6.2 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 12 |
| `auth-signout.spec.ts` | 46 | 5.5 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 3 |
| `admin-screening.spec.ts` | 60 | 5.2 min | shard 13 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 16 |
| `admin-listings.spec.ts` | 80 | 4.8 min | shard 2 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.8 min | shard 8 |
| `feed-screens.spec.ts` | 38 | 4.7 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 8 |
| `post-wizard-place.spec.ts` | 40 | 4.3 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 14 |
| `photo-pipeline.spec.ts` | 70 | 4.1 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.1 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 1 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 2 |
| `legal-admin.spec.ts` | 52 | 3.4 min | shard 14, repeat |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 13 |
| `ad-page.spec.ts` | 82 | 3.0 min | shard 10 |
| `mfa-stepup.spec.ts` | 26 | 2.9 min | shard 11 |
| `post-wizard-category.spec.ts` | 50 | 2.7 min | shard 12 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 15 |
| `dialogs.spec.ts` | 24 | 2.6 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 6 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.3 min | shard 3 |
| `legal-certify.spec.ts` | 48 | 2.3 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 2.2 min | shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 16 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 14 |
| `admin-shell.spec.ts` | 12 | 1.5 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 13 |
| `sage-tiers.spec.ts` | 40 | 1.2 min | shard 11 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `press.spec.ts` | 22 | 1.1 min | shard 4 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 13 |
| `sage-ad-page.spec.ts` | 20 | 1.0 min | shard 5 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 8 |
| `admin-services.spec.ts` | 12 | 0.9 min | shard 3 |
| `my-listings-page.spec.ts` | 22 | 0.9 min | shard 1 |
| `admin-categories-images.spec.ts` | 4 | 0.9 min | smoke, shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 9 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 1 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 4 |
| `settings.spec.ts` | 16 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `sage-cards.spec.ts` | 28 | 0.4 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 13 |
| `layout.spec.ts` | 10 | 0.3 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `app-worker.spec.ts` | 8 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 572.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 168.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 135.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 133.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 126.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 117.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 100.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46804438638-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-email
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46804438638-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46804438638-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 4 (pool 2, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 3, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46804438638-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46804438638-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 4, fresh 15)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46804438638-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 46804438638-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46804438638-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 46804438638-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46804438638-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 46804438638-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 46804438638-local-repeat
```

## Server errors: webkit

No `[ssr-error]` lines in the `webkit` log (or no log was uploaded).

## Client errors: webkit

No `[client-error]` lines in the `webkit` log (or no log was uploaded).

## Server errors: shard 4

No `[ssr-error]` lines in the `shard 4` log (or no log was uploaded).

## Client errors: shard 4

```text
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/listing_photos?select=id%2Cdisplay_order%2Cpaths%2Cstorage_path%2Cunscreened%2Cwidth%2Cheight%2Cwarning%3Alisting_photo_warnings%28codes%29%2Creview%3Alisting_photo_reviews%28label%2Ccode%2Cevidence%2Cdecided_at%29&listing_id=eq.[account id]&order=display_order.asc ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/listing_photos?select=id%2Cdisplay_order%2Cpaths%2Cstorage_path%2Cunscreened%2Cwidth%2Cheight%2Cwarning%3Alisting_photo_warnings%28codes%29%2Creview%3Alisting_photo_reviews%28label%2Ccode%2Cevidence%2Cdecided_at%29&listing_id=eq.[account id]&order=display_order.asc ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/listing_locations?select=location_id%2Ccreated_at&listing_id=eq.[account id]&order=position.asc%2Ccreated_at.asc%2Cid.asc ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/listing_locations?select=location_id%2Ccreated_at&listing_id=eq.[account id]&order=position.asc%2Ccreated_at.asc%2Cid.asc ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/listing_locations?select=location_id%2Ccreated_at&listing_id=eq.[account id]&order=position.asc%2Ccreated_at.asc%2Cid.asc ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET https://127.0.0.1:31321/rest/v1/listing_locations?select=location_id%2Ccreated_at&listing_id=eq.[account id]&order=position.asc%2Ccreated_at.asc%2Cid.asc ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/locations/ET ({"error":"upstream unavailable"})
[client-error] request failed: GET /rest/v1/listings (net::ERR_INTERNET_DISCONNECTED) ×2
[client-error] request failed: POST /rest/v1/rpc/my_listing_private (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/listing_photos (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: GET /rest/v1/listing_locations (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: GET /api/locations/ET (net::ERR_INTERNET_DISCONNECTED)
```

## Server errors: shard 5

No `[ssr-error]` lines in the `shard 5` log (or no log was uploaded).

## Client errors: shard 5

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_get_translator_scope ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_get_translator_scope ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_get_translator_scope ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_get_translator_scope ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_user_legal_history ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_user_legal_history ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_user_legal_history ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_user_legal_history ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: POST /rest/v1/rpc/admin_user_activity (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_get_translator_scope (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_user_legal_history (net::ERR_INTERNET_DISCONNECTED) ×4
```

## Server errors: shard 8

No `[ssr-error]` lines in the `shard 8` log (or no log was uploaded).

## Client errors: shard 8

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_translation_stats ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_translation_stats ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_translation_stats ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_translation_stats ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/translate ({"error":"upstream unavailable"})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/translate ({"error":"upstream unavailable"})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/translate ({"error":"upstream unavailable"})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/translate ({"error":"upstream unavailable"})
[client-error] request failed: POST /rest/v1/rpc/admin_list_languages (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_translation_stats (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: GET /api/translate (net::ERR_INTERNET_DISCONNECTED) ×4
```

## Server errors: shard 10

No `[ssr-error]` lines in the `shard 10` log (or no log was uploaded).

## Client errors: shard 10

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_listing_detail ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_listing_photos ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/locations/ET ({"error":"upstream unavailable"})
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/impersonation-banner-Bymp1XN3.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/useMutation-CYaft3Wl.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-Cz9kmMhz.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-DEC_mRkH.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/field-Dpz90R-H.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/input-DahggkFU.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/mfa-refusals-Bzj0MLFj.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_listing_detail (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/admin_listing_photos (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/locations/ET (net::ERR_INTERNET_DISCONNECTED)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome failure) — ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh webkit ran past its 1500s deadline on try 1 of 1

```text
Step install-chromium-s-system-libraries: outcome failure
  Get:149 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libltc11 amd64 1.3.2-1build1 [13.0 kB]
  Get:150 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/main amd64 libmanette-0.2-0 amd64 0.2.7-1build2 [30.6 kB]
  Get:151 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmfx1 amd64 22.5.4-1 [3124 kB]
  Get:152 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmjpegutils-2.1-0t64 amd64 1:2.1.0+debian-8.1build1 [25.5 kB]
  Get:153 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmodplug1 amd64 1:0.8.9.0-3build1 [166 kB]
  Get:154 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmpcdec6 amd64 2:0.1~r495-2build1 [32.7 kB]
  Get:155 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmpeg2encpp-2.1-0t64 amd64 1:2.1.0+debian-8.1build1 [75.6 kB]
  Get:156 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmplex2-2.1-0t64 amd64 1:2.1.0+debian-8.1build1 [46.1 kB]
  Get:157 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libneon27t64 amd64 0.33.0-1.1build3 [102 kB]
  Get:158 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libnice10 amd64 0.1.21-2build3 [157 kB]
  Get:159 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libopenal-data all 1:1.23.1-4build1 [161 kB]
  Get:160 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libopenexr-3-1-30 amd64 3.1.5-5.1build3 [1004 kB]
  Get:161 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libopenh264-7 amd64 2.4.1+dfsg-1 [409 kB]
  Get:162 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libopenni2-0 amd64 2.2.0.33+dfsg-18 [370 kB]
  Get:163 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libqrencode4 amd64 4.1.1-1build2 [25.0 kB]
  Get:164 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/main amd64 libsecret-common all 0.21.4-1build3 [4962 B]
  Get:165 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/main amd64 libsecret-1-0 amd64 0.21.4-1build3 [116 kB]
  Get:166 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libsndio7.0 amd64 1.9.0-0.3build3 [29.6 kB]
  Terminated
  ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh webkit ran past its 1500s deadline on try 1 of 1
```

```text
(no log tail was uploaded for this source)
```
