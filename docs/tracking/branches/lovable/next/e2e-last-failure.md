# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46206913085
- Commit: `9cea92db4ecc96e2e80c5a1a5f3f720383177473`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ebdb43d7566b… (0 read)
- Repeat: selection not written
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-11-29T00:39:31.530Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email
- Sources without results: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9 (INFRA: install-chromium-s-system-libraries), shard 10, shard 11, shard 12, shard 13 (INFRA: install-chromium-s-system-libraries), shard 14, shard 15, shard 16
- Infrastructure: 2 lane(s) died before any test at install-chromium-s-system-libraries — No VM guests are running outdated hypervisor (qemu) binaries on this host.
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 16 of 19 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 11. The start log's error lines, redacted, from `shard 11` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20261115021400_e6e74b07-1ee3-4c3d-b12f-9ad8684eead4.sql...
no ERROR/SQLSTATE line in the log
Server record (DEC-340): not captured (the apply did not begin)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 10, shard 12, shard 14, shard 15, shard 16 · unavailable: shard 9, shard 11, shard 13

`shard 9`, `shard 11`, `shard 13`: log unavailable.

2 line(s), 2 message(s): 0 off the allowlist, 2 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 1 | shard 12 |
| `definitions wrongFile` (quiet) | 1 | shard 12 |

Quiet (allowlisted): definitions badHeader ×1 · definitions wrongFile ×1

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 10, shard 12, shard 14, shard 15, shard 16 · unavailable: shard 9, shard 11, shard 13

`shard 9`, `shard 11`, `shard 13`: log unavailable.

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

