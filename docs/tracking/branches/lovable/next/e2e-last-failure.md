# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49995467388
- Commit: `10e94cb26cf6ee63464cf55783f0655e0ccfd161`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-eba8a973a99b… (0 read)
- Repeat: 28 of 102 tests repeated — specs directly changed 0/0, importers of a changed helper 2/12; budget 1043 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-17T07:00:16.263Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email
- Sources without results: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

41 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 6 | shard 8, shard 9 |
| `categories badHeader` (quiet) | 2 | shard 10, shard 15 |
| `categories wrongFile` (quiet) | 2 | shard 10, shard 15 |
| `definitions badHeader` (quiet) | 2 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 2 | shard 14, shard 15 |
| `screening-start screening job [account id] first refused transport` | 2 | shard 8 |
| `categories file too large` (quiet) | 1 | shard 15 |
| `categories nulByte` (quiet) | 1 | shard 15 |
| `categories unknownColumn` (quiet) | 1 | shard 15 |
| `countries badHeader` (quiet) | 1 | shard 15 |
| `countries nulByte` (quiet) | 1 | shard 15 |
| `countries tooManyRows` (quiet) | 1 | shard 15 |
| `countries unknownColumn` (quiet) | 1 | shard 15 |
| `countries wrongFile` (quiet) | 1 | shard 15 |
| `definitions nulByte` (quiet) | 1 | shard 15 |
| `definitions tooManyRows` (quiet) | 1 | shard 15 |
| `definitions unknownColumn` (quiet) | 1 | shard 15 |
| `links unknownColumn` (quiet) | 1 | shard 15 |
| `locations badHeader` (quiet) | 1 | shard 15 |
| `locations file too large` (quiet) | 1 | shard 15 |
| `locations nulByte` (quiet) | 1 | shard 15 |
| `locations unknownColumn` (quiet) | 1 | shard 15 |
| `locations wrongFile` (quiet) | 1 | shard 15 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 8 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 8 |
| `strings badHeader` (quiet) | 1 | shard 15 |
| `strings emptyFile` (quiet) | 1 | shard 15 |
| `strings nulByte` (quiet) | 1 | shard 15 |
| `strings tooManyRows` (quiet) | 1 | shard 15 |
| `strings unknownColumn` (quiet) | 1 | shard 15 |
| `strings wrongFile` (quiet) | 1 | shard 15 |

Quiet (allowlisted): categories badHeader ×2 · categories wrongFile ×2 · definitions badHeader ×2 · definitions wrongFile ×2 · categories file too large ×1 · categories nulByte ×1 · categories unknownColumn ×1 · countries badHeader ×1 · countries nulByte ×1 · countries tooManyRows ×1 · countries unknownColumn ×1 · countries wrongFile ×1 · definitions nulByte ×1 · definitions tooManyRows ×1 · definitions unknownColumn ×1 · links unknownColumn ×1 · locations badHeader ×1 · locations file too large ×1 · locations nulByte ×1 · locations unknownColumn ×1 · locations wrongFile ×1 · strings badHeader ×1 · strings emptyFile ×1 · strings nulByte ×1 · strings tooManyRows ×1 · strings unknownColumn ×1 · strings wrongFile ×1

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 6 · Sources: shard 8, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 2 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MLA-7 Delete asks first; the deleted ad leaves My listings for good (call F) ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PW-183 under Amharic a year reads with its Ethiopian years, the same on the pick ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PW-101 a phone number in a free-text answer is refused at its field ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LAC-4 a material change brings the screen back with version 2, asking no 18+ sta ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 103 of 103

## Timing (DEC-087, non-gating)

Results read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

No timing: no source carried a results.json.

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49995467388-local-email
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## Server errors: email

No `[ssr-error]` lines in the `email` log (or no log was uploaded).

## Client errors: email

No `[client-error]` lines in the `email` log (or no log was uploaded).

## Server errors: webkit

No `[ssr-error]` lines in the `webkit` log (or no log was uploaded).

## Client errors: webkit

No `[client-error]` lines in the `webkit` log (or no log was uploaded).

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).

## Server errors: shard 2

No `[ssr-error]` lines in the `shard 2` log (or no log was uploaded).

## Client errors: shard 2

No `[client-error]` lines in the `shard 2` log (or no log was uploaded).

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

No `[client-error]` lines in the `shard 3` log (or no log was uploaded).

## Server errors: shard 4

No `[ssr-error]` lines in the `shard 4` log (or no log was uploaded).

