# Local backend proof (non-gating)

- Commit: `102b9e3a0c07c8c1d921b6483628aaedfc73ab9c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49459000756

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 564 | 77 | applied 677/677 | 67 | 0 | 0 | 21 | 88 |
| email | 197 | 66 | applied 677/677 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1152 | 96 | applied 677/677 | 89 | 0 | 1 | 24 | 114 |
| 1 | 718 | 67 | applied 677/677 | 322 | 0 | 0 | 86 | 408 |
| 2 | 668 | 76 | applied 677/677 | 168 | 0 | 0 | 8 | 176 |
| 3 | 688 | 78 | applied 677/677 | 105 | 0 | 0 | 29 | 134 |
| 4 | 896 | 98 | applied 677/677 | 167 | 0 | 0 | 87 | 254 |
| 5 | 720 | 74 | applied 677/677 | 172 | 0 | 0 | 6 | 178 |
| 6 | 860 | 100 | applied 677/677 | 148 | 0 | 0 | 56 | 204 |
| 7 | 657 | 77 | applied 677/677 | 128 | 0 | 0 | 6 | 134 |
| 8 | 707 | 78 | applied 677/677 | 187 | 0 | 0 | 11 | 198 |
| 9 | 673 | 72 | applied 677/677 | 135 | 0 | 0 | 5 | 140 |
| 10 | 681 | 75 | applied 677/677 | 195 | 0 | 0 | 22 | 217 |
| 11 | 845 | 99 | applied 677/677 | 141 | 0 | 0 | 47 | 188 |
| 12 | 843 | 98 | applied 677/677 | 178 | 0 | 0 | 6 | 184 |
| 13 | 769 | 75 | applied 677/677 | 249 | 0 | 0 | 15 | 264 |
| 14 | 732 | 76 | applied 677/677 | 216 | 0 | 0 | 4 | 220 |
| 15 | 688 | 77 | applied 677/677 | 203 | 0 | 0 | 11 | 214 |
| 16 | 698 | 78 | applied 677/677 | 151 | 0 | 0 | 5 | 156 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3027 | 0 | 1 | 449 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1152 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 13, 1 8, 2 9, 3 9, 4 14, 5 9, 6 14, 7 9, 8 9, 9 9, 10 9, 11 14, 12 14, 13 9, 14 9, 15 9, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49441082127 (2026-12-15), docs/tracking/lane-weights.json at evidence 6ce43f7bf (run 49441082127; 0 of 47 files unread); mean 1081 s, largest 1082 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 1082 s; planned/test seconds: 1 1082/548, 2 1082/496, 3 1081/521, 4 1080/682, 5 1082/532, 6 1080/632, 7 1082/489, 8 1082/533, 9 1082/490, 10 1082/514, 11 1081/624, 12 1081/609, 13 1081/578, 14 1082/536, 15 1082/504, 16 1082/520
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49459000756-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49459000756-local-email
  - webkit: [e2e:teardown] deleted 5 user(s) owned by process 49459000756-local-webkit
  - 1: [e2e:teardown] deleted 23 user(s) owned by process 49459000756-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49459000756-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49459000756-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 49459000756-local-4
  - 5: [e2e:teardown] deleted 57 user(s) owned by process 49459000756-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 49459000756-local-6
  - 7: [e2e:teardown] deleted 27 user(s) owned by process 49459000756-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 49459000756-local-8
  - 9: [e2e:teardown] deleted 47 user(s) owned by process 49459000756-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 49459000756-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 49459000756-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 49459000756-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 49459000756-local-13
  - 14: [e2e:teardown] deleted 61 user(s) owned by process 49459000756-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 49459000756-local-15
  - 16: [e2e:teardown] deleted 55 user(s) owned by process 49459000756-local-16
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

## Lane webkit
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / webkit-1280 — Test timeout of 60000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
