# Local backend proof (non-gating)

- Commit: `dd909946569e59c47ad6bbe99ad88427aeee4797`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52653327402

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 578 | 101 | applied 811/811 | 67 | 0 | 0 | 21 | 88 |
| email | 269 | 124 | applied 811/811 | 6 | 0 | 0 | 0 | 6 |
| webkit | 840 | 80 | applied 811/811 | 92 | 0 | 0 | 24 | 116 |
| 1 | 851 | 102 | applied 811/811 | 157 | 0 | 0 | 22 | 179 |
| 2 | 879 | 103 | applied 811/811 | 119 | 0 | 0 | 57 | 176 |
| 3 | 1013 | 118 | applied 811/811 | 368 | 0 | 0 | 108 | 476 |
| 4 | 964 | 105 | applied 811/811 | 160 | 0 | 1 | 9 | 170 |
| 5 | 989 | 131 | applied 811/811 | 196 | 0 | 0 | 12 | 208 |
| 6 | 760 | 97 | applied 811/811 | 184 | 0 | 0 | 0 | 184 |
| 7 | 778 | 81 | applied 811/811 | 202 | 0 | 0 | 2 | 204 |
| 8 | 938 | 135 | applied 811/811 | 131 | 0 | 0 | 13 | 144 |
| 9 | 1037 | 123 | applied 811/811 | 292 | 0 | 0 | 52 | 344 |
| 10 | 864 | 125 | applied 811/811 | 129 | 0 | 0 | 25 | 154 |
| 11 | 878 | 114 | applied 811/811 | 233 | 0 | 0 | 1 | 234 |
| 12 | 873 | 115 | applied 811/811 | 220 | 0 | 0 | 4 | 224 |
| 13 | 931 | 135 | applied 811/811 | 181 | 0 | 0 | 9 | 190 |
| 14 | 972 | 116 | applied 811/811 | 262 | 4 | 1 | 7 | 274 |
| 15 | 745 | 85 | applied 811/811 | 172 | 0 | 0 | 44 | 216 |
| 16 | 788 | 87 | applied 811/811 | 257 | 0 | 1 | 68 | 326 |
| repeat | 1214 | 102 | applied 811/811 | 130 | 2 | 0 | 0 | 132 |
| TOTAL | — | — | — | 3558 | 6 | 3 | 478 | 4045 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1214 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52618820842 (2026-12-29), docs/tracking/lane-weights.json at evidence 37ce7374d (run 52618820842; 0 of 75 files unread); mean 15.3 s a repeated test, 336.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 4 test-project measures at the weights' median 3.0 s (e2e/post-wizard-market.spec.ts); Repeat: each 3 on both projects; 22 tests selected, 22 repeated; budget 1219 s at 15.3 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 19, webkit 11, 1 14, 2 15, 3 17, 4 15, 5 20, 6 14, 7 11, 8 21, 9 19, 10 19, 11 17, 12 17, 13 21, 14 17, 15 11, 16 12, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52618820842 (2026-12-29), docs/tracking/lane-weights.json at evidence 37ce7374d (run 52618820842; 0 of 75 files unread); mean 1217 s, largest 1219 s (+0 %); alone: none; unweighed (median 38 s): post-wizard-market.spec.ts; repeat budget 1219 s; planned/test seconds: 1 1219/657, 2 1217/662, 3 1217/771, 4 1217/673, 5 1217/736, 6 1218/558, 7 1216/598, 8 1217/685, 9 1219/778, 10 1218/634, 11 1217/634, 12 1218/626, 13 1217/676, 14 1217/741, 15 1217/554, 16 1217/598
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52653327402-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52653327402-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52653327402-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 52653327402-local-1
  - 2: [e2e:teardown] deleted 33 user(s) owned by process 52653327402-local-2
  - 3: [e2e:teardown] deleted 73 user(s) owned by process 52653327402-local-3
  - 4: [e2e:teardown] deleted 44 user(s) owned by process 52653327402-local-4
  - 5: [e2e:teardown] deleted 15 user(s) owned by process 52653327402-local-5
  - 6: [e2e:teardown] deleted 21 user(s) owned by process 52653327402-local-6
  - 7: [e2e:teardown] deleted 41 user(s) owned by process 52653327402-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 52653327402-local-8
  - 9: [e2e:teardown] deleted 41 user(s) owned by process 52653327402-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 52653327402-local-10
  - 11: [e2e:teardown] deleted 111 user(s) owned by process 52653327402-local-11
  - 12: [e2e:teardown] deleted 9 user(s) owned by process 52653327402-local-12
  - 13: [e2e:teardown] deleted 105 user(s) owned by process 52653327402-local-13
  - 14: [e2e:teardown] deleted 19 user(s) owned by process 52653327402-local-14
  - 15: [e2e:teardown] deleted 73 user(s) owned by process 52653327402-local-15
  - 16: [e2e:teardown] deleted 121 user(s) owned by process 52653327402-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52653327402-local-repeat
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
RLS on 198 of 198 public tables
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

## Lane 4
- admin-users.spec.ts / D189 deactivated staff / AU-14 a deactivated staff account holds no permission: the staff door refuses it and has_permission answers false (D189) / desktop-1280 — Test timeout of 60000ms exceeded.

## Lane 14
- Step failure:
Step smoke: outcome failure
  
- post-wizard-specs.spec.ts / POSTING WIZARD / PW-145 an over-limit options read says so under its control, and a second open loads the list / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- post-wizard-specs.spec.ts / POSTING WIZARD / PW-106 an empty Other write-in is refused and focused on Next (INC-369) / mobile-360 — Error: expect(locator).toBeVisible() failed
- post-wizard-specs.spec.ts / POSTING WIZARD / PW-156 with no place, market or confirmed home, {country} reads the fallback words / mobile-360 — Error: expect(locator).toContainText(expected) failed
- post-wizard-specs.spec.ts / POSTING WIZARD / PW-145 an over-limit options read says so under its control, and a second open loads the list / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- post-wizard-specs.spec.ts / POSTING WIZARD / PW-156 with no place, market or confirmed home, {country} reads the fallback words / desktop-1280 — Error: expect(locator).toContainText(expected) failed

## Lane 16
- post-wizard-place.spec.ts / POSTING WIZARD / PW-112 who: a new post opens with the last post's channels, stored on the draft unchanged / desktop-1280 — Error: expect(locator).toBeVisible() failed

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- post-wizard-place.spec.ts / POSTING WIZARD / PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan / mobile-360 — Error: expect(locator).toBeVisible() failed
- post-wizard-place.spec.ts / POSTING WIZARD / PW-11 where: the market is prefilled from the edge, a city with sub-cities offers all of it, and a second place is refused by the plan / desktop-1280 — Error: expect(locator).toBeVisible() failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
