# Local backend proof (non-gating)

- Commit: `4d521258a8d8b8ef6639057f12e8859ce9a05fc7`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50845924759

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 511 | 75 | applied 711/711 | 67 | 0 | 0 | 21 | 88 |
| email | 254 | 102 | applied 711/711 | 6 | 0 | 0 | 0 | 6 |
| webkit | 898 | 82 | applied 711/711 | 90 | 0 | 0 | 24 | 114 |
| 1 | 941 | 100 | applied 711/711 | 287 | 0 | 0 | 83 | 370 |
| 2 | 795 | 103 | applied 711/711 | 174 | 0 | 0 | 57 | 231 |
| 3 | 891 | 98 | applied 711/711 | 201 | 0 | 0 | 9 | 210 |
| 4 | 840 | 85 | applied 711/711 | 103 | 0 | 1 | 34 | 138 |
| 5 | 888 | 100 | applied 711/711 | 167 | 0 | 0 | 1 | 168 |
| 6 | 756 | 82 | applied 711/711 | 176 | 0 | 0 | 16 | 192 |
| 7 | 894 | 103 | applied 711/711 | 198 | 0 | 0 | 10 | 208 |
| 8 | 859 | 94 | applied 711/711 | 148 | 0 | 0 | 80 | 228 |
| 9 | 775 | 92 | applied 711/711 | 171 | 0 | 0 | 9 | 180 |
| 10 | 814 | 86 | applied 711/711 | 172 | 0 | 0 | 56 | 228 |
| 11 | 718 | 88 | applied 711/711 | 208 | 0 | 0 | 6 | 214 |
| 12 | 753 | 82 | applied 711/711 | 180 | 0 | 0 | 0 | 180 |
| 13 | 758 | 75 | applied 711/711 | 202 | 0 | 0 | 12 | 214 |
| 14 | 676 | 78 | applied 711/711 | 167 | 0 | 0 | 15 | 182 |
| 15 | 749 | 80 | applied 711/711 | 228 | 0 | 0 | 12 | 240 |
| 16 | 721 | 67 | applied 711/711 | 185 | 0 | 0 | 11 | 196 |
| repeat | 524 | 115 | applied 711/711 | 264 | 0 | 0 | 0 | 264 |
| TOTAL | — | — | — | 3394 | 0 | 1 | 456 | 3851 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 941 s
- Repeat lane (DEC-283): Repeat cost: weights from run 50828255695 (2026-12-21), docs/tracking/branches/cursor/s5-c2/lane-weights.json at evidence 844e63dca (run 50828255695; 0 of 58 files unread); mean 1.5 s a repeated test, 32.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.7 s; Repeat: each 6 on both projects; 22 tests selected, 22 repeated; budget 1012 s at 1.5 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 14, webkit 10, 1 14, 2 15, 3 13, 4 11, 5 14, 6 11, 7 15, 8 13, 9 13, 10 11, 11 11, 12 11, 13 9, 14 10, 15 9, 16 8, repeat 17
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 50828255695 (2026-12-21), docs/tracking/branches/cursor/s5-c2/lane-weights.json at evidence 844e63dca (run 50828255695; 0 of 58 files unread); mean 1011 s, largest 1012 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1012 s; planned/test seconds: 1 1011/725, 2 1010/578, 3 1010/661, 4 1011/634, 5 1010/670, 6 1011/561, 7 1010/669, 8 1010/638, 9 1010/563, 10 1011/602, 11 1010/514, 12 1011/555, 13 1010/573, 14 1012/498, 15 1011/558, 16 1010/549
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50845924759-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50845924759-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50845924759-local-webkit
  - 1: [e2e:teardown] deleted 35 user(s) owned by process 50845924759-local-1
  - 2: [e2e:teardown] deleted 13 user(s) owned by process 50845924759-local-2
  - 3: [e2e:teardown] deleted 117 user(s) owned by process 50845924759-local-3
  - 4: [e2e:teardown] deleted 27 user(s) owned by process 50845924759-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 50845924759-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 50845924759-local-6
  - 7: [e2e:teardown] deleted 43 user(s) owned by process 50845924759-local-7
  - 8: [e2e:teardown] deleted 49 user(s) owned by process 50845924759-local-8
  - 9: [e2e:teardown] deleted 17 user(s) owned by process 50845924759-local-9
  - 10: [e2e:teardown] deleted 39 user(s) owned by process 50845924759-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 50845924759-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 50845924759-local-12
  - 13: [e2e:teardown] deleted 15 user(s) owned by process 50845924759-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 50845924759-local-14
  - 15: [e2e:teardown] deleted 53 user(s) owned by process 50845924759-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 50845924759-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 50845924759-local-repeat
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
RLS on 136 of 136 public tables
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

## Lane 4
- admin-monetisation.spec.ts / P-1b Admin › Monetisation / MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow / mobile-360 — Test timeout of 60000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
