# Local backend proof (non-gating)

- Commit: `e91445650b94a4e433cae030d72d72cd7a45dd4e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46659563683

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 69 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| email | 188 | 67 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 88 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 70 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 88 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 76 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 72 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 69 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 66 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 60 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 67 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 87 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 68 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 69 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 68 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 69 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 81 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 71 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 87 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | 68 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 188 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-categories-home.spec.ts (2 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-countries.spec.ts (8 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/category-image-routes.spec.ts (3 tests); Not repeated: e2e/category-nav.spec.ts (4 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Repeat by id: e2e/admin-categories-home.spec.ts — CT-39, CT-41, CT-45 (3 of 5 tests, the ids on lines this push changed); Repeat by id: e2e/admin-countries.spec.ts — CO-4, CO-7 (2 of 10 tests, the ids on lines this push changed); Repeat by id: e2e/category-image-routes.spec.ts — CI-2, CI-4b, STAFF-E3 (3 of 6 tests, the ids on lines this push changed); Repeat by id: e2e/category-nav.spec.ts — C-5 (1 of 5 tests, the ids on lines this push changed); Repeat cost: weights from run 46640409983 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 411cd8ec8 (run 46640409983; 0 of 21 files unread); mean 11.1 s a repeated test, 464.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 138 tests selected, 42 repeated; budget 930 s at 11.1 s a test; directly changed: 7 of 13 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 7, webkit 12, 1 8, 2 12, 3 9, 4 8, 5 7, 6 7, 7 7, 8 7, 9 11, 10 7, 11 7, 12 7, 13 7, 14 10, 15 8, 16 12, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46640409983 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 411cd8ec8 (run 46640409983; 0 of 21 files unread); mean 929 s, largest 930 s (+0 %); alone: none; unweighed (median 45 s): none; repeat budget 930 s; planned/test seconds: 1 ?/not run, 2 929/not run, 3 929/not run, 4 928/not run, 5 930/not run, 6 930/not run, 7 929/not run, 8 929/not run, 9 929/not run, 10 930/not run, 11 929/not run, 12 928/not run, 13 929/not run, 14 929/not run, 15 929/not run, 16 928/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46659563683-local-email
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
  - 16: not found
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
RLS on 96 of 96 public tables
Default grants in public: postgres | f | {postgres=X/postgres}; postgres | r | {postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}; postgres | S | {postgres=rwU/postgres,service_role=rwU/postgres}; supabase_admin | f | {postgres=X/supabase_admin,anon=X/supabase_admin,authenticated=X/supabase_admin,service_role=X/supabase_admin}; supabase_admin | r | {postgres=arwdDxtm/supabase_admin,anon=arwdDxtm/supabase_admin,authenticated=arwdDxtm/supabase_admin,service_role=arwdDxtm/supabase_admin}; supabase_admin | S | {postgres=rwU/supabase_admin,anon=rwU/supabase_admin,authenticated=rwU/supabase_admin,service_role=rwU/supabase_admin}
- Status:
certutil: present
Status variables: ANON_KEY, API_URL, DB_URL, GRAPHQL_URL, INBUCKET_URL, JWT_SECRET, MAILPIT_URL, PUBLISHABLE_KEY, REST_URL, S3_PROTOCOL_ACCESS_KEY_ID, S3_PROTOCOL_ACCESS_KEY_SECRET, S3_PROTOCOL_REGION, SECRET_KEY, SERVICE_ROLE_KEY, STORAGE_S3_URL
Keys used: ANON_KEY, SERVICE_ROLE_KEY
API: https://127.0.0.1:31321 (per-run certificate authority)
Database container: supabase_db_ethio-ci-local
pg_cron: available 1.6.4; cron.launch_active_jobs settings: 1
Restored (cron.launch_active_jobs, autovacuum, scheduler sessions): on on 1
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane smoke
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane webkit
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  Get:37 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 libtheora0 amd64 1.1.1+dfsg.1-16.1build3 [211 kB]
  Get:38 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 libtwolame0 amd64 0.4.0-2build3 [52.3 kB]
  Get:39 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 libvorbisenc2 amd64 1.3.7-1build3 [80.8 kB]
  Get:40 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libvpx9 amd64 1.14.0-1ubuntu2.3 [1143 kB]
  Get:41 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libx264-164 amd64 2:0.164.3108+git31e19f9-1 [604 kB]
  Get:42 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libx265-199 amd64 3.5-2build1 [1226 kB]
  Get:43 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libxvidcore4 amd64 2:1.3.7-1build1 [219 kB]
  Get:44 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libzvbi-common all 0.2.42-2 [42.4 kB]
  Get:45 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libzvbi0t64 amd64 0.2.42-2 [261 kB]
  Get:46 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libavcodec60 amd64 7:6.1.1-3ubuntu5 [5851 kB]
  Get:47 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libunibreak5 amd64 5.1-2build1 [25.0 kB]
  Get:48 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libass9 amd64 1:0.17.1-2build1 [104 kB]
  Get:49 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libudfread0 amd64 1.1.2-1build1 [19.0 kB]
  Get:50 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libbluray2 amd64 1:1.3.4-1build1 [159 kB]
  Get:51 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libchromaprint1 amd64 1.5.1-5 [30.5 kB]
  Get:52 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libgme0 amd64 0.6.3-7build1 [134 kB]
  Get:53 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libmpg123-0t64 amd64 1.32.5-1ubuntu1.1 [169 kB]
  Get:54 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libopenmpt0t64 amd64 0.7.3-1.1build3 [647 kB]
  Get:55 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libcjson1 amd64 1.7.17-1 [24.8 kB]
  Get:56 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 libmbedcrypto7t64 amd64 2.28.8-1 [209 kB]
- No JSON results; smoke skipped

## Lane 1
- Step failure:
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
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 6
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 7
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 8
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 9
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 10
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 11
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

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
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 15
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 16
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane repeat
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
