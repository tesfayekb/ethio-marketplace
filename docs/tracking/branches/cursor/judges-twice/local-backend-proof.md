# Local backend proof (non-gating)

- Commit: `46153e8a8ed26187364b44cc1af3279ec51ee7d0`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53149983182

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 658 | 115 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 266 | 114 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1051 | 117 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 996 | 135 | applied 838/838 | 168 | 0 | 0 | 10 | 178 |
| 2 | 907 | 102 | applied 838/838 | 168 | 0 | 0 | 20 | 188 |
| 3 | 820 | 83 | applied 838/838 | 85 | 0 | 0 | 25 | 110 |
| 4 | 969 | 108 | applied 838/838 | 316 | 0 | 0 | 70 | 386 |
| 5 | 975 | 136 | applied 838/838 | 240 | 0 | 0 | 48 | 288 |
| 6 | 764 | 85 | applied 838/838 | 184 | 0 | 0 | 18 | 202 |
| 7 | 776 | 106 | applied 838/838 | 187 | 0 | 0 | 7 | 194 |
| 8 | 1104 | 136 | applied 838/838 | 196 | 0 | 1 | 73 | 270 |
| 9 | 863 | 106 | applied 838/838 | 136 | 0 | 0 | 36 | 172 |
| 10 | 801 | 106 | applied 838/838 | 235 | 0 | 0 | 63 | 298 |
| 11 | 961 | 124 | applied 838/838 | 286 | 0 | 0 | 0 | 286 |
| 12 | 979 | 142 | applied 838/838 | 186 | 0 | 0 | 6 | 192 |
| 13 | 767 | 106 | applied 838/838 | 228 | 0 | 0 | 22 | 250 |
| 14 | 852 | 105 | applied 838/838 | 218 | 0 | 0 | 2 | 220 |
| 15 | 999 | 125 | applied 838/838 | 227 | 0 | 0 | 24 | 251 |
| 16 | 804 | 103 | applied 838/838 | 239 | 0 | 0 | 9 | 248 |
| repeat | 436 | 106 | applied 838/838 | 180 | 0 | 0 | 0 | 180 |
| TOTAL | — | — | — | 3644 | 0 | 1 | 478 | 4123 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 8 1104 s
- Repeat lane (DEC-283): Repeat cost: weights from run 53131600675 (2027-01-01), docs/tracking/branches/cursor/stage3-set1/lane-weights.json at evidence 631e9a63b (run 53131600675; 0 of 82 files unread); mean 2.1 s a repeated test, 31.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 6 on both projects; 15 tests selected, 15 repeated; budget 1163 s at 2.1 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 17, email 17, webkit 17, 1 21, 2 15, 3 11, 4 16, 5 21, 6 11, 7 15, 8 21, 9 15, 10 15, 11 19, 12 22, 13 15, 14 15, 15 19, 16 14, repeat 15
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53131600675 (2027-01-01), docs/tracking/branches/cursor/stage3-set1/lane-weights.json at evidence 631e9a63b (run 53131600675; 0 of 82 files unread); mean 1162 s, largest 1163 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1163 s; planned/test seconds: 1 1163/743, 2 1162/697, 3 1161/617, 4 1162/746, 5 1161/721, 6 1162/574, 7 1162/554, 8 1161/847, 9 1161/642, 10 1161/579, 11 1163/709, 12 1161/703, 13 1161/565, 14 1161/633, 15 1161/746, 16 1162/604
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53149983182-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53149983182-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53149983182-local-webkit
  - 1: [e2e:teardown] deleted 43 user(s) owned by process 53149983182-local-1
  - 2: [e2e:teardown] deleted 107 user(s) owned by process 53149983182-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 53149983182-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 53149983182-local-4
  - 5: [e2e:teardown] deleted 69 user(s) owned by process 53149983182-local-5
  - 6: [e2e:teardown] deleted 63 user(s) owned by process 53149983182-local-6
  - 7: [e2e:teardown] deleted 113 user(s) owned by process 53149983182-local-7
  - 8: [e2e:teardown] deleted 39 user(s) owned by process 53149983182-local-8
  - 9: [e2e:teardown] deleted 41 user(s) owned by process 53149983182-local-9
  - 10: [e2e:teardown] deleted 37 user(s) owned by process 53149983182-local-10
  - 11: [e2e:teardown] deleted 119 user(s) owned by process 53149983182-local-11
  - 12: [e2e:teardown] deleted 67 user(s) owned by process 53149983182-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 53149983182-local-13
  - 14: [e2e:teardown] deleted 33 user(s) owned by process 53149983182-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 53149983182-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 53149983182-local-16
  - repeat: [e2e:teardown] deleted 98 user(s) owned by process 53149983182-local-repeat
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
RLS on 202 of 202 public tables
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
- phone-frame.spec.ts / width walk (C2g.4) / admin categories at every width / desktop-1280 — Test timeout of 60000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
