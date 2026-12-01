# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46624114832
- Commit: `faf029f8d74bea83beef099cdabbca413534f2bf`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d44e9bd3b524… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-12-01T10:15:44.418Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): none
- Sources without results: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11 (INFRA: load-backend-images), shard 12, shard 13, shard 14, shard 15, shard 16
- Infrastructure: 1 lane(s) died before any test at load-backend-images — (step load-backend-images kept no output)
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (0 of 19 results files read, 0 of 19 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: webkit, shard 1, shard 2, shard 3, shard 5, shard 6, shard 7, shard 9, shard 10, shard 15, shard 16. The start log's error lines, redacted, from `webkit` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20260921092804_c1519e92-72ab-411b-af1b-b2666b54136c.sql...
no ERROR/SQLSTATE line in the log
Server record (DEC-340): not captured (the apply did not begin)
```

## Server errors — census (DEC-083, non-gating)

Logs read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

`smoke`, `email`, `webkit`, `shard 1`, `shard 2`, `shard 3`, `shard 4`, `shard 5`, `shard 6`, `shard 7`, `shard 8`, `shard 9`, `shard 10`, `shard 11`, `shard 12`, `shard 13`, `shard 14`, `shard 15`, `shard 16`: log unavailable.

## Accessibility (DEC-084, gating)

Logs read: none · unavailable: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

`smoke`, `email`, `webkit`, `shard 1`, `shard 2`, `shard 3`, `shard 4`, `shard 5`, `shard 6`, `shard 7`, `shard 8`, `shard 9`, `shard 10`, `shard 11`, `shard 12`, `shard 13`, `shard 14`, `shard 15`, `shard 16`: log unavailable.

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

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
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
  dist/server/_libs/lucide-react.mjs                              121.08 kB │ gzip:  23.47 kB
  dist/server/_ssr/location-data-DAh5SvYC.mjs                     125.59 kB │ gzip:  39.09 kB
  dist/server/_ssr/admin.monetisation-BvpEkmmR.mjs                126.48 kB │ gzip:  27.21 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-BeHeuV5d.mjs                  140.05 kB │ gzip:  31.93 kB
  dist/server/_ssr/en-admin-DFzPOOJQ.mjs                          142.20 kB │ gzip:  32.19 kB
  dist/server/index.mjs                                           148.74 kB │ gzip:  29.79 kB
  dist/server/_libs/zod.mjs                                       185.47 kB │ gzip:  40.81 kB
  dist/server/_ssr/am-admin-CEu3cWPl.mjs                          187.74 kB │ gzip:  39.21 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-Cz-9DUpe.mjs                            509.64 kB │ gzip: 131.82 kB
  dist/server/_ssr/router-B9yQ7g_d.mjs                            538.15 kB │ gzip: 155.16 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  
  ✓ built in 1.11s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
```

```text
(no log tail was uploaded for this source)
```

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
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

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `build` (outcome cancelled) — [success] [nitro] You can preview this build using `npx vite preview`

```text
Step build: outcome cancelled
  dist/server/_libs/@supabase/storage-js+[...].mjs                119.48 kB │ gzip:  22.33 kB
  dist/server/_libs/lucide-react.mjs                              121.08 kB │ gzip:  23.47 kB
  dist/server/_ssr/location-data-DAh5SvYC.mjs                     125.59 kB │ gzip:  39.09 kB
  dist/server/_ssr/admin.monetisation-BvpEkmmR.mjs                126.48 kB │ gzip:  27.21 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-BeHeuV5d.mjs                  140.05 kB │ gzip:  31.93 kB
  dist/server/_ssr/en-admin-DFzPOOJQ.mjs                          142.20 kB │ gzip:  32.19 kB
  dist/server/index.mjs                                           148.74 kB │ gzip:  29.79 kB
  dist/server/_libs/zod.mjs                                       185.47 kB │ gzip:  40.81 kB
  dist/server/_ssr/am-admin-CEu3cWPl.mjs                          187.74 kB │ gzip:  39.21 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-Cz-9DUpe.mjs                            509.64 kB │ gzip: 131.82 kB
  dist/server/_ssr/router-B9yQ7g_d.mjs                            538.15 kB │ gzip: 155.16 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  
  ✓ built in 1.07s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
```

```text
(no log tail was uploaded for this source)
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

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

```text
(no log tail was uploaded for this source)
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 11: no results file

shard 11: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `load-backend-images`; re-run the failed jobs, never a code finding
- Failed step: `load-backend-images` (outcome cancelled) — (step load-backend-images kept no output)

```text
Step load-backend-images: outcome cancelled
  
```

```text
(no log tail was uploaded for this source)
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `build` (outcome cancelled) — [success] [nitro] You can preview this build using `npx vite preview`

```text
Step build: outcome cancelled
  dist/server/_libs/@supabase/storage-js+[...].mjs                119.48 kB │ gzip:  22.33 kB
  dist/server/_libs/lucide-react.mjs                              121.08 kB │ gzip:  23.47 kB
  dist/server/_ssr/location-data-DAh5SvYC.mjs                     125.59 kB │ gzip:  39.09 kB
  dist/server/_ssr/admin.monetisation-BvpEkmmR.mjs                126.48 kB │ gzip:  27.21 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-BeHeuV5d.mjs                  140.05 kB │ gzip:  31.93 kB
  dist/server/_ssr/en-admin-DFzPOOJQ.mjs                          142.20 kB │ gzip:  32.19 kB
  dist/server/index.mjs                                           148.74 kB │ gzip:  29.79 kB
  dist/server/_libs/zod.mjs                                       185.47 kB │ gzip:  40.81 kB
  dist/server/_ssr/am-admin-CEu3cWPl.mjs                          187.74 kB │ gzip:  39.21 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-Cz-9DUpe.mjs                            509.64 kB │ gzip: 131.82 kB
  dist/server/_ssr/router-B9yQ7g_d.mjs                            538.15 kB │ gzip: 155.16 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  
  ✓ built in 915ms
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
```

```text
(no log tail was uploaded for this source)
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

```text
(no log tail was uploaded for this source)
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `build` (outcome cancelled) — [success] [nitro] You can preview this build using `npx vite preview`

```text
Step build: outcome cancelled
  dist/server/_libs/@supabase/storage-js+[...].mjs                119.48 kB │ gzip:  22.33 kB
  dist/server/_libs/lucide-react.mjs                              121.08 kB │ gzip:  23.47 kB
  dist/server/_ssr/location-data-DAh5SvYC.mjs                     125.59 kB │ gzip:  39.09 kB
  dist/server/_ssr/admin.monetisation-BvpEkmmR.mjs                126.48 kB │ gzip:  27.21 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-BeHeuV5d.mjs                  140.05 kB │ gzip:  31.93 kB
  dist/server/_ssr/en-admin-DFzPOOJQ.mjs                          142.20 kB │ gzip:  32.19 kB
  dist/server/index.mjs                                           148.74 kB │ gzip:  29.80 kB
  dist/server/_libs/zod.mjs                                       185.47 kB │ gzip:  40.81 kB
  dist/server/_ssr/am-admin-CEu3cWPl.mjs                          187.74 kB │ gzip:  39.21 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-Cz-9DUpe.mjs                            509.64 kB │ gzip: 131.82 kB
  dist/server/_ssr/router-B9yQ7g_d.mjs                            538.15 kB │ gzip: 155.16 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  
  ✓ built in 995ms
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
```

```text
(no log tail was uploaded for this source)
```

## shard 15: no results file

shard 15: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked JWT]

```text
Step backend: outcome cancelled
  ::add-mask::[masked JWT]
  ::add-mask::[masked JWT]
```

```text
(no log tail was uploaded for this source)
```
