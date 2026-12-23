# Local backend proof (non-gating)

- Commit: `6bde2c1deb978479937dc4f419b1e8696c39c2b9`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51423567977

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 626 | 102 | applied 716/716 | 67 | 0 | 0 | 21 | 88 |
| email | 259 | 86 | applied 716/716 | 6 | 0 | 0 | 0 | 6 |
| webkit | 891 | 79 | applied 716/716 | 90 | 0 | 0 | 24 | 114 |
| 1 | 835 | 80 | applied 716/716 | 286 | 0 | 0 | 92 | 378 |
| 2 | 1044 | 89 | applied 716/716 | 156 | 0 | 0 | 12 | 168 |
| 3 | 682 | 85 | applied 716/716 | 223 | 0 | 0 | 13 | 236 |
| 4 | 810 | 82 | applied 716/716 | 100 | 0 | 0 | 24 | 124 |
| 5 | 856 | 100 | applied 716/716 | 119 | 0 | 0 | 13 | 132 |
| 6 | 677 | 71 | applied 716/716 | 199 | 0 | 0 | 19 | 218 |
| 7 | 720 | 72 | applied 716/716 | 181 | 0 | 0 | 45 | 226 |
| 8 | 912 | 104 | applied 716/716 | 207 | 0 | 0 | 61 | 268 |
| 9 | 899 | 99 | applied 716/716 | 260 | 0 | 0 | 2 | 262 |
| 10 | 773 | 81 | applied 716/716 | 127 | 0 | 0 | 18 | 145 |
| 11 | 1075 | 103 | applied 716/716 | 174 | 0 | 0 | 8 | 182 |
| 12 | 1088 | 100 | applied 716/716 | 157 | 0 | 1 | 10 | 168 |
| 13 | 899 | 104 | applied 716/716 | 186 | 0 | 0 | 0 | 186 |
| 14 | 756 | 73 | applied 716/716 | 155 | 0 | 0 | 7 | 162 |
| 15 | 871 | 103 | applied 716/716 | 234 | 0 | 0 | 50 | 284 |
| 16 | 1000 | 108 | applied 716/716 | 219 | 0 | 0 | 37 | 256 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3146 | 0 | 1 | 456 | 3603 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 12 1088 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 11, webkit 10, 1 10, 2 12, 3 11, 4 11, 5 14, 6 9, 7 9, 8 15, 9 14, 10 10, 11 15, 12 14, 13 15, 14 9, 15 15, 16 15, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 51396803301 (2026-12-23), docs/tracking/branches/cursor/s5-a/lane-weights.json at evidence a896ef427 (run 51396803301; 0 of 61 files unread); mean 1076 s, largest 1078 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1078 s; planned/test seconds: 1 1076/637, 2 1076/576, 3 1075/482, 4 1076/610, 5 1076/637, 6 1078/502, 7 1077/544, 8 1078/691, 9 1078/663, 10 1077/557, 11 1076/594, 12 1076/563, 13 1077/677, 14 1075/568, 15 1076/647, 16 1078/756
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51423567977-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51423567977-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51423567977-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 51423567977-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 51423567977-local-2
  - 3: [e2e:teardown] deleted 63 user(s) owned by process 51423567977-local-3
  - 4: [e2e:teardown] deleted 55 user(s) owned by process 51423567977-local-4
  - 5: [e2e:teardown] deleted 23 user(s) owned by process 51423567977-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 51423567977-local-6
  - 7: [e2e:teardown] deleted 61 user(s) owned by process 51423567977-local-7
  - 8: [e2e:teardown] deleted 45 user(s) owned by process 51423567977-local-8
  - 9: [e2e:teardown] deleted 61 user(s) owned by process 51423567977-local-9
  - 10: [e2e:teardown] deleted 17 user(s) owned by process 51423567977-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 51423567977-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 51423567977-local-12
  - 13: [e2e:teardown] deleted 61 user(s) owned by process 51423567977-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 51423567977-local-14
  - 15: [e2e:teardown] deleted 63 user(s) owned by process 51423567977-local-15
  - 16: [e2e:teardown] deleted 45 user(s) owned by process 51423567977-local-16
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

## Lane 12
- admin-monetisation.spec.ts / P-1b Admin › Monetisation / MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow / mobile-360 — Test timeout of 60000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
