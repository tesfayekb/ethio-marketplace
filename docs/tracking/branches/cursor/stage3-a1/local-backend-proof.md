# Local backend proof (non-gating)

- Commit: `ec3f3349e563fbbfa626fb014b3536fc3835a57c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49710447244

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 540 | 68 | applied 681/681 | 67 | 0 | 0 | 21 | 88 |
| email | 225 | 91 | applied 681/681 | 6 | 0 | 0 | 0 | 6 |
| webkit | 828 | 77 | applied 681/681 | 90 | 0 | 0 | 24 | 114 |
| 1 | 750 | 79 | applied 681/681 | 321 | 0 | 0 | 77 | 398 |
| 2 | 708 | 76 | applied 681/681 | 118 | 0 | 0 | 24 | 142 |
| 3 | 674 | 77 | applied 681/681 | 220 | 0 | 0 | 18 | 238 |
| 4 | 788 | 81 | applied 681/681 | 193 | 0 | 0 | 11 | 204 |
| 5 | 686 | 78 | applied 681/681 | 194 | 0 | 0 | 0 | 194 |
| 6 | 862 | 100 | applied 681/681 | 146 | 0 | 0 | 10 | 156 |
| 7 | 671 | 78 | applied 681/681 | 133 | 0 | 0 | 7 | 140 |
| 8 | 710 | 68 | applied 681/681 | 183 | 0 | 0 | 79 | 262 |
| 9 | 722 | 88 | applied 681/681 | 104 | 0 | 0 | 10 | 114 |
| 10 | 795 | 80 | applied 681/681 | 217 | 0 | 0 | 71 | 288 |
| 11 | 715 | 77 | applied 681/681 | 180 | 0 | 0 | 17 | 197 |
| 12 | 940 | 102 | applied 681/681 | 184 | 0 | 0 | 2 | 186 |
| 13 | 862 | 102 | applied 681/681 | 149 | 0 | 0 | 5 | 154 |
| 14 | 686 | 77 | applied 681/681 | 134 | 0 | 0 | 8 | 142 |
| 15 | 705 | 66 | applied 681/681 | 178 | 0 | 0 | 24 | 202 |
| 16 | 712 | 78 | applied 681/681 | 226 | 0 | 0 | 42 | 268 |
| repeat | 306 | 78 | applied 681/681 | 84 | 0 | 0 | 0 | 84 |
| TOTAL | — | — | — | 3127 | 0 | 0 | 450 | 3577 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 12 940 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49538833839 (2026-12-15), docs/tracking/branches/lovable/next/lane-weights.json at evidence 27fcf36fb (run 49538833839; 0 of 48 files unread); mean 6.2 s a repeated test, 43.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 14 test-project measures at the weights' median 3.1 s (e2e/notice-control.spec.ts); Repeat: each 6 on both projects; 7 tests selected, 7 repeated; budget 1050 s at 6.2 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 12, webkit 9, 1 9, 2 9, 3 9, 4 11, 5 9, 6 14, 7 9, 8 8, 9 12, 10 10, 11 9, 12 14, 13 14, 14 9, 15 7, 16 9, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 49538833839 (2026-12-15), docs/tracking/branches/lovable/next/lane-weights.json at evidence 27fcf36fb (run 49538833839; 0 of 48 files unread); mean 1049 s, largest 1050 s (+0 %); alone: none; unweighed (median 45 s): notice-control.spec.ts; repeat budget 1050 s; planned/test seconds: 1 1049/552, 2 1050/533, 3 1050/502, 4 1048/596, 5 1049/496, 6 1049/633, 7 1048/485, 8 1049/533, 9 1049/516, 10 1049/591, 11 1050/529, 12 1049/705, 13 1049/617, 14 1049/511, 15 1049/522, 16 1049/542
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49710447244-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49710447244-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49710447244-local-webkit
  - 1: [e2e:teardown] deleted 21 user(s) owned by process 49710447244-local-1
  - 2: [e2e:teardown] deleted 57 user(s) owned by process 49710447244-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 49710447244-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 49710447244-local-4
  - 5: [e2e:teardown] deleted 25 user(s) owned by process 49710447244-local-5
  - 6: [e2e:teardown] deleted 49 user(s) owned by process 49710447244-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 49710447244-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 49710447244-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 49710447244-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 49710447244-local-10
  - 11: [e2e:teardown] deleted 39 user(s) owned by process 49710447244-local-11
  - 12: [e2e:teardown] deleted 39 user(s) owned by process 49710447244-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 49710447244-local-13
  - 14: [e2e:teardown] deleted 27 user(s) owned by process 49710447244-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 49710447244-local-15
  - 16: [e2e:teardown] deleted 9 user(s) owned by process 49710447244-local-16
  - repeat: [e2e:teardown] deleted 194 user(s) owned by process 49710447244-local-repeat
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
