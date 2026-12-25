# Local backend proof (non-gating)

- Commit: `12749b4acd65b08e7e1437fb5e2748023533c142`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51811859285

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 663 | 94 | applied 751/751 | 67 | 0 | 0 | 21 | 88 |
| email | 226 | 89 | applied 751/751 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1010 | 89 | applied 751/751 | 90 | 0 | 0 | 24 | 114 |
| 1 | 731 | 71 | applied 751/751 | 124 | 0 | 0 | 50 | 174 |
| 2 | 929 | 107 | applied 751/751 | 311 | 0 | 0 | 73 | 384 |
| 3 | 823 | 95 | applied 751/751 | 199 | 0 | 0 | 13 | 212 |
| 4 | 901 | 99 | applied 751/751 | 103 | 0 | 0 | 19 | 122 |
| 5 | 780 | 97 | applied 751/751 | 191 | 0 | 0 | 7 | 198 |
| 6 | 805 | 84 | applied 751/751 | 164 | 0 | 0 | 6 | 170 |
| 7 | 816 | 89 | applied 751/751 | 174 | 0 | 0 | 36 | 210 |
| 8 | 758 | 88 | applied 751/751 | 254 | 0 | 0 | 5 | 259 |
| 9 | 843 | 112 | applied 751/751 | 176 | 0 | 0 | 4 | 180 |
| 10 | 830 | 102 | applied 751/751 | 151 | 0 | 0 | 17 | 168 |
| 11 | 702 | 82 | applied 751/751 | 204 | 0 | 0 | 20 | 224 |
| 12 | 914 | 106 | applied 751/751 | 267 | 0 | 0 | 57 | 324 |
| 13 | 757 | 84 | applied 751/751 | 226 | 0 | 0 | 18 | 244 |
| 14 | 1523 | 104 | applied 751/751 | 211 | 0 | 0 | 29 | 240 |
| 15 | 895 | 101 | applied 751/751 | 137 | 0 | 0 | 67 | 204 |
| 16 | 749 | 79 | applied 751/751 | 191 | 0 | 0 | 1 | 192 |
| repeat | 1041 | 86 | applied 751/751 | 134 | 0 | 0 | 6 | 140 |
| TOTAL | — | — | — | 3380 | 0 | 0 | 473 | 3853 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 14 1523 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-governance.spec.ts (17 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (10 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (9 tests); Not repeated: e2e/failure-crawl-public.spec.ts (16 tests); Not repeated: e2e/notice-control.spec.ts (7 tests); Repeat by id: e2e/admin-translations-governance.spec.ts — TR-51 (1 of 18 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-account.spec.ts — FCR-110 (1 of 11 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-public.spec.ts — FCR-107 (1 of 17 tests, the ids on lines this push changed); Repeat cost: weights from run 51803339946 (2026-12-25), docs/tracking/branches/lovable/next/lane-weights.json at evidence a89ecb8a2 (run 51803339946; 0 of 64 files unread); mean 15.5 s a repeated test, 541.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 16 test-project measures at the weights' median 3.0 s (e2e/admin-ai-providers.spec.ts, e2e/seller-profile.spec.ts); Repeat: each 2 on both projects; 153 tests selected, 35 repeated; budget 1095 s at 15.5 s a test; directly changed: 4 of 5 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 11, webkit 12, 1 8, 2 16, 3 13, 4 14, 5 13, 6 11, 7 12, 8 12, 9 17, 10 14, 11 11, 12 15, 13 11, 14 15, 15 14, 16 10, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 161 files, weights from run 51803339946 (2026-12-25), docs/tracking/branches/lovable/next/lane-weights.json at evidence a89ecb8a2 (run 51803339946; 0 of 64 files unread); mean 1094 s, largest 1095 s (+0 %); alone: none; unweighed (median 35 s): admin-ai-providers.spec.ts, seller-profile.spec.ts; repeat budget 1095 s; planned/test seconds: 1 1094/558, 2 1095/710, 3 1094/616, 4 1095/689, 5 1095/566, 6 1095/605, 7 1094/609, 8 1094/545, 9 1095/609, 10 1094/623, 11 1094/513, 12 1095/691, 13 1094/579, 14 1095/734, 15 1095/654, 16 1094/550
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51811859285-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51811859285-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51811859285-local-webkit
  - 1: [e2e:teardown] deleted 29 user(s) owned by process 51811859285-local-1
  - 2: [e2e:teardown] deleted 29 user(s) owned by process 51811859285-local-2
  - 3: [e2e:teardown] deleted 67 user(s) owned by process 51811859285-local-3
  - 4: [e2e:teardown] deleted 9 user(s) owned by process 51811859285-local-4
  - 5: [e2e:teardown] deleted 67 user(s) owned by process 51811859285-local-5
  - 6: [e2e:teardown] deleted 59 user(s) owned by process 51811859285-local-6
  - 7: [e2e:teardown] deleted 65 user(s) owned by process 51811859285-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 51811859285-local-8
  - 9: [e2e:teardown] deleted 29 user(s) owned by process 51811859285-local-9
  - 10: [e2e:teardown] deleted 47 user(s) owned by process 51811859285-local-10
  - 11: [e2e:teardown] deleted 37 user(s) owned by process 51811859285-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 51811859285-local-12
  - 13: [e2e:teardown] deleted 81 user(s) owned by process 51811859285-local-13
  - 14: [e2e:teardown] deleted 55 user(s) owned by process 51811859285-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 51811859285-local-15
  - 16: [e2e:teardown] deleted 67 user(s) owned by process 51811859285-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51811859285-local-repeat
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
