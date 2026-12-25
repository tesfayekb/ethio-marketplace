# Local backend proof (non-gating)

- Commit: `2726ce34a1d86fc6a3525c7126ce9a8506feb7aa`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51834774810

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 545 | 85 | applied 751/751 | 67 | 0 | 0 | 21 | 88 |
| email | 231 | 100 | applied 751/751 | 6 | 0 | 0 | 0 | 6 |
| webkit | 876 | 98 | applied 751/751 | 90 | 0 | 0 | 24 | 114 |
| 1 | 805 | 95 | applied 751/751 | 319 | 0 | 0 | 75 | 394 |
| 2 | 859 | 108 | applied 751/751 | 91 | 0 | 0 | 9 | 100 |
| 3 | 852 | 87 | applied 751/751 | 160 | 0 | 0 | 30 | 190 |
| 4 | 846 | 87 | applied 751/751 | 108 | 0 | 0 | 56 | 164 |
| 5 | 758 | 71 | applied 751/751 | 219 | 0 | 0 | 3 | 222 |
| 6 | 684 | 84 | applied 751/751 | 117 | 0 | 0 | 7 | 124 |
| 7 | 846 | 92 | applied 751/751 | 182 | 0 | 0 | 20 | 202 |
| 8 | 856 | 88 | applied 751/751 | 310 | 0 | 0 | 4 | 314 |
| 9 | 845 | 92 | applied 751/751 | 232 | 0 | 0 | 0 | 232 |
| 10 | 843 | 102 | applied 751/751 | 169 | 0 | 0 | 11 | 180 |
| 11 | 858 | 107 | applied 751/751 | 164 | 0 | 0 | 97 | 261 |
| 12 | 697 | 70 | applied 751/751 | 268 | 0 | 0 | 20 | 288 |
| 13 | 862 | 108 | applied 751/751 | 174 | 0 | 0 | 8 | 182 |
| 14 | 738 | 84 | applied 751/751 | 167 | 0 | 0 | 23 | 190 |
| 15 | 827 | 88 | applied 751/751 | 184 | 0 | 0 | 0 | 184 |
| 16 | 919 | 108 | applied 751/751 | 220 | 0 | 0 | 60 | 280 |
| repeat | 1133 | 86 | applied 751/751 | 122 | 0 | 0 | 6 | 128 |
| TOTAL | — | — | — | 3369 | 0 | 0 | 474 | 3843 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1133 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (10 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (17 tests); Repeat by id: e2e/failure-crawl-member-account.spec.ts — FCR-110 (1 of 11 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-public.spec.ts — FCR-109 (1 of 9 tests, the ids on lines this push changed); Repeat cost: weights from run 51825694115 (2026-12-25), docs/tracking/branches/cursor/s5-b/lane-weights.json at evidence 7824b271c (run 51825694115; 0 of 65 files unread); mean 16.5 s a repeated test, 526.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 2 on both projects; 121 tests selected, 32 repeated; budget 1078 s at 16.5 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 3 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 14, webkit 13, 1 12, 2 15, 3 12, 4 12, 5 9, 6 11, 7 12, 8 12, 9 12, 10 14, 11 15, 12 9, 13 16, 14 11, 15 12, 16 16, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 161 files, weights from run 51825694115 (2026-12-25), docs/tracking/branches/cursor/s5-b/lane-weights.json at evidence 7824b271c (run 51825694115; 0 of 65 files unread); mean 1076 s, largest 1078 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1078 s; planned/test seconds: 1 1078/592, 2 1076/622, 3 1076/654, 4 1077/642, 5 1077/580, 6 1076/502, 7 1076/622, 8 1077/639, 9 1075/625, 10 1075/616, 11 1076/627, 12 1077/523, 13 1077/634, 14 1078/539, 15 1077/622, 16 1076/694
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51834774810-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51834774810-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51834774810-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 51834774810-local-1
  - 2: [e2e:teardown] deleted 17 user(s) owned by process 51834774810-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 51834774810-local-3
  - 4: [e2e:teardown] deleted 29 user(s) owned by process 51834774810-local-4
  - 5: [e2e:teardown] deleted 131 user(s) owned by process 51834774810-local-5
  - 6: [e2e:teardown] deleted 47 user(s) owned by process 51834774810-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 51834774810-local-7
  - 8: [e2e:teardown] deleted 43 user(s) owned by process 51834774810-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 51834774810-local-9
  - 10: [e2e:teardown] deleted 73 user(s) owned by process 51834774810-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 51834774810-local-11
  - 12: [e2e:teardown] deleted 39 user(s) owned by process 51834774810-local-12
  - 13: [e2e:teardown] deleted 45 user(s) owned by process 51834774810-local-13
  - 14: [e2e:teardown] deleted 87 user(s) owned by process 51834774810-local-14
  - 15: [e2e:teardown] deleted 57 user(s) owned by process 51834774810-local-15
  - 16: [e2e:teardown] deleted 37 user(s) owned by process 51834774810-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51834774810-local-repeat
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
RLS on 168 of 168 public tables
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
