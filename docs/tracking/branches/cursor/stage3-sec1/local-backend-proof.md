# Local backend proof (non-gating)

- Commit: `4826fb91e719c1b59b7c69680160026db862bf57`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53083406079

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 649 | 109 | applied 832/832 | 67 | 0 | 0 | 21 | 88 |
| email | 265 | 115 | applied 832/832 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1043 | 116 | applied 832/832 | 92 | 0 | 0 | 24 | 116 |
| 1 | 898 | 105 | applied 832/832 | 139 | 0 | 0 | 15 | 154 |
| 2 | 1015 | 134 | applied 832/832 | 168 | 0 | 0 | 40 | 208 |
| 3 | 831 | 104 | applied 832/832 | 255 | 0 | 0 | 74 | 329 |
| 4 | 931 | 122 | applied 832/832 | 134 | 0 | 0 | 12 | 146 |
| 5 | 828 | 103 | applied 832/832 | 190 | 0 | 0 | 12 | 202 |
| 6 | 833 | 106 | applied 832/832 | 235 | 0 | 0 | 41 | 276 |
| 7 | 933 | 127 | applied 832/832 | 199 | 0 | 0 | 15 | 214 |
| 8 | 809 | 94 | applied 832/832 | 270 | 0 | 0 | 6 | 276 |
| 9 | 1044 | 136 | applied 832/832 | 195 | 0 | 0 | 1 | 196 |
| 10 | 788 | 94 | applied 832/832 | 197 | 0 | 0 | 65 | 262 |
| 11 | 765 | 106 | applied 832/832 | 203 | 0 | 0 | 27 | 230 |
| 12 | 981 | 121 | applied 832/832 | 207 | 0 | 0 | 25 | 232 |
| 13 | 898 | 106 | applied 832/832 | 179 | 0 | 0 | 53 | 232 |
| 14 | 855 | 95 | applied 832/832 | 284 | 0 | 0 | 22 | 306 |
| 15 | 826 | 119 | applied 832/832 | 235 | 0 | 0 | 5 | 240 |
| 16 | 978 | 133 | applied 832/832 | 204 | 0 | 0 | 20 | 224 |
| repeat | 793 | 139 | applied 832/832 | 360 | 0 | 0 | 0 | 360 |
| TOTAL | — | — | — | 3819 | 0 | 0 | 478 | 4297 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 9 1044 s
- Repeat lane (DEC-283): Repeat cost: weights from run 53022290703 (2026-12-31), docs/tracking/branches/lovable/next/lane-weights.json at evidence 18063c566 (run 53022290703; 0 of 80 files unread); mean 2.4 s a repeated test, 71.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 6 on both projects; 30 tests selected, 30 repeated; budget 1252 s at 2.4 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 16, email 17, webkit 17, 1 15, 2 21, 3 14, 4 19, 5 15, 6 15, 7 20, 8 13, 9 21, 10 13, 11 15, 12 18, 13 15, 14 13, 15 17, 16 21, repeat 22
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53022290703 (2026-12-31), docs/tracking/branches/lovable/next/lane-weights.json at evidence 18063c566 (run 53022290703; 0 of 80 files unread); mean 1250 s, largest 1252 s (+0 %); alone: none; unweighed (median 39 s): none; repeat budget 1252 s; planned/test seconds: 1 1252/672, 2 1250/737, 3 1251/602, 4 1249/681, 5 1249/605, 6 1251/605, 7 1251/695, 8 1251/609, 9 1249/767, 10 1251/589, 11 1251/550, 12 1250/718, 13 1250/663, 14 1250/651, 15 1250/611, 16 1251/728
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53083406079-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53083406079-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53083406079-local-webkit
  - 1: [e2e:teardown] deleted 155 user(s) owned by process 53083406079-local-1
  - 2: [e2e:teardown] deleted 63 user(s) owned by process 53083406079-local-2
  - 3: [e2e:teardown] deleted 17 user(s) owned by process 53083406079-local-3
  - 4: [e2e:teardown] deleted 63 user(s) owned by process 53083406079-local-4
  - 5: [e2e:teardown] deleted 91 user(s) owned by process 53083406079-local-5
  - 6: [e2e:teardown] deleted 45 user(s) owned by process 53083406079-local-6
  - 7: [e2e:teardown] deleted 51 user(s) owned by process 53083406079-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 53083406079-local-8
  - 9: [e2e:teardown] deleted 37 user(s) owned by process 53083406079-local-9
  - 10: [e2e:teardown] deleted 37 user(s) owned by process 53083406079-local-10
  - 11: [e2e:teardown] deleted 63 user(s) owned by process 53083406079-local-11
  - 12: [e2e:teardown] deleted 31 user(s) owned by process 53083406079-local-12
  - 13: [e2e:teardown] deleted 17 user(s) owned by process 53083406079-local-13
  - 14: [e2e:teardown] deleted 55 user(s) owned by process 53083406079-local-14
  - 15: [e2e:teardown] deleted 9 user(s) owned by process 53083406079-local-15
  - 16: [e2e:teardown] deleted 9 user(s) owned by process 53083406079-local-16
  - repeat: [e2e:teardown] deleted 854 user(s) owned by process 53083406079-local-repeat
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
