# Local backend proof (non-gating)

- Commit: `b764543876d5c12eb7e3c45f96faa2b2e1a1a508`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52729080858

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 635 | 105 | applied 815/815 | 67 | 0 | 0 | 21 | 88 |
| email | 326 | 133 | applied 815/815 | 6 | 0 | 0 | 0 | 6 |
| webkit | 983 | 106 | applied 815/815 | 92 | 0 | 0 | 24 | 116 |
| 1 | 840 | 101 | applied 815/815 | 104 | 0 | 0 | 10 | 114 |
| 2 | 877 | 103 | applied 815/815 | 163 | 0 | 0 | 23 | 186 |
| 3 | 851 | 111 | applied 815/815 | 255 | 0 | 0 | 89 | 344 |
| 4 | 865 | 104 | applied 815/815 | 105 | 0 | 0 | 14 | 119 |
| 5 | 796 | 103 | applied 815/815 | 202 | 0 | 0 | 2 | 204 |
| 6 | 872 | 114 | applied 815/815 | 275 | 0 | 0 | 15 | 290 |
| 7 | 751 | 96 | applied 815/815 | 258 | 0 | 0 | 10 | 268 |
| 8 | 839 | 92 | applied 815/815 | 191 | 0 | 0 | 3 | 194 |
| 9 | 843 | 107 | applied 815/815 | 240 | 0 | 0 | 12 | 252 |
| 10 | 802 | 89 | applied 815/815 | 216 | 0 | 0 | 64 | 280 |
| 11 | 822 | 90 | applied 815/815 | 255 | 0 | 0 | 49 | 304 |
| 12 | 797 | 88 | applied 815/815 | 179 | 0 | 0 | 3 | 182 |
| 13 | 999 | 147 | applied 815/815 | 184 | 0 | 0 | 40 | 224 |
| 14 | 1065 | 130 | applied 815/815 | 230 | 0 | 0 | 6 | 236 |
| 15 | 810 | 102 | applied 815/815 | 260 | 0 | 0 | 58 | 318 |
| 16 | 945 | 125 | applied 815/815 | 163 | 0 | 0 | 35 | 198 |
| repeat | 938 | 105 | applied 815/815 | 384 | 0 | 0 | 0 | 384 |
| TOTAL | — | — | — | 3829 | 0 | 0 | 478 | 4307 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 14 1065 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52700686665 (2026-12-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence 4f1df2057 (run 52700686665; 0 of 76 files unread); mean 5.0 s a repeated test, 158.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.7 s; Repeat: each 6 on both projects; 32 tests selected, 32 repeated; budget 1187 s at 5.0 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 15, email 21, webkit 15, 1 14, 2 15, 3 16, 4 14, 5 14, 6 17, 7 14, 8 13, 9 16, 10 12, 11 12, 12 12, 13 23, 14 20, 15 14, 16 19, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52700686665 (2026-12-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence 4f1df2057 (run 52700686665; 0 of 76 files unread); mean 1186 s, largest 1187 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1187 s; planned/test seconds: 1 1186/629, 2 1185/648, 3 1185/644, 4 1185/646, 5 1185/579, 6 1187/630, 7 1187/533, 8 1187/634, 9 1185/608, 10 1187/605, 11 1185/625, 12 1185/606, 13 1186/729, 14 1187/817, 15 1187/597, 16 1185/703
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52729080858-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52729080858-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52729080858-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 52729080858-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 52729080858-local-2
  - 3: [e2e:teardown] deleted 19 user(s) owned by process 52729080858-local-3
  - 4: [e2e:teardown] deleted 47 user(s) owned by process 52729080858-local-4
  - 5: [e2e:teardown] deleted 83 user(s) owned by process 52729080858-local-5
  - 6: [e2e:teardown] deleted 115 user(s) owned by process 52729080858-local-6
  - 7: [e2e:teardown] deleted 17 user(s) owned by process 52729080858-local-7
  - 8: [e2e:teardown] deleted 99 user(s) owned by process 52729080858-local-8
  - 9: [e2e:teardown] deleted 37 user(s) owned by process 52729080858-local-9
  - 10: [e2e:teardown] deleted 9 user(s) owned by process 52729080858-local-10
  - 11: [e2e:teardown] deleted 39 user(s) owned by process 52729080858-local-11
  - 12: [e2e:teardown] deleted 29 user(s) owned by process 52729080858-local-12
  - 13: [e2e:teardown] deleted 49 user(s) owned by process 52729080858-local-13
  - 14: [e2e:teardown] deleted 33 user(s) owned by process 52729080858-local-14
  - 15: [e2e:teardown] deleted 77 user(s) owned by process 52729080858-local-15
  - 16: [e2e:teardown] deleted 25 user(s) owned by process 52729080858-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 52729080858-local-repeat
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
RLS on 199 of 199 public tables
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
