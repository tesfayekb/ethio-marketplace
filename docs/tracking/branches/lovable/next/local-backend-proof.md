# Local backend proof (non-gating)

- Commit: `e9b02cb4b05cf30749cdd12d3b9f1a1162aa20b6`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50208307985

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 618 | 87 | applied 682/682 | 67 | 0 | 0 | 21 | 88 |
| email | 219 | 78 | applied 682/682 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1122 | 99 | applied 682/682 | 90 | 0 | 0 | 24 | 114 |
| 1 | 851 | 74 | applied 682/682 | 338 | 0 | 1 | 69 | 408 |
| 2 | 793 | 89 | applied 682/682 | 80 | 0 | 0 | 22 | 102 |
| 3 | 709 | 74 | applied 682/682 | 138 | 1 | 0 | 29 | 168 |
| 4 | 868 | 100 | applied 682/682 | 234 | 0 | 0 | 56 | 290 |
| 5 | 694 | 67 | applied 682/682 | 164 | 0 | 0 | 12 | 176 |
| 6 | 709 | 78 | applied 682/682 | 198 | 0 | 0 | 2 | 200 |
| 7 | 643 | 62 | applied 682/682 | 164 | 0 | 0 | 14 | 178 |
| 8 | 701 | 77 | applied 682/682 | 117 | 0 | 0 | 11 | 128 |
| 9 | 930 | 103 | applied 682/682 | 220 | 0 | 0 | 39 | 259 |
| 10 | 866 | 101 | applied 682/682 | 157 | 0 | 0 | 7 | 164 |
| 11 | 670 | 77 | applied 682/682 | 177 | 0 | 0 | 11 | 188 |
| 12 | 787 | 82 | applied 682/682 | 215 | 0 | 0 | 33 | 248 |
| 13 | 739 | 82 | applied 682/682 | 162 | 0 | 0 | 62 | 224 |
| 14 | 743 | 75 | applied 682/682 | 192 | 1 | 1 | 10 | 204 |
| 15 | 709 | 77 | applied 682/682 | 215 | 0 | 0 | 25 | 240 |
| 16 | 725 | 74 | applied 682/682 | 109 | 1 | 0 | 8 | 118 |
| repeat | 1018 | 81 | applied 682/682 | 107 | 5 | 0 | 20 | 132 |
| TOTAL | — | — | — | 3150 | 8 | 2 | 475 | 3635 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1122 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat by id: e2e/failure-crawl-admin-system-site.spec.ts — FCR-100 (1 of 7 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-listings.spec.ts — FCR-99 (1 of 7 tests, the ids on lines this push changed); Repeat cost: weights from run 50018532853 (2026-12-17), docs/tracking/branches/lovable/next/lane-weights.json at evidence a9060e9af (run 50018532853; 0 of 51 files unread); mean 15.8 s a repeated test, 522.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 111 tests selected, 33 repeated; budget 1051 s at 15.8 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 3 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 4 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 9, webkit 14, 1 9, 2 12, 3 9, 4 14, 5 8, 6 10, 7 7, 8 9, 9 15, 10 14, 11 9, 12 11, 13 11, 14 9, 15 9, 16 9, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 50018532853 (2026-12-17), docs/tracking/branches/lovable/next/lane-weights.json at evidence a9060e9af (run 50018532853; 0 of 51 files unread); mean 1050 s, largest 1051 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 1051 s; planned/test seconds: 1 1050/641, 2 1050/572, 3 1050/528, 4 1051/650, 5 1050/525, 6 1050/521, 7 1050/482, 8 1050/518, 9 1050/701, 10 1050/648, 11 1051/485, 12 1050/569, 13 1050/538, 14 1050/565, 15 1051/525, 16 1050/558
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50208307985-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50208307985-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50208307985-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 50208307985-local-1
  - 2: [e2e:teardown] deleted 23 user(s) owned by process 50208307985-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 50208307985-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 50208307985-local-4
  - 5: [e2e:teardown] deleted 9 user(s) owned by process 50208307985-local-5
  - 6: [e2e:teardown] deleted 15 user(s) owned by process 50208307985-local-6
  - 7: [e2e:teardown] deleted 11 user(s) owned by process 50208307985-local-7
  - 8: [e2e:teardown] deleted 49 user(s) owned by process 50208307985-local-8
  - 9: [e2e:teardown] deleted 19 user(s) owned by process 50208307985-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 50208307985-local-10
  - 11: [e2e:teardown] deleted 13 user(s) owned by process 50208307985-local-11
  - 12: [e2e:teardown] deleted 69 user(s) owned by process 50208307985-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 50208307985-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 50208307985-local-14
  - 15: [e2e:teardown] deleted 47 user(s) owned by process 50208307985-local-15
  - 16: [e2e:teardown] deleted 67 user(s) owned by process 50208307985-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 50208307985-local-repeat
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

## Lane 1
- settings.spec.ts / ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 / mobile-360 — Test timeout of 90000ms exceeded.

## Lane 3
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-listings.spec.ts / FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) / FCR-99 /my-listings/settings as member: loads clean and says every failed read / mobile-360 — Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)

## Lane 14
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-30 /account as member: loads clean and says every failed read / mobile-360 — Error: /account rpc my_seller_line (server): page error TypeError: Failed to fetch
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-94 /account/notifications as member: loads clean and says every failed read / mobile-360 — Error: /account/notifications rpc my_notice_prefs (network): the read failed and the screen said nothing (no failure notice)

## Lane 16
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-system-site.spec.ts / FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) / FCR-100 /admin/settings as staff: loads clean and says every failed read / mobile-360 — Error: /admin/settings at 360px: accessibility serious list on 1 node(s)

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- admin-services.spec.ts / AI AND SAFETY — the Stage 2 screens at their real doors / ASF-6 Exceptions and the decision log open from the admin menu at 360, 768 and 1280 for a read-only viewer / mobile-360 — Error: expect(locator).toBeVisible() failed
- failure-crawl-admin-system-site.spec.ts / FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) / FCR-100 /admin/settings as staff: loads clean and says every failed read / mobile-360 — Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
- failure-crawl-admin-system-site.spec.ts / FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) / FCR-100 /admin/settings as staff: loads clean and says every failed read / mobile-360 — Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
- failure-crawl-member-listings.spec.ts / FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) / FCR-99 /my-listings/settings as member: loads clean and says every failed read / mobile-360 — Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)
- failure-crawl-member-listings.spec.ts / FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) / FCR-99 /my-listings/settings as member: loads clean and says every failed read / mobile-360 — Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
