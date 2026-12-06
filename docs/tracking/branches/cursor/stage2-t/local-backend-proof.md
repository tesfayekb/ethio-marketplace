# Local backend proof (non-gating)

- Commit: `d9db8bc712908723024c1040c4dc4eb02f8b11af`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47612586364

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 633 | 92 | applied 617/617 | 49 | 0 | 0 | 17 | 66 |
| email | 212 | 74 | applied 617/617 | 6 | 0 | 0 | 0 | 6 |
| webkit | 860 | 73 | applied 617/617 | 90 | 0 | 0 | 24 | 114 |
| 1 | 740 | 65 | applied 617/617 | 235 | 0 | 0 | 71 | 306 |
| 2 | 723 | 73 | applied 617/617 | 85 | 0 | 0 | 13 | 98 |
| 3 | 648 | 71 | applied 617/617 | 113 | 0 | 0 | 9 | 122 |
| 4 | 629 | 71 | applied 617/617 | 128 | 0 | 0 | 28 | 156 |
| 5 | 659 | 74 | applied 617/617 | 79 | 0 | 0 | 17 | 96 |
| 6 | 699 | 73 | applied 617/617 | 198 | 0 | 0 | 5 | 203 |
| 7 | 711 | 75 | applied 617/617 | 154 | 0 | 0 | 54 | 208 |
| 8 | 878 | 92 | applied 617/617 | 190 | 0 | 0 | 20 | 210 |
| 9 | 616 | 61 | applied 617/617 | 131 | 0 | 0 | 13 | 144 |
| 10 | 663 | 72 | applied 617/617 | 226 | 0 | 0 | 96 | 322 |
| 11 | 644 | 73 | applied 617/617 | 183 | 0 | 0 | 3 | 186 |
| 12 | 639 | 72 | applied 617/617 | 157 | 0 | 0 | 9 | 166 |
| 13 | 713 | 74 | applied 617/617 | 192 | 0 | 0 | 16 | 208 |
| 14 | 660 | 72 | applied 617/617 | 164 | 0 | 0 | 12 | 176 |
| 15 | 842 | 83 | applied 617/617 | 227 | 0 | 0 | 17 | 244 |
| 16 | 718 | 72 | applied 617/617 | 239 | 0 | 0 | 3 | 242 |
| repeat | 1287 | 93 | applied 617/617 | 216 | 0 | 0 | 12 | 228 |
| TOTAL | — | — | — | 3062 | 0 | 0 | 439 | 3501 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1287 s
- Repeat lane (DEC-283): Repeat cost: weights from run 47582120157 (2026-12-05), docs/tracking/branches/cursor/stage2-t/lane-weights.json at evidence a03b1e42c (run 47582120157; 0 of 26 files unread); mean 8.0 s a repeated test, 302.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 3 on both projects; 38 tests selected, 38 repeated; budget 960 s at 8.0 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 9 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 9, webkit 8, 1 7, 2 9, 3 8, 4 8, 5 8, 6 9, 7 8, 8 12, 9 6, 10 8, 11 8, 12 8, 13 9, 14 8, 15 11, 16 8, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47582120157 (2026-12-05), docs/tracking/branches/cursor/stage2-t/lane-weights.json at evidence a03b1e42c (run 47582120157; 0 of 26 files unread); mean 958 s, largest 960 s (+0 %); alone: none; unweighed (median 50 s): none; repeat budget 960 s; planned/test seconds: 1 959/565, 2 958/539, 3 959/467, 4 959/468, 5 960/477, 6 958/511, 7 959/517, 8 960/671, 9 957/455, 10 958/469, 11 960/457, 12 957/474, 13 958/524, 14 958/487, 15 959/637, 16 959/544
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47612586364-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47612586364-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47612586364-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 47612586364-local-1
  - 2: [e2e:teardown] deleted 21 user(s) owned by process 47612586364-local-2
  - 3: [e2e:teardown] deleted 55 user(s) owned by process 47612586364-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 47612586364-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 47612586364-local-5
  - 6: [e2e:teardown] deleted 15 user(s) owned by process 47612586364-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 47612586364-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 47612586364-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 47612586364-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 47612586364-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 47612586364-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 47612586364-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 47612586364-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 47612586364-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 47612586364-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 47612586364-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 47612586364-local-repeat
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