## Client errors: shard 4

No `[client-error]` lines in the `shard 4` log (or no log was uploaded).

## Server errors: shard 5

No `[ssr-error]` lines in the `shard 5` log (or no log was uploaded).

## Client errors: shard 5

No `[client-error]` lines in the `shard 5` log (or no log was uploaded).

## Server errors: shard 6

No `[ssr-error]` lines in the `shard 6` log (or no log was uploaded).

## Client errors: shard 6

No `[client-error]` lines in the `shard 6` log (or no log was uploaded).

## Server errors: shard 7

No `[ssr-error]` lines in the `shard 7` log (or no log was uploaded).

## Client errors: shard 7

```text
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_ABORTED) ×2
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

## Server errors: shard 8

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×3
```

## Client errors: shard 8

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "acceptanceRequired", "refusals": [{"reason": "acceptanceRequired"}]})
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
```

## Server errors: shard 9

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

## Client errors: shard 9

No `[client-error]` lines in the `shard 9` log (or no log was uploaded).

## Server errors: shard 10

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## Client errors: shard 10

No `[client-error]` lines in the `shard 10` log (or no log was uploaded).

## Server errors: shard 11

No `[ssr-error]` lines in the `shard 11` log (or no log was uploaded).

## Client errors: shard 11

No `[client-error]` lines in the `shard 11` log (or no log was uploaded).

## Server errors: shard 12

No `[ssr-error]` lines in the `shard 12` log (or no log was uploaded).

## Client errors: shard 12

No `[client-error]` lines in the `shard 12` log (or no log was uploaded).

## Server errors: shard 13

No `[ssr-error]` lines in the `shard 13` log (or no log was uploaded).

## Client errors: shard 13

No `[client-error]` lines in the `shard 13` log (or no log was uploaded).

## Server errors: shard 14

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## Client errors: shard 14

No `[client-error]` lines in the `shard 14` log (or no log was uploaded).

## Server errors: shard 15

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings emptyFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import links unknownColumn
```

## Client errors: shard 15

No `[client-error]` lines in the `shard 15` log (or no log was uploaded).

## Server errors: shard 16

No `[ssr-error]` lines in the `shard 16` log (or no log was uploaded).

## Client errors: shard 16

No `[client-error]` lines in the `shard 16` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:setup] state written; setup complete

Running 88 tests using 1 worker

