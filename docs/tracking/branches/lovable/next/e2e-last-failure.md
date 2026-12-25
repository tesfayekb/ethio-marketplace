# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51831876307
- Commit: `409778d5e5ed69e03562c62f6af436be3fa37a43`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0b42b774fe4f… (0 read)
- Repeat: 32 of 121 tests repeated — specs directly changed 1/1, importers of a changed helper 3/12; budget 1078 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-25T18:57:32.320Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email
- Sources without results: smoke, email, webkit (INFRA: setup-cli), shard 1, shard 2, shard 3 (INFRA: setup-bun), shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Infrastructure: 2 lane(s) died before any test at setup-cli, setup-bun — (no log kept by step setup-cli)
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 14 of 19 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 2, shard 12. The start log's error lines, redacted, from `shard 2` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20261119150100_7865816d-4bf9-4a6b-9070-a44199ee9c6e.sql...
no ERROR/SQLSTATE line in the log
Server record (DEC-340): not captured (the apply did not begin)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, shard 1, shard 4, shard 5, shard 6, shard 7, shard 9, shard 10, shard 11, shard 13, shard 14, shard 15, shard 16 · unavailable: webkit, shard 2, shard 3, shard 8, shard 12

`webkit`, `shard 2`, `shard 3`, `shard 8`, `shard 12`: log unavailable.

7 line(s), 5 message(s): 0 off the allowlist, 5 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 2 | shard 1, shard 15 |
| `definitions wrongFile` (quiet) | 2 | shard 1, shard 15 |
| `definitions nulByte` (quiet) | 1 | shard 15 |
| `definitions tooManyRows` (quiet) | 1 | shard 15 |
| `definitions unknownColumn` (quiet) | 1 | shard 15 |

Quiet (allowlisted): definitions badHeader ×2 · definitions wrongFile ×2 · definitions nulByte ×1 · definitions tooManyRows ×1 · definitions unknownColumn ×1

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, shard 1, shard 4, shard 5, shard 6, shard 7, shard 9, shard 10, shard 11, shard 13, shard 14, shard 15, shard 16 · unavailable: webkit, shard 2, shard 3, shard 8, shard 12

`webkit`, `shard 2`, `shard 3`, `shard 8`, `shard 12`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 33 of 33

## Timing (DEC-087, non-gating)

Results read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

No timing: no source carried a results.json.

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51831876307-local-email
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

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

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

No `[ssr-error]` lines in the `shard 12` log (or no log was uploaded).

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

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions nulByte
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
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓  16 [mobile-360] › e2e/admin-monetisation.spec.ts:1469:3 › P-1b Admin › Monetisation › MON-16 the order strip: a market switched on with a sellable product that has no price reads Needs a row, names a product and its market, and its link opens that product's prices @global-state (17.5s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓  5 [email-serial] › e2e/auth-signup.spec.ts:391:1 › SU-1 sign-up asks for the password twice, and a mismatch sends nothing (1.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  6 [email-serial] › e2e/auth-signup.spec.ts:414:1 › SU-2 a throwaway mail address is refused at sign-up, in words, and no account is made (D185) (1.5s)
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51831876307-local-email

  6 passed (21.0s)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `setup-cli`; re-run the failed jobs, never a code finding
- Failed step: `setup-cli` (outcome cancelled) — (no log kept by step setup-cli)

```text
Step setup-cli: outcome cancelled
  (no log kept by step setup-cli)
```

```text
(no log tail was uploaded for this source)
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 13ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
  ✓   34 [mobile-360] › e2e/admin-attributes-editor.spec.ts:1056:3 › C3 attributes console › AT-52 allowed values round-trip: a file creates an owner and its target together, the import accepts, the export echoes, undo removes (3.3s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `setup-bun`; re-run the failed jobs, never a code finding
- Failed step: `setup-bun` (outcome cancelled) — (no log kept by step setup-bun)

```text
Step setup-bun: outcome cancelled
  (no log kept by step setup-bun)
