# Local backend proof (non-gating)

- Commit: `6ba7d0a20669b1ecad0ebb36b5062a1a86636c2e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46566850733

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 490 | 69 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 213 | 69 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 794 | 68 | applied 580/580 | 82 | 0 | 0 | 24 | 106 |
| 1 | 708 | 73 | applied 580/580 | 250 | 1 | 0 | 70 | 321 |
| 2 | 644 | 67 | applied 580/580 | 89 | 0 | 0 | 19 | 108 |
| 3 | 641 | 69 | applied 580/580 | 111 | 0 | 0 | 19 | 130 |
| 4 | 600 | 59 | applied 580/580 | 99 | 0 | 0 | 17 | 116 |
| 5 | 642 | 68 | applied 580/580 | 220 | 0 | 0 | 6 | 226 |
| 6 | 618 | 69 | applied 580/580 | 199 | 0 | 0 | 5 | 204 |
| 7 | 831 | 89 | applied 580/580 | 163 | 0 | 0 | 1 | 164 |
| 8 | 670 | 74 | applied 580/580 | 153 | 0 | 1 | 24 | 178 |
| 9 | 583 | 68 | applied 580/580 | 250 | 0 | 0 | 58 | 308 |
| 10 | 720 | 79 | applied 580/580 | 118 | 0 | 0 | 0 | 118 |
| 11 | 729 | 78 | applied 580/580 | 171 | 0 | 0 | 1 | 172 |
| 12 | 813 | 88 | applied 580/580 | 181 | 0 | 0 | 117 | 298 |
| 13 | 854 | 68 | applied 580/580 | 184 | 0 | 0 | 12 | 196 |
| 14 | 739 | 88 | applied 580/580 | 111 | 0 | 0 | 9 | 120 |
| 15 | 605 | 67 | applied 580/580 | 138 | 0 | 0 | 18 | 156 |
| 16 | 659 | 66 | applied 580/580 | 188 | 0 | 0 | 6 | 194 |
| repeat | 866 | 69 | applied 580/580 | 184 | 0 | 0 | 184 | 368 |
| TOTAL | — | — | — | 2938 | 1 | 1 | 607 | 3547 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 866 s
- Repeat lane (DEC-283): Not repeated: e2e/shell.spec.ts (117 tests); Repeat cost: weights from run 46562595790 (2026-12-01), docs/tracking/branches/cursor/bundle-c6/lane-weights.json at evidence e4ddba83b (run 46562595790; 0 of 17 files unread); mean 4.2 s a repeated test, 193.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 4 on both projects; 163 tests selected, 46 repeated; budget 878 s at 4.2 s a test; directly changed: 2 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 4 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 7, webkit 7, 1 9, 2 7, 3 8, 4 6, 5 7, 6 8, 7 12, 8 9, 9 7, 10 10, 11 10, 12 12, 13 7, 14 12, 15 7, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46562595790 (2026-12-01), docs/tracking/branches/cursor/bundle-c6/lane-weights.json at evidence e4ddba83b (run 46562595790; 0 of 17 files unread); mean 877 s, largest 878 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 878 s; planned/test seconds: 1 877/516, 2 876/472, 3 877/459, 4 877/447, 5 876/470, 6 876/450, 7 876/616, 8 877/484, 9 876/425, 10 878/514, 11 878/516, 12 876/600, 13 878/687, 14 876/534, 15 877/438, 16 876/504
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46566850733-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46566850733-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46566850733-local-webkit
  - 1: [e2e:teardown] deleted 15 user(s) owned by process 46566850733-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46566850733-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46566850733-local-4
  - 5: [e2e:teardown] deleted 17 user(s) owned by process 46566850733-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-6
  - 7: [e2e:teardown] deleted 23 user(s) owned by process 46566850733-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 46566850733-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46566850733-local-11
  - 12: [e2e:teardown] deleted 47 user(s) owned by process 46566850733-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-13
  - 14: [e2e:teardown] deleted 25 user(s) owned by process 46566850733-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 46566850733-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46566850733-local-repeat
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

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- shell.spec.ts / L4b location picker / long location names share one band row line / mobile-360 — Error: expect(received).toBeLessThanOrEqual(expected)

## Lane 8
- one-line-slots-admin.spec.ts / OLS-10 the remaining admin tables stay one line / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
