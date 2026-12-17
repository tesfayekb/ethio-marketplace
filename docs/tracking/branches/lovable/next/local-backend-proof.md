# Local backend proof (non-gating)

- Commit: `1fd627ff5fd964c62b248e953a9704bd51b5987a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49996618105

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 515 | 78 | applied 682/682 | 67 | 0 | 0 | 21 | 88 |
| email | 204 | 78 | applied 682/682 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1298 | 108 | applied 682/682 | 90 | 0 | 0 | 24 | 114 |
| 1 | 741 | 64 | applied 682/682 | 249 | 0 | 0 | 69 | 318 |
| 2 | 770 | 86 | applied 682/682 | 90 | 0 | 0 | 20 | 110 |
| 3 | 775 | 75 | applied 682/682 | 162 | 1 | 1 | 24 | 188 |
| 4 | 699 | 76 | applied 682/682 | 134 | 0 | 0 | 82 | 216 |
| 5 | 860 | 102 | applied 682/682 | 101 | 0 | 0 | 19 | 120 |
| 6 | 703 | 66 | applied 682/682 | 200 | 0 | 0 | 38 | 238 |
| 7 | 802 | 102 | applied 682/682 | 143 | 0 | 0 | 0 | 143 |
| 8 | 724 | 68 | applied 682/682 | 297 | 0 | 1 | 2 | 300 |
| 9 | 721 | 76 | applied 682/682 | 180 | 0 | 0 | 6 | 186 |
| 10 | 674 | 76 | applied 682/682 | 164 | 0 | 0 | 22 | 186 |
| 11 | 747 | 70 | applied 682/682 | 154 | 0 | 0 | 10 | 164 |
| 12 | 735 | 80 | applied 682/682 | 178 | 0 | 0 | 8 | 186 |
| 13 | 840 | 84 | applied 682/682 | 173 | 0 | 0 | 19 | 192 |
| 14 | 669 | 66 | applied 682/682 | 220 | 0 | 0 | 0 | 220 |
| 15 | 976 | 99 | applied 682/682 | 219 | 0 | 0 | 39 | 258 |
| 16 | 906 | 93 | applied 682/682 | 216 | 0 | 0 | 50 | 266 |
| repeat | 1399 | 98 | applied 682/682 | 101 | 0 | 0 | 11 | 112 |
| TOTAL | — | — | — | 3144 | 1 | 2 | 464 | 3611 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1399 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat cost: weights from run 49967837861 (2026-12-17), docs/tracking/branches/cursor/vite-817/lane-weights.json at evidence d0c0cffba (run 49967837861; 0 of 51 files unread); mean 17.7 s a repeated test, 496.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 102 tests selected, 28 repeated; budget 1043 s at 17.7 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 16, 1 7, 2 11, 3 9, 4 9, 5 14, 6 8, 7 14, 8 8, 9 9, 10 9, 11 8, 12 10, 13 11, 14 8, 15 14, 16 13, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 49967837861 (2026-12-17), docs/tracking/branches/cursor/vite-817/lane-weights.json at evidence d0c0cffba (run 49967837861; 0 of 51 files unread); mean 1041 s, largest 1043 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 1043 s; planned/test seconds: 1 1040/568, 2 1040/554, 3 1041/596, 4 1040/530, 5 1042/636, 6 1041/534, 7 1040/582, 8 1040/550, 9 1042/543, 10 1040/506, 11 1042/560, 12 1041/542, 13 1040/631, 14 1040/496, 15 1041/738, 16 1043/678
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49996618105-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49996618105-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49996618105-local-webkit
  - 1: [e2e:teardown] deleted 21 user(s) owned by process 49996618105-local-1
  - 2: [e2e:teardown] deleted 45 user(s) owned by process 49996618105-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49996618105-local-3
  - 4: [e2e:teardown] deleted 37 user(s) owned by process 49996618105-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 49996618105-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 49996618105-local-6
  - 7: [e2e:teardown] deleted 23 user(s) owned by process 49996618105-local-7
  - 8: [e2e:teardown] deleted 9 user(s) owned by process 49996618105-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 49996618105-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 49996618105-local-10
  - 11: [e2e:teardown] deleted 17 user(s) owned by process 49996618105-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 49996618105-local-12
  - 13: [e2e:teardown] deleted 25 user(s) owned by process 49996618105-local-13
  - 14: [e2e:teardown] deleted 119 user(s) owned by process 49996618105-local-14
  - 15: [e2e:teardown] deleted 41 user(s) owned by process 49996618105-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 49996618105-local-16
  - repeat: [e2e:teardown] deleted 22 user(s) owned by process 49996618105-local-repeat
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

## Lane 3
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-listings.spec.ts / FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) / FCR-97 /my-listings/notifications as member: loads clean and says every failed read / mobile-360 — Error: /my-listings/notifications at 360px: [client-error] Failed to load resource: the server responded with a status of 400 ()
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

## Lane 8
- settings.spec.ts / ACS-E5: a password change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 / mobile-360 — Test timeout of 90000ms exceeded.

## Lane repeat
- Outside test — Timed out waiting 90s for the test suite to run
- Outside test — Timed out waiting 90s for the teardown for test suite to run

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
