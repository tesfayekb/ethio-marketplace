# Local backend proof (non-gating)

- Commit: `93bac2b6c253daed79001d14c5c6bd388fd511fd`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48325468738

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 662 | 89 | applied 648/648 | 49 | 0 | 0 | 17 | 66 |
| email | 215 | 77 | applied 648/648 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1122 | 98 | applied 648/648 | 90 | 0 | 0 | 24 | 114 |
| 1 | 756 | 74 | applied 648/648 | 283 | 0 | 0 | 73 | 356 |
| 2 | 889 | 95 | applied 648/648 | 145 | 0 | 0 | 13 | 158 |
| 3 | 738 | 75 | applied 648/648 | 183 | 0 | 0 | 5 | 188 |
| 4 | 692 | 74 | applied 648/648 | 187 | 0 | 0 | 19 | 206 |
| 5 | 707 | 73 | applied 648/648 | 72 | 0 | 0 | 40 | 112 |
| 6 | 744 | 76 | applied 648/648 | 167 | 0 | 0 | 5 | 172 |
| 7 | 735 | 74 | applied 648/648 | 187 | 0 | 0 | 39 | 226 |
| 8 | 681 | 66 | applied 648/648 | 199 | 0 | 0 | 63 | 262 |
| 9 | 675 | 74 | applied 648/648 | 220 | 0 | 0 | 62 | 282 |
| 10 | 824 | 84 | applied 648/648 | 129 | 0 | 0 | 7 | 136 |
| 11 | 672 | 75 | applied 648/648 | 160 | 0 | 0 | 2 | 162 |
| 12 | 843 | 99 | applied 648/648 | 133 | 0 | 0 | 6 | 139 |
| 13 | 677 | 72 | applied 648/648 | 137 | 0 | 0 | 9 | 146 |
| 14 | 831 | 96 | applied 648/648 | 166 | 0 | 0 | 2 | 168 |
| 15 | 881 | 97 | applied 648/648 | 249 | 0 | 0 | 13 | 262 |
| 16 | 696 | 74 | applied 648/648 | 194 | 0 | 0 | 40 | 234 |
| repeat | 974 | 83 | applied 648/648 | 92 | 0 | 0 | 16 | 108 |
| TOTAL | — | — | — | 3048 | 0 | 0 | 455 | 3503 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1122 s
- Repeat lane (DEC-283): Not repeated: e2e/phone-frame.spec.ts (13 tests); Not repeated: e2e/user-guides.spec.ts (8 tests); Repeat by id: e2e/user-guides.spec.ts — UG-1, UG-9 (2 of 10 tests, the ids on lines this push changed); Repeat cost: weights from run 48289059556 (2026-12-09), docs/tracking/branches/cursor/c1/lane-weights.json at evidence 71708ef85 (run 48289059556; 0 of 32 files unread); mean 18.5 s a repeated test, 500.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 48 tests selected, 27 repeated; budget 1011 s at 18.5 s a test; directly changed: 4 of 5 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 10, webkit 13, 1 9, 2 13, 3 9, 4 9, 5 8, 6 9, 7 8, 8 7, 9 9, 10 11, 11 8, 12 14, 13 8, 14 13, 15 13, 16 9, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48289059556 (2026-12-09), docs/tracking/branches/cursor/c1/lane-weights.json at evidence 71708ef85 (run 48289059556; 0 of 32 files unread); mean 1010 s, largest 1011 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 1011 s; planned/test seconds: 1 1009/557, 2 1009/665, 3 1009/539, 4 1010/503, 5 1009/515, 6 1010/531, 7 1009/557, 8 1009/508, 9 1010/480, 10 1010/586, 11 1011/477, 12 1011/619, 13 1009/500, 14 1009/604, 15 1011/657, 16 1010/499
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48325468738-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48325468738-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48325468738-local-webkit
  - 1: [e2e:teardown] deleted 15 user(s) owned by process 48325468738-local-1
  - 2: [e2e:teardown] deleted 25 user(s) owned by process 48325468738-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 48325468738-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 48325468738-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 48325468738-local-5
  - 6: [e2e:teardown] deleted 23 user(s) owned by process 48325468738-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 48325468738-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 48325468738-local-8
  - 9: [e2e:teardown] deleted 77 user(s) owned by process 48325468738-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 48325468738-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 48325468738-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 48325468738-local-12
  - 13: [e2e:teardown] deleted 35 user(s) owned by process 48325468738-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 48325468738-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 48325468738-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 48325468738-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 48325468738-local-repeat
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
RLS on 109 of 109 public tables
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
