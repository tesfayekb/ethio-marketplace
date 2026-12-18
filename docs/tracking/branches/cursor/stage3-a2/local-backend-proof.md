# Local backend proof (non-gating)

- Commit: `ac41fa4f32515d008059a521dc3bd45cec47fd8d`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50212217517

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 536 | 78 | applied 687/687 | 67 | 0 | 0 | 21 | 88 |
| email | 206 | 70 | applied 687/687 | 6 | 0 | 0 | 0 | 6 |
| webkit | 931 | 80 | applied 687/687 | 90 | 0 | 0 | 24 | 114 |
| 1 | 779 | 77 | applied 687/687 | 329 | 0 | 0 | 69 | 398 |
| 2 | 835 | 101 | applied 687/687 | 85 | 0 | 0 | 39 | 124 |
| 3 | 819 | 91 | applied 687/687 | 156 | 0 | 0 | 28 | 184 |
| 4 | 687 | 77 | applied 687/687 | 204 | 0 | 0 | 57 | 261 |
| 5 | 734 | 80 | applied 687/687 | 152 | 0 | 0 | 16 | 168 |
| 6 | 723 | 76 | applied 687/687 | 173 | 0 | 0 | 1 | 174 |
| 7 | 796 | 84 | applied 687/687 | 168 | 0 | 0 | 14 | 182 |
| 8 | 703 | 68 | applied 687/687 | 131 | 0 | 0 | 11 | 142 |
| 9 | 776 | 81 | applied 687/687 | 219 | 0 | 0 | 45 | 264 |
| 10 | 842 | 100 | applied 687/687 | 163 | 0 | 0 | 3 | 166 |
| 11 | 991 | 119 | applied 687/687 | 188 | 0 | 0 | 8 | 196 |
| 12 | 860 | 94 | applied 687/687 | 216 | 0 | 0 | 24 | 240 |
| 13 | 878 | 99 | applied 687/687 | 165 | 0 | 2 | 61 | 228 |
| 14 | 819 | 81 | applied 687/687 | 196 | 0 | 0 | 10 | 206 |
| 15 | 868 | 99 | applied 687/687 | 214 | 0 | 0 | 16 | 230 |
| 16 | 702 | 79 | applied 687/687 | 132 | 0 | 0 | 6 | 138 |
| repeat | 298 | 84 | applied 687/687 | 58 | 2 | 0 | 0 | 60 |
| TOTAL | — | — | — | 3112 | 2 | 2 | 453 | 3569 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 11 991 s
- Repeat lane (DEC-283): Repeat cost: weights from run 50018532853 (2026-12-17), docs/tracking/branches/lovable/next/lane-weights.json at evidence 46fc5480d (run 50018532853; 0 of 51 files unread); mean 6.2 s a repeated test, 30.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 10 test-project measures at the weights' median 3.1 s (e2e/mail-sender.spec.ts); Repeat: each 6 on both projects; 5 tests selected, 5 repeated; budget 1055 s at 6.2 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 8, webkit 10, 1 9, 2 14, 3 12, 4 9, 5 10, 6 9, 7 11, 8 8, 9 10, 10 14, 11 17, 12 13, 13 14, 14 10, 15 14, 16 9, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 149 files, weights from run 50018532853 (2026-12-17), docs/tracking/branches/lovable/next/lane-weights.json at evidence 46fc5480d (run 50018532853; 0 of 51 files unread); mean 1053 s, largest 1055 s (+0 %); alone: none; unweighed (median 46 s): mail-sender.spec.ts; repeat budget 1055 s; planned/test seconds: 1 1053/583, 2 1053/608, 3 1053/601, 4 1053/494, 5 1053/537, 6 1055/550, 7 1052/581, 8 1053/534, 9 1052/575, 10 1054/614, 11 1053/725, 12 1053/655, 13 1053/661, 14 1053/609, 15 1053/652, 16 1053/518
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50212217517-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50212217517-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50212217517-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 50212217517-local-1
  - 2: [e2e:teardown] deleted 23 user(s) owned by process 50212217517-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 50212217517-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 50212217517-local-4
  - 5: [e2e:teardown] deleted 29 user(s) owned by process 50212217517-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 50212217517-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 50212217517-local-7
  - 8: [e2e:teardown] deleted 27 user(s) owned by process 50212217517-local-8
  - 9: [e2e:teardown] deleted 45 user(s) owned by process 50212217517-local-9
  - 10: [e2e:teardown] deleted 21 user(s) owned by process 50212217517-local-10
  - 11: [e2e:teardown] deleted 17 user(s) owned by process 50212217517-local-11
  - 12: [e2e:teardown] deleted 57 user(s) owned by process 50212217517-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 50212217517-local-13
  - 14: [e2e:teardown] deleted 45 user(s) owned by process 50212217517-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 50212217517-local-15
  - 16: [e2e:teardown] deleted 69 user(s) owned by process 50212217517-local-16
  - repeat: [e2e:teardown] deleted 98 user(s) owned by process 50212217517-local-repeat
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

## Lane 13
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- mail-sender.spec.ts / MAIL SENDER — the claim, the record, the delivery route and the off link (stage 3, a2) / MSD-12 the off link over HTTP: the GET answers 303 and the person's preferences are unchanged, the POST stores false and the next emit writes no outbox row for the channel, a fixed event answers notEditable and stores nothing, and an altered token answers 400 / desktop-1280 — Error: MSD-12: the POST
- mail-sender.spec.ts / MAIL SENDER — the claim, the record, the delivery route and the off link (stage 3, a2) / MSD-12 the off link over HTTP: the GET answers 303 and the person's preferences are unchanged, the POST stores false and the next emit writes no outbox row for the channel, a fixed event answers notEditable and stores nothing, and an altered token answers 400 / desktop-1280 — Error: MSD-12: the POST

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
