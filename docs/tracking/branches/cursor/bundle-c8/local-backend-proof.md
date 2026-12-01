# Local backend proof (non-gating)

- Commit: `1fd73f1b8cea10033cb6ce1c815daf2ee3169b96`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46592045778

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 485 | 70 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 189 | 68 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 797 | 68 | applied 580/580 | 90 | 0 | 0 | 24 | 114 |
| 1 | 702 | 62 | applied 580/580 | 242 | 0 | 0 | 76 | 318 |
| 2 | 681 | 69 | applied 580/580 | 90 | 0 | 0 | 18 | 108 |
| 3 | 695 | 73 | applied 580/580 | 108 | 0 | 0 | 26 | 134 |
| 4 | 678 | 70 | applied 580/580 | 103 | 0 | 0 | 31 | 134 |
| 5 | 570 | 68 | applied 580/580 | 186 | 0 | 0 | 8 | 194 |
| 6 | 770 | 79 | applied 580/580 | 202 | 0 | 0 | 40 | 242 |
| 7 | 744 | 70 | applied 580/580 | 222 | 0 | 0 | 0 | 222 |
| 8 | 588 | 68 | applied 580/580 | 158 | 0 | 0 | 10 | 168 |
| 9 | 679 | 68 | applied 580/580 | 152 | 0 | 0 | 14 | 166 |
| 10 | 768 | 89 | applied 580/580 | 186 | 0 | 0 | 8 | 194 |
| 11 | 765 | 87 | applied 580/580 | 170 | 0 | 0 | 20 | 190 |
| 12 | 584 | 68 | applied 580/580 | 198 | 0 | 0 | 6 | 204 |
| 13 | 772 | 88 | applied 580/580 | 122 | 0 | 0 | 62 | 184 |
| 14 | 609 | 69 | applied 580/580 | 251 | 0 | 0 | 52 | 303 |
| 15 | 748 | 89 | applied 580/580 | 133 | 0 | 0 | 3 | 136 |
| 16 | 674 | 67 | applied 580/580 | 112 | 0 | 0 | 8 | 120 |
| repeat | 1126 | 77 | applied 580/580 | 198 | 0 | 0 | 154 | 352 |
| TOTAL | — | — | — | 2970 | 0 | 0 | 577 | 3547 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1126 s
- Repeat lane (DEC-283): Not repeated: e2e/shell.spec.ts (117 tests); Repeat cost: weights from run 46586282741 (2026-12-01), docs/tracking/lane-weights.json at evidence 226123c63 (run 46586282741; 0 of 18 files unread); mean 5.5 s a repeated test, 451.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.5 s; Repeat: each 2 on both projects; 199 tests selected, 82 repeated; budget 928 s at 5.5 s a test; directly changed: 6 of 7 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 6 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 7, webkit 7, 1 6, 2 7, 3 8, 4 8, 5 7, 6 10, 7 8, 8 7, 9 7, 10 12, 11 12, 12 7, 13 12, 14 7, 15 12, 16 7, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46586282741 (2026-12-01), docs/tracking/lane-weights.json at evidence 226123c63 (run 46586282741; 0 of 18 files unread); mean 927 s, largest 928 s (+0 %); alone: none; unweighed (median 50 s): none; repeat budget 928 s; planned/test seconds: 1 926/509, 2 927/520, 3 927/496, 4 927/494, 5 927/410, 6 927/567, 7 928/561, 8 928/418, 9 927/489, 10 928/548, 11 927/549, 12 928/418, 13 928/560, 14 926/454, 15 926/534, 16 927/486
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46592045778-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46592045778-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46592045778-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46592045778-local-1
  - 2: [e2e:teardown] deleted 9 user(s) owned by process 46592045778-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 46592045778-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 46592045778-local-4
  - 5: [e2e:teardown] deleted 9 user(s) owned by process 46592045778-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46592045778-local-6
  - 7: [e2e:teardown] deleted 11 user(s) owned by process 46592045778-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46592045778-local-8
  - 9: [e2e:teardown] deleted 25 user(s) owned by process 46592045778-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46592045778-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46592045778-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 46592045778-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46592045778-local-13
  - 14: [e2e:teardown] deleted 51 user(s) owned by process 46592045778-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 46592045778-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 46592045778-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46592045778-local-repeat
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
