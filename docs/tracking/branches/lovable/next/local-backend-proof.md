# Local backend proof (non-gating)

- Commit: `af343ca9952b685e2279e268347450da7e745d64`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53022290703

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 607 | 106 | applied 823/823 | 67 | 0 | 0 | 21 | 88 |
| email | 268 | 121 | applied 823/823 | 6 | 0 | 0 | 0 | 6 |
| webkit | 925 | 94 | applied 823/823 | 92 | 0 | 0 | 24 | 116 |
| 1 | 862 | 101 | applied 823/823 | 173 | 0 | 0 | 59 | 232 |
| 2 | 920 | 109 | applied 823/823 | 208 | 0 | 1 | 17 | 226 |
| 3 | 863 | 96 | applied 823/823 | 279 | 0 | 0 | 79 | 358 |
| 4 | 866 | 112 | applied 823/823 | 134 | 0 | 0 | 14 | 148 |
| 5 | 1002 | 139 | applied 823/823 | 197 | 0 | 0 | 17 | 214 |
| 6 | 933 | 134 | applied 823/823 | 206 | 0 | 0 | 0 | 206 |
| 7 | 837 | 118 | applied 823/823 | 187 | 0 | 0 | 13 | 200 |
| 8 | 1005 | 133 | applied 823/823 | 169 | 0 | 0 | 59 | 228 |
| 9 | 813 | 106 | applied 823/823 | 216 | 0 | 0 | 54 | 270 |
| 10 | 1073 | 149 | applied 823/823 | 311 | 0 | 0 | 7 | 318 |
| 11 | 802 | 107 | applied 823/823 | 193 | 0 | 0 | 37 | 230 |
| 12 | 960 | 129 | applied 823/823 | 255 | 0 | 0 | 1 | 256 |
| 13 | 984 | 133 | applied 823/823 | 200 | 0 | 0 | 7 | 207 |
| 14 | 991 | 140 | applied 823/823 | 148 | 0 | 0 | 36 | 184 |
| 15 | 813 | 104 | applied 823/823 | 211 | 0 | 0 | 13 | 224 |
| 16 | 946 | 123 | applied 823/823 | 200 | 0 | 0 | 20 | 220 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3452 | 0 | 1 | 478 | 3931 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 10 1073 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 15, email 18, webkit 13, 1 14, 2 16, 3 13, 4 16, 5 22, 6 21, 7 18, 8 21, 9 15, 10 24, 11 15, 12 20, 13 21, 14 22, 15 15, 16 18, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52978978347 (2026-12-31), docs/tracking/branches/lovable/next/lane-weights.json at evidence 61ffb4be2 (run 52978978347; 0 of 80 files unread); mean 1217 s, largest 1218 s (+0 %); alone: none; unweighed (median 35 s): none; repeat budget 1218 s; planned/test seconds: 1 1216/656, 2 1217/683, 3 1216/667, 4 1216/645, 5 1218/737, 6 1216/680, 7 1218/598, 8 1216/753, 9 1217/593, 10 1216/808, 11 1218/580, 12 1217/717, 13 1218/733, 14 1217/730, 15 1218/596, 16 1216/694
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53022290703-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53022290703-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53022290703-local-webkit
  - 1: [e2e:teardown] deleted 35 user(s) owned by process 53022290703-local-1
  - 2: [e2e:teardown] deleted 89 user(s) owned by process 53022290703-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 53022290703-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 53022290703-local-4
  - 5: [e2e:teardown] deleted 29 user(s) owned by process 53022290703-local-5
  - 6: [e2e:teardown] deleted 103 user(s) owned by process 53022290703-local-6
  - 7: [e2e:teardown] deleted 75 user(s) owned by process 53022290703-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 53022290703-local-8
  - 9: [e2e:teardown] deleted 17 user(s) owned by process 53022290703-local-9
  - 10: [e2e:teardown] deleted 103 user(s) owned by process 53022290703-local-10
  - 11: [e2e:teardown] deleted 73 user(s) owned by process 53022290703-local-11
  - 12: [e2e:teardown] deleted 55 user(s) owned by process 53022290703-local-12
  - 13: [e2e:teardown] deleted 51 user(s) owned by process 53022290703-local-13
  - 14: [e2e:teardown] deleted 19 user(s) owned by process 53022290703-local-14
  - 15: [e2e:teardown] deleted 45 user(s) owned by process 53022290703-local-15
  - 16: [e2e:teardown] deleted 19 user(s) owned by process 53022290703-local-16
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
RLS on 201 of 201 public tables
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

## Lane 2
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
