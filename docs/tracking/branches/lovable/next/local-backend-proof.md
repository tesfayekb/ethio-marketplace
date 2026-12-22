# Local backend proof (non-gating)

- Commit: `6daf7159a3d556457d6cc37a4e9f58e8eda6e559`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51118100539

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 654 | 105 | applied 716/716 | 67 | 0 | 0 | 21 | 88 |
| email | 197 | 68 | applied 716/716 | 6 | 0 | 0 | 0 | 6 |
| webkit | 845 | 79 | applied 716/716 | 90 | 0 | 0 | 24 | 114 |
| 1 | 961 | 101 | applied 716/716 | 307 | 0 | 0 | 71 | 378 |
| 2 | 753 | 79 | applied 716/716 | 103 | 0 | 0 | 25 | 128 |
| 3 | 756 | 79 | applied 716/716 | 128 | 0 | 0 | 18 | 146 |
| 4 | 831 | 87 | applied 716/716 | 145 | 0 | 0 | 15 | 160 |
| 5 | 694 | 70 | applied 716/716 | 141 | 0 | 0 | 62 | 203 |
| 6 | 964 | 112 | applied 716/716 | 219 | 0 | 0 | 11 | 230 |
| 7 | 722 | 80 | applied 716/716 | 135 | 0 | 0 | 7 | 142 |
| 8 | 852 | 105 | applied 716/716 | 174 | 0 | 0 | 0 | 174 |
| 9 | 686 | 87 | applied 716/716 | 124 | 0 | 0 | 24 | 148 |
| 10 | 733 | 81 | applied 716/716 | 262 | 0 | 0 | 42 | 304 |
| 11 | 881 | 98 | applied 716/716 | 206 | 0 | 0 | 44 | 250 |
| 12 | 847 | 96 | applied 716/716 | 221 | 0 | 0 | 5 | 226 |
| 13 | 901 | 102 | applied 716/716 | 248 | 0 | 1 | 49 | 298 |
| 14 | 673 | 67 | applied 716/716 | 199 | 0 | 0 | 19 | 218 |
| 15 | 923 | 117 | applied 716/716 | 213 | 0 | 0 | 9 | 222 |
| 16 | 744 | 70 | applied 716/716 | 158 | 0 | 0 | 10 | 168 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3146 | 0 | 1 | 456 | 3603 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 6 964 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 15, email 8, webkit 10, 1 14, 2 10, 3 10, 4 11, 5 8, 6 16, 7 10, 8 15, 9 11, 10 10, 11 13, 12 13, 13 14, 14 8, 15 17, 16 8, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 51066287736 (2026-12-22), docs/tracking/lane-weights.json at evidence 40e8c22dd (run 51066287736; 0 of 60 files unread); mean 1131 s, largest 1133 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 1133 s; planned/test seconds: 1 1133/742, 2 1133/556, 3 1131/564, 4 1132/578, 5 1130/517, 6 1131/716, 7 1133/535, 8 1132/621, 9 1131/502, 10 1131/532, 11 1130/662, 12 1133/605, 13 1131/677, 14 1131/506, 15 1130/687, 16 1130/567
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51118100539-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51118100539-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51118100539-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 51118100539-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 51118100539-local-2
  - 3: [e2e:teardown] deleted 51 user(s) owned by process 51118100539-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 51118100539-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 51118100539-local-5
  - 6: [e2e:teardown] deleted 53 user(s) owned by process 51118100539-local-6
  - 7: [e2e:teardown] deleted 37 user(s) owned by process 51118100539-local-7
  - 8: [e2e:teardown] deleted 65 user(s) owned by process 51118100539-local-8
  - 9: [e2e:teardown] deleted 53 user(s) owned by process 51118100539-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 51118100539-local-10
  - 11: [e2e:teardown] deleted 59 user(s) owned by process 51118100539-local-11
  - 12: [e2e:teardown] deleted 113 user(s) owned by process 51118100539-local-12
  - 13: [e2e:teardown] deleted 13 user(s) owned by process 51118100539-local-13
  - 14: [e2e:teardown] deleted 5 user(s) owned by process 51118100539-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 51118100539-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 51118100539-local-16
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

## Lane 13
- admin-categories-console.spec.ts / C2 categories console / CT-8 every verb is reachable from the editor with no horizontal scroll / desktop-1280 — Error: expect(locator).toBeVisible() failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
