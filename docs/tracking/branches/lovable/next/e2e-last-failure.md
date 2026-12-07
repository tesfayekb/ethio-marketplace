# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47909122920
- Commit: `8f8589f3abdc346b8f1e98a0cbcb831b2363bab4`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8339d627e1dd… (0 read)
- Repeat: 41 of 101 tests repeated — specs directly changed 2/2, importers of a changed helper 4/10; budget 957 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-07T20:32:22.405Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email
- Sources without results: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8 (INFRA: load-backend-images), shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Infrastructure: 1 lane(s) died before any test at load-backend-images — (step load-backend-images kept no output)
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 15 of 19 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 10, shard 14. The start log's error lines, redacted, from `shard 10` (one lane's lines stand for every lane that failed the same way):

```text
migration: no migration reached
no ERROR/SQLSTATE line in the log
Server record (DEC-340): not captured (the apply did not begin)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 9, shard 11, shard 12, shard 13, shard 15, shard 16 · unavailable: shard 7, shard 8, shard 10, shard 14

`shard 7`, `shard 8`, `shard 10`, `shard 14`: log unavailable.

11 line(s), 8 message(s): 1 off the allowlist, 7 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 4 | smoke, shard 2 |
| `categories badHeader` (quiet) | 1 | shard 12 |
| `categories wrongFile` (quiet) | 1 | shard 12 |
| `definitions badHeader` (quiet) | 1 | shard 12 |
| `definitions nulByte` (quiet) | 1 | shard 12 |
| `definitions tooManyRows` (quiet) | 1 | shard 12 |
| `definitions unknownColumn` (quiet) | 1 | shard 12 |
| `definitions wrongFile` (quiet) | 1 | shard 12 |

Quiet (allowlisted): categories badHeader ×1 · categories wrongFile ×1 · definitions badHeader ×1 · definitions nulByte ×1 · definitions tooManyRows ×1 · definitions unknownColumn ×1 · definitions wrongFile ×1

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 4 · Sources: smoke, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×2 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×2 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×2 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×2

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 9, shard 11, shard 12, shard 13, shard 15, shard 16 · unavailable: shard 7, shard 8, shard 10, shard 14

`shard 7`, `shard 8`, `shard 10`, `shard 14`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 54 of 54

## Timing (DEC-087, non-gating)

Results read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

No timing: no source carried a results.json.

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47909122920-local-email
```

## Server errors: smoke

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied ×2
```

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

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied ×2
```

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

No `[client-error]` lines in the `shard 7` log (or no log was uploaded).

## Server errors: shard 8

No `[ssr-error]` lines in the `shard 8` log (or no log was uploaded).

## Client errors: shard 8

No `[client-error]` lines in the `shard 8` log (or no log was uploaded).

## Server errors: shard 9

No `[ssr-error]` lines in the `shard 9` log (or no log was uploaded).

## Client errors: shard 9

No `[client-error]` lines in the `shard 9` log (or no log was uploaded).

## Server errors: shard 10

No `[ssr-error]` lines in the `shard 10` log (or no log was uploaded).

## Client errors: shard 10

No `[client-error]` lines in the `shard 10` log (or no log was uploaded).

## Server errors: shard 11

No `[ssr-error]` lines in the `shard 11` log (or no log was uploaded).

## Client errors: shard 11

No `[client-error]` lines in the `shard 11` log (or no log was uploaded).

## Server errors: shard 12

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## Client errors: shard 12

No `[client-error]` lines in the `shard 12` log (or no log was uploaded).

## Server errors: shard 13

No `[ssr-error]` lines in the `shard 13` log (or no log was uploaded).

## Client errors: shard 13

No `[client-error]` lines in the `shard 13` log (or no log was uploaded).

## Server errors: shard 14

No `[ssr-error]` lines in the `shard 14` log (or no log was uploaded).

## Client errors: shard 14

No `[client-error]` lines in the `shard 14` log (or no log was uploaded).

## Server errors: shard 15

