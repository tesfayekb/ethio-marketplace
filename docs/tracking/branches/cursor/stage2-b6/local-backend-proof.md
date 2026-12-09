# Local backend proof (non-gating)

- Commit: `efe40773e5bc89fa2ea94a9bac892f49de83a455`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48410214900

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 556 | 75 | applied 654/654 | 49 | 0 | 0 | 17 | 66 |
| email | 228 | 89 | applied 654/654 | 6 | 0 | 0 | 0 | 6 |
| webkit | 796 | 74 | applied 654/654 | 90 | 0 | 0 | 24 | 114 |
| 1 | 728 | 72 | applied 654/654 | 239 | 0 | 0 | 79 | 318 |
| 2 | 983 | 98 | applied 654/654 | 140 | 0 | 0 | 17 | 157 |
| 3 | 768 | 88 | applied 654/654 | 105 | 0 | 0 | 33 | 138 |
| 4 | 659 | 64 | applied 654/654 | 78 | 0 | 0 | 6 | 84 |
| 5 | 732 | 76 | applied 654/654 | 94 | 0 | 0 | 62 | 156 |
| 6 | 644 | 75 | applied 654/654 | 261 | 0 | 0 | 1 | 262 |
| 7 | 699 | 74 | applied 654/654 | 201 | 0 | 0 | 1 | 202 |
| 8 | 665 | 69 | applied 654/654 | 181 | 0 | 0 | 51 | 232 |
| 9 | 754 | 79 | applied 654/654 | 214 | 0 | 0 | 10 | 224 |
| 10 | 813 | 97 | applied 654/654 | 161 | 0 | 0 | 7 | 168 |
| 11 | 870 | 91 | applied 654/654 | 216 | 0 | 0 | 4 | 220 |
| 12 | 753 | 78 | applied 654/654 | 161 | 0 | 0 | 29 | 190 |
| 13 | 680 | 75 | applied 654/654 | 191 | 0 | 0 | 67 | 258 |
| 14 | 732 | 74 | applied 654/654 | 180 | 0 | 0 | 10 | 190 |
| 15 | 659 | 62 | applied 654/654 | 203 | 0 | 0 | 17 | 220 |
| 16 | 744 | 78 | applied 654/654 | 194 | 0 | 0 | 4 | 198 |
| repeat | 1465 | 69 | applied 654/654 | 424 | 0 | 0 | 0 | 424 |
| TOTAL | — | — | — | 3388 | 0 | 0 | 439 | 3827 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1465 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/screening-judge.spec.ts (10 tests); Repeat cost: weights from run 48384835172 (2026-12-09), docs/tracking/branches/lovable/next/lane-weights.json at evidence 6e0d7a023 (run 48384835172; 0 of 33 files unread); mean 4.8 s a repeated test, 500.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 2 on both projects; 178 tests selected, 104 repeated; budget 1033 s at 4.8 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 5 of 8; Repeat in WebKit (DEC-371): 2 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 12, webkit 9, 1 8, 2 13, 3 12, 4 7, 5 9, 6 9, 7 8, 8 8, 9 10, 10 13, 11 12, 12 10, 13 9, 14 8, 15 7, 16 10, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48384835172 (2026-12-09), docs/tracking/branches/lovable/next/lane-weights.json at evidence 6e0d7a023 (run 48384835172; 0 of 33 files unread); mean 1031 s, largest 1033 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 1033 s; planned/test seconds: 1 1030/532, 2 1029/744, 3 1031/560, 4 1030/495, 5 1032/525, 6 1032/451, 7 1031/514, 8 1032/483, 9 1030/551, 10 1032/588, 11 1033/663, 12 1029/553, 13 1031/480, 14 1033/536, 15 1032/497, 16 1032/545
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48410214900-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48410214900-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48410214900-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 48410214900-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 48410214900-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 48410214900-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 48410214900-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 48410214900-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 48410214900-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 48410214900-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 48410214900-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 48410214900-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 48410214900-local-10
  - 11: [e2e:teardown] deleted 15 user(s) owned by process 48410214900-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 48410214900-local-12
  - 13: [e2e:teardown] deleted 69 user(s) owned by process 48410214900-local-13
  - 14: [e2e:teardown] deleted 69 user(s) owned by process 48410214900-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 48410214900-local-15
  - 16: [e2e:teardown] deleted 41 user(s) owned by process 48410214900-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 48410214900-local-repeat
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
