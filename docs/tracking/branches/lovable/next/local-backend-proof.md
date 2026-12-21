# Local backend proof (non-gating)

- Commit: `f2705ae949bc7676eb76842724a80cbea639efad`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50758551354

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 552 | 77 | applied 704/704 | 67 | 0 | 0 | 21 | 88 |
| email | 243 | 95 | applied 704/704 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1100 | 95 | applied 704/704 | 90 | 0 | 0 | 24 | 114 |
| 1 | 747 | 97 | applied 704/704 | 263 | 0 | 0 | 77 | 340 |
| 2 | 822 | 90 | applied 704/704 | 127 | 0 | 0 | 19 | 146 |
| 3 | 895 | 104 | applied 704/704 | 167 | 0 | 0 | 25 | 192 |
| 4 | 710 | 81 | applied 704/704 | 133 | 0 | 0 | 29 | 162 |
| 5 | 750 | 79 | applied 704/704 | 180 | 0 | 0 | 1 | 181 |
| 6 | 693 | 73 | applied 704/704 | 188 | 0 | 0 | 2 | 190 |
| 7 | 753 | 83 | applied 704/704 | 164 | 0 | 0 | 52 | 216 |
| 8 | 822 | 94 | applied 704/704 | 132 | 0 | 0 | 22 | 154 |
| 9 | 677 | 66 | applied 704/704 | 182 | 0 | 0 | 2 | 184 |
| 10 | 850 | 93 | applied 704/704 | 227 | 0 | 0 | 13 | 240 |
| 11 | 730 | 79 | applied 704/704 | 239 | 0 | 0 | 3 | 242 |
| 12 | 972 | 103 | applied 704/704 | 192 | 0 | 0 | 18 | 210 |
| 13 | 883 | 93 | applied 704/704 | 159 | 0 | 0 | 1 | 160 |
| 14 | 885 | 103 | applied 704/704 | 218 | 0 | 0 | 74 | 292 |
| 15 | 802 | 82 | applied 704/704 | 189 | 0 | 0 | 51 | 240 |
| 16 | 726 | 78 | applied 704/704 | 192 | 0 | 0 | 22 | 214 |
| repeat | 931 | 71 | applied 704/704 | 98 | 0 | 0 | 6 | 104 |
| TOTAL | — | — | — | 3213 | 0 | 0 | 462 | 3675 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1100 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat by id: e2e/failure-crawl-member-account.spec.ts — FCR-100 (1 of 10 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-listings.spec.ts — FCR-101 (1 of 8 tests, the ids on lines this push changed); Repeat cost: weights from run 50753573693 (2026-12-21), docs/tracking/branches/lovable/next/lane-weights.json at evidence d7d9c38b9 (run 50753573693; 0 of 57 files unread); mean 20.1 s a repeated test, 522.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 105 tests selected, 26 repeated; budget 1064 s at 20.1 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 3 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 13, webkit 13, 1 14, 2 12, 3 15, 4 10, 5 10, 6 9, 7 11, 8 13, 9 8, 10 13, 11 10, 12 15, 13 13, 14 15, 15 11, 16 9, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50753573693 (2026-12-21), docs/tracking/branches/lovable/next/lane-weights.json at evidence d7d9c38b9 (run 50753573693; 0 of 57 files unread); mean 1062 s, largest 1064 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1064 s; planned/test seconds: 1 1062/535, 2 1063/604, 3 1062/660, 4 1063/531, 5 1062/553, 6 1062/502, 7 1062/556, 8 1062/610, 9 1064/512, 10 1061/634, 11 1062/543, 12 1061/754, 13 1064/632, 14 1062/664, 15 1064/610, 16 1062/537
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50758551354-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50758551354-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50758551354-local-webkit
  - 1: [e2e:teardown] deleted 31 user(s) owned by process 50758551354-local-1
  - 2: [e2e:teardown] deleted 55 user(s) owned by process 50758551354-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 50758551354-local-3
  - 4: [e2e:teardown] deleted 51 user(s) owned by process 50758551354-local-4
  - 5: [e2e:teardown] deleted 27 user(s) owned by process 50758551354-local-5
  - 6: [e2e:teardown] deleted 15 user(s) owned by process 50758551354-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 50758551354-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 50758551354-local-8
  - 9: [e2e:teardown] deleted 27 user(s) owned by process 50758551354-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 50758551354-local-10
  - 11: [e2e:teardown] deleted 85 user(s) owned by process 50758551354-local-11
  - 12: [e2e:teardown] deleted 57 user(s) owned by process 50758551354-local-12
  - 13: [e2e:teardown] deleted 39 user(s) owned by process 50758551354-local-13
  - 14: [e2e:teardown] deleted 47 user(s) owned by process 50758551354-local-14
  - 15: [e2e:teardown] deleted 35 user(s) owned by process 50758551354-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 50758551354-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 50758551354-local-repeat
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
RLS on 136 of 136 public tables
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
