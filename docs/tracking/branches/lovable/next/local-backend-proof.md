# Local backend proof (non-gating)

- Commit: `0d17c051912fd76fcbe1b7836333797de619939e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49538833839

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 639 | 101 | applied 677/677 | 67 | 0 | 0 | 21 | 88 |
| email | 214 | 76 | applied 677/677 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1071 | 90 | applied 677/677 | 90 | 0 | 0 | 24 | 114 |
| 1 | 782 | 64 | applied 677/677 | 273 | 0 | 0 | 75 | 348 |
| 2 | 685 | 76 | applied 677/677 | 145 | 0 | 0 | 85 | 230 |
| 3 | 667 | 65 | applied 677/677 | 119 | 0 | 0 | 31 | 150 |
| 4 | 787 | 82 | applied 677/677 | 110 | 0 | 0 | 24 | 134 |
| 5 | 668 | 67 | applied 677/677 | 170 | 0 | 0 | 0 | 170 |
| 6 | 891 | 100 | applied 677/677 | 129 | 0 | 0 | 23 | 152 |
| 7 | 693 | 75 | applied 677/677 | 245 | 0 | 0 | 10 | 255 |
| 8 | 880 | 99 | applied 677/677 | 130 | 0 | 0 | 0 | 130 |
| 9 | 759 | 75 | applied 677/677 | 172 | 0 | 0 | 54 | 226 |
| 10 | 907 | 101 | applied 677/677 | 200 | 0 | 0 | 38 | 238 |
| 11 | 697 | 76 | applied 677/677 | 244 | 0 | 0 | 4 | 248 |
| 12 | 706 | 79 | applied 677/677 | 229 | 0 | 0 | 15 | 244 |
| 13 | 844 | 92 | applied 677/677 | 239 | 0 | 0 | 3 | 242 |
| 14 | 858 | 103 | applied 677/677 | 145 | 0 | 0 | 9 | 154 |
| 15 | 689 | 76 | applied 677/677 | 130 | 0 | 0 | 10 | 140 |
| 16 | 783 | 80 | applied 677/677 | 186 | 0 | 0 | 24 | 210 |
| repeat | 1056 | 78 | applied 677/677 | 18 | 0 | 0 | 18 | 36 |
| TOTAL | — | — | — | 3047 | 0 | 0 | 468 | 3515 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1071 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat cost: weights from run 49529676546 (2026-12-15), docs/tracking/branches/cursor/stage3-a1/lane-weights.json at evidence 7841f8916 (run 49529676546; 0 of 48 files unread); mean 51.0 s a repeated test, 458.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 2 on both projects; 100 tests selected, 9 repeated; budget 1044 s at 51.0 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 1 of 11; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 9, webkit 12, 1 7, 2 9, 3 7, 4 11, 5 8, 6 14, 7 9, 8 14, 9 9, 10 14, 11 9, 12 9, 13 13, 14 15, 15 9, 16 10, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49529676546 (2026-12-15), docs/tracking/branches/cursor/stage3-a1/lane-weights.json at evidence 7841f8916 (run 49529676546; 0 of 48 files unread); mean 1042 s, largest 1044 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1044 s; planned/test seconds: 1 1043/609, 2 1042/505, 3 1043/499, 4 1041/590, 5 1041/497, 6 1044/668, 7 1041/495, 8 1043/657, 9 1041/566, 10 1042/686, 11 1042/515, 12 1041/520, 13 1043/641, 14 1043/616, 15 1042/496, 16 1042/572
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49538833839-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49538833839-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49538833839-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 49538833839-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49538833839-local-2
  - 3: [e2e:teardown] deleted 69 user(s) owned by process 49538833839-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 49538833839-local-4
  - 5: [e2e:teardown] deleted 59 user(s) owned by process 49538833839-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 49538833839-local-6
  - 7: [e2e:teardown] deleted 29 user(s) owned by process 49538833839-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 49538833839-local-8
  - 9: [e2e:teardown] deleted 49 user(s) owned by process 49538833839-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 49538833839-local-10
  - 11: [e2e:teardown] deleted 15 user(s) owned by process 49538833839-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 49538833839-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 49538833839-local-13
  - 14: [e2e:teardown] deleted 33 user(s) owned by process 49538833839-local-14
  - 15: [e2e:teardown] deleted 35 user(s) owned by process 49538833839-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 49538833839-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 49538833839-local-repeat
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
RLS on 123 of 123 public tables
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
