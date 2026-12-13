# Local backend proof (non-gating)

- Commit: `d164a638376afd9f2b7e722ad54b6ede0c29a000`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49078349325

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 863 | 72 | applied 673/673 | 67 | 0 | 1 | 20 | 88 |
| email | 231 | 86 | applied 673/673 | 6 | 0 | 0 | 0 | 6 |
| webkit | 991 | 81 | applied 673/673 | 90 | 0 | 0 | 24 | 114 |
| 1 | 725 | 76 | applied 673/673 | 259 | 0 | 0 | 81 | 340 |
| 2 | 678 | 76 | applied 673/673 | 120 | 0 | 0 | 16 | 136 |
| 3 | 703 | 77 | applied 673/673 | 75 | 0 | 0 | 27 | 102 |
| 4 | 715 | 76 | applied 673/673 | 140 | 0 | 0 | 8 | 148 |
| 5 | 703 | 79 | applied 673/673 | 183 | 0 | 1 | 8 | 192 |
| 6 | 771 | 83 | applied 673/673 | 184 | 0 | 0 | 2 | 186 |
| 7 | 860 | 103 | applied 673/673 | 180 | 0 | 0 | 14 | 194 |
| 8 | 638 | 65 | applied 673/673 | 210 | 0 | 0 | 50 | 260 |
| 9 | 652 | 62 | applied 673/673 | 113 | 0 | 0 | 39 | 152 |
| 10 | 596 | 77 | applied 673/673 | 119 | 0 | 0 | 71 | 190 |
| 11 | 727 | 75 | applied 673/673 | 229 | 0 | 0 | 3 | 232 |
| 12 | 720 | 78 | applied 673/673 | 274 | 0 | 0 | 14 | 288 |
| 13 | 855 | 100 | applied 673/673 | 256 | 0 | 1 | 1 | 258 |
| 14 | 824 | 101 | applied 673/673 | 160 | 0 | 0 | 12 | 172 |
| 15 | 646 | 64 | applied 673/673 | 184 | 0 | 0 | 41 | 225 |
| 16 | 996 | 74 | applied 673/673 | 177 | 0 | 0 | 17 | 194 |
| repeat | 1035 | 74 | applied 673/673 | 402 | 0 | 0 | 6 | 408 |
| TOTAL | — | — | — | 3428 | 0 | 3 | 454 | 3885 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1035 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49075093870 (2026-12-13), docs/tracking/branches/cursor/stage2-b13/lane-weights.json at evidence 9c3de70da (run 49075093870; 0 of 43 files unread); mean 5.0 s a repeated test, 170.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 6 on both projects; 34 tests selected, 34 repeated; budget 1033 s at 5.0 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 11, webkit 10, 1 9, 2 9, 3 10, 4 9, 5 9, 6 11, 7 14, 8 7, 9 7, 10 9, 11 9, 12 10, 13 14, 14 14, 15 7, 16 9, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 145 files, weights from run 49075093870 (2026-12-13), docs/tracking/branches/cursor/stage2-b13/lane-weights.json at evidence 9c3de70da (run 49075093870; 0 of 43 files unread); mean 1032 s, largest 1033 s (+0 %); alone: none; unweighed (median 46 s): failure-crawl-admin-system.spec.ts; repeat budget 1033 s; planned/test seconds: 1 1032/552, 2 1032/506, 3 1033/514, 4 1033/524, 5 1033/511, 6 1032/566, 7 1033/637, 8 1033/465, 9 1033/496, 10 1032/429, 11 1032/541, 12 1033/531, 13 1031/624, 14 1032/601, 15 1032/479, 16 1032/837
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49078349325-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49078349325-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49078349325-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 49078349325-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 49078349325-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49078349325-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 49078349325-local-4
  - 5: [e2e:teardown] deleted 19 user(s) owned by process 49078349325-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 49078349325-local-6
  - 7: [e2e:teardown] deleted 87 user(s) owned by process 49078349325-local-7
  - 8: [e2e:teardown] deleted 55 user(s) owned by process 49078349325-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 49078349325-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 49078349325-local-10
  - 11: [e2e:teardown] deleted 15 user(s) owned by process 49078349325-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 49078349325-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 49078349325-local-13
  - 14: [e2e:teardown] deleted 45 user(s) owned by process 49078349325-local-14
  - 15: [e2e:teardown] deleted 25 user(s) owned by process 49078349325-local-15
  - 16: [e2e:teardown] deleted 33 user(s) owned by process 49078349325-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 49078349325-local-repeat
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
lane seed: screening-gates.sql applied
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane smoke
- admin-translations-governance.spec.ts / U4g bulk approval, order and orphans / TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state / desktop-1280 — Test timeout of 300000ms exceeded.

## Lane 5
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SST-5 the screen route answers at once; with the two screening switches shut (a backend without the lane seed) the ad's job stays queued and unclaimed after the answer / mobile-360 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

## Lane 13
- legal-certify.spec.ts / Legal certification / LG-18 edit_my_listing and renew_listing refuse without the certification and record it with it / mobile-360 — Error: {"data":null,"error":"deadlock detected"}

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
