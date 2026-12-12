# Local backend proof (non-gating)

- Commit: `9fea6a5fcd0fea24a31a363418e544d7fb4f2118`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48960813298

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 623 | 81 | applied 672/672 | 73 | 0 | 0 | 17 | 90 |
| email | 209 | 74 | applied 672/672 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1181 | 100 | applied 672/672 | 90 | 0 | 0 | 24 | 114 |
| 1 | 927 | 88 | applied 672/672 | 116 | 0 | 0 | 36 | 152 |
| 2 | 881 | 104 | applied 672/672 | 211 | 0 | 0 | 89 | 300 |
| 3 | 690 | 65 | applied 672/672 | 134 | 0 | 0 | 54 | 188 |
| 4 | 692 | 76 | applied 672/672 | 163 | 0 | 0 | 57 | 220 |
| 5 | 686 | 76 | applied 672/672 | 159 | 0 | 0 | 3 | 162 |
| 6 | 668 | 66 | applied 672/672 | 212 | 0 | 0 | 22 | 234 |
| 7 | 741 | 73 | applied 672/672 | 129 | 0 | 0 | 5 | 134 |
| 8 | 764 | 94 | applied 672/672 | 145 | 0 | 0 | 71 | 216 |
| 9 | 831 | 99 | applied 672/672 | 206 | 0 | 0 | 0 | 206 |
| 10 | 629 | 77 | applied 672/672 | 235 | 0 | 0 | 17 | 252 |
| 11 | 892 | 98 | applied 672/672 | 214 | 0 | 0 | 4 | 218 |
| 12 | 786 | 99 | applied 672/672 | 127 | 0 | 0 | 17 | 144 |
| 13 | 823 | 89 | applied 672/672 | 205 | 0 | 0 | 3 | 208 |
| 14 | 760 | 85 | applied 672/672 | 207 | 0 | 0 | 11 | 218 |
| 15 | 861 | 89 | applied 672/672 | 163 | 0 | 0 | 11 | 174 |
| 16 | 819 | 84 | applied 672/672 | 228 | 0 | 0 | 1 | 229 |
| repeat | 349 | 78 | applied 672/672 | 120 | 0 | 0 | 0 | 120 |
| TOTAL | — | — | — | 3143 | 0 | 0 | 442 | 3585 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1181 s
- Repeat lane (DEC-283): Repeat cost: weights from run 48918649720 (2026-12-12), docs/tracking/branches/lovable/next/lane-weights.json at evidence a0768ca66 (run 48918649720; 0 of 39 files unread); mean 6.7 s a repeated test, 67.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 20 test-project measures at the weights' median 3.4 s (e2e/notifications-core.spec.ts); Repeat: each 6 on both projects; 10 tests selected, 10 repeated; budget 1050 s at 6.7 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 10, email 9, webkit 14, 1 12, 2 15, 3 7, 4 9, 5 9, 6 8, 7 9, 8 13, 9 14, 10 9, 11 14, 12 14, 13 12, 14 11, 15 12, 16 11, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 142 files, weights from run 48918649720 (2026-12-12), docs/tracking/branches/lovable/next/lane-weights.json at evidence a0768ca66 (run 48918649720; 0 of 39 files unread); mean 1048 s, largest 1050 s (+0 %); alone: none; unweighed (median 51 s): notifications-core.spec.ts; repeat budget 1050 s; planned/test seconds: 1 1048/716, 2 1048/656, 3 1049/516, 4 1047/508, 5 1047/508, 6 1048/496, 7 1050/557, 8 1048/539, 9 1049/612, 10 1050/451, 11 1048/675, 12 1048/571, 13 1048/606, 14 1049/546, 15 1050/643, 16 1048/616
- Teardown:
  - smoke: [e2e:teardown] deleted 18 user(s) owned by process 48960813298-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48960813298-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48960813298-local-webkit
  - 1: [e2e:teardown] deleted 9 user(s) owned by process 48960813298-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48960813298-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 48960813298-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 48960813298-local-4
  - 5: [e2e:teardown] deleted 23 user(s) owned by process 48960813298-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 48960813298-local-6
  - 7: [e2e:teardown] deleted 23 user(s) owned by process 48960813298-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 48960813298-local-8
  - 9: [e2e:teardown] deleted 87 user(s) owned by process 48960813298-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 48960813298-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 48960813298-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 48960813298-local-12
  - 13: [e2e:teardown] deleted 49 user(s) owned by process 48960813298-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 48960813298-local-14
  - 15: [e2e:teardown] deleted 55 user(s) owned by process 48960813298-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 48960813298-local-16
  - repeat: [e2e:teardown] deleted 254 user(s) owned by process 48960813298-local-repeat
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
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
