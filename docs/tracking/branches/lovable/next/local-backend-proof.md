# Local backend proof (non-gating)

- Commit: `c776e2ff0b56713eb558dc45207598c508a3a5f6`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46640409983

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 528 | 75 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 200 | 68 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 832 | 69 | applied 580/580 | 90 | 0 | 0 | 24 | 114 |
| 1 | 912 | 66 | applied 580/580 | 238 | 0 | 0 | 70 | 308 |
| 2 | 780 | 88 | applied 580/580 | 114 | 0 | 0 | 64 | 178 |
| 3 | 791 | 75 | applied 580/580 | 166 | 0 | 0 | 14 | 180 |
| 4 | 687 | 69 | applied 580/580 | 80 | 0 | 0 | 16 | 96 |
| 5 | 608 | 67 | applied 580/580 | 141 | 0 | 0 | 7 | 148 |
| 6 | 608 | 56 | applied 580/580 | 247 | 0 | 0 | 13 | 260 |
| 7 | 705 | 81 | applied 580/580 | 123 | 0 | 0 | 11 | 134 |
| 8 | 614 | 68 | applied 580/580 | 169 | 0 | 0 | 1 | 170 |
| 9 | 653 | 59 | applied 580/580 | 244 | 0 | 0 | 2 | 246 |
| 10 | 643 | 67 | applied 580/580 | 130 | 0 | 0 | 59 | 189 |
| 11 | 691 | 68 | applied 580/580 | 182 | 0 | 0 | 22 | 204 |
| 12 | 764 | 74 | applied 580/580 | 196 | 0 | 0 | 48 | 244 |
| 13 | 709 | 71 | applied 580/580 | 189 | 0 | 0 | 25 | 214 |
| 14 | 817 | 88 | applied 580/580 | 83 | 0 | 0 | 7 | 90 |
| 15 | 695 | 71 | applied 580/580 | 136 | 0 | 0 | 16 | 152 |
| 16 | 708 | 71 | applied 580/580 | 197 | 0 | 0 | 7 | 204 |
| repeat | 664 | 68 | applied 580/580 | 72 | 0 | 0 | 0 | 72 |
| TOTAL | — | — | — | 2844 | 0 | 0 | 423 | 3267 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 912 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46624617189 (2026-12-01), docs/tracking/branches/cursor/bundle-c10/lane-weights.json at evidence 61ec0708d (run 46624617189; 0 of 21 files unread); mean 14.8 s a repeated test, 89.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 6 on both projects; 6 tests selected, 6 repeated; budget 880 s at 14.8 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 7, 1 7, 2 11, 3 9, 4 7, 5 7, 6 6, 7 10, 8 7, 9 6, 10 7, 11 7, 12 9, 13 8, 14 12, 15 8, 16 8, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46624617189 (2026-12-01), docs/tracking/branches/cursor/bundle-c10/lane-weights.json at evidence 61ec0708d (run 46624617189; 0 of 21 files unread); mean 879 s, largest 880 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 880 s; planned/test seconds: 1 880/668, 2 878/553, 3 879/585, 4 878/500, 5 878/432, 6 880/443, 7 878/502, 8 880/449, 9 878/497, 10 878/444, 11 879/493, 12 878/539, 13 878/523, 14 880/613, 15 878/513, 16 879/525
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46640409983-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46640409983-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46640409983-local-webkit
  - 1: [e2e:teardown] deleted 51 user(s) owned by process 46640409983-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46640409983-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 46640409983-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46640409983-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 46640409983-local-5
  - 6: [e2e:teardown] deleted 11 user(s) owned by process 46640409983-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46640409983-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46640409983-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 46640409983-local-9
  - 10: [e2e:teardown] deleted 11 user(s) owned by process 46640409983-local-10
  - 11: [e2e:teardown] deleted 9 user(s) owned by process 46640409983-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 46640409983-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 46640409983-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 46640409983-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 46640409983-local-15
  - 16: [e2e:teardown] deleted 17 user(s) owned by process 46640409983-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46640409983-local-repeat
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