[WebServer] [req [account id]] [upstream] ssr language gate 200 11ms
[a11y] home mobile-360 serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[a11y] auth mobile-360 serious=0 critical=0
  ✓   1 [mobile-360] › e2e/a11y.spec.ts:48:3 › A11Y SMOKE (DEC-084, gating) › A11Y-1 marketplace home and sign-in @a11y (2.2s)
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  5 [email-serial] › e2e/auth-signup.spec.ts:391:1 › SU-1 sign-up asks for the password twice, and a mismatch sends nothing (1.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
  ✓  6 [email-serial] › e2e/auth-signup.spec.ts:414:1 › SU-2 a throwaway mail address is refused at sign-up, in words, and no account is made (D185) (1.3s)
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49995467388-local-email

  6 passed (18.9s)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   38 [webkit-1280] › e2e/post-wizard-category.spec.ts:526:3 › POSTING WIZARD › PW-4 a photo is prepared on the device, stored stripped, and removable @webkit (5.1s)
  -   39 [webkit-1280] › e2e/sage-ad-page.spec.ts:137:7 › Sage ad page at 390, light › SAP-1 each tier's ad page reads its tokens (390, light) @webkit
  -   40 [webkit-1280] › e2e/sage-ad-page.spec.ts:137:7 › Sage ad page at 390, dark › SAP-1 each tier's ad page reads its tokens (390, dark) @webkit
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓  143 [mobile-360] › e2e/shell.spec.ts:2916:3 › L4b location picker › LS-5 no header and no cookie: no guess, and the markets route caches (632ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 15ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
  ✓  144 [mobile-360] › e2e/shell.spec.ts:3016:3 › L4b location picker › LS-6 the nearest curated metro wins by geometry (11.8s)
  ✓  139 [desktop-1280] › e2e/admin-shell.spec.ts:94:3 › Admin shell (U0) › A-6 admin fixture: gated section nav, section page + breadcrumb, deep link (23.8s)
[e2e:pool] staff e2e-pool-slocal1b-000 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:crawl] FCR-95 /admin/safety/notices as staff: 14 read(s), 3 own, 9 load(s), 17353 ms
  ✓   11 [mobile-360] › e2e/failure-crawl-admin-system-records.spec.ts:25:5 › FAILURE CRAWL — the safety console's records: overview, log, readings, languages, quality and notices (DEC-459 c) › FCR-95 /admin/safety/notices as staff: loads clean and says every failed read (18.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   12 [mobile-360] › e2e/locale-format.spec.ts:40:1 › LF-E1 an Amharic account sees the full Amharic month on My listings (1.9s)
  ✓   13 [mobile-360] › e2e/locations-tree.spec.ts:102:3 › L1c · public per-country location tree › LR-1 the open market answers, anchor first, and honours If-None-Match (75ms)
  ✓   14 [mobile-360] › e2e/locations-tree.spec.ts:130:3 › L1c · public per-country location tree › LR-2 a closed market is 404 and a malformed code is 400 (75ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   73 [mobile-360] › e2e/post-wizard-details.spec.ts:119:3 › POSTING WIZARD — WRITE-IN DETAILS › PW-103 required text, optional text and a list's Other text each save; an empty required text is refused by name (3.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   74 [mobile-360] › e2e/post-wizard-details.spec.ts:160:3 › POSTING WIZARD — WRITE-IN DETAILS › PW-170 the suggested title leads with the seller's own name for the item (Bundle 7 B3) (3.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[a11y-verdict] FCR-55 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:crawl] FCR-89 /why-refused as visitor: 1 read(s), 1 own, 7 load(s), 37321 ms
  ✓   65 [mobile-360] › e2e/failure-crawl-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-89 /why-refused as visitor: loads clean and says every failed read (37.4s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   32 [mobile-360] › e2e/failure-crawl-member-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed in (DEC-459 c) › FCR-24 /legal/$kind as member: loads clean and says every failed read (18.4s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
  ✓   36 [mobile-360] › e2e/my-listings-screening.spec.ts:169:3 › MY LISTINGS — the seller's screening result, the appeal and the reasons page (stage 2, part C) › SSD-4 a held ad's panel says only that a person reviews it: no reason, no code, no Appeal, no Fix it (2.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   88 [mobile-360] › e2e/post-wizard-finder.spec.ts:69:3 › POSTING WIZARD — the category finder (W7) › PW-85 an option label, an alias and an Amharic alias each find the leaf, and the choice prefills the option (6.2s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
  ✓   90 [mobile-360] › e2e/post-wizard-finder.spec.ts:125:3 › POSTING WIZARD — the category finder (W7) › PW-86 a failing finder leaves the name matches on screen, with the notice (3.3s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 19ms
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (2) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
  ✘    2 [mobile-360] › e2e/admin-guides.spec.ts:137:5 › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not (20.1s)
--- final 10 lines ---
✓   68 [mobile-360] › e2e/admin-roles.spec.ts:619:3 › U2 roles console › RP-17 P-1: the matrix shows the packages resource with View and Update, Update marked step-up (9.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared am → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   71 [mobile-360] › e2e/post-wizard-session.spec.ts:83:3 › POSTING WIZARD — the sign-in › PW-194 signed out, a draft's address sends the visitor to sign in with the way back, and the sign-in opens that draft uf:S7.1 (4.0s)
```

```text
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_ABORTED) ×2
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (2) ---
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
  ✘   55 [mobile-360] › e2e/legal-certify.spec.ts:1388:3 › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 (4.0s)
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  143 [mobile-360] › e2e/settings.spec.ts:46:3 › S-1 /legal/accept: a signed-out visitor is sent to sign in and stays there (INC-923, INC-925) (1.0s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  144 [mobile-360] › e2e/settings.spec.ts:46:3 › S-1 /legal/publishing: a signed-out visitor is sent to sign in and stays there (INC-923, INC-925) (907ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  141 [mobile-360] › e2e/post-wizard-specs.spec.ts:2491:3 › POSTING WIZARD › PW-154 {country} in a label and its help reads the market's country in English (3.3s)
  ✓  145 [mobile-360] › e2e/settings.spec.ts:46:3 › S-1 /my-listings: a signed-out visitor is sent to sign in and stays there (INC-923, INC-925) (744ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×3
```

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "acceptanceRequired", "refusals": [{"reason": "acceptanceRequired"}]})
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   84 [mobile-360] › e2e/post-wizard-bundle2.spec.ts:1355:3 › POSTING WIZARD — bundle 2 place and contact › PW-143 'also my shop or office' saves the place, a new draft opens with it, and unticking clears it (bundle 4 step 18) (5.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[a11y] FCR-87 desktop serious=0 critical=0
[a11y-verdict] FCR-87 mobile gating=none allowed=none
[a11y-verdict] FCR-87 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   85 [mobile-360] › e2e/post-wizard-bundle2.spec.ts:1425:3 › POSTING WIZARD — bundle 2 place and contact › PW-146 a saved place with a street line but no pin carries its lines to a new draft (bundle 4 step 18, turn 6 item 5) (2.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[a11y] FCR-94 desktop serious=0 critical=0
[a11y-verdict] FCR-94 mobile gating=none allowed=none
[a11y-verdict] FCR-94 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 13ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## shard 11: no results file

shard 11: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[a11y] FCR-79 desktop serious=0 critical=0
[a11y-verdict] FCR-79 mobile gating=none allowed=none
[a11y-verdict] FCR-79 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   55 [mobile-360] › e2e/post-wizard-category.spec.ts:217:3 › POSTING WIZARD › PW-2 search-to-leaf chooses a category and creates the draft at once (3.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✓   41 [mobile-360] › e2e/post-wizard-pricing.spec.ts:442:3 › POSTING WIZARD › PW-94 a listing card prints its price period (2.1s)
  ✓   38 [mobile-360] › e2e/admin-screening.spec.ts:1006:3 › ADMIN SCREENING › SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5) @webkit (9.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   72 [mobile-360] › e2e/primitives-law.spec.ts:164:5 › display primitives law (test-once responsiveness) › L9 cardUntil=lg keeps cards at 360 until lg (867ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   73 [mobile-360] › e2e/primitives-law.spec.ts:164:5 › display primitives law (test-once responsiveness) › L9 cardUntil=lg keeps cards at 768 until lg (925ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   74 [mobile-360] › e2e/primitives-law.spec.ts:164:5 › display primitives law (test-once responsiveness) › L9 cardUntil=lg keeps cards at 1280 until lg (995ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   75 [mobile-360] › e2e/primitives-law.spec.ts:193:3 › display primitives law (test-once responsiveness) › L10 the primitive scroller engages and reaches the last cell (1.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:pool] staff e2e-pool-slocal14b-000 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## shard 15: no results file

shard 15: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
-  121 [mobile-360] › e2e/sage-bands.spec.ts:240:7 › Sage bands at 1440, light › SGB-2 track and segments keep their geometry (1440, light)
  -  122 [mobile-360] › e2e/sage-bands.spec.ts:71:7 › Sage bands at 1440, dark › SGB-1 content bands share Sage; panel header belongs to rail (1440, dark)
  -  123 [mobile-360] › e2e/sage-bands.spec.ts:126:7 › Sage bands at 1440, dark › SGB-4 adjacent bands meet with one groove and one last-row drop (1440, dark)
  -  124 [mobile-360] › e2e/sage-bands.spec.ts:179:7 › Sage bands at 1440, dark › SGB-5 current tab and crumb share the location raised segment (1440, dark)
  -  125 [mobile-360] › e2e/sage-bands.spec.ts:240:7 › Sage bands at 1440, dark › SGB-2 track and segments keep their geometry (1440, dark)
  ✓  115 [desktop-1280] › e2e/ad-page-doors.spec.ts:196:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-4 the owner reads his own flag and counts; another person is refused (1.1s)
  ✓  127 [desktop-1280] › e2e/ad-page-doors.spec.ts:231:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-5 only a live ad, or one sold within 30 days, has a page (477ms)
  ✓  128 [desktop-1280] › e2e/ad-page-doors.spec.ts:263:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-6 views count once per address and never for the owner; shares count by channel (584ms)
  ✓  129 [desktop-1280] › e2e/ad-page-doors.spec.ts:325:3 › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-7 no client reads the buckets or calls the counting doors (527ms)
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings emptyFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import links unknownColumn
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   54 [mobile-360] › e2e/my-listings-promote.spec.ts:404:3 › MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) › LVP-5 the Reach section: the included reach (not self-serve) named current on a fresh ad; sameReach and lowerReach refused by name with nothing written; a wider reach set free; then nothing wider (7.1s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   50 [mobile-360] › e2e/admin-listings.spec.ts:1862:3 › ADMIN LISTINGS — the console's doors › AL-28 the photos card on the page; Remove takes one with a reason and a note, the code typed by keyboard, History says so and the seller is told (D194, D154 B4) @webkit (29.1s)
```
