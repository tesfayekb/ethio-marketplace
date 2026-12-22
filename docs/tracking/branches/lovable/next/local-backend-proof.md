# Local backend proof (non-gating)

- Commit: `77d3d10b733b8f16df7bd9fe6a97180b3cd575ea`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51144176820

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 624 | 87 | applied 716/716 | 67 | 0 | 0 | 21 | 88 |
| email | 243 | 91 | applied 716/716 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1360 | 75 | applied 716/716 | 90 | 0 | 0 | 24 | 114 |
| 1 | 750 | 80 | applied 716/716 | 226 | 0 | 0 | 70 | 296 |
| 2 | 783 | 90 | applied 716/716 | 107 | 0 | 0 | 39 | 146 |
| 3 | 796 | 81 | applied 716/716 | 128 | 0 | 0 | 29 | 157 |
| 4 | 871 | 103 | applied 716/716 | 130 | 0 | 0 | 64 | 194 |
| 5 | 714 | 66 | applied 716/716 | 206 | 0 | 0 | 46 | 252 |
| 6 | 707 | 82 | applied 716/716 | 109 | 0 | 0 | 13 | 122 |
| 7 | 704 | 78 | applied 716/716 | 156 | 0 | 0 | 66 | 222 |
| 8 | 747 | 93 | applied 716/716 | 211 | 0 | 0 | 1 | 212 |
| 9 | 982 | 64 | applied 716/716 | 128 | 0 | 1 | 9 | 138 |
| 10 | 806 | 91 | applied 716/716 | 206 | 0 | 0 | 30 | 236 |
| 11 | 852 | 86 | applied 716/716 | 234 | 0 | 0 | 14 | 248 |
| 12 | 872 | 99 | applied 716/716 | 172 | 0 | 0 | 2 | 174 |
| 13 | 785 | 76 | applied 716/716 | 199 | 0 | 0 | 21 | 220 |
| 14 | 843 | 86 | applied 716/716 | 250 | 0 | 0 | 2 | 252 |
| 15 | 694 | 79 | applied 716/716 | 250 | 0 | 0 | 2 | 252 |
| 16 | 882 | 102 | applied 716/716 | 271 | 0 | 0 | 3 | 274 |
| repeat | 879 | 101 | applied 716/716 | 62 | 0 | 0 | 6 | 68 |
| TOTAL | — | — | — | 3208 | 0 | 1 | 462 | 3671 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1360 s
- Repeat lane (DEC-283): Not repeated: e2e/legal-admin.spec.ts (24 tests); Repeat cost: weights from run 51118100539 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence 649f928e3 (run 51118100539; 0 of 60 files unread); mean 24.2 s a repeated test, 412.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 41 tests selected, 17 repeated; budget 1093 s at 24.2 s a test; directly changed: 1 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 12, webkit 9, 1 10, 2 12, 3 10, 4 15, 5 8, 6 10, 7 10, 8 12, 9 7, 10 12, 11 11, 12 14, 13 10, 14 11, 15 10, 16 14, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 51118100539 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence 649f928e3 (run 51118100539; 0 of 60 files unread); mean 1092 s, largest 1093 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1093 s; planned/test seconds: 1 1091/549, 2 1093/575, 3 1092/595, 4 1091/650, 5 1092/541, 6 1092/512, 7 1091/517, 8 1091/522, 9 1092/512, 10 1091/600, 11 1093/648, 12 1091/664, 13 1092/595, 14 1093/630, 15 1091/490, 16 1091/650
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51144176820-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51144176820-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51144176820-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 51144176820-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 51144176820-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 51144176820-local-3
  - 4: [e2e:teardown] deleted 63 user(s) owned by process 51144176820-local-4
  - 5: [e2e:teardown] deleted 21 user(s) owned by process 51144176820-local-5
  - 6: [e2e:teardown] deleted 67 user(s) owned by process 51144176820-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 51144176820-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 51144176820-local-8
  - 9: [e2e:teardown] deleted 87 user(s) owned by process 51144176820-local-9
  - 10: [e2e:teardown] deleted 39 user(s) owned by process 51144176820-local-10
  - 11: [e2e:teardown] deleted 47 user(s) owned by process 51144176820-local-11
  - 12: [e2e:teardown] deleted 17 user(s) owned by process 51144176820-local-12
  - 13: [e2e:teardown] deleted 27 user(s) owned by process 51144176820-local-13
  - 14: [e2e:teardown] deleted 63 user(s) owned by process 51144176820-local-14
  - 15: [e2e:teardown] deleted 75 user(s) owned by process 51144176820-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 51144176820-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51144176820-local-repeat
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
RLS on 136 of 136 public tables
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

## Lane 9
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
