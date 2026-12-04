# Local backend proof (non-gating)

- Commit: `8b685f1c0c056499e202fa8ded7d5037203ad281`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47240874374

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 458 | 66 | applied 596/596 | 41 | 0 | 0 | 17 | 58 |
| email | 331 | 91 | applied 596/596 | 6 | 0 | 0 | 0 | 6 |
| webkit | 992 | 74 | applied 596/596 | 90 | 0 | 0 | 24 | 114 |
| 1 | 724 | 70 | applied 596/596 | 247 | 0 | 0 | 77 | 324 |
| 2 | 672 | 69 | applied 596/596 | 104 | 0 | 0 | 10 | 114 |
| 3 | 735 | 89 | applied 596/596 | 149 | 0 | 0 | 15 | 164 |
| 4 | 731 | 69 | applied 596/596 | 103 | 0 | 0 | 15 | 118 |
| 5 | 634 | 70 | applied 596/596 | 139 | 0 | 0 | 21 | 160 |
| 6 | 709 | 72 | applied 596/596 | 154 | 0 | 0 | 0 | 154 |
| 7 | 787 | 89 | applied 596/596 | 204 | 0 | 1 | 5 | 210 |
| 8 | 631 | 68 | applied 596/596 | 188 | 0 | 0 | 38 | 226 |
| 9 | 679 | 71 | applied 596/596 | 143 | 0 | 0 | 13 | 156 |
| 10 | 687 | 70 | applied 596/596 | 134 | 0 | 0 | 70 | 204 |
| 11 | 691 | 68 | applied 596/596 | 168 | 0 | 0 | 16 | 184 |
| 12 | 840 | 89 | applied 596/596 | 188 | 0 | 0 | 60 | 248 |
| 13 | 659 | 68 | applied 596/596 | 156 | 0 | 0 | 25 | 181 |
| 14 | 749 | 81 | applied 596/596 | 150 | 0 | 0 | 6 | 156 |
| 15 | 645 | 70 | applied 596/596 | 221 | 0 | 0 | 3 | 224 |
| 16 | 710 | 70 | applied 596/596 | 208 | 0 | 0 | 8 | 216 |
| repeat | 1061 | 71 | applied 596/596 | 304 | 0 | 0 | 0 | 304 |
| TOTAL | — | — | — | 3097 | 0 | 1 | 423 | 3521 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1061 s
- Repeat lane (DEC-283): Not repeated: e2e/legal-certify.spec.ts (24 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat cost: weights from run 47235259839 (2026-12-04), docs/tracking/branches/lovable/next/lane-weights.json at evidence 315034f52 (run 47235259839; 0 of 25 files unread); mean 6.2 s a repeated test, 434.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 14 test-project measures at the weights' median 3.0 s (e2e/screening-pipeline.spec.ts); Repeat: each 2 on both projects; 196 tests selected, 70 repeated; budget 912 s at 6.2 s a test; directly changed: 5 of 7 repeated; importers of a changed helper: 0 of 9; Repeat in WebKit (DEC-371): 6 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 12, webkit 9, 1 8, 2 8, 3 12, 4 7, 5 8, 6 9, 7 12, 8 7, 9 9, 10 8, 11 8, 12 12, 13 7, 14 10, 15 8, 16 8, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47235259839 (2026-12-04), docs/tracking/branches/lovable/next/lane-weights.json at evidence 315034f52 (run 47235259839; 0 of 25 files unread); mean 910 s, largest 912 s (+0 %); alone: none; unweighed (median 48 s): screening-pipeline.spec.ts; repeat budget 912 s; planned/test seconds: 1 910/553, 2 911/498, 3 911/531, 4 910/538, 5 911/446, 6 912/517, 7 911/578, 8 910/462, 9 910/499, 10 911/514, 11 911/493, 12 910/635, 13 911/454, 14 910/546, 15 909/475, 16 909/538
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47240874374-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47240874374-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47240874374-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 47240874374-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 47240874374-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47240874374-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 47240874374-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 47240874374-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 47240874374-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 47240874374-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 47240874374-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 47240874374-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 47240874374-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 47240874374-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 47240874374-local-12
  - 13: [e2e:teardown] deleted 29 user(s) owned by process 47240874374-local-13
  - 14: [e2e:teardown] deleted 25 user(s) owned by process 47240874374-local-14
  - 15: [e2e:teardown] deleted 17 user(s) owned by process 47240874374-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 47240874374-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47240874374-local-repeat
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
RLS on 103 of 103 public tables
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

## Lane 7
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
