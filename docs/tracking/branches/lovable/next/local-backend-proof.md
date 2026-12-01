# Local backend proof (non-gating)

- Commit: `5807c31d9aad984f2faa53e689e0488c2468c3b3`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46654235145

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 494 | 74 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 227 | 66 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 935 | 67 | applied 580/580 | 90 | 0 | 0 | 24 | 114 |
| 1 | 684 | 70 | applied 580/580 | 244 | 0 | 0 | 116 | 360 |
| 2 | 574 | 66 | applied 580/580 | 161 | 0 | 0 | 3 | 164 |
| 3 | not run | 65 | applied 580/580 | 0 | 0 | 0 | 0 | 0 |
| 4 | 775 | 89 | applied 580/580 | 84 | 0 | 0 | 74 | 158 |
| 5 | 776 | 89 | applied 580/580 | 131 | 0 | 0 | 13 | 144 |
| 6 | 858 | 91 | applied 580/580 | 144 | 0 | 0 | 10 | 154 |
| 7 | 812 | 87 | applied 580/580 | 160 | 0 | 0 | 14 | 174 |
| 8 | 825 | 87 | applied 580/580 | 183 | 0 | 0 | 47 | 230 |
| 9 | 671 | 68 | applied 580/580 | 168 | 0 | 0 | 22 | 190 |
| 10 | 804 | 86 | applied 580/580 | 165 | 0 | 0 | 13 | 178 |
| 11 | 686 | 68 | applied 580/580 | 200 | 0 | 0 | 26 | 226 |
| 12 | 681 | 68 | applied 580/580 | 183 | 0 | 0 | 4 | 187 |
| 13 | 863 | 57 | applied 580/580 | 150 | 0 | 0 | 14 | 164 |
| 14 | 820 | 88 | applied 580/580 | 198 | 0 | 0 | 4 | 202 |
| 15 | 775 | 87 | applied 580/580 | 158 | 0 | 0 | 4 | 162 |
| 16 | 670 | 69 | applied 580/580 | 197 | 0 | 0 | 1 | 198 |
| repeat | 1222 | 89 | applied 580/580 | 168 | 0 | 0 | 0 | 168 |
| TOTAL | — | — | — | 2831 | 0 | 0 | 406 | 3237 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1222 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-categories-home.spec.ts (2 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-countries.spec.ts (8 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/category-image-routes.spec.ts (3 tests); Not repeated: e2e/category-nav.spec.ts (4 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Repeat by id: e2e/admin-categories-home.spec.ts — CT-39, CT-41, CT-45 (3 of 5 tests, the ids on lines this push changed); Repeat by id: e2e/admin-countries.spec.ts — CO-4, CO-7 (2 of 10 tests, the ids on lines this push changed); Repeat by id: e2e/category-image-routes.spec.ts — CI-2, CI-4b, STAFF-E3 (3 of 6 tests, the ids on lines this push changed); Repeat by id: e2e/category-nav.spec.ts — C-5 (1 of 5 tests, the ids on lines this push changed); Repeat cost: weights from run 46640409983 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 635e978f9 (run 46640409983; 0 of 21 files unread); mean 11.1 s a repeated test, 464.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 138 tests selected, 42 repeated; budget 930 s at 11.1 s a test; directly changed: 7 of 13 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 7, 1 7, 2 7, 3 7, 4 12, 5 12, 6 12, 7 12, 8 12, 9 7, 10 11, 11 7, 12 7, 13 6, 14 12, 15 12, 16 7, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46640409983 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 635e978f9 (run 46640409983; 0 of 21 files unread); mean 929 s, largest 930 s (+0 %); alone: none; unweighed (median 45 s): none; repeat budget 930 s; planned/test seconds: 1 928/468, 2 929/403, 3 ?/not run, 4 928/547, 5 930/551, 6 930/626, 7 929/600, 8 929/602, 9 929/469, 10 930/595, 11 929/513, 12 928/489, 13 929/422, 14 929/580, 15 929/557, 16 928/493
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46654235145-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46654235145-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-1
  - 2: [e2e:teardown] deleted 23 user(s) owned by process 46654235145-local-2
  - 3: not found
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46654235145-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46654235145-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 46654235145-local-11
  - 12: [e2e:teardown] deleted 9 user(s) owned by process 46654235145-local-12
  - 13: [e2e:teardown] deleted 47 user(s) owned by process 46654235145-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 46654235145-local-14
  - 15: [e2e:teardown] deleted 19 user(s) owned by process 46654235145-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 46654235145-local-16
  - repeat: [e2e:teardown] deleted 38 user(s) owned by process 46654235145-local-repeat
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

## Lane 3
- Step failure:
Step install-chromium-s-system-libraries: outcome failure
  2 upgraded, 9 newly installed, 0 to remove and 61 not upgraded.
  Need to get 16.6 MB/21.5 MB of archives.
  After this operation, 79.6 MB of additional disk space will be used.
  Get:1 file:/etc/apt/apt-mirrors.txt Mirrorlist [51 B]
  Get:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1 [3513 kB]
  Ign:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1
  Get:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
  Ign:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2
  Get:4 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-wqy-zenhei all 0.9.45-8 [7472 kB]
  Get:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1 [3513 kB]
  Err:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1
    Connection timed out [IP: 52.154.174.208 80]
  Get:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
  Fetched 11.4 MB in 3min 5s (61.6 kB/s)
  E: Failed to fetch http://azure.archive.ubuntu.com/ubuntu/pool/universe/f/fonts-ipafont/fonts-ipafont-gothic_00303-21ubuntu1_all.deb  Connection timed out [IP: 52.154.174.208 80]
  E: Unable to fetch some archives, maybe run apt-get update or try with --fix-missing?
  Failed to install browser dependencies
  Error: Installation process exited with code: 100
  ::error title=ci-mirror::the install failed at apt's fetch stage twice (exit 1; hosts: azure.archive.ubuntu.com) — final
  ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh chromium failed with exit 1 on try 1 of 1
- No JSON results; smoke skipped

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
