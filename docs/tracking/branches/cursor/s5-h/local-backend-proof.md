# Local backend proof (non-gating)

- Commit: `5c030cb979d2bd9d1e9a84a396062d68b5942365`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53290589337

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 571 | 104 | applied 856/856 | 67 | 0 | 0 | 21 | 88 |
| email | 283 | 135 | applied 856/856 | 6 | 0 | 0 | 0 | 6 |
| webkit | 959 | 90 | applied 856/856 | 91 | 0 | 1 | 24 | 116 |
| 1 | 1122 | 153 | applied 856/856 | 183 | 0 | 0 | 29 | 212 |
| 2 | 907 | 107 | applied 856/856 | 140 | 0 | 0 | 16 | 156 |
| 3 | 1092 | 132 | applied 856/856 | 267 | 0 | 0 | 89 | 356 |
| 4 | 1041 | 144 | applied 856/856 | 113 | 0 | 0 | 13 | 126 |
| 5 | 865 | 110 | applied 856/856 | 229 | 0 | 0 | 79 | 308 |
| 6 | 748 | 82 | applied 856/856 | 179 | 0 | 1 | 6 | 186 |
| 7 | 1022 | 129 | applied 856/856 | 243 | 0 | 0 | 12 | 255 |
| 8 | 896 | 111 | applied 856/856 | 287 | 0 | 0 | 49 | 336 |
| 9 | 992 | 131 | applied 856/856 | 266 | 0 | 0 | 40 | 306 |
| 10 | 846 | 109 | applied 856/856 | 211 | 0 | 0 | 7 | 218 |
| 11 | 843 | 114 | applied 856/856 | 180 | 0 | 0 | 18 | 198 |
| 12 | 1030 | 136 | applied 856/856 | 203 | 0 | 0 | 31 | 234 |
| 13 | 755 | 83 | applied 856/856 | 202 | 0 | 0 | 0 | 202 |
| 14 | 996 | 136 | applied 856/856 | 212 | 0 | 0 | 18 | 230 |
| 15 | 983 | 142 | applied 856/856 | 205 | 0 | 0 | 7 | 212 |
| 16 | 780 | 109 | applied 856/856 | 207 | 0 | 0 | 19 | 226 |
| repeat | 1324 | 110 | applied 856/856 | 392 | 0 | 0 | 0 | 392 |
| TOTAL | — | — | — | 3883 | 0 | 2 | 478 | 4363 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1324 s
- Repeat lane (DEC-283): Repeat cost: weights from run 53282753957 (2027-01-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence f7ff3fd71 (run 53282753957; 0 of 84 files unread); mean 6.2 s a repeated test, 297.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 6 test-project measures at the weights' median 2.9 s (e2e/robot-check.spec.ts); Repeat: each 4 on both projects; 48 tests selected, 48 repeated; budget 1252 s at 6.2 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 1 of 1; Repeat in WebKit (DEC-371): 1 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 4 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 21, webkit 12, 1 24, 2 16, 3 20, 4 23, 5 16, 6 11, 7 20, 8 16, 9 20, 10 15, 11 17, 12 21, 13 11, 14 21, 15 22, 16 15, repeat 16
- Lane plan (DEC-375 b): 16 lanes over 177 files, weights from run 53282753957 (2027-01-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence f7ff3fd71 (run 53282753957; 0 of 84 files unread); mean 1251 s, largest 1252 s (+0 %); alone: none; unweighed (median 37 s): robot-check.spec.ts; repeat budget 1252 s; planned/test seconds: 1 1251/849, 2 1251/683, 3 1251/817, 4 1252/780, 5 1251/640, 6 1252/560, 7 1251/762, 8 1251/667, 9 1252/727, 10 1252/619, 11 1251/611, 12 1251/775, 13 1251/575, 14 1251/727, 15 1251/713, 16 1252/576
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53290589337-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53290589337-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53290589337-local-webkit
  - 1: [e2e:teardown] deleted 59 user(s) owned by process 53290589337-local-1
  - 2: [e2e:teardown] deleted 55 user(s) owned by process 53290589337-local-2
  - 3: [e2e:teardown] deleted 61 user(s) owned by process 53290589337-local-3
  - 4: [e2e:teardown] deleted 55 user(s) owned by process 53290589337-local-4
  - 5: [e2e:teardown] deleted 25 user(s) owned by process 53290589337-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 53290589337-local-6
  - 7: [e2e:teardown] deleted 59 user(s) owned by process 53290589337-local-7
  - 8: [e2e:teardown] deleted 65 user(s) owned by process 53290589337-local-8
  - 9: [e2e:teardown] deleted 89 user(s) owned by process 53290589337-local-9
  - 10: [e2e:teardown] deleted 17 user(s) owned by process 53290589337-local-10
  - 11: [e2e:teardown] deleted 31 user(s) owned by process 53290589337-local-11
  - 12: [e2e:teardown] deleted 31 user(s) owned by process 53290589337-local-12
  - 13: [e2e:teardown] deleted 51 user(s) owned by process 53290589337-local-13
  - 14: [e2e:teardown] deleted 81 user(s) owned by process 53290589337-local-14
  - 15: [e2e:teardown] deleted 109 user(s) owned by process 53290589337-local-15
  - 16: [e2e:teardown] deleted 19 user(s) owned by process 53290589337-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 53290589337-local-repeat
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
RLS on 207 of 207 public tables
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
- sage-tiers.spec.ts / Sage tiers at 1440, light / STG-1 each tier's card reads its tokens, flag and ribbon (1440, light) / webkit-1280 — Test timeout of 60000ms exceeded.

## Lane 6
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
