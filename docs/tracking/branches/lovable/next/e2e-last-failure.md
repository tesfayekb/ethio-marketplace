# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46653089037
- Commit: `26014064e79d8c579f6008dd3cbe3170fd8e88e1`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-78ba955b2389… (0 read)
- Repeat: 35 of 67 tests repeated — specs directly changed 5/5, importers of a changed helper 0/0; budget 930 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-01T13:15:43.377Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email
- Sources without results: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6 (INFRA: install-chromium-s-system-libraries), shard 7, shard 8, shard 9, shard 10 (INFRA: load-backend-images), shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Infrastructure: 2 lane(s) died before any test at install-chromium-s-system-libraries, load-backend-images — Get:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 17 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 7, shard 8, shard 9, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: shard 6, shard 10

`shard 6`, `shard 10`: log unavailable.

19 line(s), 15 message(s): 0 off the allowlist, 15 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 2 | shard 2, shard 9 |
| `categories wrongFile` (quiet) | 2 | shard 2, shard 9 |
| `definitions badHeader` (quiet) | 2 | shard 2, shard 12 |
| `definitions wrongFile` (quiet) | 2 | shard 2, shard 12 |
| `categories file too large` (quiet) | 1 | shard 2 |
| `categories nulByte` (quiet) | 1 | shard 2 |
| `categories unknownColumn` (quiet) | 1 | shard 2 |
| `definitions nulByte` (quiet) | 1 | shard 2 |
| `definitions tooManyRows` (quiet) | 1 | shard 2 |
| `definitions unknownColumn` (quiet) | 1 | shard 2 |
| `strings badHeader` (quiet) | 1 | shard 2 |
| `strings nulByte` (quiet) | 1 | shard 2 |
| `strings tooManyRows` (quiet) | 1 | shard 2 |
| `strings unknownColumn` (quiet) | 1 | shard 2 |
| `strings wrongFile` (quiet) | 1 | shard 2 |

Quiet (allowlisted): categories badHeader ×2 · categories wrongFile ×2 · definitions badHeader ×2 · definitions wrongFile ×2 · categories file too large ×1 · categories nulByte ×1 · categories unknownColumn ×1 · definitions nulByte ×1 · definitions tooManyRows ×1 · definitions unknownColumn ×1 · strings badHeader ×1 · strings nulByte ×1 · strings tooManyRows ×1 · strings unknownColumn ×1 · strings wrongFile ×1

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 7, shard 8, shard 9, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: shard 6, shard 10

`shard 6`, `shard 10`: log unavailable.

5 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

