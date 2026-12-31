# Local backend proof (non-gating)

- Commit: `644aac299bc84773c82a8732ed4f42e57cca5a2f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52908949171

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 580 | 102 | applied 821/821 | 67 | 0 | 0 | 21 | 88 |
| email | 238 | 105 | applied 821/821 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1185 | 133 | applied 821/821 | 92 | 0 | 0 | 24 | 116 |
| 1 | 1069 | 130 | applied 821/821 | 353 | 0 | 0 | 137 | 490 |
| 2 | 977 | 132 | applied 821/821 | 176 | 0 | 0 | 10 | 186 |
| 3 | 847 | 103 | applied 821/821 | 93 | 0 | 0 | 15 | 108 |
| 4 | 835 | 85 | applied 821/821 | 186 | 0 | 0 | 24 | 210 |
| 5 | 822 | 110 | applied 821/821 | 181 | 0 | 0 | 19 | 200 |
| 6 | 968 | 134 | applied 821/821 | 155 | 0 | 0 | 7 | 162 |
| 7 | 737 | 85 | applied 821/821 | 209 | 0 | 0 | 26 | 235 |
| 8 | 757 | 81 | applied 821/821 | 198 | 0 | 0 | 12 | 210 |
| 9 | 1039 | 125 | applied 821/821 | 162 | 0 | 0 | 18 | 180 |
| 10 | 950 | 130 | applied 821/821 | 192 | 0 | 0 | 12 | 204 |
| 11 | 1026 | 140 | applied 821/821 | 211 | 0 | 0 | 5 | 216 |
| 12 | 1075 | 140 | applied 821/821 | 196 | 0 | 0 | 14 | 210 |
| 13 | 913 | 110 | applied 821/821 | 167 | 0 | 0 | 21 | 188 |
| 14 | 844 | 110 | applied 821/821 | 214 | 0 | 0 | 12 | 226 |
| 15 | 998 | 105 | applied 821/821 | 309 | 0 | 0 | 41 | 350 |
| 16 | 982 | 134 | applied 821/821 | 284 | 0 | 0 | 60 | 344 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3451 | 0 | 0 | 478 | 3929 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1185 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 15, webkit 20, 1 20, 2 20, 3 14, 4 11, 5 16, 6 21, 7 11, 8 11, 9 19, 10 20, 11 22, 12 22, 13 16, 14 16, 15 15, 16 21, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52897964069 (2026-12-31), docs/tracking/branches/cursor/s5-g/lane-weights.json at evidence 50611c4bc (run 52897964069; 0 of 79 files unread); mean 1204 s, largest 1205 s (+0 %); alone: none; unweighed (median 33 s): none; repeat budget 1205 s; planned/test seconds: 1 1204/818, 2 1204/717, 3 1204/649, 4 1205/647, 5 1205/594, 6 1203/706, 7 1204/551, 8 1205/568, 9 1205/781, 10 1204/689, 11 1204/752, 12 1204/796, 13 1204/676, 14 1204/609, 15 1203/771, 16 1205/716
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52908949171-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52908949171-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52908949171-local-webkit
  - 1: [e2e:teardown] deleted 17 user(s) owned by process 52908949171-local-1
  - 2: [e2e:teardown] deleted 61 user(s) owned by process 52908949171-local-2
  - 3: [e2e:teardown] deleted 75 user(s) owned by process 52908949171-local-3
  - 4: [e2e:teardown] deleted 111 user(s) owned by process 52908949171-local-4
  - 5: [e2e:teardown] deleted 93 user(s) owned by process 52908949171-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 52908949171-local-6
  - 7: [e2e:teardown] deleted 43 user(s) owned by process 52908949171-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 52908949171-local-8
  - 9: [e2e:teardown] deleted 99 user(s) owned by process 52908949171-local-9
  - 10: [e2e:teardown] deleted 79 user(s) owned by process 52908949171-local-10
  - 11: [e2e:teardown] deleted 15 user(s) owned by process 52908949171-local-11
  - 12: [e2e:teardown] deleted 19 user(s) owned by process 52908949171-local-12
  - 13: [e2e:teardown] deleted 13 user(s) owned by process 52908949171-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 52908949171-local-14
  - 15: [e2e:teardown] deleted 57 user(s) owned by process 52908949171-local-15
  - 16: [e2e:teardown] deleted 43 user(s) owned by process 52908949171-local-16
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
