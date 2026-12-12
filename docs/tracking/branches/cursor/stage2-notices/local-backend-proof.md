# Local backend proof (non-gating)

- Commit: `c61799a652df46d0ec175f41c893cc6854468ecd`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49002906372

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 661 | 99 | applied 672/672 | 73 | 0 | 0 | 17 | 90 |
| email | 224 | 81 | applied 672/672 | 6 | 0 | 0 | 0 | 6 |
| webkit | 916 | 71 | applied 672/672 | 90 | 0 | 0 | 24 | 114 |
| 1 | 881 | 71 | applied 672/672 | 135 | 0 | 0 | 15 | 150 |
| 2 | 745 | 77 | applied 672/672 | 274 | 0 | 0 | 76 | 350 |
| 3 | 870 | 99 | applied 672/672 | 120 | 0 | 0 | 30 | 150 |
| 4 | 778 | 84 | applied 672/672 | 79 | 0 | 0 | 29 | 108 |
| 5 | 779 | 85 | applied 672/672 | 131 | 0 | 0 | 11 | 142 |
| 6 | 712 | 80 | applied 672/672 | 187 | 0 | 0 | 43 | 230 |
| 7 | 866 | 96 | applied 672/672 | 177 | 0 | 0 | 21 | 198 |
| 8 | 937 | 100 | applied 672/672 | 202 | 0 | 0 | 70 | 272 |
| 9 | 757 | 91 | applied 672/672 | 214 | 0 | 0 | 4 | 218 |
| 10 | 712 | 72 | applied 672/672 | 161 | 0 | 1 | 12 | 174 |
| 11 | 705 | 78 | applied 672/672 | 132 | 0 | 0 | 22 | 154 |
| 12 | 781 | 82 | applied 672/672 | 155 | 0 | 0 | 9 | 164 |
| 13 | 665 | 76 | applied 672/672 | 246 | 0 | 0 | 1 | 247 |
| 14 | 902 | 100 | applied 672/672 | 245 | 0 | 0 | 49 | 294 |
| 15 | 758 | 81 | applied 672/672 | 207 | 0 | 0 | 5 | 212 |
| 16 | 889 | 90 | applied 672/672 | 191 | 0 | 0 | 7 | 198 |
| repeat | 1094 | 81 | applied 672/672 | 82 | 0 | 0 | 10 | 92 |
| TOTAL | — | — | — | 3107 | 0 | 1 | 455 | 3563 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1094 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (14 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat by id: e2e/failure-crawl-admin-system.spec.ts — FCR-95 (1 of 15 tests, the ids on lines this push changed); Repeat cost: weights from run 48989703460 (2026-12-12), docs/tracking/branches/lovable/next/lane-weights.json at evidence 8b80c669a (run 48989703460; 0 of 40 files unread); mean 21.5 s a repeated test, 494.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 117 tests selected, 23 repeated; budget 1007 s at 21.5 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 2 of 10; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 10, webkit 9, 1 9, 2 9, 3 14, 4 11, 5 11, 6 10, 7 13, 8 14, 9 12, 10 9, 11 9, 12 11, 13 9, 14 14, 15 10, 16 12, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 142 files, weights from run 48989703460 (2026-12-12), docs/tracking/branches/lovable/next/lane-weights.json at evidence 8b80c669a (run 48989703460; 0 of 40 files unread); mean 1006 s, largest 1007 s (+0 %); alone: none; unweighed (median 45 s): none; repeat budget 1007 s; planned/test seconds: 1 1007/699, 2 1007/558, 3 1007/651, 4 1007/565, 5 1006/563, 6 1007/517, 7 1007/650, 8 1007/718, 9 1006/542, 10 1005/527, 11 1005/513, 12 1007/566, 13 1007/481, 14 1007/674, 15 1005/583, 16 1007/662
- Teardown:
  - smoke: [e2e:teardown] deleted 18 user(s) owned by process 49002906372-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49002906372-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49002906372-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 49002906372-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49002906372-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 49002906372-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 49002906372-local-4
  - 5: [e2e:teardown] deleted 23 user(s) owned by process 49002906372-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 49002906372-local-6
  - 7: [e2e:teardown] deleted 9 user(s) owned by process 49002906372-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 49002906372-local-8
  - 9: [e2e:teardown] deleted 71 user(s) owned by process 49002906372-local-9
  - 10: [e2e:teardown] deleted 89 user(s) owned by process 49002906372-local-10
  - 11: [e2e:teardown] deleted 25 user(s) owned by process 49002906372-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 49002906372-local-12
  - 13: [e2e:teardown] deleted 19 user(s) owned by process 49002906372-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 49002906372-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 49002906372-local-15
  - 16: [e2e:teardown] deleted 31 user(s) owned by process 49002906372-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 49002906372-local-repeat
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
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane 10
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-30 /account as member: loads clean and says every failed read / mobile-360 — Error: /account rpc my_notices (malformed): page error TypeError: Failed to fetch

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