```

```text
(no log tail was uploaded for this source)
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[e2e:crawl] FCR-3 /c/$slug as visitor: 2 read(s), 2 own, 7 load(s), 16684 ms
  ✓    7 [mobile-360] › e2e/failure-crawl-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-3 /c/$slug as visitor: loads clean and says every failed read (17.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   14 [mobile-360] › e2e/admin-translations-console.spec.ts:280:3 › U4b translations console › TR-6 coverage gate: empty and incomplete catalogs both refuse publication (4.6s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   12 [mobile-360] › e2e/admin-attributes-safety.spec.ts:369:3 › Bundle 7 attribute safety › AT-76 the order control refuses a child above its parent and accepts the right order (13.1s)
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
[e2e:crawl] FCR-32 /account/legal/$versionId as member: 8 read(s), 1 own, 7 load(s), 12068 ms
  ✓   11 [mobile-360] › e2e/failure-crawl-member-account.spec.ts:10:5 › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-32 /account/legal/$versionId as member: loads clean and says every failed read (13.0s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[a11y] FCR-33 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `build` (outcome cancelled) — [success] [nitro] You can preview this build using `npx vite preview`

```text
Step build: outcome cancelled
  dist/server/_ssr/am-member--A-K-NA6.mjs                         118.53 kB │ gzip:  26.86 kB
  dist/server/_libs/@supabase/storage-js+[...].mjs                119.48 kB │ gzip:  22.33 kB
  dist/server/_libs/lucide-react.mjs                              133.47 kB │ gzip:  25.15 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-BHTCr9tI.mjs                  139.67 kB │ gzip:  31.94 kB
  dist/server/_ssr/admin.monetisation-Bpo-f4m7.mjs                144.71 kB │ gzip:  30.84 kB
  dist/server/_libs/zod.mjs                                       188.57 kB │ gzip:  41.45 kB
  dist/server/index.mjs                                           203.16 kB │ gzip:  39.34 kB
  dist/server/_ssr/en-admin-ZOEPKM-i.mjs                          216.78 kB │ gzip:  48.09 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_ssr/am-admin-BD6Wq865.mjs                          292.37 kB │ gzip:  58.94 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-kos823VU.mjs                            516.77 kB │ gzip: 133.69 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  dist/server/_ssr/router-CGoT532U.mjs                            849.10 kB │ gzip: 244.16 kB
  
  ✓ built in 1.78s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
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
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 12ms
[e2e:pool] staff e2e-pool-slocal9b-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 14ms
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[a11y] FCR-74 desktop serious=0 critical=0
[a11y-verdict] FCR-74 mobile gating=none allowed=none
[a11y-verdict] FCR-74 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## shard 11: no results file

shard 11: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 20ms
  ✓    7 [mobile-360] › e2e/admin-translations-governance.spec.ts:621:3 › U4g bulk approval, order and orphans › TR-20m mobile exposes both reorder controls for the parked fence (4.4s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓    8 [mobile-360] › e2e/admin-screening.spec.ts:333:3 › ADMIN SCREENING › SC-5 an empty search shows the empty message (2.3s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[e2e:crawl] FCR-20 / as member: 8 read(s), 2 own, 7 load(s), 21242 ms
  ✓    2 [mobile-360] › e2e/failure-crawl-member-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed in (DEC-459 c) › FCR-20 / as member: loads clean and says every failed read (23.3s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 14ms
[a11y] FCR-21 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 15: no results file

shard 15: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   23 [mobile-360] › e2e/import-security.spec.ts:482:5 › IMPORT-GATE attributes › IG-2 attributes: dangerous cells refuse their own row and name the reason (2.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[e2e:pool] staff e2e+51831876307-local-15-1-3-wzl4fi minted a fresh aal2 session in node ([e-mail])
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
  ✓   22 [mobile-360] › e2e/photo-pipeline.spec.ts:338:3 › PHOTO PIPELINE › PP-7 the photo past the ad's level cap is refused tooManyPhotos (2.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   23 [mobile-360] › e2e/photo-pipeline.spec.ts:360:3 › PHOTO PIPELINE › PP-8 DELETE removes the row and the objects; POST makes a photo the cover (2.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```
