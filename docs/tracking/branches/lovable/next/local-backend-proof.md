# Local backend proof (non-gating)

- Commit: `e7a75e935df07257ef79abcf49f8180f8d5e8ba6`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53245207094

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 110 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| email | not run | 119 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| webkit | not run | 142 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 143 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 138 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 141 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 91 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 108 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 111 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 111 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 138 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 132 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 85 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 148 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 107 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 142 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 132 | applied 838/838 | 0 | 0 | 0 | 0 | 0 |
| 16 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 0 | 0 | 0 | 0 | 0 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: none 0 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 16, email 18, webkit 22, 1 22, 2 21, 3 22, 4 12, 5 16, 6 not run, 7 16, 8 16, 9 22, 10 20, 11 11, 12 23, 13 16, 14 22, 15 20, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53239179225 (2027-01-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 0a624c35c (run 53239179225; 0 of 83 files unread); mean 1163 s, largest 1165 s (+0 %); alone: none; unweighed (median 35 s): none; repeat budget 1165 s; planned/test seconds: 1 ?/not run, 2 ?/not run, 3 ?/not run, 4 1164/not run, 5 1165/not run, 6 ?/not run, 7 ?/not run, 8 1162/not run, 9 ?/not run, 10 ?/not run, 11 1164/not run, 12 ?/not run, 13 ?/not run, 14 ?/not run, 15 ?/not run, 16 ?/?
- Teardown:
  - smoke: not found
  - email: not found
  - webkit: not found
  - 1: not found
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
  - 16: no evidence
  - repeat: not found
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
RLS on 202 of 202 public tables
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
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane email
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up libdbus-1-3:amd64 (1.14.10-4ubuntu4.2) ...
  Setting up xfonts-encodings (1:1.0.5-0ubuntu2) ...
  Setting up fonts-ipafont-gothic (00303-21ubuntu1) ...
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up dbus-session-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up libpangoft2-1.0-0:amd64 (1.52.1+ds-1ubuntu0.24.04.1) ...
  Setting up dbus-system-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up libcups2t64:amd64 (2.4.7-1.2ubuntu7.17) ...
  Setting up dbus-bin (1.14.10-4ubuntu4.2) ...
  Setting up libpangocairo-1.0-0:amd64 (1.52.1+ds-1ubuntu0.24.04.1) ...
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
- No JSON results; smoke skipped

## Lane webkit
- Step failure:
Step cache-playwright-browsers: outcome cancelled
  (no log kept by step cache-playwright-browsers)
- No JSON results; smoke skipped

## Lane 1
- Step failure:
Step cache-playwright-browsers: outcome cancelled
  (no log kept by step cache-playwright-browsers)
- No JSON results; smoke skipped

## Lane 2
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

## Lane 3
- Step failure:
Step cache-playwright-browsers: outcome cancelled
  (no log kept by step cache-playwright-browsers)
- No JSON results; smoke skipped

## Lane 4
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 5
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 6
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 7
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

## Lane 8
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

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
Step install-chromium-s-system-libraries: outcome cancelled
  Get:6 https://archive.ubuntu.com/ubuntu noble-updates/main amd64 Packages [1598 kB]
  Get:7 https://archive.ubuntu.com/ubuntu noble-updates/main Translation-en [336 kB]
  Get:8 https://archive.ubuntu.com/ubuntu noble-updates/universe amd64 Packages [1762 kB]
  Get:9 https://archive.ubuntu.com/ubuntu noble-updates/universe Translation-en [366 kB]
  Get:10 https://archive.ubuntu.com/ubuntu noble-updates/restricted amd64 Packages [2153 kB]
  Get:11 https://archive.ubuntu.com/ubuntu noble-updates/restricted Translation-en [488 kB]
  Get:12 https://archive.ubuntu.com/ubuntu noble-updates/multiverse amd64 Packages [50.9 kB]
  Get:13 https://archive.ubuntu.com/ubuntu noble-updates/multiverse Translation-en [15.2 kB]
  Get:14 https://archive.ubuntu.com/ubuntu noble-backports/main amd64 Packages [64.9 kB]
  Get:15 https://archive.ubuntu.com/ubuntu noble-backports/universe amd64 Packages [34.8 kB]
  Get:16 https://archive.ubuntu.com/ubuntu noble-security/main amd64 Packages [1350 kB]
  Get:17 https://archive.ubuntu.com/ubuntu noble-security/main Translation-en [265 kB]
  Get:18 https://archive.ubuntu.com/ubuntu noble-security/universe amd64 Packages [1300 kB]
  Get:19 https://archive.ubuntu.com/ubuntu noble-security/universe Translation-en [278 kB]
  Get:20 https://archive.ubuntu.com/ubuntu noble-security/restricted amd64 Packages [2043 kB]
  Get:21 https://archive.ubuntu.com/ubuntu noble-security/restricted Translation-en [467 kB]
  Get:22 https://archive.ubuntu.com/ubuntu noble-security/multiverse amd64 Packages [46.0 kB]
  Get:23 https://archive.ubuntu.com/ubuntu noble-security/multiverse Translation-en [13.3 kB]
  Fetched 13.0 MB in 5s (2801 kB/s)
  Reading package lists...
- No JSON results; smoke skipped

## Lane 11
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 12
- Step failure:
Step build: outcome cancelled
  dist/server/_tanstack-start-manifest_v--b5Ozz1O.mjs             134.25 kB │ gzip:  12.98 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_libs/lucide-react.mjs                              138.08 kB │ gzip:  25.90 kB
  dist/server/_ssr/admin.monetisation-DNv96it6.mjs                140.99 kB │ gzip:  29.72 kB
  dist/server/_ssr/admin.categories-D3rzVA2S.mjs                  142.35 kB │ gzip:  32.56 kB
  dist/server/_ssr/am-member-IQd-jmn8.mjs                         150.86 kB │ gzip:  33.73 kB
  dist/server/_libs/zod.mjs                                       188.92 kB │ gzip:  41.52 kB
  dist/server/index.mjs                                           228.12 kB │ gzip:  44.20 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_ssr/en-admin-Cm9tJj0b.mjs                          260.14 kB │ gzip:  58.20 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/am-admin-4LkxuVH-.mjs                          351.98 kB │ gzip:  71.43 kB
  dist/server/_ssr/wizard-DkPzhMZ9.mjs                            537.49 kB │ gzip: 139.12 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  dist/server/_ssr/router-YuH0l9du.mjs                            963.03 kB │ gzip: 278.82 kB
  
  ✓ built in 2.04s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
- No JSON results; smoke skipped

## Lane 13
- Step failure:
Step build: outcome cancelled
  dist/server/_tanstack-start-manifest_v--b5Ozz1O.mjs             134.25 kB │ gzip:  12.98 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_libs/lucide-react.mjs                              138.08 kB │ gzip:  25.90 kB
  dist/server/_ssr/admin.monetisation-DNv96it6.mjs                140.99 kB │ gzip:  29.72 kB
  dist/server/_ssr/admin.categories-D3rzVA2S.mjs                  142.35 kB │ gzip:  32.56 kB
  dist/server/_ssr/am-member-IQd-jmn8.mjs                         150.86 kB │ gzip:  33.73 kB
  dist/server/_libs/zod.mjs                                       188.92 kB │ gzip:  41.52 kB
  dist/server/index.mjs                                           228.12 kB │ gzip:  43.91 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_ssr/en-admin-Cm9tJj0b.mjs                          260.14 kB │ gzip:  58.20 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/am-admin-4LkxuVH-.mjs                          351.98 kB │ gzip:  71.43 kB
  dist/server/_ssr/wizard-DkPzhMZ9.mjs                            537.49 kB │ gzip: 139.12 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  dist/server/_ssr/router-YuH0l9du.mjs                            963.03 kB │ gzip: 278.82 kB
  
  ✓ built in 1.52s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
- No JSON results; smoke skipped

## Lane 14
- Step failure:
Step pw: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 15
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  Get:7 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-bin amd64 1.14.10-4ubuntu4.2 [39.3 kB]
  Get:8 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus amd64 1.14.10-4ubuntu4.2 [24.3 kB]
  Get:9 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libdbus-1-3 amd64 1.14.10-4ubuntu4.2 [211 kB]
  Get:10 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
  Get:11 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-tlwg-loma-otf all 1:0.7.3-1 [107 kB]
  Get:12 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-unifont all 1:15.1.01-1build1 [2993 kB]
  Get:13 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-wqy-zenhei all 0.9.45-8 [7472 kB]
  Get:14 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libasound2t64 amd64 1.2.11-1ubuntu0.6 [397 kB]
  Get:15 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libasound2-data all 1.2.11-1ubuntu0.6 [21.8 kB]
  Get:16 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libcups2t64 amd64 2.4.7-1.2ubuntu7.17 [275 kB]
  Get:17 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libpangocairo-1.0-0 amd64 1.52.1+ds-1ubuntu0.24.04.1 [28.8 kB]
  Get:18 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libpangoft2-1.0-0 amd64 1.52.1+ds-1ubuntu0.24.04.1 [42.6 kB]
  Get:19 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libpango-1.0-0 amd64 1.52.1+ds-1ubuntu0.24.04.1 [232 kB]
  Get:20 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 xfonts-encodings all 1:1.0.5-0ubuntu2 [578 kB]
  Get:21 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 xfonts-utils amd64 1:7.7+6build3 [94.4 kB]
  Get:22 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 xfonts-cyrillic all 1:1.0.5+nmu1 [384 kB]
  Get:23 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 xfonts-scalable all 1:1.0.3-1.3 [304 kB]
  Fetched 22.7 MB in 0s (69.2 MB/s)
  Selecting previously unselected package fonts-ipafont-gothic.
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
- No JSON results; smoke skipped

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
