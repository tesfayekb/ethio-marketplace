# Local backend proof (non-gating)

- Commit: `6a76a762d41f697394e147c039c4b5d73e33ef23`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49119515173

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 1115 | 75 | applied 674/674 | 66 | 1 | 0 | 21 | 88 |
| email | 201 | 78 | applied 674/674 | 6 | 0 | 0 | 0 | 6 |
| webkit | 846 | 77 | applied 674/674 | 90 | 0 | 0 | 24 | 114 |
| 1 | 928 | 94 | applied 674/674 | 317 | 0 | 0 | 69 | 386 |
| 2 | 702 | 76 | applied 674/674 | 157 | 0 | 0 | 75 | 232 |
| 3 | 713 | 77 | applied 674/674 | 60 | 1 | 0 | 12 | 73 |
| 4 | 860 | 94 | applied 674/674 | 266 | 0 | 0 | 22 | 288 |
| 5 | 791 | 81 | applied 674/674 | 144 | 0 | 0 | 56 | 200 |
| 6 | 678 | 65 | applied 674/674 | 165 | 0 | 0 | 15 | 180 |
| 7 | 714 | 78 | applied 674/674 | 137 | 0 | 0 | 77 | 214 |
| 8 | 737 | 77 | applied 674/674 | 131 | 0 | 0 | 9 | 140 |
| 9 | 738 | 78 | applied 674/674 | 149 | 0 | 0 | 5 | 154 |
| 10 | 801 | 80 | applied 674/674 | 183 | 0 | 0 | 1 | 184 |
| 11 | 678 | 76 | applied 674/674 | 177 | 0 | 0 | 17 | 194 |
| 12 | 706 | 66 | applied 674/674 | 137 | 0 | 0 | 29 | 166 |
| 13 | 751 | 79 | applied 674/674 | 177 | 0 | 0 | 5 | 182 |
| 14 | 744 | 74 | applied 674/674 | 245 | 0 | 0 | 5 | 250 |
| 15 | 640 | 75 | applied 674/674 | 161 | 0 | 0 | 1 | 162 |
| 16 | 861 | 92 | applied 674/674 | 258 | 0 | 0 | 6 | 264 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3026 | 2 | 0 | 449 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: smoke 1115 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 9, 1 13, 2 9, 3 9, 4 13, 5 10, 6 7, 7 10, 8 9, 9 10, 10 10, 11 9, 12 7, 13 10, 14 9, 15 9, 16 13, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49097880004 (2026-12-13), docs/tracking/branches/cursor/stage2-b14/lane-weights.json at evidence 626471173 (run 49097880004; 0 of 44 files unread); mean 1016 s, largest 1016 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1016 s; planned/test seconds: 1 1016/716, 2 1016/508, 3 1015/548, 4 1015/645, 5 1015/586, 6 1016/503, 7 1016/526, 8 1015/550, 9 1016/539, 10 1015/603, 11 1015/480, 12 1015/533, 13 1016/554, 14 1016/574, 15 1015/451, 16 1015/656
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49119515173-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49119515173-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49119515173-local-webkit
  - 1: [e2e:teardown] deleted 121 user(s) owned by process 49119515173-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49119515173-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 49119515173-local-3
  - 4: [e2e:teardown] deleted 9 user(s) owned by process 49119515173-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 49119515173-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 49119515173-local-6
  - 7: [e2e:teardown] deleted 49 user(s) owned by process 49119515173-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 49119515173-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 49119515173-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 49119515173-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 49119515173-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 49119515173-local-12
  - 13: [e2e:teardown] deleted 9 user(s) owned by process 49119515173-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 49119515173-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 49119515173-local-15
  - 16: [e2e:teardown] deleted 21 user(s) owned by process 49119515173-local-16
  - repeat: not found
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
- Step failure:
Step smoke: outcome failure
  
- admin-translations-governance.spec.ts / U4g bulk approval, order and orphans / TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state / desktop-1280 — Test timeout of 300000ms exceeded.

## Lane 3
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-system-records.spec.ts / FAILURE CRAWL — the safety console's records: overview, log, readings, languages, quality and notices (DEC-459 c) / FCR-83 /admin/safety as staff: loads clean and says every failed read / mobile-360 — Error: /admin/safety rpc admin_screening_tests (network): the read failed and the screen said nothing (no failure notice)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
