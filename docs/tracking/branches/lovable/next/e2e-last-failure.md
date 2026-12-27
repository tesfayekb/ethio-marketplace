# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52036274498
- Commit: `ba4ce37e2ffd7f9e62f4c0c0a1ba7b75a80844ff`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-68bfbe0cf2c4… (0 read)
- Repeat: 17 of 17 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1148 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-27T01:18:13.040Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email
- Sources without results: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8 (INFRA: load-backend-images), shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Infrastructure: 1 lane(s) died before any test at load-backend-images — (step load-backend-images kept no output)
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 17 of 19 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 5. The start log's error lines, redacted, from `shard 5` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20261223135121_996b2473-a007-481d-92f7-664952196044.sql...
no ERROR/SQLSTATE line in the log
Server record (DEC-340): not captured (the apply did not begin)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 6, shard 7, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: shard 5, shard 8

`shard 5`, `shard 8`: log unavailable.

15 line(s), 15 message(s): 0 off the allowlist, 15 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 1 | shard 12 |
| `categories file too large` (quiet) | 1 | shard 12 |
| `categories nulByte` (quiet) | 1 | shard 12 |
| `categories unknownColumn` (quiet) | 1 | shard 12 |
| `categories wrongFile` (quiet) | 1 | shard 12 |
| `definitions badHeader` (quiet) | 1 | shard 12 |
| `definitions nulByte` (quiet) | 1 | shard 12 |
| `definitions tooManyRows` (quiet) | 1 | shard 12 |
| `definitions unknownColumn` (quiet) | 1 | shard 12 |
| `definitions wrongFile` (quiet) | 1 | shard 12 |
| `strings badHeader` (quiet) | 1 | shard 12 |
| `strings nulByte` (quiet) | 1 | shard 12 |
| `strings tooManyRows` (quiet) | 1 | shard 12 |
| `strings unknownColumn` (quiet) | 1 | shard 12 |
| `strings wrongFile` (quiet) | 1 | shard 12 |

Quiet (allowlisted): categories badHeader ×1 · categories file too large ×1 · categories nulByte ×1 · categories unknownColumn ×1 · categories wrongFile ×1 · definitions badHeader ×1 · definitions nulByte ×1 · definitions tooManyRows ×1 · definitions unknownColumn ×1 · definitions wrongFile ×1 · strings badHeader ×1 · strings nulByte ×1 · strings tooManyRows ×1 · strings unknownColumn ×1 · strings wrongFile ×1

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 6, shard 7, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: shard 5, shard 8

`shard 5`, `shard 8`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 37 of 37

## Timing (DEC-087, non-gating)

Results read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

