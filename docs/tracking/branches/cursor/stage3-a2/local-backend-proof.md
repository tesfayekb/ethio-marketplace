# Local backend proof (non-gating)

- Commit: `870067211eeb59a68236c705e9db497373f9d4f8`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50216346455

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 617 | 98 | applied 687/687 | 67 | 0 | 0 | 21 | 88 |
| email | 208 | 79 | applied 687/687 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1163 | 87 | applied 687/687 | 90 | 0 | 0 | 24 | 114 |
| 1 | 895 | 88 | applied 687/687 | 329 | 0 | 0 | 69 | 398 |
| 2 | 815 | 100 | applied 687/687 | 85 | 0 | 0 | 39 | 124 |
| 3 | 717 | 77 | applied 687/687 | 156 | 0 | 0 | 28 | 184 |
| 4 | 652 | 76 | applied 687/687 | 204 | 0 | 0 | 57 | 261 |
| 5 | 781 | 81 | applied 687/687 | 152 | 0 | 0 | 16 | 168 |
| 6 | 751 | 73 | applied 687/687 | 173 | 0 | 0 | 1 | 174 |
| 7 | 872 | 101 | applied 687/687 | 168 | 0 | 0 | 14 | 182 |
| 8 | 793 | 89 | applied 687/687 | 131 | 0 | 0 | 11 | 142 |
| 9 | 720 | 66 | applied 687/687 | 219 | 0 | 0 | 45 | 264 |
| 10 | 680 | 77 | applied 687/687 | 163 | 0 | 0 | 3 | 166 |
| 11 | 697 | 69 | applied 687/687 | 188 | 0 | 0 | 8 | 196 |
| 12 | 758 | 82 | applied 687/687 | 216 | 0 | 0 | 24 | 240 |
| 13 | 819 | 92 | applied 687/687 | 167 | 0 | 0 | 61 | 228 |
| 14 | 734 | 78 | applied 687/687 | 196 | 0 | 0 | 10 | 206 |
| 15 | 706 | 75 | applied 687/687 | 214 | 0 | 0 | 16 | 230 |
| 16 | 797 | 80 | applied 687/687 | 132 | 0 | 0 | 6 | 138 |
| repeat | 258 | 77 | applied 687/687 | 60 | 0 | 0 | 0 | 60 |
| TOTAL | — | — | — | 3116 | 0 | 0 | 453 | 3569 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1163 s
- Repeat lane (DEC-283): Repeat cost: weights from run 50018532853 (2026-12-17), docs/tracking/branches/lovable/next/lane-weights.json at evidence 73172e946 (run 50018532853; 0 of 51 files unread); mean 6.2 s a repeated test, 30.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 10 test-project measures at the weights' median 3.1 s (e2e/mail-sender.spec.ts); Repeat: each 6 on both projects; 5 tests selected, 5 repeated; budget 1055 s at 6.2 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 9, webkit 12, 1 12, 2 14, 3 9, 4 9, 5 10, 6 9, 7 14, 8 12, 9 8, 10 9, 11 8, 12 11, 13 12, 14 9, 15 9, 16 10, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 149 files, weights from run 50018532853 (2026-12-17), docs/tracking/branches/lovable/next/lane-weights.json at evidence 73172e946 (run 50018532853; 0 of 51 files unread); mean 1053 s, largest 1055 s (+0 %); alone: none; unweighed (median 46 s): mail-sender.spec.ts; repeat budget 1055 s; planned/test seconds: 1 1053/691, 2 1053/600, 3 1053/525, 4 1053/475, 5 1053/576, 6 1055/558, 7 1052/652, 8 1053/583, 9 1052/551, 10 1054/498, 11 1053/523, 12 1053/556, 13 1053/600, 14 1053/545, 15 1053/527, 16 1053/592
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50216346455-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50216346455-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50216346455-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 50216346455-local-1
  - 2: [e2e:teardown] deleted 23 user(s) owned by process 50216346455-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 50216346455-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 50216346455-local-4
  - 5: [e2e:teardown] deleted 29 user(s) owned by process 50216346455-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 50216346455-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 50216346455-local-7
  - 8: [e2e:teardown] deleted 27 user(s) owned by process 50216346455-local-8
  - 9: [e2e:teardown] deleted 45 user(s) owned by process 50216346455-local-9
  - 10: [e2e:teardown] deleted 21 user(s) owned by process 50216346455-local-10
  - 11: [e2e:teardown] deleted 17 user(s) owned by process 50216346455-local-11
  - 12: [e2e:teardown] deleted 57 user(s) owned by process 50216346455-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 50216346455-local-13
  - 14: [e2e:teardown] deleted 45 user(s) owned by process 50216346455-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 50216346455-local-15
  - 16: [e2e:teardown] deleted 69 user(s) owned by process 50216346455-local-16
  - repeat: [e2e:teardown] deleted 98 user(s) owned by process 50216346455-local-repeat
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
RLS on 125 of 125 public tables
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
