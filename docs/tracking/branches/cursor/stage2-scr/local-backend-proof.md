# Local backend proof (non-gating)

- Commit: `d2b27cbeb2c3c1b67a73635245aaf8cfd7930456`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51802601570

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 600 | 87 | applied 751/751 | 67 | 0 | 0 | 21 | 88 |
| email | 218 | 87 | applied 751/751 | 6 | 0 | 0 | 0 | 6 |
| webkit | 909 | 74 | applied 751/751 | 90 | 0 | 0 | 24 | 114 |
| 1 | 1002 | 107 | applied 751/751 | 295 | 0 | 0 | 71 | 366 |
| 2 | 888 | 108 | applied 751/751 | 132 | 0 | 0 | 52 | 184 |
| 3 | 732 | 86 | applied 751/751 | 113 | 0 | 0 | 9 | 122 |
| 4 | 828 | 103 | applied 751/751 | 109 | 0 | 0 | 21 | 130 |
| 5 | 703 | 90 | applied 751/751 | 172 | 0 | 0 | 12 | 184 |
| 6 | 824 | 101 | applied 751/751 | 199 | 0 | 1 | 14 | 214 |
| 7 | 770 | 86 | applied 751/751 | 149 | 0 | 0 | 1 | 150 |
| 8 | 928 | 108 | applied 751/751 | 167 | 0 | 0 | 69 | 236 |
| 9 | 688 | 69 | applied 751/751 | 211 | 0 | 0 | 5 | 216 |
| 10 | 643 | 68 | applied 751/751 | 232 | 0 | 0 | 24 | 256 |
| 11 | 1040 | 109 | applied 751/751 | 222 | 0 | 0 | 0 | 222 |
| 12 | 910 | 100 | applied 751/751 | 229 | 0 | 0 | 15 | 244 |
| 13 | 794 | 86 | applied 751/751 | 177 | 0 | 0 | 67 | 244 |
| 14 | 1004 | 109 | applied 751/751 | 236 | 0 | 0 | 15 | 251 |
| 15 | 816 | 105 | applied 751/751 | 231 | 0 | 0 | 29 | 260 |
| 16 | 714 | 85 | applied 751/751 | 195 | 0 | 0 | 7 | 202 |
| repeat | 991 | 88 | applied 751/751 | 158 | 0 | 0 | 2 | 160 |
| TOTAL | — | — | — | 3390 | 0 | 1 | 458 | 3849 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 11 1040 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-translations-governance.spec.ts (17 tests); Repeat by id: e2e/admin-translations-governance.spec.ts — TR-51 (1 of 18 tests, the ids on lines this push changed); Repeat cost: weights from run 51793108433 (2026-12-25), docs/tracking/branches/cursor/stage2-scr/lane-weights.json at evidence b4215cefd (run 51793108433; 0 of 64 files unread); mean 11.3 s a repeated test, 453.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 2 on both projects; 57 tests selected, 40 repeated; budget 1058 s at 11.3 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 1 of 1; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 11, webkit 9, 1 15, 2 16, 3 11, 4 15, 5 12, 6 14, 7 11, 8 16, 9 8, 10 8, 11 16, 12 14, 13 12, 14 16, 15 15, 16 11, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 161 files, weights from run 51793108433 (2026-12-25), docs/tracking/branches/cursor/stage2-scr/lane-weights.json at evidence b4215cefd (run 51793108433; 0 of 64 files unread); mean 1057 s, largest 1058 s (+0 %); alone: none; unweighed (median 31 s): none; repeat budget 1058 s; planned/test seconds: 1 1057/767, 2 1057/659, 3 1057/534, 4 1057/624, 5 1058/514, 6 1058/608, 7 1057/578, 8 1057/694, 9 1057/517, 10 1057/474, 11 1057/792, 12 1057/687, 13 1058/592, 14 1057/771, 15 1057/588, 16 1057/515
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51802601570-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51802601570-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51802601570-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 51802601570-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 51802601570-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 51802601570-local-3
  - 4: [e2e:teardown] deleted 77 user(s) owned by process 51802601570-local-4
  - 5: [e2e:teardown] deleted 127 user(s) owned by process 51802601570-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 51802601570-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 51802601570-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 51802601570-local-8
  - 9: [e2e:teardown] deleted 11 user(s) owned by process 51802601570-local-9
  - 10: [e2e:teardown] deleted 81 user(s) owned by process 51802601570-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 51802601570-local-11
  - 12: [e2e:teardown] deleted 55 user(s) owned by process 51802601570-local-12
  - 13: [e2e:teardown] deleted 17 user(s) owned by process 51802601570-local-13
  - 14: [e2e:teardown] deleted 27 user(s) owned by process 51802601570-local-14
  - 15: [e2e:teardown] deleted 87 user(s) owned by process 51802601570-local-15
  - 16: [e2e:teardown] deleted 105 user(s) owned by process 51802601570-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51802601570-local-repeat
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
RLS on 168 of 168 public tables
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

## Lane 6
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