No timing: no source carried a results.json.

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46653089037-local-email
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

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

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
-   7 [mobile-360] › e2e/admin-translations-console.spec.ts:1004:5 › U4b translations console › TR-25 guided language creation › TR-25 the picker creates a language with a native name and countries @global-state @global-state
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   8 [mobile-360] › e2e/admin-translations-governance.spec.ts:55:3 › U4f — publication gate governs language choice › TR-17: switcher options equal the DB public list; a non-public ?lang falls back @global-state (965ms)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓  5 [email-serial] › e2e/auth-signup.spec.ts:391:1 › SU-1 sign-up asks for the password twice, and a mismatch sends nothing (2.2s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
  ✓  6 [email-serial] › e2e/auth-signup.spec.ts:414:1 › SU-2 a throwaway mail address is refused at sign-up, in words, and no account is made (D185) (1.7s)
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46653089037-local-email

  6 passed (24.3s)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   22 [webkit-1280] › e2e/dialogs.spec.ts:538:3 › the full-screen surfaces on the one primitive (turn S6-4) › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected @webkit (26.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   23 [webkit-1280] › e2e/dialogs.spec.ts:634:3 › the banded panel's body (Lovable bundle 2) › DLG-E10 a tall banded panel in a short window: the body alone scrolls, its last control is reached and pressed, the cue takes no room @webkit (3.8s)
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 18ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
  ✓  194 [desktop-1280] › e2e/sage-shell.spec.ts:178:7 › Sage shell at 834 px, dark › SGS-4 the footer (834, dark) (901ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓  169 [mobile-360] › e2e/shell.spec.ts:2978:3 › L4b location picker › LS-7 a region code alone selects the region (15.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 16ms
  -  195 [desktop-1280] › e2e/sage-shell.spec.ts:192:7 › Sage shell at 834 px, dark › SGS-5 the bottom bar and the raised Post disc (834, dark)
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   56 [mobile-360] › e2e/my-listings-levels.spec.ts:848:3 › MY LISTINGS — an ad's level and its clocks (P-2 (a)) › FSL-3 the Resume button: refused with the no-free-slot words while the slot is taken, then live with its kept days once the other ad is sold (2.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   57 [mobile-360] › e2e/my-listings-levels.spec.ts:884:3 › MY LISTINGS — an ad's level and its clocks (P-2 (a)) › LDR-6 two tabs resume two paused ads onto the seller's last free slot at once: exactly one wins, the other shows the no-free-slot words, nothing half-written (3.7s)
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

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   13 [mobile-360] › e2e/failure-crawl-member-account.spec.ts:10:5 › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-36 /legal/publishing as member: loads clean and says every failed read (14.3s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 23ms
  ✓   26 [mobile-360] › e2e/choice-lists.spec.ts:363:7 › choice lists at 360, dark › CL-E2 the location list (360, dark) (2.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
```

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   56 [mobile-360] › e2e/staff-gate.spec.ts:34:3 › STAFF — the gate in front of every staff screen › STAFF-E1 a staff account with no verified factor meets the setup and no staff screen (3.3s)
[e2e:pool] staff e2e-pool-slocal5a-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome cancelled) — Get:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]

```text
Step install-chromium-s-system-libraries: outcome cancelled
  fonts-liberation set to manually installed.
  The following additional packages will be installed:
    libasound2-data xfonts-encodings xfonts-utils
  Suggested packages:
    alsa-utils libasound2-plugins
  Recommended packages:
    fonts-ipafont-mincho fonts-tlwg-loma alsa-ucm-conf alsa-topology-conf
  The following NEW packages will be installed:
    fonts-freefont-ttf fonts-ipafont-gothic fonts-tlwg-loma-otf fonts-unifont
    fonts-wqy-zenhei xfonts-cyrillic xfonts-encodings xfonts-scalable
    xfonts-utils
  The following packages will be upgraded:
    libasound2-data libasound2t64
  2 upgraded, 9 newly installed, 0 to remove and 53 not upgraded.
  Need to get 21.5 MB of archives.
  After this operation, 79.6 MB of additional disk space will be used.
  Get:1 file:/etc/apt/apt-mirrors.txt Mirrorlist [97 B]
  Get:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1 [3513 kB]
  Ign:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1
  Get:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
```

```text
(no log tail was uploaded for this source)
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 counter baseline cleared 3 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[e2e:l4c] get_my_translator_languages for pooled [account id]: []
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓   28 [mobile-360] › e2e/admin-translations-console.spec.ts:844:3 › U4b translations console › TR-23 machine translation keeps placeholders, and the editor repairs a mangled one (19.4s)
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓   26 [mobile-360] › e2e/admin-locations.spec.ts:613:3 › L2a locations console › LT-7 import round trip: a three-row file previews, commits, exports, deletes and undoes with the original ids (20.8s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   30 [mobile-360] › e2e/post-wizard-pricing.spec.ts:701:3 › POSTING WIZARD › PW-67 a commission basis chosen on step 5 is stored on the draft before the percentage is typed (INC-312) (5.8s)
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[sage-tiers] 390 light am,en words {"premium":6.434,"featured":8.043} ribbons [content, padding] {"pearl/Sold":[10.256,7.779],"pearl/የተሸጠ":[10.283,7.802],"pearl/Rented":[9.683,7.372],"pearl/የተከራየ":[10.186,7.72],"pearl/Filled":[9.891,7.531],"pearl/የተሞላ":[10.283,7.802],"pearl/Not available":[8.575,6.963],"pearl/አይገኝም":[10.082,7.633],"pearl/Reserved":[9.106,6.963],"pearl/ተይዟል":[10.276,7.796],"pearl/Price reduced":[8.575,6.908],"pearl/ዋጋው ቀንሷል":[9.196,7.039],"gold/Sold":[5.566,4.333],"gold/የተሸጠ":[5.63,4.35],"gold/Rented":[5.211,4.05],"gold/የተከራየ":[5.566,4.333],"gold/Filled":[5.377,4.189],"gold/የተሞላ":[5.63,4.35],"gold/Not available":[4.569,3.798],"gold/አይገኝም":[5.459,4.242],"gold/Reserved":[4.893,3.832],"gold/ተይዟል":[5.567,4.334],"gold/Price reduced":[4.551,3.782],"gold/ዋጋው ቀንሷል":[4.952,3.866],"sage/Sold":[5.209,4.083],"sage/የተሸጠ":[5.274,4.139],"sage/Rented":[5.023,3.971],"sage/የተከራየ":[5.209,4.083],"sage/Filled":[5.091,3.984],"sage/የተሞላ":[5.274,4.139],"sage/Not available":[4.552,3.735],"sage/አይገኝም":[5.148,4.032],"sage/Reserved":[4.783,3.778],"sage/ተይዟል":[5.267,4.132],"sage/Price reduced":[4.552,3.735],"sage/ዋጋው ቀንሷል":[4.783,3.778]}
  ✓   66 [mobile-360] › e2e/sage-tiers.spec.ts:538:7 › Sage tiers at 390, light › STG-2 the tier word and every ribbon word meet 4.5 : 1 where they are read (390, light) (2.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✓   67 [mobile-360] › e2e/sage-tiers.spec.ts:424:7 › Sage tiers at 390, dark › STG-1 each tier's card reads its tokens, flag and ribbon (390, dark) @webkit (3.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `load-backend-images`; re-run the failed jobs, never a code finding
- Failed step: `load-backend-images` (outcome cancelled) — (step load-backend-images kept no output)

```text
Step load-backend-images: outcome cancelled
  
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
✓  111 [desktop-1280] › e2e/category-image-routes.spec.ts:90:3 › C5a — category AI foundation routes › CI-2 fake generate returns a PNG payload and writes no storage object (768ms)
[e2e:pool] staff e2e-pool-slocal11a-000 minted a fresh aal2 session in node ([e-mail])
  ✓  112 [desktop-1280] › e2e/category-image-routes.spec.ts:133:3 › C5a — category AI foundation routes › CI-2b unknown categoryId is an honest 404, never a 502 (698ms)
[e2e:pool] staff e2e-pool-slocal11a-000 minted a fresh aal2 session in node ([e-mail])
  ✓  113 [desktop-1280] › e2e/category-image-routes.spec.ts:149:3 › C5a — category AI foundation routes › CI-4b stored truth: generate, accept, and the reader returns assets + stamp (759ms)
[e2e:pool] staff e2e-pool-slocal11a-000 minted a fresh aal2 session in node ([e-mail])
  ✓  114 [desktop-1280] › e2e/category-image-routes.spec.ts:231:3 › C5a — category AI foundation routes › STAFF-E3 a staff session that has not used its second factor reads 428 on a staff route, and nothing is written (800ms)
[e2e:pool] staff e2e-pool-slocal11a-000 minted a fresh aal2 session in node ([e-mail])
  ✓  115 [desktop-1280] › e2e/category-image-routes.spec.ts:267:3 › C5a — category AI foundation routes › CI-3 suggest-icon returns an allowlisted value (693ms)
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 25ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   38 [mobile-360] › e2e/admin-roles.spec.ts:397:3 › U2 roles console › RP-10 members link preselects the role filter via the URL (12.0s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:crawl] FCR-5 /legal/$kind as visitor: 1 read(s), 1 own, 6 load(s), 14150 ms
  ✓   43 [mobile-360] › e2e/failure-crawl-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed out (DEC-459 c) › FCR-5 /legal/$kind as visitor: loads clean and says every failed read (14.2s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓   44 [mobile-360] › e2e/admin-screening.spec.ts:1402:3 › ADMIN SCREENING › SC-26 Edit from the preview, the title corrected, Reject from the Edit's Review: the confirm asks, the queue says Rejected, the ad is rejected (D188) (14.4s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 3 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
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
✓   50 [mobile-360] › e2e/admin-listings.spec.ts:2335:3 › ADMIN LISTINGS — the console's doors › ATR-2 the dialog refuses the unchanged tier and Other without a note; the door refuses a removed ad, which offers no Set tier (3.5s)
[e2e:pool] staff e2e-pool-slocal14a-001 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✓   51 [mobile-360] › e2e/admin-listings.spec.ts:2377:3 › ADMIN LISTINGS — the console's doors › ATR-3 a reviewer is refused by the door and sees no Set tier; nothing is written (3.4s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   70 [mobile-360] › e2e/feed-screens.spec.ts:459:3 › FEED SCREENS › FS-8 the home page invites in the chosen place, naming the place alone (12.3s)
  ✓   73 [desktop-1280] › e2e/admin-categories-console.spec.ts:153:3 › C2 categories console › CT-31 the roster filter groups children under their parent, marks retired rows, and scopes the roster to a subtree (2.9s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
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
  ✓   83 [mobile-360] › e2e/post-wizard-specs.spec.ts:654:3 › POSTING WIZARD › PW-107 a multi-choice Other carries its write-in to the draft (INC-370) (5.1s)
  ✓   88 [desktop-1280] › e2e/admin-attributes-links.spec.ts:183:3 › C3 attributes console › AT-29 an imported label_am is pending, silent when blank, and undone (2.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
```
