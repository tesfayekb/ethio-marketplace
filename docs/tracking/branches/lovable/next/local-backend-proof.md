# Local backend proof (non-gating)

- Commit: `aa5fc71358d58dba518e43d39b5ebc19ab01817c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52076810621

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 109 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| email | not run | 88 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| webkit | not run | 103 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 1 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 2 | not run | 95 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 90 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 91 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 97 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 114 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 93 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 92 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 101 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 94 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 99 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 92 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 84 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| repeat | no evidence (job did not finish) | — | — | — | — | — | — | — |
| TOTAL | — | — | — | 0 | 0 | 0 | 0 | 0 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: none 0 s
- Repeat lane (DEC-283): no evidence
- Database session samples during each start (INC-944): smoke 16, email 12, webkit 15, 2 13, 3 12, 4 13, 5 13, 6 17, 7 13, 8 13, 9 14, 10 13, 11 14, 12 12, 13 11, 14 not run, 15 not run, 16 not run
- Lane plan (DEC-375 b): 16 lanes over 170 files, weights from run 52053827586 (2026-12-27), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence 42ff9145f (run 52053827586; 0 of 68 files unread); mean 1198 s, largest 1200 s (+0 %); alone: none; unweighed (median 34 s): none; repeat budget 1200 s; planned/test seconds: 1 ?/?, 2 1198/not run, 3 1199/not run, 4 1199/not run, 5 ?/not run, 6 ?/not run, 7 1198/not run, 8 ?/not run, 9 ?/not run, 10 1198/not run, 11 ?/not run, 12 1200/not run, 13 1198/not run, 14 ?/not run, 15 ?/not run, 16 ?/not run
- Teardown:
  - smoke: not found
  - email: not found
  - webkit: not found
  - 1: no evidence
  - 2: not found
  - 3: not found
  - 4: not found
  - 5: not found
  - 6: not found
  - 7: not found
  - 8: not found
  - 9: not found
  - 10: not found
  - 11: not found
  - 12: not found
  - 13: not found
  - 14: not found
  - 15: not found
  - 16: not found
  - repeat: no evidence
- Working copy:
- skipped 20260922120000: never applied on hosted (INC-266); 20260922121913 restates it
- patched 20260830091427 (10d1e2493220 -> ec49d56298cd): the service_role proof checks each table by oid
- patched 20260830091455 (ad9ad9937fb4 -> b84ca0b721a1): the service_role census checks each table by oid
- patched 20260924084437 (e04f82beab8f -> 29f7e1b761d4): PROOF 5 reports the size instead of refusing
- patched 20261029073342 (3dd11fa31551 -> 4287abad5fa3): CL-3's ahead check reads the clock just before the call (INC-1028, DEC-316)
- fixture 00000000000001: hosted defaults: no browser-role default grants; the platform's RLS event trigger (needed by 20260911223744 and by every table created without its own ENABLE ROW LEVEL SECURITY)
- fixture 20260809010129: four accounts: the bootstrap account by its landed e-mail and id, and three plain ones ([e-mail]); the auth server's text columns '' (INC-808)
- fixture 20260917112955: the currencies of ET, US, GB, DE, KE and CA (ISO 4217), which no migration sets
- fixture 20260921092129: a 'voltage' definition with the three digit-led values the proof names
- fixture 20260927045939: home country ET for the three plain accounts
- fixture 20260929201600: the sub-city Bole under Addis Ababa
- Parity:
RLS on 188 of 188 public tables
Default grants in public: postgres | f | {postgres=X/postgres}; postgres | r | {postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}; postgres | S | {postgres=rwU/postgres,service_role=rwU/postgres}; supabase_admin | f | {postgres=X/supabase_admin,anon=X/supabase_admin,authenticated=X/supabase_admin,service_role=X/supabase_admin}; supabase_admin | r | {postgres=arwdDxtm/supabase_admin,anon=arwdDxtm/supabase_admin,authenticated=arwdDxtm/supabase_admin,service_role=arwdDxtm/supabase_admin}; supabase_admin | S | {postgres=rwU/supabase_admin,anon=rwU/supabase_admin,authenticated=rwU/supabase_admin,service_role=rwU/supabase_admin}
- Status:
certutil: present
Status variables: ANON_KEY, API_URL, DB_URL, GRAPHQL_URL, INBUCKET_URL, JWT_SECRET, MAILPIT_URL, PUBLISHABLE_KEY, REST_URL, S3_PROTOCOL_ACCESS_KEY_ID, S3_PROTOCOL_ACCESS_KEY_SECRET, S3_PROTOCOL_REGION, SECRET_KEY, SERVICE_ROLE_KEY, STORAGE_S3_URL
Keys used: ANON_KEY, SERVICE_ROLE_KEY
API: https://127.0.0.1:31321 (per-run certificate authority)
Database container: supabase_db_ethio-ci-local
pg_cron: available 1.6.4; cron.launch_active_jobs settings: 1
Restored (cron.launch_active_jobs, autovacuum, scheduler sessions): on on 1
lane seed: screening-gates.sql applied
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane smoke
- Step failure:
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
- No JSON results; smoke skipped

## Lane email
- Step failure:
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
- No JSON results; smoke skipped

## Lane webkit
- Step failure:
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
- No JSON results; smoke skipped

## Lane 2
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 3
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 4
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 5
- Step failure:
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 6
- Step failure:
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
- No JSON results; smoke skipped

## Lane 7
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 8
- Step failure:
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
- No JSON results; smoke skipped

## Lane 9
- Step failure:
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
- No JSON results; smoke skipped

## Lane 10
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 11
- Step failure:
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 12
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 13
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 14
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 15
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 16
- Step failure:
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 16
## Migration/start failure
Last migration line: Applying migration 20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql...
Cause:
```text
no ERROR/SQLSTATE line in the log
```
Server record (DEC-340): not captured (the apply did not begin)
Statement:
```text
no statement echo in the log
```
Last 20 lines:
```text
Applying migration 20261208140100_8c4e7d21-6a3b-4f95-b1d8-2e5a9f0c3b62.sql...
Applying migration 20261208140200_5d7a2c91-3e68-4b0f-a4c5-9f1b8e6d2a73.sql...
Applying migration 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql...
Applying migration 20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql...
Applying migration 20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql...
Applying migration 20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql...
Applying migration 20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql...
Applying migration 20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql...
Applying migration 20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql...
Applying migration 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql...
Applying migration 20261209174000_f3f8167d-7eb6-4227-89be-bcc4b24991c5.sql...
Applying migration 20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql...
Applying migration 20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql...
Applying migration 20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql...
Applying migration 20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql...
Applying migration 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql...
Applying migration 20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql...
Applying migration 20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql...
Applying migration 20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql...
Applying migration 20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql...
```

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
