# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52076810621
- Commit: `aa5fc71358d58dba518e43d39b5ebc19ab01817c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-6a87e5ccc9f0… (0 read)
- Repeat: selection not written
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-27T07:51:15.607Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): none
- Sources without results: smoke, email, webkit (INFRA: install-chromium-s-system-libraries), shard 1, shard 2, shard 3, shard 4, shard 5, shard 6 (INFRA: install-chromium-s-system-libraries), shard 7, shard 8 (INFRA: install-chromium-s-system-libraries), shard 9 (INFRA: install-chromium-s-system-libraries), shard 10, shard 11, shard 12, shard 13, shard 14 (INFRA: load-backend-images), shard 15 (INFRA: load-backend-images), shard 16
- Infrastructure: 6 lane(s) died before any test at install-chromium-s-system-libraries, load-backend-images — Unpacking libgfortran5:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 7 of 19 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 16. The start log's error lines, redacted, from `shard 16` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql...
no ERROR/SQLSTATE line in the log
Server record (DEC-340): not captured (the apply did not begin)
```

## Server errors — census (DEC-083, non-gating)

Logs read: shard 2, shard 3, shard 4, shard 7, shard 10, shard 12, shard 13 · unavailable: smoke, email, webkit, shard 1, shard 5, shard 6, shard 8, shard 9, shard 11, shard 14, shard 15, shard 16

`smoke`, `email`, `webkit`, `shard 1`, `shard 5`, `shard 6`, `shard 8`, `shard 9`, `shard 11`, `shard 14`, `shard 15`, `shard 16`: log unavailable.

## Accessibility (DEC-084)

Logs read: shard 2, shard 3, shard 4, shard 7, shard 10, shard 12, shard 13 · unavailable: smoke, email, webkit, shard 1, shard 5, shard 6, shard 8, shard 9, shard 11, shard 14, shard 15, shard 16

`smoke`, `email`, `webkit`, `shard 1`, `shard 5`, `shard 6`, `shard 8`, `shard 9`, `shard 11`, `shard 14`, `shard 15`, `shard 16`: log unavailable.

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

- Failed step: `build` (outcome cancelled) — [success] [nitro] You can preview this build using `npx vite preview`

```text
Step build: outcome cancelled
  dist/server/_libs/@supabase/storage-js+[...].mjs                119.48 kB │ gzip:  22.33 kB
  dist/server/_tanstack-start-manifest_v-BGEmsZ9B.mjs             121.40 kB │ gzip:  11.81 kB
  dist/server/_libs/lucide-react.mjs                              133.98 kB │ gzip:  25.23 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-B1FZc8cQ.mjs                  139.82 kB │ gzip:  31.98 kB
  dist/server/_ssr/admin.monetisation-elFCm-L3.mjs                144.57 kB │ gzip:  30.80 kB
  dist/server/_libs/zod.mjs                                       188.91 kB │ gzip:  41.52 kB
  dist/server/index.mjs                                           207.01 kB │ gzip:  40.02 kB
  dist/server/_ssr/en-admin-Db5sytPT.mjs                          224.08 kB │ gzip:  49.88 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_ssr/am-admin-DVn8lBQz.mjs                          302.60 kB │ gzip:  61.09 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-CGJeYzl2.mjs                            515.38 kB │ gzip: 133.32 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  dist/server/_ssr/router-BFb2-1q-.mjs                            890.31 kB │ gzip: 256.55 kB
  
  ✓ built in 1.79s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
```

```text
(no log tail was uploaded for this source)
```

## email: no results file

email: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `build` (outcome cancelled) — [success] [nitro] You can preview this build using `npx vite preview`

```text
Step build: outcome cancelled
  dist/server/_libs/@supabase/storage-js+[...].mjs                119.48 kB │ gzip:  22.33 kB
  dist/server/_tanstack-start-manifest_v-BGEmsZ9B.mjs             121.40 kB │ gzip:  11.81 kB
  dist/server/_libs/lucide-react.mjs                              133.98 kB │ gzip:  25.23 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-B1FZc8cQ.mjs                  139.82 kB │ gzip:  31.98 kB
  dist/server/_ssr/admin.monetisation-elFCm-L3.mjs                144.57 kB │ gzip:  30.80 kB
  dist/server/_libs/zod.mjs                                       188.91 kB │ gzip:  41.52 kB
  dist/server/index.mjs                                           207.01 kB │ gzip:  39.98 kB
  dist/server/_ssr/en-admin-Db5sytPT.mjs                          224.08 kB │ gzip:  49.88 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_ssr/am-admin-DVn8lBQz.mjs                          302.60 kB │ gzip:  61.09 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-CGJeYzl2.mjs                            515.38 kB │ gzip: 133.32 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  dist/server/_ssr/router-BFb2-1q-.mjs                            890.31 kB │ gzip: 256.55 kB
  
  ✓ built in 1.29s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
```

