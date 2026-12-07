# Local backend proof (non-gating)

- Commit: `208cfcdb245ecff83ed3895e9aa2924411da5590`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47738960113

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 620 | 91 | applied 623/623 | 49 | 0 | 0 | 17 | 66 |
| email | 235 | 92 | applied 623/623 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1011 | 79 | applied 623/623 | 90 | 0 | 0 | 24 | 114 |
| 1 | 686 | 73 | applied 623/623 | 251 | 0 | 0 | 95 | 346 |
| 2 | 734 | 78 | applied 623/623 | 107 | 0 | 0 | 11 | 118 |
| 3 | 806 | 94 | applied 623/623 | 107 | 0 | 0 | 7 | 114 |
| 4 | 653 | 61 | applied 623/623 | 108 | 0 | 0 | 14 | 122 |
| 5 | 712 | 70 | applied 623/623 | 139 | 0 | 0 | 25 | 164 |
| 6 | 764 | 75 | applied 623/623 | 196 | 0 | 0 | 46 | 242 |
| 7 | 717 | 75 | applied 623/623 | 209 | 0 | 0 | 3 | 212 |
| 8 | 671 | 71 | applied 623/623 | 206 | 0 | 0 | 20 | 226 |
| 9 | 647 | 73 | applied 623/623 | 174 | 0 | 0 | 60 | 234 |
| 10 | 705 | 66 | applied 623/623 | 182 | 0 | 0 | 7 | 189 |
| 11 | 647 | 75 | applied 623/623 | 135 | 0 | 0 | 7 | 142 |
| 12 | 800 | 92 | applied 623/623 | 186 | 0 | 0 | 2 | 188 |
| 13 | 592 | 60 | applied 623/623 | 185 | 0 | 0 | 59 | 244 |
| 14 | 829 | 93 | applied 623/623 | 205 | 0 | 0 | 3 | 208 |
| 15 | 878 | 93 | applied 623/623 | 169 | 0 | 0 | 5 | 174 |
| 16 | 637 | 73 | applied 623/623 | 154 | 0 | 0 | 22 | 176 |
| repeat | 869 | 73 | applied 623/623 | 432 | 0 | 0 | 0 | 432 |
| TOTAL | — | — | — | 3290 | 0 | 0 | 427 | 3717 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1011 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-screening.spec.ts (30 tests); Repeat cost: weights from run 47670528760 (2026-12-06), docs/tracking/branches/cursor/stage2-b/lane-weights.json at evidence 2fef0c808 (run 47670528760; 0 of 27 files unread); mean 3.4 s a repeated test, 362.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 12 test-project measures at the weights' median 3.5 s (e2e/feed-bench-path.spec.ts, e2e/screening-judge.spec.ts); Repeat: each 2 on both projects; 138 tests selected, 108 repeated; budget 988 s at 3.4 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 3 of 4; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 3 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 13, webkit 10, 1 8, 2 10, 3 13, 4 7, 5 8, 6 9, 7 9, 8 8, 9 8, 10 7, 11 8, 12 13, 13 6, 14 13, 15 13, 16 8, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 137 files, weights from run 47670528760 (2026-12-06), docs/tracking/branches/cursor/stage2-b/lane-weights.json at evidence 2fef0c808 (run 47670528760; 0 of 27 files unread); mean 987 s, largest 988 s (+0 %); alone: none; unweighed (median 51 s): feed-bench-path.spec.ts, screening-judge.spec.ts; repeat budget 988 s; planned/test seconds: 1 987/521, 2 988/540, 3 987/592, 4 985/473, 5 987/529, 6 987/573, 7 986/533, 8 987/475, 9 987/477, 10 987/533, 11 986/460, 12 987/588, 13 987/428, 14 987/623, 15 988/662, 16 987/460
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47738960113-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47738960113-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47738960113-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47738960113-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47738960113-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 47738960113-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 47738960113-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 47738960113-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 47738960113-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 47738960113-local-7
  - 8: [e2e:teardown] deleted 51 user(s) owned by process 47738960113-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 47738960113-local-9
  - 10: [e2e:teardown] deleted 17 user(s) owned by process 47738960113-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 47738960113-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 47738960113-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47738960113-local-13
  - 14: [e2e:teardown] deleted 17 user(s) owned by process 47738960113-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 47738960113-local-15
  - 16: [e2e:teardown] deleted 77 user(s) owned by process 47738960113-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 47738960113-local-repeat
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
RLS on 107 of 107 public tables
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