No timing: no source carried a results.json.

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52036274498-local-email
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
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings nulByte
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
-  20 [mobile-360] › e2e/admin-translations-console.spec.ts:1007:5 › U4b translations console › TR-25 guided language creation › TR-25 the picker creates a language with a native name and countries @global-state @global-state
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  21 [mobile-360] › e2e/admin-translations-governance.spec.ts:60:3 › U4f — publication gate governs language choice › TR-17: switcher options equal the DB public list; a non-public ?lang falls back @global-state (1.0s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  5 [email-serial] › e2e/auth-signup.spec.ts:391:1 › SU-1 sign-up asks for the password twice, and a mismatch sends nothing (1.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  6 [email-serial] › e2e/auth-signup.spec.ts:414:1 › SU-2 a throwaway mail address is refused at sign-up, in words, and no account is made (D185) (1.5s)
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52036274498-local-email

  6 passed (21.2s)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   14 [webkit-1280] › e2e/admin-screening.spec.ts:344:3 › ADMIN SCREENING › SC-6 Preview as buyer draws the ad's category picture @webkit (6.8s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   15 [webkit-1280] › e2e/admin-screening.spec.ts:1016:3 › ADMIN SCREENING › SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5) @webkit (11.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   15 [mobile-360] › e2e/post-wizard-removed.spec.ts:150:3 › POSTING WIZARD — removed catalogue answers › PW-177 a question removed while the form is open never blocks the next edits (11.7s)
  ✓   16 [mobile-360] › e2e/public-readers.spec.ts:29:3 › PUBLIC READERS › PBR-1 a signed-out call of the ads' reader is refused, and the ads' file still answers (68ms)
  ✓   17 [mobile-360] › e2e/public-readers.spec.ts:45:3 › PUBLIC READERS › PBR-2 a signed-out call of the count reader is refused, and the index still answers (59ms)
  ✓   18 [mobile-360] › e2e/public-readers.spec.ts:63:3 › PUBLIC READERS › PBR-3 an unlisted host asked for the index gets every address on the canonical origin (59ms)
  ✓   19 [mobile-360] › e2e/public-readers.spec.ts:77:3 › PUBLIC READERS › PBR-4 a listed host asked for the index gets every address on that host (59ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓    5 [mobile-360] › e2e/admin-attributes-safety.spec.ts:287:3 › Bundle 7 attribute safety › AT-74 a merge is refused while a listing holds a source's answer, and merges when none does (17.4s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
```

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[a11y] FCR-91 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   26 [mobile-360] › e2e/mfa-stepup.spec.ts:269:3 › U1f-4 step-up freshness › MF-6 unenrolling the only factor drops the stepped-up state @private-identity (5.3s)
[e2e:pool] staff e2e+52036274498-local-3-1-15-pq06rp minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 15ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 16ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 22ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   30 [mobile-360] › e2e/admin-listings.spec.ts:1537:3 › ADMIN LISTINGS — the console's doors › AL-22 the Review shows the Category with no Edit link; the sections in the wizard's order; staff's Photos, Place and Contact have no link (2.4s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓   14 [mobile-360] › e2e/admin-monetisation.spec.ts:779:3 › P-1b Admin › Monetisation › MON-5 a reach row is created without perks, shown in the Reach block, and refused by name when perks are sent to it (2.9s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓   15 [mobile-360] › e2e/admin-categories-home.spec.ts:324:3 › Bundle 7 category doors › CT-45 a move that would ask a question before its parent is refused; another move passes (1.4s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   22 [mobile-360] › e2e/ad-page.spec.ts:810:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-35 the seller card links to the seller's page; the page lists his live ads and pages them; an unknown key says not found (1.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[a11y] FCR-33 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[a11y] FCR-33 desktop serious=0 critical=0
[a11y-verdict] FCR-33 mobile gating=none allowed=none
[a11y-verdict] FCR-33 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓    6 [mobile-360] › e2e/admin-categories-console.spec.ts:277:3 › C2 categories console › CT-3 create + edit: a scratch category is born and renamed through step-up (10.2s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 13ms
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✓   29 [mobile-360] › e2e/import-security.spec.ts:482:5 › IMPORT-GATE translations › IG-2 translations: dangerous cells refuse their own row and name the reason (1.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings nulByte
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[e2e:crawl] FCR-1 / as visitor: 2 read(s), 2 own, 7 load(s), 21707 ms
  ✓    9 [mobile-360] › e2e/failure-crawl-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-1 / as visitor: loads clean and says every failed read (21.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 11ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[a11y] FCR-2 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   21 [mobile-360] › e2e/admin-screening.spec.ts:500:3 › ADMIN SCREENING › SC-10 an ad that is not waiting for review answers neither door (1.7s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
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
  ✓   24 [mobile-360] › e2e/admin-audit.spec.ts:209:3 › U3 audit & security › IMP-1 impersonation: super admin opens a read-only session and ends it @private-identity (12.2s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓   28 [mobile-360] › e2e/post-wizard-place.spec.ts:520:3 › POSTING WIZARD › PW-112 who: a new post opens with the last post's channels, stored on the draft unchanged (3.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 19ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓    4 [mobile-360] › e2e/admin-screening-reject.spec.ts:125:3 › ADMIN SCREENING REJECT › SRJ-2 Other with no note is not sent: the dialog asks for the note (4.2s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```
