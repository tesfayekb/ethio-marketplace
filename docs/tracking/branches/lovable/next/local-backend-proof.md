# Local backend proof (non-gating)

- Commit: `286d88fd51d7486cd52e3c6b7409543a604ed86f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47342355277

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 535 | 76 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 203 | 67 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1027 | 76 | applied 589/589 | 90 | 0 | 0 | 24 | 114 |
| 1 | 747 | 68 | applied 589/589 | 281 | 0 | 0 | 75 | 356 |
| 2 | 705 | 63 | applied 589/589 | 71 | 0 | 0 | 25 | 96 |
| 3 | 806 | 73 | applied 589/589 | 124 | 0 | 0 | 18 | 142 |
| 4 | 796 | 87 | applied 589/589 | 122 | 0 | 0 | 12 | 134 |
| 5 | 596 | 69 | applied 589/589 | 118 | 0 | 0 | 54 | 172 |
| 6 | 668 | 69 | applied 589/589 | 275 | 0 | 0 | 47 | 322 |
| 7 | 627 | 68 | applied 589/589 | 165 | 0 | 0 | 5 | 170 |
| 8 | 820 | 90 | applied 589/589 | 156 | 0 | 0 | 15 | 171 |
| 9 | 728 | 87 | applied 589/589 | 136 | 0 | 0 | 10 | 146 |
| 10 | 759 | 75 | applied 589/589 | 165 | 0 | 0 | 3 | 168 |
| 11 | 660 | 67 | applied 589/589 | 134 | 0 | 0 | 2 | 136 |
| 12 | 637 | 69 | applied 589/589 | 135 | 0 | 0 | 5 | 140 |
| 13 | 607 | 69 | applied 589/589 | 234 | 0 | 0 | 78 | 312 |
| 14 | 716 | 69 | applied 589/589 | 206 | 0 | 0 | 0 | 206 |
| 15 | 696 | 70 | applied 589/589 | 131 | 0 | 0 | 25 | 156 |
| 16 | 653 | 70 | applied 589/589 | 190 | 0 | 0 | 8 | 198 |
| repeat | 1110 | 76 | applied 589/589 | 140 | 0 | 0 | 4 | 144 |
| TOTAL | — | — | — | 2920 | 0 | 0 | 427 | 3347 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1110 s
- Repeat lane (DEC-283): Repeat cost: weights from run 47334718102 (2026-12-04), docs/tracking/branches/lovable/next/lane-weights.json at evidence 42237b9a4 (run 47334718102; 0 of 25 files unread); mean 12.0 s a repeated test, 215.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 4 on both projects; 18 tests selected, 18 repeated; budget 956 s at 12.0 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 4 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 9, 1 7, 2 7, 3 9, 4 12, 5 7, 6 7, 7 7, 8 12, 9 12, 10 9, 11 7, 12 8, 13 7, 14 8, 15 7, 16 7, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 47334718102 (2026-12-04), docs/tracking/branches/lovable/next/lane-weights.json at evidence 42237b9a4 (run 47334718102; 0 of 25 files unread); mean 954 s, largest 956 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 956 s; planned/test seconds: 1 956/560, 2 954/531, 3 953/574, 4 955/593, 5 955/425, 6 955/463, 7 953/438, 8 953/597, 9 954/522, 10 953/547, 11 953/484, 12 954/448, 13 954/399, 14 953/529, 15 956/502, 16 953/478
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47342355277-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47342355277-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47342355277-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47342355277-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47342355277-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47342355277-local-3
  - 4: [e2e:teardown] deleted 21 user(s) owned by process 47342355277-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 47342355277-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 47342355277-local-6
  - 7: [e2e:teardown] deleted 47 user(s) owned by process 47342355277-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 47342355277-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 47342355277-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 47342355277-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 47342355277-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 47342355277-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47342355277-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 47342355277-local-14
  - 15: [e2e:teardown] deleted 37 user(s) owned by process 47342355277-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 47342355277-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47342355277-local-repeat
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
