# Local backend proof (non-gating)

- Commit: `d4a11169524e43744195f6e64120e47e64dc3aab`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49193582568

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 1088 | 75 | applied 675/675 | 66 | 1 | 0 | 21 | 88 |
| email | 189 | 69 | applied 675/675 | 6 | 0 | 0 | 0 | 6 |
| webkit | 914 | 78 | applied 675/675 | 89 | 0 | 1 | 24 | 114 |
| 1 | 708 | 63 | applied 675/675 | 264 | 0 | 0 | 70 | 334 |
| 2 | 739 | 83 | applied 675/675 | 129 | 0 | 0 | 21 | 150 |
| 3 | 680 | 65 | applied 675/675 | 181 | 0 | 0 | 55 | 236 |
| 4 | 719 | 75 | applied 675/675 | 142 | 0 | 0 | 20 | 162 |
| 5 | 713 | 75 | applied 675/675 | 180 | 0 | 0 | 22 | 202 |
| 6 | 514 | 78 | applied 675/675 | 184 | 0 | 0 | 2 | 186 |
| 7 | 748 | 82 | applied 675/675 | 146 | 0 | 0 | 0 | 146 |
| 8 | 838 | 80 | applied 675/675 | 212 | 0 | 0 | 20 | 232 |
| 9 | 748 | 79 | applied 675/675 | 145 | 0 | 0 | 9 | 154 |
| 10 | 690 | 78 | applied 675/675 | 179 | 0 | 0 | 15 | 194 |
| 11 | 659 | 76 | applied 675/675 | 159 | 0 | 0 | 9 | 168 |
| 12 | 745 | 79 | applied 675/675 | 186 | 0 | 0 | 67 | 253 |
| 13 | 768 | 80 | applied 675/675 | 167 | 0 | 0 | 11 | 178 |
| 14 | 920 | 90 | applied 675/675 | 195 | 0 | 1 | 52 | 248 |
| 15 | 917 | 93 | applied 675/675 | 235 | 0 | 0 | 3 | 238 |
| 16 | 663 | 62 | applied 675/675 | 160 | 0 | 0 | 28 | 188 |
| repeat | 640 | 71 | applied 675/675 | 270 | 0 | 0 | 6 | 276 |
| TOTAL | — | — | — | 3295 | 1 | 2 | 455 | 3753 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: smoke 1088 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49175421478 (2026-12-13), docs/tracking/branches/lovable/next/lane-weights.json at evidence f1e6d0ab9 (run 49175421478; 0 of 44 files unread); mean 3.0 s a repeated test, 69.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 6 on both projects; 23 tests selected, 23 repeated; budget 1019 s at 3.0 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 8, webkit 9, 1 7, 2 11, 3 7, 4 9, 5 9, 6 9, 7 11, 8 10, 9 10, 10 9, 11 9, 12 10, 13 10, 14 12, 15 13, 16 7, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49175421478 (2026-12-13), docs/tracking/branches/lovable/next/lane-weights.json at evidence f1e6d0ab9 (run 49175421478; 0 of 44 files unread); mean 1019 s, largest 1019 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 1019 s; planned/test seconds: 1 1019/545, 2 1019/529, 3 1019/513, 4 1019/533, 5 1019/537, 6 1019/329, 7 1018/552, 8 1019/634, 9 1019/560, 10 1019/492, 11 1019/472, 12 1018/550, 13 1018/572, 14 1018/687, 15 1019/705, 16 1018/507
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49193582568-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49193582568-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49193582568-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 49193582568-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49193582568-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49193582568-local-3
  - 4: [e2e:teardown] deleted 55 user(s) owned by process 49193582568-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 49193582568-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 49193582568-local-6
  - 7: [e2e:teardown] deleted 35 user(s) owned by process 49193582568-local-7
  - 8: [e2e:teardown] deleted 29 user(s) owned by process 49193582568-local-8
  - 9: [e2e:teardown] deleted 9 user(s) owned by process 49193582568-local-9
  - 10: [e2e:teardown] deleted 9 user(s) owned by process 49193582568-local-10
  - 11: [e2e:teardown] deleted 47 user(s) owned by process 49193582568-local-11
  - 12: [e2e:teardown] deleted 17 user(s) owned by process 49193582568-local-12
  - 13: [e2e:teardown] deleted 35 user(s) owned by process 49193582568-local-13
  - 14: [e2e:teardown] deleted 61 user(s) owned by process 49193582568-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 49193582568-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 49193582568-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 49193582568-local-repeat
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
RLS on 123 of 123 public tables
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

## Lane smoke
- Step failure:
Step smoke: outcome failure
  
- admin-translations-governance.spec.ts / U4g bulk approval, order and orphans / TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state / desktop-1280 — Test timeout of 300000ms exceeded.

## Lane webkit
- dialogs.spec.ts / the full-screen surfaces on the one primitive (turn S6-4) / DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected / webkit-1280 — Error: Timeout 30000ms exceeded while waiting on the predicate

## Lane 14
- screening-test-sets.spec.ts / SCREENING PIPELINE — the test sets and the test queue (stage 2, B7) / SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item / desktop-1280 — Test timeout of 120000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
