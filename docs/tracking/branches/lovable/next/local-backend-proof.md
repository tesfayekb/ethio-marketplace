# Local backend proof (non-gating)

- Commit: `308fd61f7733d23e6bbc9e6a4caa65516efd324e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51557091169

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 640 | 106 | applied 730/730 | 67 | 0 | 0 | 21 | 88 |
| email | 227 | 81 | applied 730/730 | 6 | 0 | 0 | 0 | 6 |
| webkit | 894 | 83 | applied 730/730 | 90 | 0 | 0 | 24 | 114 |
| 1 | 917 | 96 | applied 730/730 | 278 | 0 | 0 | 78 | 356 |
| 2 | 914 | 121 | applied 730/730 | 122 | 0 | 0 | 14 | 136 |
| 3 | 874 | 92 | applied 730/730 | 158 | 0 | 0 | 14 | 172 |
| 4 | 866 | 120 | applied 730/730 | 180 | 0 | 0 | 72 | 252 |
| 5 | 803 | 95 | applied 730/730 | 132 | 0 | 0 | 20 | 152 |
| 6 | 747 | 83 | applied 730/730 | 164 | 0 | 0 | 52 | 216 |
| 7 | 838 | 87 | applied 730/730 | 207 | 0 | 0 | 13 | 220 |
| 8 | 743 | 77 | applied 730/730 | 305 | 0 | 0 | 1 | 306 |
| 9 | 897 | 105 | applied 730/730 | 158 | 1 | 0 | 77 | 236 |
| 10 | 880 | 106 | applied 730/730 | 153 | 0 | 0 | 13 | 166 |
| 11 | 750 | 82 | applied 730/730 | 163 | 0 | 0 | 11 | 174 |
| 12 | 765 | 82 | applied 730/730 | 222 | 0 | 0 | 0 | 222 |
| 13 | 706 | 82 | applied 730/730 | 176 | 0 | 0 | 11 | 187 |
| 14 | 827 | 95 | applied 730/730 | 193 | 0 | 0 | 1 | 194 |
| 15 | 712 | 82 | applied 730/730 | 208 | 0 | 0 | 26 | 234 |
| 16 | 787 | 83 | applied 730/730 | 183 | 0 | 1 | 8 | 192 |
| repeat | 1058 | 90 | applied 730/730 | 143 | 1 | 0 | 0 | 144 |
| TOTAL | — | — | — | 3308 | 2 | 1 | 456 | 3767 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1058 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51439372211 (2026-12-23), docs/tracking/lane-weights.json at evidence 97a7bcaee (run 51439372211; 0 of 61 files unread); mean 11.5 s a repeated test, 137.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 6 on both projects; 12 tests selected, 12 repeated; budget 1053 s at 11.5 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 15, email 10, webkit 10, 1 13, 2 18, 3 12, 4 18, 5 13, 6 11, 7 12, 8 10, 9 15, 10 15, 11 11, 12 11, 13 10, 14 13, 15 10, 16 10, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 155 files, weights from run 51439372211 (2026-12-23), docs/tracking/lane-weights.json at evidence 97a7bcaee (run 51439372211; 0 of 61 files unread); mean 1052 s, largest 1053 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1053 s; planned/test seconds: 1 1051/686, 2 1053/671, 3 1051/651, 4 1052/619, 5 1052/576, 6 1053/549, 7 1053/630, 8 1051/551, 9 1052/669, 10 1051/639, 11 1052/554, 12 1052/571, 13 1052/506, 14 1051/609, 15 1052/520, 16 1053/581
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51557091169-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51557091169-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51557091169-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 51557091169-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 51557091169-local-2
  - 3: [e2e:teardown] deleted 39 user(s) owned by process 51557091169-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 51557091169-local-4
  - 5: [e2e:teardown] deleted 19 user(s) owned by process 51557091169-local-5
  - 6: [e2e:teardown] deleted 25 user(s) owned by process 51557091169-local-6
  - 7: [e2e:teardown] deleted 41 user(s) owned by process 51557091169-local-7
  - 8: [e2e:teardown] deleted 77 user(s) owned by process 51557091169-local-8
  - 9: [e2e:teardown] deleted 25 user(s) owned by process 51557091169-local-9
  - 10: [e2e:teardown] deleted 45 user(s) owned by process 51557091169-local-10
  - 11: [e2e:teardown] deleted 61 user(s) owned by process 51557091169-local-11
  - 12: [e2e:teardown] deleted 85 user(s) owned by process 51557091169-local-12
  - 13: [e2e:teardown] deleted 21 user(s) owned by process 51557091169-local-13
  - 14: [e2e:teardown] deleted 59 user(s) owned by process 51557091169-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 51557091169-local-15
  - 16: [e2e:teardown] deleted 17 user(s) owned by process 51557091169-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51557091169-local-repeat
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
RLS on 143 of 143 public tables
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

## Lane 9
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-public.spec.ts / FAILURE CRAWL — public pages, signed out (DEC-459 c) / FCR-12 /dev/style as visitor: loads clean and says every failed read / mobile-360 — Error: /dev/style api /api/i18n/en (network): the read failed and the screen said nothing (no failure notice)

## Lane 16
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
