# Local backend proof (non-gating)

- Commit: `6b459c40496c3b2687254d6748389d869a54999c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47017133445

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 435 | 70 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 183 | 67 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1122 | 89 | applied 589/589 | 90 | 0 | 0 | 24 | 114 |
| 1 | 768 | 72 | applied 589/589 | 272 | 0 | 0 | 70 | 342 |
| 2 | 748 | 90 | applied 589/589 | 78 | 0 | 0 | 14 | 92 |
| 3 | 777 | 83 | applied 589/589 | 153 | 0 | 0 | 65 | 218 |
| 4 | 655 | 68 | applied 589/589 | 183 | 0 | 0 | 11 | 194 |
| 5 | 622 | 69 | applied 589/589 | 170 | 0 | 0 | 0 | 170 |
| 6 | 660 | 70 | applied 589/589 | 217 | 0 | 0 | 5 | 222 |
| 7 | 598 | 68 | applied 589/589 | 122 | 0 | 0 | 10 | 132 |
| 8 | 717 | 84 | applied 589/589 | 138 | 0 | 0 | 6 | 144 |
| 9 | 701 | 62 | applied 589/589 | 176 | 0 | 0 | 66 | 242 |
| 10 | 667 | 68 | applied 589/589 | 160 | 0 | 0 | 10 | 170 |
| 11 | 809 | 89 | applied 589/589 | 104 | 0 | 0 | 11 | 115 |
| 12 | 751 | 72 | applied 589/589 | 190 | 0 | 0 | 6 | 196 |
| 13 | 758 | 88 | applied 589/589 | 119 | 0 | 0 | 7 | 126 |
| 14 | 629 | 70 | applied 589/589 | 185 | 0 | 0 | 61 | 246 |
| 15 | 733 | 73 | applied 589/589 | 194 | 0 | 0 | 36 | 230 |
| 16 | 607 | 68 | applied 589/589 | 182 | 0 | 0 | 4 | 186 |
| repeat | 695 | 66 | applied 589/589 | 80 | 0 | 0 | 0 | 80 |
| TOTAL | — | — | — | 2860 | 0 | 0 | 423 | 3283 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1122 s
- Repeat lane (DEC-283): Repeat cost: weights from run 47009892199 (2026-12-03), docs/tracking/branches/lovable/next/lane-weights.json at evidence 224516303 (run 47009892199; 0 of 23 files unread); mean 15.7 s a repeated test, 313.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 2 on both projects; 20 tests selected, 20 repeated; budget 921 s at 15.7 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 7, webkit 12, 1 9, 2 12, 3 10, 4 8, 5 8, 6 7, 7 7, 8 11, 9 7, 10 7, 11 12, 12 9, 13 12, 14 8, 15 9, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 47009892199 (2026-12-03), docs/tracking/branches/lovable/next/lane-weights.json at evidence 224516303 (run 47009892199; 0 of 23 files unread); mean 920 s, largest 921 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 921 s; planned/test seconds: 1 921/578, 2 920/534, 3 920/551, 4 920/490, 5 920/425, 6 920/459, 7 920/426, 8 920/512, 9 921/527, 10 921/501, 11 920/581, 12 920/544, 13 920/549, 14 921/454, 15 921/539, 16 920/416
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47017133445-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47017133445-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 47017133445-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 47017133445-local-6
  - 7: [e2e:teardown] deleted 25 user(s) owned by process 47017133445-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 47017133445-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 47017133445-local-10
  - 11: [e2e:teardown] deleted 17 user(s) owned by process 47017133445-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-13
  - 14: [e2e:teardown] deleted 47 user(s) owned by process 47017133445-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 47017133445-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 47017133445-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47017133445-local-repeat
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
