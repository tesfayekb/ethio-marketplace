# Local backend proof (non-gating)

- Commit: `29923021de8ed92f8a847f80ef9dfbc2911a09f2`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46576666797

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 464 | 68 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 234 | 87 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 973 | 75 | applied 580/580 | 90 | 0 | 0 | 24 | 114 |
| 1 | 511 | 88 | applied 580/580 | 50 | 0 | 0 | 38 | 88 |
| 2 | 758 | 70 | applied 580/580 | 233 | 0 | 0 | 73 | 306 |
| 3 | 640 | 70 | applied 580/580 | 143 | 0 | 0 | 7 | 150 |
| 4 | 777 | 67 | applied 580/580 | 82 | 0 | 0 | 27 | 109 |
| 5 | 695 | 67 | applied 580/580 | 175 | 0 | 0 | 59 | 234 |
| 6 | 592 | 66 | applied 580/580 | 188 | 0 | 0 | 0 | 188 |
| 7 | 766 | 90 | applied 580/580 | 158 | 0 | 0 | 28 | 186 |
| 8 | 702 | 69 | applied 580/580 | 138 | 0 | 0 | 18 | 156 |
| 9 | 620 | 69 | applied 580/580 | 233 | 0 | 0 | 3 | 236 |
| 10 | 660 | 70 | applied 580/580 | 150 | 0 | 0 | 14 | 164 |
| 11 | 628 | 67 | applied 580/580 | 189 | 0 | 0 | 41 | 230 |
| 12 | 624 | 68 | applied 580/580 | 162 | 0 | 0 | 0 | 162 |
| 13 | 684 | 71 | applied 580/580 | 160 | 0 | 0 | 4 | 164 |
| 14 | 701 | 67 | applied 580/580 | 227 | 0 | 0 | 61 | 288 |
| 15 | 782 | 82 | applied 580/580 | 176 | 0 | 0 | 4 | 180 |
| 16 | 671 | 67 | applied 580/580 | 171 | 0 | 0 | 5 | 176 |
| repeat | 1108 | 89 | applied 580/580 | 159 | 0 | 0 | 93 | 252 |
| TOTAL | — | — | — | 2931 | 0 | 0 | 516 | 3447 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1108 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46570057010 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 98741a850 (run 46570057010; 0 of 17 files unread); mean 6.9 s a repeated test, 249.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 3 on both projects; 36 tests selected, 36 repeated; budget 951 s at 6.9 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 6 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 12, webkit 9, 1 12, 2 8, 3 7, 4 7, 5 7, 6 7, 7 12, 8 7, 9 7, 10 7, 11 7, 12 7, 13 8, 14 7, 15 10, 16 7, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46570057010 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 98741a850 (run 46570057010; 0 of 17 files unread); mean 950 s, largest 951 s (+0 %); alone: none; unweighed (median 45 s): app-worker.spec.ts, failure-crawl-admin-legal.spec.ts, failure-crawl-admin-system.spec.ts; repeat budget 951 s; planned/test seconds: 1 951/306, 2 951/578, 3 951/451, 4 950/584, 5 951/512, 6 950/413, 7 950/560, 8 951/535, 9 950/457, 10 950/487, 11 951/453, 12 951/448, 13 951/494, 14 951/501, 15 951/573, 16 950/484
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46576666797-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46576666797-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46576666797-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46576666797-local-1
  - 2: [e2e:teardown] deleted 51 user(s) owned by process 46576666797-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46576666797-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 46576666797-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46576666797-local-5
  - 6: [e2e:teardown] deleted 23 user(s) owned by process 46576666797-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46576666797-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46576666797-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 46576666797-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46576666797-local-10
  - 11: [e2e:teardown] deleted 13 user(s) owned by process 46576666797-local-11
  - 12: [e2e:teardown] deleted 33 user(s) owned by process 46576666797-local-12
  - 13: [e2e:teardown] deleted 19 user(s) owned by process 46576666797-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46576666797-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46576666797-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 46576666797-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46576666797-local-repeat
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
