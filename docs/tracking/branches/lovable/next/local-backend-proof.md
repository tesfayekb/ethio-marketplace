# Local backend proof (non-gating)

- Commit: `ea7000b099fe544178f62fc734c3be55c88ec6e0`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52295276082

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 652 | 111 | applied 793/793 | 67 | 0 | 0 | 21 | 88 |
| email | 224 | 88 | applied 793/793 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1056 | 116 | applied 793/793 | 92 | 0 | 0 | 24 | 116 |
| 1 | 882 | 98 | applied 793/793 | 125 | 0 | 0 | 19 | 144 |
| 2 | 921 | 103 | applied 793/793 | 176 | 0 | 0 | 12 | 188 |
| 3 | 967 | 114 | applied 793/793 | 363 | 0 | 0 | 71 | 434 |
| 4 | 908 | 121 | applied 793/793 | 83 | 0 | 0 | 15 | 98 |
| 5 | 874 | 117 | applied 793/793 | 190 | 0 | 0 | 58 | 248 |
| 6 | 914 | 118 | applied 793/793 | 206 | 0 | 0 | 20 | 226 |
| 7 | 1057 | 133 | applied 793/793 | 260 | 0 | 0 | 52 | 312 |
| 8 | 1026 | 126 | applied 793/793 | 223 | 0 | 1 | 8 | 232 |
| 9 | 793 | 85 | applied 793/793 | 265 | 0 | 0 | 29 | 294 |
| 10 | 778 | 100 | applied 793/793 | 187 | 0 | 0 | 63 | 250 |
| 11 | 958 | 128 | applied 793/793 | 159 | 0 | 0 | 27 | 186 |
| 12 | 803 | 83 | applied 793/793 | 257 | 0 | 0 | 1 | 258 |
| 13 | 787 | 99 | applied 793/793 | 237 | 0 | 0 | 1 | 238 |
| 14 | 773 | 82 | applied 793/793 | 148 | 0 | 0 | 19 | 167 |
| 15 | 927 | 115 | applied 793/793 | 187 | 0 | 0 | 19 | 206 |
| 16 | 804 | 101 | applied 793/793 | 161 | 0 | 0 | 17 | 178 |
| repeat | 357 | 84 | applied 793/793 | 48 | 0 | 0 | 0 | 48 |
| TOTAL | — | — | — | 3440 | 0 | 1 | 476 | 3917 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 7 1057 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52284200928 (2026-12-28), docs/tracking/branches/cursor/wider-market-core/lane-weights.json at evidence a1ecce161 (run 52284200928; 0 of 72 files unread); mean 7.1 s a repeated test, 28.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.7 s; Repeat: each 6 on both projects; 4 tests selected, 4 repeated; budget 1150 s at 7.1 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 16, email 12, webkit 17, 1 13, 2 15, 3 17, 4 18, 5 17, 6 18, 7 20, 8 19, 9 11, 10 14, 11 20, 12 11, 13 14, 14 11, 15 17, 16 14, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52284200928 (2026-12-28), docs/tracking/branches/cursor/wider-market-core/lane-weights.json at evidence a1ecce161 (run 52284200928; 0 of 72 files unread); mean 1149 s, largest 1150 s (+0 %); alone: none; unweighed (median 34 s): none; repeat budget 1150 s; planned/test seconds: 1 1150/672, 2 1149/681, 3 1148/682, 4 1150/657, 5 1149/629, 6 1149/670, 7 1150/793, 8 1148/779, 9 1150/596, 10 1148/566, 11 1150/711, 12 1149/617, 13 1150/580, 14 1148/589, 15 1149/687, 16 1149/599
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52295276082-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52295276082-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52295276082-local-webkit
  - 1: [e2e:teardown] deleted 39 user(s) owned by process 52295276082-local-1
  - 2: [e2e:teardown] deleted 45 user(s) owned by process 52295276082-local-2
  - 3: [e2e:teardown] deleted 69 user(s) owned by process 52295276082-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 52295276082-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 52295276082-local-5
  - 6: [e2e:teardown] deleted 27 user(s) owned by process 52295276082-local-6
  - 7: [e2e:teardown] deleted 77 user(s) owned by process 52295276082-local-7
  - 8: [e2e:teardown] deleted 79 user(s) owned by process 52295276082-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 52295276082-local-9
  - 10: [e2e:teardown] deleted 83 user(s) owned by process 52295276082-local-10
  - 11: [e2e:teardown] deleted 21 user(s) owned by process 52295276082-local-11
  - 12: [e2e:teardown] deleted 55 user(s) owned by process 52295276082-local-12
  - 13: [e2e:teardown] deleted 93 user(s) owned by process 52295276082-local-13
  - 14: [e2e:teardown] deleted 25 user(s) owned by process 52295276082-local-14
  - 15: [e2e:teardown] deleted 11 user(s) owned by process 52295276082-local-15
  - 16: [e2e:teardown] deleted 89 user(s) owned by process 52295276082-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52295276082-local-repeat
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
RLS on 198 of 198 public tables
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

## Lane 8
- post-wizard-finder.spec.ts / POSTING WIZARD — the category finder (W7) / PW-85 an option label, an alias and an Amharic alias each find the leaf, and the choice prefills the option / desktop-1280 — Error: [e2e:a2c] rebuilding the finder index failed: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
