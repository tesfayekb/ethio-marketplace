# Local backend proof (non-gating)

- Commit: `5d9e627684b03974f2bb477b2d77d489d52a9ffa`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46422573149

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 547 | 71 | applied 579/579 | 41 | 0 | 0 | 17 | 58 |
| email | 218 | 61 | applied 579/579 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1126 | 90 | applied 579/579 | 82 | 0 | 0 | 24 | 106 |
| 1 | 955 | 83 | applied 579/579 | 96 | 0 | 0 | 12 | 108 |
| 2 | 751 | 60 | applied 579/579 | 280 | 0 | 0 | 70 | 350 |
| 3 | 737 | 58 | applied 579/579 | 121 | 0 | 0 | 83 | 204 |
| 4 | 724 | 79 | applied 579/579 | 173 | 0 | 0 | 17 | 190 |
| 5 | 861 | 88 | applied 579/579 | 74 | 0 | 0 | 24 | 98 |
| 6 | 722 | 74 | applied 579/579 | 125 | 0 | 0 | 50 | 175 |
| 7 | 832 | 87 | applied 579/579 | 258 | 0 | 0 | 12 | 270 |
| 8 | 747 | 78 | applied 579/579 | 131 | 0 | 0 | 3 | 134 |
| 9 | 685 | 68 | applied 579/579 | 115 | 0 | 0 | 7 | 122 |
| 10 | 619 | 68 | applied 579/579 | 209 | 0 | 0 | 3 | 212 |
| 11 | 784 | 91 | applied 579/579 | 110 | 0 | 0 | 14 | 124 |
| 12 | 856 | 77 | applied 579/579 | 213 | 0 | 0 | 5 | 218 |
| 13 | 661 | 69 | applied 579/579 | 129 | 0 | 0 | 1 | 130 |
| 14 | 849 | 89 | applied 579/579 | 215 | 0 | 0 | 9 | 224 |
| 15 | 642 | 67 | applied 579/579 | 210 | 0 | 0 | 46 | 256 |
| 16 | 825 | 89 | applied 579/579 | 167 | 0 | 0 | 25 | 192 |
| repeat | 961 | 70 | applied 579/579 | 125 | 1 | 0 | 10 | 136 |
| TOTAL | — | — | — | 2880 | 1 | 0 | 432 | 3313 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1126 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46417432924 (2026-11-30), docs/tracking/branches/cursor/bundle-c4/lane-weights.json at evidence 3242d2bcb (run 46417432924; 0 of 15 files unread); mean 10.5 s a repeated test, 347.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 33 tests selected, 33 repeated; budget 960 s at 10.5 s a test; directly changed: 5 of 5 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 1 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 6, webkit 12, 1 11, 2 6, 3 6, 4 10, 5 11, 6 9, 7 11, 8 10, 9 7, 10 7, 11 12, 12 10, 13 7, 14 12, 15 7, 16 12, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46417432924 (2026-11-30), docs/tracking/branches/cursor/bundle-c4/lane-weights.json at evidence 3242d2bcb (run 46417432924; 0 of 15 files unread); mean 958 s, largest 960 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 960 s; planned/test seconds: 1 959/723, 2 958/554, 3 958/531, 4 958/491, 5 958/609, 6 960/504, 7 958/579, 8 958/515, 9 958/473, 10 959/401, 11 957/537, 12 959/628, 13 957/472, 14 958/615, 15 957/451, 16 959/590
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46422573149-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46422573149-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 46422573149-local-3
  - 4: [e2e:teardown] deleted 9 user(s) owned by process 46422573149-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 46422573149-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46422573149-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46422573149-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 46422573149-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-11
  - 12: [e2e:teardown] deleted 13 user(s) owned by process 46422573149-local-12
  - 13: [e2e:teardown] deleted 61 user(s) owned by process 46422573149-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 46422573149-local-15
  - 16: [e2e:teardown] deleted 9 user(s) owned by process 46422573149-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46422573149-local-repeat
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
RLS on 96 of 96 public tables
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
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / webkit-1280 — Error: expect(locator).toHaveValue(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
