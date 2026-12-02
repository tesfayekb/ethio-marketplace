# Local backend proof (non-gating)

- Commit: `05d24416f621340b6fd4b3cf1723723cfa1f427f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46836596989

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 525 | 75 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 249 | 69 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1102 | 90 | applied 589/589 | 89 | 0 | 1 | 24 | 114 |
| 1 | 738 | 69 | applied 589/589 | 235 | 0 | 0 | 107 | 342 |
| 2 | 775 | 66 | applied 589/589 | 129 | 0 | 0 | 23 | 152 |
| 3 | 681 | 67 | applied 589/589 | 98 | 0 | 0 | 10 | 108 |
| 4 | 755 | 68 | applied 589/589 | 101 | 0 | 0 | 13 | 114 |
| 5 | 708 | 72 | applied 589/589 | 188 | 0 | 0 | 57 | 245 |
| 6 | 607 | 69 | applied 589/589 | 193 | 0 | 0 | 9 | 202 |
| 7 | 800 | 69 | applied 589/589 | 143 | 0 | 0 | 15 | 158 |
| 8 | 786 | 89 | applied 589/589 | 142 | 0 | 0 | 30 | 172 |
| 9 | 600 | 67 | applied 589/589 | 215 | 0 | 0 | 5 | 220 |
| 10 | 667 | 67 | applied 589/589 | 100 | 0 | 0 | 0 | 100 |
| 11 | 778 | 88 | applied 589/589 | 147 | 0 | 0 | 5 | 152 |
| 12 | 634 | 60 | applied 589/589 | 176 | 0 | 0 | 20 | 196 |
| 13 | 669 | 71 | applied 589/589 | 168 | 0 | 0 | 12 | 180 |
| 14 | 622 | 69 | applied 589/589 | 166 | 0 | 0 | 60 | 226 |
| 15 | 781 | 71 | applied 589/589 | 251 | 0 | 0 | 15 | 266 |
| 16 | 572 | 68 | applied 589/589 | 191 | 0 | 0 | 1 | 192 |
| repeat | 944 | 69 | applied 589/589 | 162 | 0 | 0 | 2 | 164 |
| TOTAL | — | — | — | 2941 | 0 | 1 | 425 | 3367 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1102 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-library.spec.ts (18 tests); Repeat by id: e2e/admin-attributes-library.spec.ts — AT-2, AT-3, AT-4 (3 of 21 tests, the ids on lines this push changed); Repeat cost: weights from run 46815419191 (2026-12-02), docs/tracking/branches/cursor/bundle-c11/lane-weights.json at evidence 357b67552 (run 46815419191; 0 of 22 files unread); mean 11.3 s a repeated test, 463.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.6 s; Repeat: each 2 on both projects; 59 tests selected, 41 repeated; budget 938 s at 11.3 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 12, 1 7, 2 7, 3 7, 4 8, 5 9, 6 7, 7 7, 8 12, 9 7, 10 7, 11 12, 12 6, 13 8, 14 7, 15 9, 16 7, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46815419191 (2026-12-02), docs/tracking/branches/cursor/bundle-c11/lane-weights.json at evidence 357b67552 (run 46815419191; 0 of 22 files unread); mean 938 s, largest 938 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 938 s; planned/test seconds: 1 937/501, 2 937/466, 3 938/523, 4 937/509, 5 938/507, 6 938/447, 7 938/453, 8 938/563, 9 937/433, 10 938/506, 11 938/573, 12 938/478, 13 938/493, 14 937/462, 15 937/593, 16 938/414
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46836596989-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46836596989-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46836596989-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 46836596989-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 46836596989-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 46836596989-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46836596989-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 46836596989-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 46836596989-local-6
  - 7: [e2e:teardown] deleted 11 user(s) owned by process 46836596989-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 46836596989-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 46836596989-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 46836596989-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 46836596989-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 46836596989-local-12
  - 13: [e2e:teardown] deleted 47 user(s) owned by process 46836596989-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46836596989-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46836596989-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 46836596989-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46836596989-local-repeat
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

## Lane webkit
- sage-tiers.spec.ts / Sage tiers at 1440, light / STG-1 each tier's card reads its tokens, flag and ribbon (1440, light) / webkit-1280 — Error: page.goto: WebKit encountered an internal error

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
