# Local backend proof (non-gating)

- Commit: `36f17f2869f65c28c7db6265fb9a95171c583543`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49340565220

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 548 | 78 | applied 676/676 | 67 | 0 | 0 | 21 | 88 |
| email | 424 | 81 | applied 676/676 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1020 | 83 | applied 676/676 | 90 | 0 | 0 | 24 | 114 |
| 1 | 724 | 76 | applied 676/676 | 247 | 0 | 1 | 72 | 320 |
| 2 | 689 | 77 | applied 676/676 | 185 | 0 | 0 | 19 | 204 |
| 3 | 754 | 82 | applied 676/676 | 160 | 0 | 0 | 10 | 170 |
| 4 | 847 | 98 | applied 676/676 | 155 | 0 | 0 | 31 | 186 |
| 5 | 671 | 76 | applied 676/676 | 156 | 0 | 0 | 8 | 164 |
| 6 | 756 | 75 | applied 676/676 | 113 | 0 | 0 | 4 | 117 |
| 7 | 728 | 79 | applied 676/676 | 126 | 0 | 0 | 78 | 204 |
| 8 | 781 | 69 | applied 676/676 | 173 | 0 | 0 | 5 | 178 |
| 9 | 896 | 97 | applied 676/676 | 171 | 0 | 0 | 39 | 210 |
| 10 | 834 | 81 | applied 676/676 | 247 | 0 | 0 | 11 | 258 |
| 11 | 730 | 79 | applied 676/676 | 210 | 0 | 0 | 8 | 218 |
| 12 | 663 | 66 | applied 676/676 | 180 | 0 | 0 | 6 | 186 |
| 13 | 1473 | 93 | applied 676/676 | 167 | 0 | 0 | 37 | 204 |
| 14 | 885 | 97 | applied 676/676 | 148 | 0 | 0 | 64 | 212 |
| 15 | 693 | 78 | applied 676/676 | 228 | 0 | 1 | 1 | 230 |
| 16 | 800 | 78 | applied 676/676 | 197 | 0 | 0 | 11 | 208 |
| repeat | 1378 | 93 | applied 676/676 | 402 | 0 | 0 | 6 | 408 |
| TOTAL | — | — | — | 3428 | 0 | 2 | 455 | 3885 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 13 1473 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49315963489 (2026-12-14), docs/tracking/branches/lovable/next/lane-weights.json at evidence 021fcee51 (run 49315963489; 0 of 46 files unread); mean 4.1 s a repeated test, 138.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 6 on both projects; 34 tests selected, 34 repeated; budget 1104 s at 4.1 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 4 of 4; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 10, webkit 11, 1 9, 2 9, 3 11, 4 14, 5 9, 6 9, 7 10, 8 8, 9 14, 10 10, 11 9, 12 8, 13 13, 14 14, 15 9, 16 9, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49315963489 (2026-12-14), docs/tracking/branches/lovable/next/lane-weights.json at evidence 021fcee51 (run 49315963489; 0 of 46 files unread); mean 1103 s, largest 1104 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 1104 s; planned/test seconds: 1 1103/550, 2 1103/519, 3 1103/561, 4 1103/626, 5 1104/497, 6 1103/567, 7 1103/530, 8 1103/594, 9 1103/680, 10 1103/585, 11 1103/525, 12 1103/485, 13 1104/609, 14 1103/670, 15 1103/497, 16 1103/625
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49340565220-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49340565220-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49340565220-local-webkit
  - 1: [e2e:teardown] deleted 25 user(s) owned by process 49340565220-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49340565220-local-2
  - 3: [e2e:teardown] deleted 51 user(s) owned by process 49340565220-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 49340565220-local-4
  - 5: [e2e:teardown] deleted 17 user(s) owned by process 49340565220-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 49340565220-local-6
  - 7: [e2e:teardown] deleted 23 user(s) owned by process 49340565220-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 49340565220-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 49340565220-local-9
  - 10: [e2e:teardown] deleted 55 user(s) owned by process 49340565220-local-10
  - 11: [e2e:teardown] deleted 15 user(s) owned by process 49340565220-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 49340565220-local-12
  - 13: [e2e:teardown] deleted 13 user(s) owned by process 49340565220-local-13
  - 14: [e2e:teardown] deleted 55 user(s) owned by process 49340565220-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 49340565220-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 49340565220-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 49340565220-local-repeat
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
- my-listings-screening.spec.ts / MY LISTINGS — the seller's screening result, the appeal and the reasons page (stage 2, part C) / SSD-5 /why-refused for a visitor draws its title, the rules then the fixes, each answered code with its two lines and no severe code, at 360, 768 and 1280 in English and Amharic / mobile-360 — Error: SSD-5 en 360: e2e_fixable_1z6wgm

## Lane 15
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
