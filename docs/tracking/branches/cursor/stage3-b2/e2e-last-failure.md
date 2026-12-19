# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50466909505
- Commit: `f2c0c3991da28012d82201feb02a773ddb91c45f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b7595499d3d… (0 read)
- Repeat: 93 of 1715 tests repeated — specs directly changed 2/2, importers of a changed helper 11/147; budget 1049 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-19T08:52:24.203Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email
- Sources without results: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10 (INFRA: cache-playwright-browsers), shard 11, shard 12, shard 13, shard 14 (INFRA: install-chromium-s-system-libraries), shard 15, shard 16 (INFRA: load-backend-images)
- Infrastructure: 3 lane(s) died before any test at cache-playwright-browsers, install-chromium-s-system-libraries, load-backend-images — (no log kept by step cache-playwright-browsers)
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 16 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 11, shard 12, shard 13, shard 15 · unavailable: shard 10, shard 14, shard 16

`shard 10`, `shard 14`, `shard 16`: log unavailable.

4 line(s), 4 message(s): 0 off the allowlist, 4 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 1 | shard 1 |
| `categories wrongFile` (quiet) | 1 | shard 1 |
| `definitions badHeader` (quiet) | 1 | shard 3 |
| `definitions wrongFile` (quiet) | 1 | shard 3 |

Quiet (allowlisted): categories badHeader ×1 · categories wrongFile ×1 · definitions badHeader ×1 · definitions wrongFile ×1

Off the allowlist: none.

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 11, shard 12, shard 13, shard 15 · unavailable: shard 10, shard 14, shard 16

`shard 10`, `shard 14`, `shard 16`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 40 of 40

## Timing (DEC-087, non-gating)

Results read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

No timing: no source carried a results.json.

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50466909505-local-email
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
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).

## Server errors: shard 2

No `[ssr-error]` lines in the `shard 2` log (or no log was uploaded).

## Client errors: shard 2

No `[client-error]` lines in the `shard 2` log (or no log was uploaded).

## Server errors: shard 3

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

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
✓  56 [desktop-1280] › e2e/ad-translation-jobs.spec.ts:437:5 › AD TRANSLATION JOBS — the queue and its two doors (stage 2, b8) › the trigger, the claim and the record › ATJ-5 the claim closes the job of an ad that left live `stale` and claims nothing @global-state (477ms)
  ✓  57 [desktop-1280] › e2e/ad-translation-jobs.spec.ts:468:5 › AD TRANSLATION JOBS — the queue and its two doors (stage 2, b8) › the trigger, the claim and the record › ATJ-8 a claim whose lease runs out is one try each time it is taken over, under a new token; the third takeover closes the job `failed` with the failure `lease`, hands it out no more and clears its claim @global-state (501ms)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
  ✓  5 [email-serial] › e2e/auth-signup.spec.ts:391:1 › SU-1 sign-up asks for the password twice, and a mismatch sends nothing (2.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
  ✓  6 [email-serial] › e2e/auth-signup.spec.ts:414:1 › SU-2 a throwaway mail address is refused at sign-up, in words, and no account is made (D185) (1.6s)
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50466909505-local-email

  6 passed (24.9s)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓    8 [webkit-1280] › e2e/ad-page.spec.ts:1641:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-57 the share QR is whole and square (INC-1121) @webkit (4.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓    9 [webkit-1280] › e2e/ad-page.spec.ts:1660:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-50 the seller card fills the right column @webkit (2.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   10 [webkit-1280] › e2e/ad-page.spec.ts:1898:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-48 the thumbnails' arrows (INC-717, INC-720) @webkit (6.1s)
  -   11 [webkit-1280] › e2e/ad-page.spec.ts:1986:3 › AD PAGE — the phone page never widens (bundle 21 turn 10) › OVW-1 long unbroken words keep the ad page the screen's width @webkit
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓  101 [mobile-360] › e2e/shell.spec.ts:1565:3 › mobile chrome › no horizontal overflow and text stays legible at 360 (476ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  102 [mobile-360] › e2e/shell.spec.ts:1583:3 › mobile chrome › primary touch targets are at least 44px (859ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  103 [mobile-360] › e2e/shell.spec.ts:1641:3 › mobile chrome › the bottom bar, signed out (545ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   92 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:2457:3 › CAT-IE categories import/export › CT-28 the import dialog reaches Applied and undoes (13.3s)
  ✓  105 [mobile-360] › e2e/admin-categories-lifecycle.spec.ts:2536:3 › C2-HOME categories home flag › CT-33 the flagged pointer is the home, a reorder never moves it, and deleting it promotes the other (130ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   22 [mobile-360] › e2e/legal-doors.spec.ts:1071:3 › Legal doors › LG-13 the new facts' refusals: phone, security e-mail and the three periods, each named; the row is never written (1.1s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   23 [mobile-360] › e2e/legal-doors.spec.ts:1103:3 › Legal doors › LG-14 publish refuses a token without a fact: unknownFact for a name that is no fact, factMissing for an empty fact, published with a filled one (1.1s)
  ✓   24 [mobile-360] › e2e/legal-doors.spec.ts:1152:3 › Legal doors › LG-23 the 18+ statement once: accept_legal refuses adultRequired until the caller has confirmed it, then accepts without it and records adult_confirmed as sent; my_legal_status carries adult_confirmed (588ms)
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[e2e:crawl] FCR-2 /$name as visitor: 2 read(s), 2 own, 8 load(s), 18887 ms
  ✓   31 [mobile-360] › e2e/failure-crawl-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-2 /$name as visitor: loads clean and says every failed read (19.4s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[a11y] FCR-61 desktop serious=0 critical=0
[a11y-verdict] FCR-61 mobile gating=none allowed=none
[a11y-verdict] FCR-61 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   13 [mobile-360] › e2e/dialogs.spec.ts:686:3 › the banded panel's body (Lovable bundle 2) › DLG-E11 every banded panel of the board: the body has its content's height or scrolls, between the header and the last band, inside the window @webkit (6.3s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   14 [mobile-360] › e2e/dialogs.spec.ts:786:3 › a Filters panel in rows (Lovable bundle 3) › DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel @webkit (6.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 17ms
```

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:l4c] get_my_translator_languages for pooled [account id]: []
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[a11y] FCR-86 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[a11y] FCR-33 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   30 [mobile-360] › e2e/admin-screening.spec.ts:617:3 › ADMIN SCREENING › SC-13 Preview as buyer shows the public name, then the methods shown one per row; Show number puts the number in its row with no second factor and logs it (4.0s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 3 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   60 [mobile-360] › e2e/admin-listings.spec.ts:1761:3 › ADMIN LISTINGS — the console's doors › AL-27 Undo refuses: nothing to undo, a stale line, a listing changed since, an undo, the seller's own line, today's rules (1.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 14ms
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:crawl] FCR-70 /admin/ as staff: 11 read(s), 11 own, 14 load(s), 67705 ms
  ✓    4 [mobile-360] › e2e/failure-crawl-admin-content.spec.ts:10:5 › FAILURE CRAWL — the staff console's content pages (DEC-459 c) › FCR-70 /admin/ as staff: loads clean and says every failed read (1.2m)