No `[ssr-error]` lines in the `shard 15` log (or no log was uploaded).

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
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  41 [desktop-1280] › e2e/admin-services.spec.ts:1221:3 › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-5 a stop-only staff member opens Emergency stop from the menu, gets no tabs and sees the real closed count @global-state (9.0s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied ×2
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  5 [email-serial] › e2e/auth-signup.spec.ts:391:1 › SU-1 sign-up asks for the password twice, and a mismatch sends nothing (1.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  6 [email-serial] › e2e/auth-signup.spec.ts:414:1 › SU-2 a throwaway mail address is refused at sign-up, in words, and no account is made (D185) (1.4s)
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47909122920-local-email

  6 passed (20.5s)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓   37 [webkit-1280] › e2e/post-wizard-category.spec.ts:432:3 › POSTING WIZARD › PW-3 a folder is browsable and never selectable; its leaf is (D11) @webkit (6.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
  ✓   38 [webkit-1280] › e2e/post-wizard-category.spec.ts:526:3 › POSTING WIZARD › PW-4 a photo is prepared on the device, stored stripped, and removable @webkit (5.9s)
  -   39 [webkit-1280] › e2e/sage-ad-page.spec.ts:137:7 › Sage ad page at 390, light › SAP-1 each tier's ad page reads its tokens (390, light) @webkit
  -   40 [webkit-1280] › e2e/sage-ad-page.spec.ts:137:7 › Sage ad page at 390, dark › SAP-1 each tier's ad page reads its tokens (390, dark) @webkit
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   94 [mobile-360] › e2e/shell.spec.ts:1007:3 › mobile chrome › the bar's current item carries the pill, light then dark (C2h.3) (1.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓   95 [mobile-360] › e2e/shell.spec.ts:1028:3 › mobile chrome › the strip sits under the fixed bar (700ms)
  ✓   87 [desktop-1280] › e2e/post-wizard-details.spec.ts:160:3 › POSTING WIZARD — WRITE-IN DETAILS › PW-170 the suggested title leads with the seller's own name for the item (Bundle 7 B3) (4.2s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[e2e:pool] staff e2e-pool-slocal1b-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[e2e:crawl] FCR-2 /$name as visitor: 2 read(s), 2 own, 8 load(s), 16588 ms
  ✓   29 [mobile-360] › e2e/failure-crawl-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-2 /$name as visitor: loads clean and says every failed read (17.0s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[a11y] FCR-78 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied ×2
```

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   16 [mobile-360] › e2e/admin-services.spec.ts:965:3 › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-2 a staff member with no screening permission sees neither menu item and all four addresses answer the shell refusal (7.4s)
[e2e:pool] staff e2e-pool-slocal3b-000 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] staff e2e-pool-slocal3b-001 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] staff e2e-pool-slocal3b-000 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   42 [mobile-360] › e2e/legal-accept.spec.ts:201:3 › Legal acceptance › LAC-4 a material change brings the screen back with version 2, asking no 18+ statement again (1.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   43 [mobile-360] › e2e/legal-accept.spec.ts:263:3 › Legal acceptance › LAC-5 a sign-in through the form with an acceptance owed lands on the screen first, no page between (INC-823) (1.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   44 [mobile-360] › e2e/legal-accept.spec.ts:282:3 › Legal acceptance › LAC-6 with nothing owed the same sign-in lands on the return path directly (1.1s)
  ✓   45 [mobile-360] › e2e/locations-tree.spec.ts:102:3 › L1c · public per-country location tree › LR-1 the open market answers, anchor first, and honours If-None-Match (71ms)
  ✓   46 [mobile-360] › e2e/locations-tree.spec.ts:130:3 › L1c · public per-country location tree › LR-2 a closed market is 404 and a malformed code is 400 (73ms)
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
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓   13 [mobile-360] › e2e/admin-attributes-library.spec.ts:282:3 › C3 attributes console › AT-5 delete: refused while linked, accepted once unlinked (19.7s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   51 [mobile-360] › e2e/photo-pipeline.spec.ts:1932:3 › PHOTO PIPELINE › PP-30 Remove background is on the cover only; the preview lies on the house background; Keep stores it as the cover (D159) (4.8s)
[a11y] FCR-63 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

```text
(no log tail was uploaded for this source)
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `load-backend-images`; re-run the failed jobs, never a code finding
- Failed step: `load-backend-images` (outcome cancelled) — (step load-backend-images kept no output)

```text
Step load-backend-images: outcome cancelled
  
```

```text
(no log tail was uploaded for this source)
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✓   22 [mobile-360] › e2e/admin-attributes-editor.spec.ts:1055:3 › C3 attributes console › AT-52 allowed values round-trip: a file creates an owner and its target together, the import accepts, the export echoes, undo removes (2.8s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — (step backend kept no output)

```text
Step backend: outcome cancelled
  
```

```text
(no log tail was uploaded for this source)
```

## shard 11: no results file

shard 11: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   22 [mobile-360] › e2e/admin-attributes-links.spec.ts:1172:3 › C3 attributes console › AT-61 the import dialog previews and confirms a links-only file (8.6s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 4 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
  ✓   42 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:2055:3 › CAT-IE categories import/export › CT-25 an attributes file is refused by identity (2.4s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[a11y] FCR-72 desktop serious=0 critical=0
[a11y-verdict] FCR-72 mobile gating=none allowed=none
[a11y-verdict] FCR-72 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   22 [mobile-360] › e2e/post-wizard-place.spec.ts:1110:3 › POSTING WIZARD › PW-81 a prefilled city counts as chosen: no mark, Next passes untouched (14.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 11ms
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 15: no results file

shard 15: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  124 [mobile-360] › e2e/post-wizard-specs.spec.ts:2387:3 › POSTING WIZARD › PW-50 the specifications show every row open in display order (D41) (3.2s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
  ✓  125 [desktop-1280] › e2e/admin-screening.spec.ts:344:3 › ADMIN SCREENING › SC-6 Preview as buyer draws the ad's category picture @webkit (3.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   38 [mobile-360] › e2e/admin-categories-console.spec.ts:748:3 › C2 categories console › CT-29 every ratified category renders its own glyph, not the fallback (4.7s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```
