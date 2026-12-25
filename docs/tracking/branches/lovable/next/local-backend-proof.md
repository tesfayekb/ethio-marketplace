# Local backend proof (non-gating)

- Commit: `7bc7f621a8ed3d62ba9d0233f52b3dc30536bdd9`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51803339946

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 724 | 107 | applied 745/745 | 67 | 0 | 0 | 21 | 88 |
| email | 231 | 88 | applied 745/745 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1133 | 99 | applied 745/745 | 90 | 0 | 0 | 24 | 114 |
| 1 | 844 | 75 | applied 745/745 | 297 | 0 | 0 | 71 | 368 |
| 2 | 886 | 107 | applied 745/745 | 127 | 0 | 0 | 49 | 176 |
| 3 | 789 | 91 | applied 745/745 | 113 | 0 | 0 | 9 | 122 |
| 4 | 854 | 92 | applied 745/745 | 117 | 0 | 0 | 25 | 142 |
| 5 | 737 | 86 | applied 745/745 | 175 | 0 | 0 | 13 | 188 |
| 6 | 873 | 107 | applied 745/745 | 200 | 0 | 0 | 14 | 214 |
| 7 | 848 | 89 | applied 745/745 | 156 | 0 | 0 | 0 | 156 |
| 8 | 829 | 90 | applied 745/745 | 165 | 0 | 0 | 73 | 238 |
| 9 | 719 | 86 | applied 745/745 | 203 | 0 | 0 | 5 | 208 |
| 10 | 865 | 103 | applied 745/745 | 221 | 0 | 0 | 25 | 246 |
| 11 | 702 | 85 | applied 745/745 | 224 | 0 | 0 | 0 | 224 |
| 12 | 703 | 82 | applied 745/745 | 235 | 0 | 0 | 15 | 250 |
| 13 | 832 | 88 | applied 745/745 | 175 | 0 | 0 | 67 | 242 |
| 14 | 771 | 72 | applied 745/745 | 233 | 0 | 0 | 16 | 249 |
| 15 | 689 | 96 | applied 745/745 | 229 | 0 | 0 | 29 | 258 |
| 16 | 882 | 120 | applied 745/745 | 191 | 0 | 0 | 7 | 198 |
| repeat | 1098 | 86 | applied 745/745 | 118 | 0 | 0 | 2 | 120 |
| TOTAL | — | — | — | 3342 | 0 | 0 | 465 | 3807 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1133 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (10 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat cost: weights from run 51793108433 (2026-12-25), docs/tracking/branches/cursor/stage2-scr/lane-weights.json at evidence b4215cefd (run 51793108433; 0 of 64 files unread); mean 17.2 s a repeated test, 517.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 2 on both projects; 116 tests selected, 30 repeated; budget 1057 s at 17.2 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 1 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 15, email 11, webkit 14, 1 9, 2 15, 3 12, 4 12, 5 11, 6 15, 7 12, 8 12, 9 11, 10 15, 11 11, 12 11, 13 12, 14 9, 15 13, 16 18, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 159 files, weights from run 51793108433 (2026-12-25), docs/tracking/branches/cursor/stage2-scr/lane-weights.json at evidence b4215cefd (run 51793108433; 0 of 64 files unread); mean 1056 s, largest 1057 s (+0 %); alone: none; unweighed (median 31 s): none; repeat budget 1057 s; planned/test seconds: 1 1056/662, 2 1056/661, 3 1056/568, 4 1056/641, 5 1057/539, 6 1056/649, 7 1056/626, 8 1056/610, 9 1056/518, 10 1056/642, 11 1056/515, 12 1056/512, 13 1056/620, 14 1056/597, 15 1056/503, 16 1057/640
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51803339946-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51803339946-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51803339946-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 51803339946-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 51803339946-local-2
  - 3: [e2e:teardown] deleted 19 user(s) owned by process 51803339946-local-3
  - 4: [e2e:teardown] deleted 77 user(s) owned by process 51803339946-local-4
  - 5: [e2e:teardown] deleted 127 user(s) owned by process 51803339946-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 51803339946-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 51803339946-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 51803339946-local-8
  - 9: [e2e:teardown] deleted 11 user(s) owned by process 51803339946-local-9
  - 10: [e2e:teardown] deleted 81 user(s) owned by process 51803339946-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 51803339946-local-11
  - 12: [e2e:teardown] deleted 57 user(s) owned by process 51803339946-local-12
  - 13: [e2e:teardown] deleted 17 user(s) owned by process 51803339946-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 51803339946-local-14
  - 15: [e2e:teardown] deleted 87 user(s) owned by process 51803339946-local-15
  - 16: [e2e:teardown] deleted 103 user(s) owned by process 51803339946-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51803339946-local-repeat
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
RLS on 164 of 164 public tables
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
