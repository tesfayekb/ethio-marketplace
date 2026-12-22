# Local backend proof (non-gating)

- Commit: `4c9cb1231b0effe94dc224f86d073bc753f8d7a0`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51066287736

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 554 | 79 | applied 716/716 | 67 | 0 | 0 | 21 | 88 |
| email | 216 | 80 | applied 716/716 | 6 | 0 | 0 | 0 | 6 |
| webkit | 969 | 82 | applied 716/716 | 90 | 0 | 0 | 24 | 114 |
| 1 | 932 | 101 | applied 716/716 | 301 | 0 | 0 | 109 | 410 |
| 2 | 809 | 71 | applied 716/716 | 153 | 0 | 0 | 13 | 166 |
| 3 | 885 | 104 | applied 716/716 | 131 | 0 | 0 | 87 | 218 |
| 4 | 1158 | 81 | applied 716/716 | 165 | 0 | 0 | 13 | 178 |
| 5 | 743 | 85 | applied 716/716 | 191 | 0 | 0 | 15 | 206 |
| 6 | 759 | 87 | applied 716/716 | 162 | 0 | 0 | 26 | 188 |
| 7 | 834 | 103 | applied 716/716 | 193 | 0 | 0 | 1 | 194 |
| 8 | 918 | 102 | applied 716/716 | 157 | 0 | 0 | 25 | 182 |
| 9 | 854 | 83 | applied 716/716 | 218 | 0 | 0 | 0 | 218 |
| 10 | 865 | 112 | applied 716/716 | 125 | 0 | 0 | 21 | 146 |
| 11 | 768 | 90 | applied 716/716 | 243 | 0 | 0 | 65 | 308 |
| 12 | 733 | 81 | applied 716/716 | 160 | 0 | 0 | 8 | 168 |
| 13 | 832 | 95 | applied 716/716 | 150 | 0 | 0 | 7 | 157 |
| 14 | 747 | 84 | applied 716/716 | 218 | 0 | 0 | 8 | 226 |
| 15 | 871 | 102 | applied 716/716 | 135 | 0 | 0 | 13 | 148 |
| 16 | 1029 | 103 | applied 716/716 | 282 | 0 | 0 | 0 | 282 |
| repeat | 602 | 80 | applied 716/716 | 444 | 0 | 0 | 0 | 444 |
| TOTAL | — | — | — | 3591 | 0 | 0 | 456 | 4047 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 4 1158 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51054233024 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1f57a16d8 (run 51054233024; 0 of 60 files unread); mean 2.3 s a repeated test, 84.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 6 on both projects; 37 tests selected, 37 repeated; budget 1100 s at 2.3 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 1 of 1; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 10, email 10, webkit 11, 1 14, 2 9, 3 15, 4 11, 5 11, 6 12, 7 15, 8 14, 9 11, 10 16, 11 12, 12 10, 13 13, 14 10, 15 14, 16 15, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 51054233024 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1f57a16d8 (run 51054233024; 0 of 60 files unread); mean 1098 s, largest 1100 s (+0 %); alone: none; unweighed (median 39 s): none; repeat budget 1100 s; planned/test seconds: 1 1098/713, 2 1100/621, 3 1099/654, 4 1097/611, 5 1098/545, 6 1098/554, 7 1100/613, 8 1098/671, 9 1098/638, 10 1098/624, 11 1098/547, 12 1097/533, 13 1100/609, 14 1100/543, 15 1098/642, 16 1100/806
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51066287736-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51066287736-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51066287736-local-webkit
  - 1: [e2e:teardown] deleted 11 user(s) owned by process 51066287736-local-1
  - 2: [e2e:teardown] deleted 15 user(s) owned by process 51066287736-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 51066287736-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 51066287736-local-4
  - 5: [e2e:teardown] deleted 87 user(s) owned by process 51066287736-local-5
  - 6: [e2e:teardown] deleted 37 user(s) owned by process 51066287736-local-6
  - 7: [e2e:teardown] deleted 65 user(s) owned by process 51066287736-local-7
  - 8: [e2e:teardown] deleted 21 user(s) owned by process 51066287736-local-8
  - 9: [e2e:teardown] deleted 35 user(s) owned by process 51066287736-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 51066287736-local-10
  - 11: [e2e:teardown] deleted 29 user(s) owned by process 51066287736-local-11
  - 12: [e2e:teardown] deleted 61 user(s) owned by process 51066287736-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 51066287736-local-13
  - 14: [e2e:teardown] deleted 35 user(s) owned by process 51066287736-local-14
  - 15: [e2e:teardown] deleted 49 user(s) owned by process 51066287736-local-15
  - 16: [e2e:teardown] deleted 71 user(s) owned by process 51066287736-local-16
  - repeat: [e2e:teardown] deleted 938 user(s) owned by process 51066287736-local-repeat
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