```text
(no log tail was uploaded for this source)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome cancelled) — Unpacking libgfortran5:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...

```text
Step install-chromium-s-system-libraries: outcome cancelled
  Preparing to unpack .../06-liblsan0_14.2.0-4ubuntu2~24.04.2_amd64.deb ...
  Unpacking liblsan0:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
  Preparing to unpack .../07-libtsan2_14.2.0-4ubuntu2~24.04.2_amd64.deb ...
  Unpacking libtsan2:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
  Preparing to unpack .../08-libubsan1_14.2.0-4ubuntu2~24.04.2_amd64.deb ...
  Unpacking libubsan1:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
  Preparing to unpack .../09-libhwasan0_14.2.0-4ubuntu2~24.04.2_amd64.deb ...
  Unpacking libhwasan0:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
  Preparing to unpack .../10-libquadmath0_14.2.0-4ubuntu2~24.04.2_amd64.deb ...
  Unpacking libquadmath0:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
  Preparing to unpack .../11-gcc-14-base_14.2.0-4ubuntu2~24.04.2_amd64.deb ...
  Unpacking gcc-14-base:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
  Setting up gcc-14-base:amd64 (14.2.0-4ubuntu2~24.04.2) ...
  (Reading database ... 
(Reading database ... 5%
(Reading database ... 10%
(Reading database ... 15%
(Reading database ... 20%
(Reading database ... 25%
(Reading database ... 30%
(Reading database ... 35%
(Reading database ... 40%
(Reading database ... 45%
(Reading database ... 50%
(Reading database 
  Preparing to unpack .../libstdc++6_14.2.0-4ubuntu2~24.04.2_amd64.deb ...
  Unpacking libstdc++6:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
  Setting up libstdc++6:amd64 (14.2.0-4ubuntu2~24.04.2) ...
  (Reading database ... 
(Reading database ... 5%
(Reading database ... 10%
(Reading database ... 15%
(Reading database ... 20%
(Reading database ... 25%
(Reading database ... 30%
(Reading database ... 35%
(Reading database ... 40%
(Reading database ... 45%
(Reading database ... 50%
(Reading database 
  Preparing to unpack .../00-libgfortran5_14.2.0-4ubuntu2~24.04.2_amd64.deb ...
  Unpacking libgfortran5:amd64 (14.2.0-4ubuntu2~24.04.2) over (14.2.0-4ubuntu2~24.04.1) ...
```

```text
(no log tail was uploaded for this source)
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

```text
(no log tail was uploaded for this source)
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓    3 [mobile-360] › e2e/auth-reset.spec.ts:34:1 › R-2: the reset request answers identically for a real and an unknown address (1.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
```

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓    3 [mobile-360] › e2e/account-saved.spec.ts:97:3 › Account saved › SAVED-2 (AS-2) an empty saved list says so (2.0s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] staff e2e+52076810621-local-4-9095-3-kkwcuu minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 15ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 44ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 23ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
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

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome cancelled) — Setting up dbus-system-bus-common (1.14.10-4ubuntu4.2) ...

```text
Step install-chromium-s-system-libraries: outcome cancelled
  Unpacking xfonts-utils (1:7.7+6build3) ...
  Selecting previously unselected package xfonts-cyrillic.
  Preparing to unpack .../20-xfonts-cyrillic_1%3a1.0.5+nmu1_all.deb ...
  Unpacking xfonts-cyrillic (1:1.0.5+nmu1) ...
  Selecting previously unselected package xfonts-scalable.
  Preparing to unpack .../21-xfonts-scalable_1%3a1.0.3-1.3_all.deb ...
  Unpacking xfonts-scalable (1:1.0.3-1.3) ...
  Setting up libpango-1.0-0:amd64 (1.52.1+ds-1ubuntu0.24.04.1) ...
  Setting up fonts-wqy-zenhei (0.9.45-8) ...
  Setting up fonts-freefont-ttf (20211204+svn4273-2) ...
  Setting up libasound2-data (1.2.11-1ubuntu0.6) ...
  Setting up libasound2t64:amd64 (1.2.11-1ubuntu0.6) ...
  Setting up fonts-tlwg-loma-otf (1:0.7.3-1) ...
  Setting up libdbus-1-3:amd64 (1.14.10-4ubuntu4.2) ...
  Setting up xfonts-encodings (1:1.0.5-0ubuntu2) ...
  Setting up fonts-ipafont-gothic (00303-21ubuntu1) ...
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up dbus-session-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up libpangoft2-1.0-0:amd64 (1.52.1+ds-1ubuntu0.24.04.1) ...
  Setting up dbus-system-bus-common (1.14.10-4ubuntu4.2) ...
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
[e2e:setup] pooled factor [account id] status = verified (1 totp factor)
[e2e:setup] pooled super admin slot 1: [account id] ([e-mail], factor [account id])
[e2e:setup] identity pool size = 2 (E2E_WORKERS=2)
[e2e:setup] healed 0 stale EN rows (INC-175; probe complete; 4 ms)
[e2e:setup] maintenance skipped (owner: shard 1)
[e2e:setup] state written; setup complete

Running 180 tests using 2 workers
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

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

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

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

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
Running 186 tests using 2 workers

[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[e2e:pool] staff e2e-pool-slocal10b-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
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
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[e2e:pool] staff e2e-pool-slocal12b-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓    2 [mobile-360] › e2e/admin-screening.spec.ts:239:3 › ADMIN SCREENING › SC-1 the queue lists an ad waiting for review (3.6s)
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   17 [mobile-360] › e2e/admin-attributes-import.spec.ts:802:3 › C3 attributes console › AT-72 unit_am imports as the last column and a file without it leaves it alone (4.4s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `load-backend-images`; re-run the failed jobs, never a code finding
- Failed step: `load-backend-images` (outcome cancelled) — (step load-backend-images kept no output)

```text
Step load-backend-images: outcome cancelled
  
```

```text
(no log tail was uploaded for this source)
```

## shard 15: no results file

shard 15: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `load-backend-images`; re-run the failed jobs, never a code finding
- Failed step: `load-backend-images` (outcome cancelled) — (step load-backend-images kept no output)

```text
Step load-backend-images: outcome cancelled
  
```

```text
(no log tail was uploaded for this source)
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```
