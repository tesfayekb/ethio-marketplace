# Local backend proof (non-gating)

- Commit: `ef5f285de1d1c5abf2b7bd70f8a2c8c0a1eb7e26`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48152105986

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 543 | 72 | applied 641/641 | 49 | 0 | 0 | 17 | 66 |
| email | 223 | 78 | applied 641/641 | 6 | 0 | 0 | 0 | 6 |
| webkit | 977 | 65 | applied 641/641 | 90 | 0 | 0 | 24 | 114 |
| 1 | 752 | 73 | applied 641/641 | 114 | 0 | 0 | 40 | 154 |
| 2 | 961 | 97 | applied 641/641 | 267 | 0 | 0 | 71 | 338 |
| 3 | 727 | 74 | applied 641/641 | 141 | 0 | 0 | 13 | 154 |
| 4 | 721 | 73 | applied 641/641 | 111 | 0 | 0 | 55 | 166 |
| 5 | 845 | 72 | applied 641/641 | 82 | 0 | 0 | 16 | 98 |
| 6 | 668 | 74 | applied 641/641 | 142 | 0 | 0 | 16 | 158 |
| 7 | 691 | 72 | applied 641/641 | 206 | 0 | 0 | 0 | 206 |
| 8 | 788 | 87 | applied 641/641 | 171 | 0 | 0 | 11 | 182 |
| 9 | 655 | 75 | applied 641/641 | 226 | 0 | 0 | 1 | 227 |
| 10 | 659 | 74 | applied 641/641 | 160 | 0 | 0 | 24 | 184 |
| 11 | 712 | 73 | applied 641/641 | 227 | 0 | 0 | 39 | 266 |
| 12 | 839 | 98 | applied 641/641 | 146 | 0 | 0 | 70 | 216 |
| 13 | 796 | 75 | applied 641/641 | 210 | 0 | 0 | 4 | 214 |
| 14 | 780 | 76 | applied 641/641 | 211 | 0 | 0 | 19 | 230 |
| 15 | 689 | 75 | applied 641/641 | 160 | 0 | 0 | 6 | 166 |
| 16 | 701 | 74 | applied 641/641 | 218 | 0 | 0 | 6 | 224 |
| repeat | 771 | 81 | applied 641/641 | 324 | 0 | 0 | 0 | 324 |
| TOTAL | — | — | — | 3261 | 0 | 0 | 432 | 3693 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 977 s
- Repeat lane (DEC-283): Repeat cost: weights from run 48059144267 (2026-12-08), docs/tracking/lane-weights.json at evidence 2a2f20ec2 (run 48059144267; 0 of 30 files unread); mean 4.0 s a repeated test, 107.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 6 on both projects; 27 tests selected, 27 repeated; budget 1004 s at 4.0 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 10, webkit 7, 1 8, 2 13, 3 8, 4 8, 5 9, 6 8, 7 8, 8 11, 9 9, 10 8, 11 8, 12 13, 13 9, 14 9, 15 8, 16 8, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48059144267 (2026-12-08), docs/tracking/lane-weights.json at evidence 2a2f20ec2 (run 48059144267; 0 of 30 files unread); mean 1002 s, largest 1004 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 1004 s; planned/test seconds: 1 1003/574, 2 1002/715, 3 1001/551, 4 1001/540, 5 1002/537, 6 1003/482, 7 1002/491, 8 1003/577, 9 1001/465, 10 1003/478, 11 1004/516, 12 1003/613, 13 1002/608, 14 1003/587, 15 1002/498, 16 1002/499
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48152105986-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48152105986-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48152105986-local-webkit
  - 1: [e2e:teardown] deleted 31 user(s) owned by process 48152105986-local-1
  - 2: [e2e:teardown] deleted 17 user(s) owned by process 48152105986-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 48152105986-local-3
  - 4: [e2e:teardown] deleted 47 user(s) owned by process 48152105986-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 48152105986-local-5
  - 6: [e2e:teardown] deleted 25 user(s) owned by process 48152105986-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 48152105986-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 48152105986-local-8
  - 9: [e2e:teardown] deleted 89 user(s) owned by process 48152105986-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 48152105986-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 48152105986-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 48152105986-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 48152105986-local-13
  - 14: [e2e:teardown] deleted 15 user(s) owned by process 48152105986-local-14
  - 15: [e2e:teardown] deleted 17 user(s) owned by process 48152105986-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 48152105986-local-16
  - repeat: [e2e:teardown] deleted 26 user(s) owned by process 48152105986-local-repeat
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
RLS on 108 of 108 public tables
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
