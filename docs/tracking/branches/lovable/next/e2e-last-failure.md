# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49073638233
- Commit: `a8677a45b78bac06e9c2305c43a05055a10f9c16`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8ccf3fe46d4f… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-13T05:56:46.687Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): none
- Sources without results: smoke, email (INFRA: load-backend-images), webkit, shard 1, shard 2, shard 3, shard 4, shard 5 (INFRA: install-chromium-s-system-libraries), shard 6, shard 7, shard 8, shard 9, shard 10 (INFRA: install-chromium-s-system-libraries), shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Infrastructure: 3 lane(s) died before any test at load-backend-images, install-chromium-s-system-libraries — (step load-backend-images kept no output)
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 14 of 19 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 12. The start log's error lines, redacted, from `shard 12` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20260919061105_41548d66-c858-479a-9f88-6e960d77e4e9.sql...
no ERROR/SQLSTATE line in the log
Server record (DEC-340): not captured (the apply did not begin)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, webkit, shard 1, shard 2, shard 3, shard 4, shard 7, shard 8, shard 9, shard 11, shard 13, shard 14, shard 15, shard 16 · unavailable: email, shard 5, shard 6, shard 10, shard 12

`email`, `shard 5`, `shard 6`, `shard 10`, `shard 12`: log unavailable.

## Accessibility (DEC-084)

Logs read: smoke, webkit, shard 1, shard 2, shard 3, shard 4, shard 7, shard 8, shard 9, shard 11, shard 13, shard 14, shard 15, shard 16 · unavailable: email, shard 5, shard 6, shard 10, shard 12

`email`, `shard 5`, `shard 6`, `shard 10`, `shard 12`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 17 of 17

## Timing (DEC-087, non-gating)

Results read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

No timing: no source carried a results.json.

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
[e2e:setup] pooled factor [account id] status = verified (1 totp factor)
[e2e:setup] pooled super admin slot 0: [account id] ([e-mail], factor [account id])
[e2e:setup] identity pool size = 1 (E2E_WORKERS=1)
[e2e:setup] healed 0 stale EN rows (INC-175; probe complete; 5 ms)
[e2e:setup] maintenance skipped (owner: shard 1)
[e2e:setup] state written; setup complete

Running 88 tests using 1 worker
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `load-backend-images`; re-run the failed jobs, never a code finding
- Failed step: `load-backend-images` (outcome cancelled) — (step load-backend-images kept no output)

```text
Step load-backend-images: outcome cancelled
  
```

```text
(no log tail was uploaded for this source)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:setup] identity pool size = 1 (E2E_WORKERS=1)
[e2e:setup] healed 0 stale EN rows (INC-175; probe complete; 5 ms)
[e2e:setup] maintenance skipped (owner: shard 1)
[e2e:setup] state written; setup complete

Running 114 tests using 1 worker

[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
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
[e2e:setup] photo reaper proof: ok
[e2e:setup] photo backlog: 0 top-level seller folder(s)
[e2e:setup] photo objects removed: 0 under 0 reaped listing(s); orphan-user folders: 0; orphan listing folders: 0; kept (live sellers): 0; more remain: no
[e2e:setup] reaped 0 stale scratch categor(ies)
[e2e:setup] reaped 0 stale scratch attribute definition(s); kept 0
[e2e:maintenance] pruned 0 audit rows, 0 objects
[e2e:maintenance] RATIFIED-AM GAP: 28 rows: buses-vans, heavy-machinery, vehicle-parts, vehicle-hire, auto-services, gaming, printers-office, electronics-accessories, traditional-cloth, appliances, industrial-equipment, other-commercial-equipment, nail-hand-foot, logistics-cargo, personal-care-services, printing-photography, health-services, other-sports-leisure, steel-metals, wood-timber, plumbing, tiles-paint, roofing-doors, resorts-lodges, tours-tickets, other-agriculture-farming, other-pets-animals, other-babies-kids
[e2e:setup] reaped 0 stale scratch rows
[e2e:setup] state written; setup complete
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[a11y] FCR-50 mobile serious=0 critical=0
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓   13 [mobile-360] › e2e/dialogs.spec.ts:538:3 › the full-screen surfaces on the one primitive (turn S6-4) › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected @webkit (20.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   16 [mobile-360] › e2e/dialogs.spec.ts:634:3 › the banded panel's body (Lovable bundle 2) › DLG-E10 a tall banded panel in a short window: the body alone scrolls, its last control is reached and pressed, the cue takes no room @webkit (2.0s)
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
  ✓   14 [mobile-360] › e2e/admin-translations-data.spec.ts:724:3 › TR-42 answer-option translations (DEC-233) › TR-42 the Data scope saves and approves an answer option, excluding switched-off options and Amharic (INC-820) (13.2s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 3 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
Running 266 tests using 2 workers

[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓    2 [mobile-360] › e2e/i18n-coverage.spec.ts:177:3 › i18n chrome coverage (Amharic) › the marketplace shell renders no English fallback (1.4s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
```

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome cancelled) — No VM guests are running outdated hypervisor (qemu) binaries on this host.

