# Local backend proof (non-gating)

- Commit: `ca2e9802e1944f3099f719bddc59fbade199e159`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50224044392

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 480 | 62 | applied 687/687 | 67 | 0 | 0 | 21 | 88 |
| email | 241 | 91 | applied 687/687 | 6 | 0 | 0 | 0 | 6 |
| webkit | 892 | 78 | applied 687/687 | 90 | 0 | 0 | 24 | 114 |
| 1 | 841 | 88 | applied 687/687 | 260 | 0 | 0 | 80 | 340 |
| 2 | 669 | 76 | applied 687/687 | 139 | 0 | 0 | 9 | 148 |
| 3 | 860 | 99 | applied 687/687 | 150 | 1 | 0 | 13 | 164 |
| 4 | 857 | 88 | applied 687/687 | 100 | 0 | 0 | 20 | 120 |
| 5 | 743 | 84 | applied 687/687 | 199 | 0 | 0 | 59 | 258 |
| 6 | 878 | 99 | applied 687/687 | 139 | 0 | 0 | 25 | 164 |
| 7 | 654 | 66 | applied 687/687 | 213 | 0 | 0 | 63 | 276 |
| 8 | 915 | 97 | applied 687/687 | 246 | 0 | 0 | 18 | 264 |
| 9 | 701 | 77 | applied 687/687 | 131 | 0 | 0 | 3 | 134 |
| 10 | 875 | 101 | applied 687/687 | 134 | 0 | 0 | 8 | 142 |
| 11 | 674 | 77 | applied 687/687 | 131 | 0 | 0 | 21 | 152 |
| 12 | 912 | 101 | applied 687/687 | 219 | 0 | 0 | 3 | 222 |
| 13 | 729 | 77 | applied 687/687 | 273 | 0 | 0 | 3 | 276 |
| 14 | 712 | 66 | applied 687/687 | 158 | 0 | 0 | 2 | 160 |
| 15 | 712 | 78 | applied 687/687 | 193 | 1 | 0 | 23 | 217 |
| 16 | 947 | 102 | applied 687/687 | 207 | 1 | 0 | 60 | 268 |
| repeat | 1010 | 82 | applied 687/687 | 108 | 2 | 0 | 18 | 128 |
| TOTAL | — | — | — | 3163 | 5 | 0 | 473 | 3641 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1010 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat by id: e2e/failure-crawl-admin-system-site.spec.ts — FCR-100 (1 of 7 tests, the ids on lines this push changed); Repeat cost: weights from run 50216346455 (2026-12-18), docs/tracking/branches/cursor/stage3-a2/lane-weights.json at evidence ae48df38e (run 50216346455; 0 of 52 files unread); mean 13.9 s a repeated test, 443.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 111 tests selected, 32 repeated; budget 1048 s at 13.9 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 4 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 12, webkit 9, 1 11, 2 9, 3 14, 4 11, 5 11, 6 14, 7 8, 8 14, 9 9, 10 14, 11 9, 12 14, 13 9, 14 7, 15 9, 16 14, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 149 files, weights from run 50216346455 (2026-12-18), docs/tracking/branches/cursor/stage3-a2/lane-weights.json at evidence ae48df38e (run 50216346455; 0 of 52 files unread); mean 1047 s, largest 1048 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1048 s; planned/test seconds: 1 1046/620, 2 1046/504, 3 1047/646, 4 1047/629, 5 1047/533, 6 1046/663, 7 1046/491, 8 1047/699, 9 1046/539, 10 1046/641, 11 1046/499, 12 1047/693, 13 1046/549, 14 1047/543, 15 1048/527, 16 1046/729
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50224044392-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50224044392-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50224044392-local-webkit
  - 1: [e2e:teardown] deleted 43 user(s) owned by process 50224044392-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 50224044392-local-2
  - 3: [e2e:teardown] deleted 23 user(s) owned by process 50224044392-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 50224044392-local-4
  - 5: [e2e:teardown] deleted 19 user(s) owned by process 50224044392-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 50224044392-local-6
  - 7: [e2e:teardown] deleted 17 user(s) owned by process 50224044392-local-7
  - 8: [e2e:teardown] deleted 45 user(s) owned by process 50224044392-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 50224044392-local-9
  - 10: [e2e:teardown] deleted 59 user(s) owned by process 50224044392-local-10
  - 11: [e2e:teardown] deleted 37 user(s) owned by process 50224044392-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 50224044392-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 50224044392-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 50224044392-local-14
  - 15: [e2e:teardown] deleted 61 user(s) owned by process 50224044392-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 50224044392-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 50224044392-local-repeat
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
RLS on 125 of 125 public tables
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
  
- failure-crawl-member-listings.spec.ts / FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) / FCR-99 /my-listings/settings as member: loads clean and says every failed read / mobile-360 — Error: /my-listings/settings at 360px: accessibility serious list on 1 node(s)

## Lane 15
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-system-site.spec.ts / FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) / FCR-100 /admin/settings as staff: loads clean and says every failed read / mobile-360 — Error: /admin/settings at 360px: accessibility serious list on 1 node(s)

## Lane 16
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-94 /account/notifications as member: loads clean and says every failed read / mobile-360 — Error: /account/notifications rpc my_notice_prefs (network): the read failed and the screen said nothing (no failure notice)

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- failure-crawl-admin-system-site.spec.ts / FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) / FCR-100 /admin/settings as staff: loads clean and says every failed read / mobile-360 — Error: /admin/settings at 360px: accessibility serious list on 1 node(s)
- failure-crawl-admin-system-site.spec.ts / FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) / FCR-100 /admin/settings as staff: loads clean and says every failed read / mobile-360 — Error: /admin/settings at 360px: accessibility serious list on 1 node(s)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