[e2e:pool] staff e2e+50466909505-local-8-9488-2-xk5uqd minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   13 [mobile-360] › e2e/auth-signout.spec.ts:421:3 › U0k session policy › SP-9 the notice after an idle sign-out says why, and Dismiss takes it away uf:S6d.2 (6.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   17 [mobile-360] › e2e/admin-attributes-library.spec.ts:344:3 › C3 attributes console › AT-6 merge: links move to the survivor and the sources disappear (14.9s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `cache-playwright-browsers`; re-run the failed jobs, never a code finding
- Failed step: `cache-playwright-browsers` (outcome cancelled) — (no log kept by step cache-playwright-browsers)

```text
Step cache-playwright-browsers: outcome cancelled
  (no log kept by step cache-playwright-browsers)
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:pool] staff e2e-pool-slocal11a-011 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   21 [mobile-360] › e2e/admin-attributes-safety.spec.ts:470:3 › Bundle 7 attribute safety › AT-77 an import whose end state asks a child first is refused whole at the commit (16.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   48 [mobile-360] › e2e/ad-page.spec.ts:1641:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-57 the share QR is whole and square (INC-1121) @webkit (2.1s)
  -   50 [mobile-360] › e2e/ad-page.spec.ts:1660:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-50 the seller card fills the right column @webkit
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   51 [mobile-360] › e2e/ad-page.spec.ts:1700:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-49 the feed's first page asks no second request for its photos (DEC-195) (1.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   52 [mobile-360] › e2e/ad-page.spec.ts:1741:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-53 the feed's first page arrives with the page: no browser read, its first cover asked for at once (D234 S5) (1.5s)
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓   32 [mobile-360] › e2e/choice-lists.spec.ts:444:7 › choice lists at 360, dark › CL-E4 the row-actions menu (360, dark) (3.0s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 25ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   33 [mobile-360] › e2e/choice-lists.spec.ts:455:7 › choice lists at 360, dark › CL-E5 the currency picker (360, dark) (4.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome cancelled) — Reading package lists...

```text
Step install-chromium-s-system-libraries: outcome cancelled
  Get:5 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security InRelease [126 kB]
  Get:6 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-updates/main amd64 Packages [1554 kB]
  Get:7 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-updates/main Translation-en [331 kB]
  Get:8 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-updates/universe amd64 Packages [1761 kB]
  Get:9 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-updates/universe Translation-en [365 kB]
  Get:10 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-updates/restricted amd64 Packages [2082 kB]
  Get:11 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-updates/restricted Translation-en [471 kB]
  Get:12 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-updates/multiverse amd64 Packages [50.7 kB]
  Get:13 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-updates/multiverse Translation-en [14.9 kB]
  Get:14 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-backports/universe amd64 Packages [31.2 kB]
  Get:15 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security/main amd64 Packages [1316 kB]
  Get:16 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security/main Translation-en [261 kB]
  Get:17 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security/universe amd64 Packages [1292 kB]
  Get:18 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security/universe Translation-en [275 kB]
  Get:19 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security/restricted amd64 Packages [1979 kB]
  Get:20 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security/restricted Translation-en [451 kB]
  Get:21 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security/multiverse amd64 Packages [54.3 kB]
  Get:22 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble-security/multiverse Translation-en [13.5 kB]
  Fetched 12.7 MB in 1s (10.4 MB/s)
  Reading package lists...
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
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   13 [mobile-360] › e2e/admin-categories-console.spec.ts:457:3 › C2 categories console › CT-7 step-up: the server refuses the write until AAL2 is proven (11.4s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `load-backend-images`; re-run the failed jobs, never a code finding
- Failed step: `load-backend-images` (outcome cancelled) — (step load-backend-images kept no output)

```text
Step load-backend-images: outcome cancelled
  
```

```text
(no log tail was uploaded for this source)
```
