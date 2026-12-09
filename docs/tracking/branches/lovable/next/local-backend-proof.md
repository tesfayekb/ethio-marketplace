# Local backend proof (non-gating)

- Commit: `f29966ee8c86014ad8c9cc8b2622a32572a7eeb4`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48200739761

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 544 | 76 | applied 641/641 | 49 | 0 | 0 | 17 | 66 |
| email | 217 | 72 | applied 641/641 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1010 | 76 | applied 641/641 | 90 | 0 | 0 | 24 | 114 |
| 1 | 626 | 74 | applied 641/641 | 238 | 0 | 0 | 70 | 308 |
| 2 | 823 | 74 | applied 641/641 | 91 | 0 | 0 | 19 | 110 |
| 3 | 678 | 72 | applied 641/641 | 155 | 0 | 0 | 25 | 180 |
| 4 | 727 | 76 | applied 641/641 | 200 | 0 | 0 | 14 | 214 |
| 5 | 662 | 74 | applied 641/641 | 120 | 0 | 0 | 36 | 156 |
| 6 | 628 | 63 | applied 641/641 | 149 | 0 | 0 | 3 | 152 |
| 7 | 741 | 76 | applied 641/641 | 114 | 0 | 0 | 8 | 122 |
| 8 | 694 | 73 | applied 641/641 | 161 | 0 | 0 | 23 | 184 |
| 9 | 775 | 71 | applied 641/641 | 186 | 0 | 0 | 90 | 276 |
| 10 | 658 | 74 | applied 641/641 | 170 | 0 | 0 | 2 | 172 |
| 11 | 696 | 75 | applied 641/641 | 199 | 0 | 0 | 61 | 260 |
| 12 | 690 | 74 | applied 641/641 | 209 | 0 | 0 | 1 | 210 |
| 13 | 742 | 78 | applied 641/641 | 132 | 0 | 0 | 5 | 137 |
| 14 | 748 | 80 | applied 641/641 | 182 | 0 | 1 | 1 | 184 |
| 15 | 765 | 74 | applied 641/641 | 237 | 0 | 0 | 9 | 246 |
| 16 | 916 | 95 | applied 641/641 | 250 | 0 | 0 | 24 | 274 |
| repeat | 593 | 74 | applied 641/641 | 156 | 0 | 0 | 0 | 156 |
| TOTAL | — | — | — | 3094 | 0 | 1 | 432 | 3527 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1010 s
- Repeat lane (DEC-283): Not repeated: e2e/shell.spec.ts (116 tests); Repeat by id: e2e/shell.spec.ts — FT-1 (1 of 117 tests, the ids on lines this push changed); Repeat cost: weights from run 48152105986 (2026-12-08), docs/tracking/branches/cursor/stage2-b5/lane-weights.json at evidence 0e8ed9b7b (run 48152105986; 0 of 31 files unread); mean 6.3 s a repeated test, 82.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 6 on both projects; 129 tests selected, 13 repeated; budget 988 s at 6.3 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 8, webkit 9, 1 8, 2 8, 3 8, 4 9, 5 8, 6 7, 7 9, 8 8, 9 8, 10 8, 11 9, 12 8, 13 10, 14 10, 15 9, 16 13, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48152105986 (2026-12-08), docs/tracking/branches/cursor/stage2-b5/lane-weights.json at evidence 0e8ed9b7b (run 48152105986; 0 of 31 files unread); mean 987 s, largest 988 s (+0 %); alone: none; unweighed (median 45 s): none; repeat budget 988 s; planned/test seconds: 1 987/448, 2 987/629, 3 988/499, 4 987/509, 5 987/484, 6 987/460, 7 987/520, 8 987/493, 9 987/565, 10 986/499, 11 987/513, 12 986/469, 13 986/548, 14 986/547, 15 987/582, 16 988/705
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48200739761-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48200739761-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48200739761-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 48200739761-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48200739761-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 48200739761-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 48200739761-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 48200739761-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 48200739761-local-6
  - 7: [e2e:teardown] deleted 25 user(s) owned by process 48200739761-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 48200739761-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 48200739761-local-9
  - 10: [e2e:teardown] deleted 59 user(s) owned by process 48200739761-local-10
  - 11: [e2e:teardown] deleted 65 user(s) owned by process 48200739761-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 48200739761-local-12
  - 13: [e2e:teardown] deleted 29 user(s) owned by process 48200739761-local-13
  - 14: [e2e:teardown] deleted 43 user(s) owned by process 48200739761-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 48200739761-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 48200739761-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 48200739761-local-repeat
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

## Lane 14
- post-wizard-place.spec.ts / POSTING WIZARD / PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan / mobile-360 — Error: PW-11: the sub-city level never rendered

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
