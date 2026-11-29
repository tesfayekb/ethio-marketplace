# Local backend proof (non-gating)

- Commit: `a5e60e642548912e1528b17c466f2a4821a05e45`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46310571280

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 473 | 67 | applied 570/570 | 41 | 0 | 0 | 17 | 58 |
| email | 205 | 68 | applied 570/570 | 6 | 0 | 0 | 0 | 6 |
| webkit | 858 | 68 | applied 570/570 | 82 | 0 | 0 | 24 | 106 |
| 1 | 619 | 67 | applied 570/570 | 243 | 0 | 0 | 89 | 332 |
| 2 | 798 | 69 | applied 570/570 | 97 | 0 | 0 | 13 | 110 |
| 3 | 639 | 67 | applied 570/570 | 95 | 0 | 0 | 29 | 124 |
| 4 | 609 | 66 | applied 570/570 | 109 | 0 | 0 | 55 | 164 |
| 5 | 623 | 69 | applied 570/570 | 158 | 0 | 0 | 14 | 172 |
| 6 | 636 | 67 | applied 570/570 | 161 | 0 | 0 | 9 | 170 |
| 7 | 707 | 86 | applied 570/570 | 134 | 0 | 0 | 74 | 208 |
| 8 | 653 | 70 | applied 570/570 | 130 | 0 | 0 | 0 | 130 |
| 9 | 771 | 86 | applied 570/570 | 201 | 0 | 0 | 3 | 204 |
| 10 | 701 | 64 | applied 570/570 | 147 | 0 | 0 | 8 | 155 |
| 11 | 794 | 87 | applied 570/570 | 178 | 0 | 0 | 0 | 178 |
| 12 | 611 | 69 | applied 570/570 | 197 | 0 | 0 | 15 | 212 |
| 13 | 668 | 80 | applied 570/570 | 138 | 0 | 0 | 14 | 152 |
| 14 | 694 | 67 | applied 570/570 | 222 | 0 | 0 | 46 | 268 |
| 15 | 684 | 67 | applied 570/570 | 185 | 0 | 0 | 3 | 188 |
| 16 | 788 | 86 | applied 570/570 | 230 | 0 | 0 | 8 | 238 |
| repeat | 1266 | 70 | applied 570/570 | 106 | 0 | 0 | 2 | 108 |
| TOTAL | — | — | — | 2860 | 0 | 0 | 423 | 3283 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1266 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46269172825 (2026-11-29), docs/tracking/branches/cursor/bundle-c2a/lane-weights.json at evidence d60141b2e (run 46269172825; 0 of 10 files unread); mean 20.0 s a repeated test, 239.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 3 on both projects; 12 tests selected, 12 repeated; budget 905 s at 20.0 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 6 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass; Not repeated (time cap): dialogs.spec.ts / a Filters panel in rows (Lovable bundle 3) / DLG-E13 the fullest Filters panel: each date box's calendar opens inside the panel with its seven days in view, a chosen date is read whole, and a press on another row closes the open list / webkit-390
- Database session samples during each start (INC-944): smoke 7, email 7, webkit 7, 1 7, 2 7, 3 7, 4 7, 5 7, 6 7, 7 11, 8 8, 9 11, 10 7, 11 12, 12 7, 13 10, 14 7, 15 7, 16 11, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46269172825 (2026-11-29), docs/tracking/branches/cursor/bundle-c2a/lane-weights.json at evidence d60141b2e (run 46269172825; 0 of 10 files unread); mean 903 s, largest 905 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 905 s; planned/test seconds: 1 903/451, 2 905/607, 3 904/456, 4 903/453, 5 903/449, 6 903/457, 7 904/501, 8 903/467, 9 903/562, 10 903/530, 11 903/593, 12 903/429, 13 903/481, 14 903/510, 15 903/506, 16 903/588
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46310571280-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46310571280-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46310571280-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 46310571280-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46310571280-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46310571280-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46310571280-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46310571280-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46310571280-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46310571280-local-7
  - 8: [e2e:teardown] deleted 17 user(s) owned by process 46310571280-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46310571280-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 46310571280-local-10
  - 11: [e2e:teardown] deleted 27 user(s) owned by process 46310571280-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 46310571280-local-12
  - 13: [e2e:teardown] deleted 15 user(s) owned by process 46310571280-local-13
  - 14: [e2e:teardown] deleted 9 user(s) owned by process 46310571280-local-14
  - 15: [e2e:teardown] deleted 31 user(s) owned by process 46310571280-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 46310571280-local-16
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
RLS on 94 of 94 public tables
Default grants in public: postgres | f | {postgres=X/postgres}; postgres | r | {postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}; postgres | S | {postgres=rwU/postgres,service_role=rwU/postgres}; supabase_admin | f | {postgres=X/supabase_admin,anon=X/supabase_admin,authenticated=X/supabase_admin,service_role=X/supabase_admin}; supabase_admin | r | {postgres=arwdDxtm/supabase_admin,anon=arwdDxtm/supabase_admin,authenticated=arwdDxtm/supabase_admin,service_role=arwdDxtm/supabase_admin}; supabase_admin | S | {postgres=rwU/supabase_admin,anon=rwU/supabase_admin,authenticated=rwU/supabase_admin,service_role=rwU/supabase_admin}
- Status:
certutil: present
Status variables: ANON_KEY, API_URL, DB_URL, GRAPHQL_URL, INBUCKET_URL, JWT_SECRET, MAILPIT_URL, PUBLISHABLE_KEY, REST_URL, S3_PROTOCOL_ACCESS_KEY_ID, S3_PROTOCOL_ACCESS_KEY_SECRET, S3_PROTOCOL_REGION, SECRET_KEY, SERVICE_ROLE_KEY, STORAGE_S3_URL
Keys used: ANON_KEY, SERVICE_ROLE_KEY
API: https://127.0.0.1:31321 (per-run certificate authority)
Database container: supabase_db_ethio-ci-local
pg_cron: available 1.6.4; cron.launch_active_jobs settings: 1
Restored (cron.launch_active_jobs, autovacuum, scheduler sessions): on on 1
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane repeat
- Outside test — Timed out waiting 1025s for the test suite to run
- Outside test — Timed out waiting 1025s for the teardown for test suite to run

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
