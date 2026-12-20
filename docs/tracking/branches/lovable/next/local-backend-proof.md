# Local backend proof (non-gating)

- Commit: `0142eeaa87d3d2a8a1893d2eedc9eb0f9b77ef4f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50602123762

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 622 | 99 | applied 696/696 | 67 | 0 | 0 | 21 | 88 |
| email | 253 | 103 | applied 696/696 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1098 | 100 | applied 696/696 | 90 | 0 | 0 | 24 | 114 |
| 1 | 883 | 91 | applied 696/696 | 365 | 0 | 0 | 77 | 442 |
| 2 | 830 | 100 | applied 696/696 | 103 | 0 | 0 | 21 | 124 |
| 3 | 714 | 82 | applied 696/696 | 139 | 0 | 0 | 9 | 148 |
| 4 | 745 | 70 | applied 696/696 | 152 | 0 | 0 | 20 | 172 |
| 5 | 687 | 81 | applied 696/696 | 195 | 0 | 0 | 30 | 225 |
| 6 | 687 | 78 | applied 696/696 | 168 | 0 | 0 | 2 | 170 |
| 7 | 757 | 97 | applied 696/696 | 143 | 0 | 0 | 17 | 160 |
| 8 | 767 | 92 | applied 696/696 | 154 | 0 | 0 | 78 | 232 |
| 9 | 739 | 71 | applied 696/696 | 186 | 0 | 0 | 8 | 194 |
| 10 | 691 | 63 | applied 696/696 | 200 | 0 | 0 | 4 | 204 |
| 11 | 851 | 99 | applied 696/696 | 189 | 0 | 0 | 65 | 254 |
| 12 | 750 | 81 | applied 696/696 | 156 | 0 | 0 | 42 | 198 |
| 13 | 784 | 92 | applied 696/696 | 220 | 0 | 0 | 10 | 230 |
| 14 | 737 | 78 | applied 696/696 | 284 | 0 | 0 | 2 | 286 |
| 15 | 685 | 78 | applied 696/696 | 132 | 0 | 0 | 18 | 150 |
| 16 | 759 | 72 | applied 696/696 | 130 | 0 | 0 | 6 | 136 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3079 | 0 | 0 | 454 | 3533 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1098 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 15, webkit 14, 1 12, 2 14, 3 11, 4 8, 5 10, 6 9, 7 13, 8 12, 9 9, 10 7, 11 14, 12 11, 13 12, 14 9, 15 9, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 151 files, weights from run 50483057327 (2026-12-19), docs/tracking/branches/cursor/stage3-b2/lane-weights.json at evidence 4780ff290 (run 50483057327; 0 of 54 files unread); mean 1047 s, largest 1049 s (+0 %); alone: none; unweighed (median 37 s): none; repeat budget 1049 s; planned/test seconds: 1 1047/671, 2 1048/611, 3 1047/525, 4 1047/561, 5 1047/496, 6 1047/496, 7 1047/544, 8 1047/554, 9 1049/558, 10 1047/532, 11 1049/638, 12 1047/554, 13 1047/556, 14 1047/532, 15 1047/494, 16 1047/573
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50602123762-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50602123762-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50602123762-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 50602123762-local-1
  - 2: [e2e:teardown] deleted 23 user(s) owned by process 50602123762-local-2
  - 3: [e2e:teardown] deleted 11 user(s) owned by process 50602123762-local-3
  - 4: [e2e:teardown] deleted 89 user(s) owned by process 50602123762-local-4
  - 5: [e2e:teardown] deleted 11 user(s) owned by process 50602123762-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 50602123762-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 50602123762-local-7
  - 8: [e2e:teardown] deleted 57 user(s) owned by process 50602123762-local-8
  - 9: [e2e:teardown] deleted 13 user(s) owned by process 50602123762-local-9
  - 10: [e2e:teardown] deleted 71 user(s) owned by process 50602123762-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 50602123762-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 50602123762-local-12
  - 13: [e2e:teardown] deleted 63 user(s) owned by process 50602123762-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 50602123762-local-14
  - 15: [e2e:teardown] deleted 25 user(s) owned by process 50602123762-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 50602123762-local-16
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
RLS on 128 of 128 public tables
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
