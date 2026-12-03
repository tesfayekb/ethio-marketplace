# Local backend proof (non-gating)

- Commit: `d9d6161dd73f75a8fc7234cfa56168e9b12c62c5`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46998049426

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 577 | 89 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 196 | 68 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 986 | 70 | applied 589/589 | 89 | 0 | 1 | 24 | 114 |
| 1 | 747 | 66 | applied 589/589 | 245 | 0 | 0 | 69 | 314 |
| 2 | 803 | 89 | applied 589/589 | 187 | 0 | 0 | 7 | 194 |
| 3 | 673 | 70 | applied 589/589 | 104 | 0 | 0 | 60 | 164 |
| 4 | 823 | 58 | applied 589/589 | 120 | 2 | 0 | 10 | 132 |
| 5 | 724 | 66 | applied 589/589 | 121 | 1 | 0 | 24 | 146 |
| 6 | 850 | 84 | applied 589/589 | 188 | 0 | 0 | 46 | 234 |
| 7 | 863 | 92 | applied 589/589 | 213 | 0 | 0 | 3 | 216 |
| 8 | 690 | 69 | applied 589/589 | 122 | 1 | 0 | 7 | 130 |
| 9 | 663 | 68 | applied 589/589 | 185 | 0 | 0 | 10 | 195 |
| 10 | 837 | 88 | applied 589/589 | 186 | 0 | 0 | 8 | 194 |
| 11 | 1087 | 89 | applied 589/589 | 180 | 2 | 0 | 34 | 216 |
| 12 | 762 | 69 | applied 589/589 | 152 | 0 | 1 | 65 | 218 |
| 13 | 781 | 88 | applied 589/589 | 180 | 0 | 0 | 4 | 184 |
| 14 | 742 | 85 | applied 589/589 | 139 | 0 | 0 | 5 | 144 |
| 15 | 625 | 70 | applied 589/589 | 183 | 0 | 0 | 5 | 188 |
| 16 | 665 | 68 | applied 589/589 | 131 | 0 | 0 | 25 | 156 |
| repeat | 1166 | 70 | applied 589/589 | 14 | 4 | 0 | 18 | 36 |
| TOTAL | — | — | — | 2786 | 10 | 2 | 441 | 3239 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1166 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat cost: weights from run 46836596989 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 757384e35 (run 46836596989; 0 of 22 files unread); mean 49.2 s a repeated test, 443.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 62 tests selected, 9 repeated; budget 902 s at 49.2 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 1 of 9; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 8, webkit 8, 1 7, 2 12, 3 7, 4 6, 5 7, 6 11, 7 12, 8 7, 9 7, 10 12, 11 12, 12 7, 13 12, 14 11, 15 7, 16 7, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46836596989 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 757384e35 (run 46836596989; 0 of 22 files unread); mean 900 s, largest 902 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 902 s; planned/test seconds: 1 900/557, 2 900/590, 3 901/497, 4 900/643, 5 900/567, 6 901/645, 7 901/651, 8 900/510, 9 900/500, 10 901/634, 11 902/617, 12 901/584, 13 900/570, 14 900/534, 15 900/460, 16 901/477
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46998049426-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46998049426-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 46998049426-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 46998049426-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 46998049426-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46998049426-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 46998049426-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 46998049426-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 46998049426-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 46998049426-local-12
  - 13: [e2e:teardown] deleted 47 user(s) owned by process 46998049426-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 46998049426-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46998049426-local-15
  - 16: [e2e:teardown] deleted 21 user(s) owned by process 46998049426-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46998049426-local-repeat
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

## Lane webkit
- sage-tiers.spec.ts / Sage tiers at 1440, dark / STG-1 each tier's card reads its tokens, flag and ribbon (1440, dark) / webkit-1280 — Error: page.goto: WebKit encountered an internal error

## Lane 4
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-50 /admin/categories as staff: loads clean and says every failed read / mobile-360 — Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-51 /admin/attributes as staff: loads clean and says every failed read / mobile-360 — Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)

## Lane 5
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-people.spec.ts / FAILURE CRAWL — the staff console's people pages (DEC-459 c) / FCR-65 /admin/audit as staff: loads clean and says every failed read / mobile-360 — Error: /admin/audit at 360px: accessibility serious svg-img-alt on 1 node(s)

## Lane 8
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-public.spec.ts / FAILURE CRAWL — public pages, signed in (DEC-459 c) / FCR-22 /c/$slug as member: loads clean and says every failed read / mobile-360 — Error: /c/$slug at 360px: accessibility serious list on 1 node(s)

## Lane 11
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-public.spec.ts / FAILURE CRAWL — public pages, signed out (DEC-459 c) / FCR-3 /c/$slug as visitor: loads clean and says every failed read / mobile-360 — Error: /c/$slug at 360px: accessibility serious list on 1 node(s)
- failure-crawl-public.spec.ts / FAILURE CRAWL — public pages, signed out (DEC-459 c) / FCR-11 /dev/primitives as visitor: loads clean and says every failed read / mobile-360 — Error: /dev/primitives at 360px: accessibility serious color-contrast on 2 node(s)

## Lane 12
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / mobile-360 — Error: the worker is registered before the page is read again

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-50 /admin/categories as staff: loads clean and says every failed read / mobile-360 — Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-51 /admin/attributes as staff: loads clean and says every failed read / mobile-360 — Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-50 /admin/categories as staff: loads clean and says every failed read / mobile-360 — Error: /admin/categories at 360px: accessibility serious color-contrast on 35 node(s)
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-51 /admin/attributes as staff: loads clean and says every failed read / mobile-360 — Error: /admin/attributes at 1280px: accessibility serious color-contrast on 19 node(s)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
