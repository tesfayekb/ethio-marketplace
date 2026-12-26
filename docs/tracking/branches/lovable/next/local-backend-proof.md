# Local backend proof (non-gating)

- Commit: `1cff439757388f7f5803a1cae7f045f406ff3c79`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51971669384

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 627 | 91 | applied 758/758 | 67 | 0 | 0 | 21 | 88 |
| email | 230 | 79 | applied 758/758 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1001 | 90 | applied 758/758 | 90 | 0 | 0 | 24 | 114 |
| 1 | 990 | 118 | applied 758/758 | 305 | 0 | 0 | 112 | 417 |
| 2 | 759 | 89 | applied 758/758 | 137 | 0 | 0 | 19 | 156 |
| 3 | 844 | 90 | applied 758/758 | 120 | 0 | 0 | 46 | 166 |
| 4 | 924 | 127 | applied 758/758 | 113 | 0 | 0 | 9 | 122 |
| 5 | 694 | 75 | applied 758/758 | 201 | 0 | 0 | 17 | 218 |
| 6 | 824 | 95 | applied 758/758 | 213 | 0 | 0 | 11 | 224 |
| 7 | 907 | 125 | applied 758/758 | 143 | 0 | 0 | 3 | 146 |
| 8 | 745 | 74 | applied 758/758 | 262 | 0 | 1 | 19 | 282 |
| 9 | 892 | 91 | applied 758/758 | 283 | 0 | 0 | 3 | 286 |
| 10 | 965 | 118 | applied 758/758 | 217 | 0 | 0 | 5 | 222 |
| 11 | 753 | 75 | applied 758/758 | 234 | 0 | 0 | 64 | 298 |
| 12 | 880 | 103 | applied 758/758 | 174 | 0 | 0 | 16 | 190 |
| 13 | 824 | 103 | applied 758/758 | 182 | 0 | 0 | 18 | 200 |
| 14 | 897 | 104 | applied 758/758 | 207 | 0 | 0 | 61 | 268 |
| 15 | 908 | 102 | applied 758/758 | 204 | 0 | 0 | 4 | 208 |
| 16 | 775 | 74 | applied 758/758 | 136 | 0 | 0 | 16 | 152 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3294 | 0 | 1 | 468 | 3763 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1001 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 12, email 10, webkit 12, 1 18, 2 11, 3 12, 4 19, 5 9, 6 13, 7 19, 8 9, 9 13, 10 17, 11 9, 12 15, 13 15, 14 15, 15 15, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 165 files, weights from run 51962790651 (2026-12-26), docs/tracking/branches/cursor/s5-c/lane-weights.json at evidence a7bd1960c (run 51962790651; 0 of 67 files unread); mean 1120 s, largest 1121 s (+0 %); alone: none; unweighed (median 37 s): none; repeat budget 1121 s; planned/test seconds: 1 1120/754, 2 1121/554, 3 1119/639, 4 1119/678, 5 1119/514, 6 1119/610, 7 1119/666, 8 1121/572, 9 1120/685, 10 1119/718, 11 1119/572, 12 1120/634, 13 1119/579, 14 1119/663, 15 1119/678, 16 1121/594
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51971669384-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51971669384-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51971669384-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 51971669384-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 51971669384-local-2
  - 3: [e2e:teardown] deleted 57 user(s) owned by process 51971669384-local-3
  - 4: [e2e:teardown] deleted 21 user(s) owned by process 51971669384-local-4
  - 5: [e2e:teardown] deleted 151 user(s) owned by process 51971669384-local-5
  - 6: [e2e:teardown] deleted 19 user(s) owned by process 51971669384-local-6
  - 7: [e2e:teardown] deleted 15 user(s) owned by process 51971669384-local-7
  - 8: [e2e:teardown] deleted 69 user(s) owned by process 51971669384-local-8
  - 9: [e2e:teardown] deleted 51 user(s) owned by process 51971669384-local-9
  - 10: [e2e:teardown] deleted 31 user(s) owned by process 51971669384-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 51971669384-local-11
  - 12: [e2e:teardown] deleted 27 user(s) owned by process 51971669384-local-12
  - 13: [e2e:teardown] deleted 45 user(s) owned by process 51971669384-local-13
  - 14: [e2e:teardown] deleted 27 user(s) owned by process 51971669384-local-14
  - 15: [e2e:teardown] deleted 91 user(s) owned by process 51971669384-local-15
  - 16: [e2e:teardown] deleted 45 user(s) owned by process 51971669384-local-16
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
RLS on 177 of 177 public tables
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

## Lane 8
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
