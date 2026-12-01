# Local backend proof (non-gating)

- Commit: `26014064e79d8c579f6008dd3cbe3170fd8e88e1`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46653089037

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 70 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| email | 246 | 88 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 67 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 58 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 79 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 87 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 91 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 73 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 75 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 68 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 88 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 67 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 68 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 61 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 69 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 69 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 59 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 68 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | 90 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 246 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-translations-console.spec.ts (19 tests); Not repeated: e2e/admin-users.spec.ts (13 tests); Repeat by id: e2e/admin-translations-console.spec.ts — TR-11, TR-12, TR-35, TR-16, TR-40 (5 of 24 tests, the ids on lines this push changed); Repeat by id: e2e/admin-users.spec.ts — AU-12 (1 of 14 tests, the ids on lines this push changed); Repeat cost: weights from run 46640409983 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 67c31c6da (run 46640409983; 0 of 21 files unread); mean 11.9 s a repeated test, 414.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 67 tests selected, 35 repeated; budget 930 s at 11.9 s a test; directly changed: 5 of 5 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 12, webkit 7, 1 6, 2 9, 3 12, 4 12, 5 9, 6 9, 7 7, 8 12, 9 7, 10 not run, 11 7, 12 7, 13 7, 14 7, 15 6, 16 8, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46640409983 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 67c31c6da (run 46640409983; 0 of 21 files unread); mean 929 s, largest 930 s (+0 %); alone: none; unweighed (median 45 s): none; repeat budget 930 s; planned/test seconds: 1 928/not run, 2 929/not run, 3 929/not run, 4 928/not run, 5 930/not run, 6 ?/not run, 7 929/not run, 8 929/not run, 9 929/not run, 10 ?/not run, 11 929/not run, 12 928/not run, 13 929/not run, 14 929/not run, 15 929/not run, 16 928/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46653089037-local-email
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
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 1
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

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
- No JSON results; smoke skipped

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
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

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