```text
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  Restarting services...
  
  Service restarts being deferred:
   /etc/needrestart/restart.d/dbus.service
   systemctl restart networkd-dispatcher.service
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
```

```text
(no log tail was uploaded for this source)
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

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
✓    2 [mobile-360] › e2e/admin-audit.spec.ts:54:3 › U3 audit & security › AS-1 gating: a plain user is refused, a moderator reads the log (7.3s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓    1 [mobile-360] › e2e/admin-attributes-library.spec.ts:125:3 › C3 attributes console › AT-1 gating: a plain user is refused; the library renders for an admin (7.9s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✓    3 [mobile-360] › e2e/admin-audit.spec.ts:74:3 › U3 audit & security › AS-2 filters: an action filter narrows the list (2.7s)
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   13 [mobile-360] › e2e/auth-signout.spec.ts:174:3 › U0j sign-out hard reset › SO-11 a sign-out whose server cannot be reached still ends the session on this device (DEC-268) (28.0s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   16 [mobile-360] › e2e/auth-signout.spec.ts:216:3 › U0j sign-out hard reset › SO-12 an offline sign-out keeps the site on screen, signed out, and loads it afresh when the connection returns (DEC-271) (2.4s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   17 [mobile-360] › e2e/auth-signout.spec.ts:258:3 › U0j sign-out hard reset › SO-13 an offline sign-out from a page opened directly lands on a working Home page (DEC-279, INC-930) (1.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[a11y-verdict] FCR-32 desktop gating=none allowed=none
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:crawl] FCR-32 /account/legal/$versionId as member: 8 read(s), 1 own, 7 load(s), 12173 ms
  ✓   18 [mobile-360] › e2e/failure-crawl-member-account.spec.ts:10:5 › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-32 /account/legal/$versionId as member: loads clean and says every failed read (13.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome cancelled) — Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...

```text
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up xfonts-encodings (1:1.0.5-0ubuntu2) ...
  Setting up fonts-ipafont-gothic (00303-21ubuntu1) ...
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up dbus-session-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up dbus-system-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up libcups2t64:amd64 (2.4.7-1.2ubuntu7.17) ...
  Setting up dbus-bin (1.14.10-4ubuntu4.2) ...
  Setting up fonts-unifont (1:15.1.01-1build1) ...
  Setting up dbus-daemon (1.14.10-4ubuntu4.2) ...
  Setting up xfonts-utils (1:7.7+6build3) ...
  Setting up dbus-user-session (1.14.10-4ubuntu4.2) ...
  Setting up dbus (1.14.10-4ubuntu4.2) ...
  A reboot is required to replace the running dbus-daemon.
  Please reboot the system when convenient.
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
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
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓   11 [mobile-360] › e2e/admin-attributes-import.spec.ts:549:3 › C3 attributes console › AT-43 a renamed key is refused and names the key to restore (2.0s)
  ✓    9 [mobile-360] › e2e/admin-locations.spec.ts:179:3 › L2a locations console › LT-2 roster: the seeded ET tree renders, an alias narrows the search, the level filter scopes, nothing overflows (6.3s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 17ms
[e2e:crawl] FCR-21 /$name as member: 8 read(s), 2 own, 8 load(s), 19320 ms
  ✓    5 [mobile-360] › e2e/failure-crawl-member-public.spec.ts:10:5 › FAILURE CRAWL — public pages, signed in (DEC-459 c) › FCR-21 /$name as member: loads clean and says every failed read (20.4s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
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
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
  ✓    1 [mobile-360] › e2e/ad-page.spec.ts:47:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-9 a live ad opens at its canonical address, server-rendered @webkit (3.2s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 11ms
  ✓    3 [mobile-360] › e2e/ad-page.spec.ts:110:3 › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-10 the short address and a wrong-words address are redirected to the canonical (902ms)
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
  ✓   12 [mobile-360] › e2e/i18n-sign-in-language.spec.ts:170:3 › D239 — the account's language at sign-in › D239-E5 sign-out keeps the current language (3.3s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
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
[e2e:pool] staff e2e-pool-slocal16a-001 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```