No timing: no source carried a results.json.

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46206913085-local-email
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
[WebServer] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [ssr-error] /api/admin/attributes/import definitions wrongFile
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
[a11y] wizard-1 desktop-1280 serious=0 critical=0
[a11y] wizard-3 desktop-1280 serious=0 critical=0
[a11y] wizard-5 desktop-1280 serious=0 critical=0
  ✓  30 [desktop-1280] › e2e/a11y.spec.ts:65:3 › A11Y SMOKE (DEC-084, gating) › A11Y-2 wizard steps 1, 3 and 5 for a scratch seller @a11y (5.0s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 1ms
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

```text
--- final 10 lines ---
[WebServer] [upstream] ssr language gate 200 2ms
  ✓  5 [email-serial] › e2e/auth-signup.spec.ts:391:1 › SU-1 sign-up asks for the password twice, and a mismatch sends nothing (1.9s)
[WebServer] [upstream] ssr language gate 200 2ms
  ✓  6 [email-serial] › e2e/auth-signup.spec.ts:414:1 › SU-2 a throwaway mail address is refused at sign-up, in words, and no account is made (D185) (1.6s)
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46206913085-local-email

  6 passed (24.5s)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 4ms
  ✓   13 [webkit-1280] › e2e/admin-listings.spec.ts:1862:3 › ADMIN LISTINGS — the console's doors › AL-28 the photos card on the page; Remove takes one with a reason and a note, the code typed by keyboard, History says so and the seller is told (D194, D154 B4) @webkit (11.7s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 3 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 5ms
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
  ✓  106 [mobile-360] › e2e/shell.spec.ts:2457:3 › U4h device language star › TR-37 the account carries onto a starless device, and (D239) over a star too (3.5s)
[WebServer] [upstream] ssr language gate 200 2ms
  ✓  107 [mobile-360] › e2e/shell.spec.ts:2511:3 › U4h device language star › TR-28 hreflang alternates equal the anon publication gate (559ms)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 3ms
  ✓  108 [mobile-360] › e2e/shell.spec.ts:2639:3 › L4b location picker › LS-1 the cascade reaches a sub-city (1.2s)
[WebServer] [upstream] ssr language gate 200 2ms
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 1ms
[WebServer] [upstream] ssr language gate 200 3ms
  ✓  28 [mobile-360] › e2e/one-line-slots-admin.spec.ts:84:1 › OLS-8 the third admin tables stay one line (12.0s)
[e2e:pool] staff e2e-pool-slocal2a-000 minted a fresh aal2 session in node ([e-mail])
[WebServer] [upstream] ssr language gate 200 1ms
[WebServer] [upstream] ssr language gate 200 1ms
[WebServer] [upstream] ssr language gate 200 1ms
[WebServer] [upstream] ssr language gate 200 2ms
```

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [upstream] ssr language gate 200 3ms
[WebServer] [upstream] ssr language gate 200 4ms
  ✓    6 [mobile-360] › e2e/admin-countries.spec.ts:225:3 › L2b countries console › CO-5 profile round trip: units, currency and order are saved and read back (7.8s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 3ms
[WebServer] [upstream] ssr language gate 200 4ms
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[phone-frame] / 360/360 none
[WebServer] [upstream] ssr language gate 200 2ms
[phone-frame] /c/fashion 360/360 none
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 3ms
[phone-frame] /auth 360/360 none
  ✓   8 [mobile-360] › e2e/phone-frame.spec.ts:53:3 › phone frame sweep › signed out routes fit (2.0s)
[WebServer] [upstream] ssr language gate 200 6ms
[WebServer] [upstream] ssr language gate 200 2ms
```

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 2ms
  ✓   33 [mobile-360] › e2e/sage-bands.spec.ts:125:7 › Sage bands at 360, light › SGB-4 adjacent bands meet with one groove and one last-row drop (360, light) (4.2s)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 3ms
[WebServer] [upstream] ssr language gate 200 3ms
[WebServer] [upstream] ssr language gate 200 3ms
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 4ms
[e2e:pool] staff e2e-pool-slocal6a-000 minted a fresh aal2 session in node ([e-mail])
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [upstream] ssr language gate 200 3ms
[WebServer] [upstream] ssr language gate 200 5ms
  ✓  124 [mobile-360] › e2e/sage-shell.spec.ts:235:5 › SGS-7 the Post disc covers no pinned control (/dev/primitives, dark) (1.5s)
[WebServer] [upstream] ssr language gate 200 3ms
  ✓  122 [mobile-360] › e2e/post-wizard-bundle2.spec.ts:822:3 › POSTING WIZARD — bundle 2 place and contact › PW-132 a non-Latin seller name shows the Latin line as the refusal (3.9s)
[WebServer] [upstream] ssr language gate 200 3ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 4ms
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 1ms
[WebServer] [upstream] ssr language gate 200 2ms
  ✓   32 [mobile-360] › e2e/admin-attributes-editor.spec.ts:1827:3 › C3 attributes console › AT-83 the key-facts rank imports through the route: absent stands, blank clears, clash and 5 refuse, export last, undo restores (3.1s)
[WebServer] [upstream] ssr language gate 200 3ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 3ms
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome cancelled) — No VM guests are running outdated hypervisor (qemu) binaries on this host.

```text
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up fonts-ipafont-gothic (00303-21ubuntu1) ...
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up fonts-unifont (1:15.1.01-1build1) ...
  Setting up xfonts-utils (1:7.7+6build3) ...
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  No services need to be restarted.
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
```

```text
(no log tail was uploaded for this source)
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 4ms
[WebServer] [upstream] ssr language gate 200 2ms
PW-72 bodies: []
  ✓   72 [mobile-360] › e2e/post-wizard-resets.spec.ts:316:3 › POSTING WIZARD › PW-72 after a category reset, a currency prefill that lands late never claims a step the seller has not re-completed (INC-317) (5.6s)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 1ms
```

## shard 11: no results file

shard 11: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   56 [mobile-360] › e2e/admin-users.spec.ts:395:3 › U1 admin users › AU-9 edit: staff edits display name and alias, activity records it (8.4s)
[e2e:pool] staff e2e-pool-slocal12a-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [upstream] ssr language gate 200 4ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 1ms
[WebServer] [upstream] ssr language gate 200 6ms
  ✓   58 [mobile-360] › e2e/post-wizard-place.spec.ts:949:3 › POSTING WIZARD › PW-33 a region alone never lists itself; its city does (W6 R2) (5.9s)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
```

```text
[WebServer] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome cancelled) — No VM guests are running outdated hypervisor (qemu) binaries on this host.

```text
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up fonts-ipafont-gothic (00303-21ubuntu1) ...
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up fonts-unifont (1:15.1.01-1build1) ...
  Setting up xfonts-utils (1:7.7+6build3) ...
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  No services need to be restarted.
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
```

```text
(no log tail was uploaded for this source)
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   31 [mobile-360] › e2e/admin-listings.spec.ts:1353:3 › ADMIN LISTINGS — the console's doors › AL-20 Edit on the listing's page: the title and the price with a reason and a note; the seller is told; a price prints with its unit (10.0s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 3 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 3ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
  ✓   32 [mobile-360] › e2e/admin-attributes-safety.spec.ts:486:3 › Bundle 7 attribute safety › AT-77 an import whose end state asks a child first is refused whole at the commit (15.2s)
  ✓   33 [mobile-360] › e2e/admin-listings.spec.ts:1466:3 › ADMIN LISTINGS — the console's doors › AL-21 Edit: a refusal under its field and nothing written; Back returns to the Review; a step with nothing changed writes no revision (9.7s)
```

## shard 15: no results file

shard 15: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [upstream] ssr language gate 200 2ms
  ✓   38 [mobile-360] › e2e/admin-attributes-links.spec.ts:1152:3 › C3 attributes console › AT-61 the import dialog previews and confirms a links-only file (8.5s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 4 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 1ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [upstream] ssr language gate 200 1ms
[WebServer] [upstream] ssr language gate 200 2ms
  ✓   35 [mobile-360] › e2e/admin-roles.spec.ts:460:3 › U2 roles console › RP-12 DEC-017: a user-baseline row badges instead of toggling; a normal row still toggles (13.8s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared am → null (INC-173b)
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 2ms
[WebServer] [upstream] ssr language gate 200 12ms
```
