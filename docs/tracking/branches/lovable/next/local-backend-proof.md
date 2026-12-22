# Local backend proof (non-gating)

- Commit: `2c553264490603fd3776405e47d1625716b00386`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51176005555

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 550 | 80 | applied 716/716 | 67 | 0 | 0 | 21 | 88 |
| email | 426 | 77 | applied 716/716 | 6 | 0 | 0 | 0 | 6 |
| webkit | 864 | 79 | applied 716/716 | 90 | 0 | 0 | 24 | 114 |
| 1 | 780 | 70 | applied 716/716 | 268 | 0 | 0 | 85 | 353 |
| 2 | 782 | 91 | applied 716/716 | 110 | 0 | 0 | 12 | 122 |
| 3 | 749 | 82 | applied 716/716 | 82 | 0 | 0 | 36 | 118 |
| 4 | 858 | 110 | applied 716/716 | 183 | 0 | 0 | 21 | 204 |
| 5 | 686 | 80 | applied 716/716 | 167 | 0 | 0 | 31 | 198 |
| 6 | 876 | 92 | applied 716/716 | 202 | 0 | 0 | 38 | 240 |
| 7 | 853 | 112 | applied 716/716 | 119 | 0 | 0 | 3 | 122 |
| 8 | 661 | 84 | applied 716/716 | 154 | 0 | 0 | 12 | 166 |
| 9 | 853 | 103 | applied 716/716 | 132 | 0 | 0 | 16 | 148 |
| 10 | 739 | 87 | applied 716/716 | 185 | 0 | 0 | 1 | 186 |
| 11 | 868 | 98 | applied 716/716 | 229 | 0 | 0 | 7 | 236 |
| 12 | 1023 | 106 | applied 716/716 | 230 | 0 | 0 | 0 | 230 |
| 13 | 833 | 98 | applied 716/716 | 127 | 0 | 0 | 15 | 142 |
| 14 | 700 | 68 | applied 716/716 | 253 | 0 | 0 | 51 | 304 |
| 15 | 847 | 82 | applied 716/716 | 249 | 0 | 0 | 77 | 326 |
| 16 | 956 | 108 | applied 716/716 | 293 | 0 | 1 | 6 | 300 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3146 | 0 | 1 | 456 | 3603 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 12 1023 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 10, email 10, webkit 10, 1 8, 2 12, 3 11, 4 16, 5 10, 6 12, 7 16, 8 11, 9 14, 10 12, 11 14, 12 15, 13 14, 14 8, 15 11, 16 16, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 51144176820 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence 74a6fec0c (run 51144176820; 0 of 60 files unread); mean 1050 s, largest 1052 s (+0 %); alone: none; unweighed (median 39 s): none; repeat budget 1052 s; planned/test seconds: 1 1050/608, 2 1050/554, 3 1050/550, 4 1052/625, 5 1051/507, 6 1050/646, 7 1052/617, 8 1050/462, 9 1052/621, 10 1050/538, 11 1052/637, 12 1050/785, 13 1049/617, 14 1050/506, 15 1052/652, 16 1050/732
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51176005555-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51176005555-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51176005555-local-webkit
  - 1: [e2e:teardown] deleted 61 user(s) owned by process 51176005555-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 51176005555-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 51176005555-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 51176005555-local-4
  - 5: [e2e:teardown] deleted 25 user(s) owned by process 51176005555-local-5
  - 6: [e2e:teardown] deleted 67 user(s) owned by process 51176005555-local-6
  - 7: [e2e:teardown] deleted 19 user(s) owned by process 51176005555-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 51176005555-local-8
  - 9: [e2e:teardown] deleted 53 user(s) owned by process 51176005555-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 51176005555-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 51176005555-local-11
  - 12: [e2e:teardown] deleted 33 user(s) owned by process 51176005555-local-12
  - 13: [e2e:teardown] deleted 17 user(s) owned by process 51176005555-local-13
  - 14: [e2e:teardown] deleted 69 user(s) owned by process 51176005555-local-14
  - 15: [e2e:teardown] deleted 51 user(s) owned by process 51176005555-local-15
  - 16: [e2e:teardown] deleted 111 user(s) owned by process 51176005555-local-16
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

## Lane 16
- post-wizard-specs.spec.ts / POSTING WIZARD / PW-19 the seller's own phrase survives into the suggestion / mobile-360 — Error: expect(locator).toBeVisible() failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
