# Local backend proof (non-gating)

- Commit: `a8caa1c6b6beaa65d256589071aaef16149a006f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46804438638

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 467 | 69 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 186 | 68 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 71 | applied 589/589 | 0 | 0 | 0 | 0 | 0 |
| 1 | 672 | 69 | applied 589/589 | 249 | 0 | 0 | 69 | 318 |
| 2 | 744 | 70 | applied 589/589 | 168 | 0 | 0 | 18 | 186 |
| 3 | 805 | 93 | applied 589/589 | 100 | 0 | 0 | 16 | 116 |
| 4 | 1069 | 74 | applied 589/589 | 144 | 2 | 0 | 50 | 196 |
| 5 | 772 | 66 | applied 589/589 | 104 | 1 | 0 | 17 | 122 |
| 6 | 659 | 68 | applied 589/589 | 149 | 0 | 0 | 9 | 158 |
| 7 | 638 | 68 | applied 589/589 | 107 | 0 | 0 | 7 | 114 |
| 8 | 660 | 66 | applied 589/589 | 151 | 1 | 0 | 20 | 172 |
| 9 | 692 | 74 | applied 589/589 | 145 | 0 | 0 | 51 | 196 |
| 10 | 1041 | 68 | applied 589/589 | 190 | 3 | 0 | 11 | 204 |
| 11 | 636 | 60 | applied 589/589 | 188 | 0 | 0 | 21 | 209 |
| 12 | 782 | 68 | applied 589/589 | 266 | 0 | 0 | 8 | 274 |
| 13 | 796 | 69 | applied 589/589 | 157 | 0 | 0 | 71 | 228 |
| 14 | 637 | 70 | applied 589/589 | 190 | 0 | 0 | 2 | 192 |
| 15 | 923 | 68 | applied 589/589 | 123 | 0 | 0 | 11 | 134 |
| 16 | 716 | 67 | applied 589/589 | 205 | 0 | 0 | 1 | 206 |
| repeat | 1081 | 68 | applied 589/589 | 76 | 0 | 0 | 0 | 76 |
| TOTAL | — | — | — | 2759 | 7 | 0 | 399 | 3165 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1081 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-translations-governance.spec.ts (10 tests); Not repeated: e2e/legal-admin.spec.ts (23 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat by id: e2e/admin-translations-governance.spec.ts — TR-29, TR-32 (2 of 12 tests, the ids on lines this push changed); Repeat by id: e2e/legal-admin.spec.ts — LGA-21 (1 of 24 tests, the ids on lines this push changed); Repeat cost: weights from run 46791239191 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence c35f3d124 (run 46791239191; 0 of 21 files unread); mean 24.2 s a repeated test, 460.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 2 on both projects; 114 tests selected, 19 repeated; budget 950 s at 24.2 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 9; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 7, webkit 8, 1 7, 2 8, 3 12, 4 9, 5 7, 6 7, 7 7, 8 7, 9 9, 10 7, 11 6, 12 7, 13 8, 14 7, 15 7, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46791239191 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence c35f3d124 (run 46791239191; 0 of 21 files unread); mean 950 s, largest 950 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 950 s; planned/test seconds: 1 950/505, 2 950/380, 3 949/592, 4 950/846, 5 950/614, 6 950/473, 7 950/472, 8 950/488, 9 950/503, 10 950/563, 11 949/472, 12 950/495, 13 950/444, 14 950/445, 15 950/461, 16 949/472
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46804438638-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-email
  - webkit: not found
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46804438638-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 46804438638-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 46804438638-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46804438638-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 46804438638-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-10
  - 11: [e2e:teardown] deleted 51 user(s) owned by process 46804438638-local-11
  - 12: [e2e:teardown] deleted 9 user(s) owned by process 46804438638-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46804438638-local-13
  - 14: [e2e:teardown] deleted 25 user(s) owned by process 46804438638-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 46804438638-local-15
  - 16: [e2e:teardown] deleted 43 user(s) owned by process 46804438638-local-16
  - repeat: [e2e:teardown] deleted 6 user(s) owned by process 46804438638-local-repeat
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
- Step failure:
Step install-chromium-s-system-libraries: outcome failure
  Get:149 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libltc11 amd64 1.3.2-1build1 [13.0 kB]
  Get:150 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/main amd64 libmanette-0.2-0 amd64 0.2.7-1build2 [30.6 kB]
  Get:151 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmfx1 amd64 22.5.4-1 [3124 kB]
  Get:152 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmjpegutils-2.1-0t64 amd64 1:2.1.0+debian-8.1build1 [25.5 kB]
  Get:153 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmodplug1 amd64 1:0.8.9.0-3build1 [166 kB]
  Get:154 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmpcdec6 amd64 2:0.1~r495-2build1 [32.7 kB]
  Get:155 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmpeg2encpp-2.1-0t64 amd64 1:2.1.0+debian-8.1build1 [75.6 kB]
  Get:156 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libmplex2-2.1-0t64 amd64 1:2.1.0+debian-8.1build1 [46.1 kB]
  Get:157 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libneon27t64 amd64 0.33.0-1.1build3 [102 kB]
  Get:158 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libnice10 amd64 0.1.21-2build3 [157 kB]
  Get:159 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libopenal-data all 1:1.23.1-4build1 [161 kB]
  Get:160 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libopenexr-3-1-30 amd64 3.1.5-5.1build3 [1004 kB]
  Get:161 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libopenh264-7 amd64 2.4.1+dfsg-1 [409 kB]
  Get:162 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libopenni2-0 amd64 2.2.0.33+dfsg-18 [370 kB]
  Get:163 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libqrencode4 amd64 4.1.1-1build2 [25.0 kB]
  Get:164 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/main amd64 libsecret-common all 0.21.4-1build3 [4962 B]
  Get:165 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/main amd64 libsecret-1-0 amd64 0.21.4-1build3 [116 kB]
  Get:166 http://us-west-2.ec2.archive.ubuntu.com/ubuntu noble/universe amd64 libsndio7.0 amd64 1.9.0-0.3build3 [29.6 kB]
  Terminated
  ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh webkit ran past its 1500s deadline on try 1 of 1
- No JSON results; smoke skipped

## Lane 4
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-listings.spec.ts / FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) / FCR-41 /my-listings/$listingId as member: loads clean and says every failed read / mobile-360 — Error: /my-listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)
- failure-crawl-member-listings.spec.ts / FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) / FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read / mobile-360 — Error: /my-listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

## Lane 5
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-people.spec.ts / FAILURE CRAWL — the staff console's people pages (DEC-459 c) / FCR-61 /admin/users/$userId as staff: loads clean and says every failed read / mobile-360 — Error: /admin/users/$userId rpc admin_get_translator_scope (malformed): the read failed and the screen said nothing (no failure notice)

## Lane 8
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-system.spec.ts / FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c) / FCR-77 /admin/translations as staff: loads clean and says every failed read / mobile-360 — Error: /admin/translations api /api/translate (malformed): the read failed and the screen said nothing (no failure notice)

## Lane 10
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-70 /admin/ as staff: loads clean and says every failed read / mobile-360 — Error: /admin/ auth user (malformed): the read failed and the screen said nothing (no failure notice)
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read / mobile-360 — Error: /admin/listings/$listingId api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-73 /admin/listings/$listingId/edit as staff: loads clean and says every failed read / mobile-360 — Error: /admin/listings/$listingId/edit api /api/locations/:country (malformed): the read failed and the screen said nothing (no failure notice)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
