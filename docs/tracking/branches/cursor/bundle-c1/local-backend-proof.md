# Local backend proof (non-gating)

- Commit: `d3d2c0d4547788ba9657e3ade7937f71371e88ac`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46230272604

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 532 | 86 | applied 565/565 | 41 | 0 | 0 | 17 | 58 |
| email | 206 | 65 | applied 565/565 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1039 | 86 | applied 565/565 | 82 | 0 | 0 | 24 | 106 |
| 1 | 748 | 68 | applied 565/565 | 78 | 0 | 0 | 12 | 90 |
| 2 | 647 | 57 | applied 565/565 | 312 | 0 | 0 | 92 | 404 |
| 3 | 588 | 67 | applied 565/565 | 87 | 0 | 0 | 21 | 108 |
| 4 | 710 | 70 | applied 565/565 | 90 | 0 | 1 | 13 | 104 |
| 5 | 582 | 66 | applied 565/565 | 174 | 0 | 0 | 2 | 176 |
| 6 | 764 | 87 | applied 565/565 | 144 | 0 | 0 | 20 | 164 |
| 7 | 593 | 68 | applied 565/565 | 169 | 0 | 0 | 3 | 172 |
| 8 | 627 | 67 | applied 565/565 | 186 | 0 | 0 | 50 | 236 |
| 9 | 672 | 69 | applied 565/565 | 234 | 0 | 0 | 64 | 298 |
| 10 | 688 | 66 | applied 565/565 | 133 | 2 | 0 | 47 | 182 |
| 11 | 701 | 73 | applied 565/565 | 116 | 0 | 0 | 22 | 138 |
| 12 | 623 | 67 | applied 565/565 | 173 | 0 | 0 | 5 | 178 |
| 13 | 625 | 68 | applied 565/565 | 200 | 0 | 0 | 2 | 202 |
| 14 | 709 | 73 | applied 565/565 | 168 | 0 | 0 | 24 | 192 |
| 15 | 692 | 68 | applied 565/565 | 177 | 0 | 0 | 1 | 178 |
| 16 | 574 | 59 | applied 565/565 | 181 | 0 | 0 | 2 | 183 |
| repeat | 415 | 69 | applied 565/565 | 60 | 0 | 0 | 0 | 60 |
| TOTAL | — | — | — | 2811 | 2 | 1 | 421 | 3235 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1039 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46213398614 (2026-11-29), docs/tracking/branches/cursor/bundle-8c-3c/lane-weights.json at evidence e2df9a140 (run 46213398614; 0 of 8 files unread); mean 11.5 s a repeated test, 57.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 6 test-project measures at the weights' median 3.0 s (e2e/security-headers.spec.ts); Repeat: each 6 on both projects; 5 tests selected, 5 repeated; budget 880 s at 11.5 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 7, webkit 11, 1 7, 2 6, 3 7, 4 8, 5 7, 6 11, 7 7, 8 8, 9 7, 10 7, 11 9, 12 7, 13 7, 14 9, 15 7, 16 6, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46213398614 (2026-11-29), docs/tracking/branches/cursor/bundle-8c-3c/lane-weights.json at evidence e2df9a140 (run 46213398614; 0 of 8 files unread); mean 878 s, largest 880 s (+0 %); alone: none; unweighed (median 48 s): security-headers.spec.ts; repeat budget 880 s; planned/test seconds: 1 877/591, 2 877/486, 3 878/435, 4 878/531, 5 878/401, 6 877/559, 7 877/431, 8 878/447, 9 880/509, 10 877/510, 11 878/508, 12 877/455, 13 878/464, 14 878/507, 15 877/517, 16 878/409
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46230272604-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46230272604-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46230272604-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-2
  - 3: [e2e:teardown] deleted 49 user(s) owned by process 46230272604-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-4
  - 5: [e2e:teardown] deleted 23 user(s) owned by process 46230272604-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46230272604-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46230272604-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 46230272604-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46230272604-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 46230272604-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 46230272604-local-13
  - 14: [e2e:teardown] deleted 25 user(s) owned by process 46230272604-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-15
  - 16: [e2e:teardown] deleted 19 user(s) owned by process 46230272604-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46230272604-local-repeat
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
RLS on 92 of 92 public tables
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

## Lane 4
- user-guides.spec.ts / The Guide on the pages people use (P-1c turn b, D315) / UG-9 every covered member route draws exactly one Guide signed in / desktop-1280 — Test timeout of 60000ms exceeded.

## Lane 10
- Step failure:
Step smoke: outcome failure
  
- post-wizard-where.spec.ts / POSTING WIZARD — where the ad is shown (W6b-1) / PW-97 the map credit is visible and uncovered on both plans / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- post-wizard-where.spec.ts / POSTING WIZARD — where the ad is shown (W6b-1) / PW-97 the map credit is visible and uncovered on both plans / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
