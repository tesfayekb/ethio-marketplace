# Local backend proof (non-gating)

- Commit: `066adeea0f3cfad2ba3dd3314b8bbe6be507125b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46234601928

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 453 | 65 | applied 565/565 | 41 | 0 | 0 | 17 | 58 |
| email | 246 | 89 | applied 565/565 | 6 | 0 | 0 | 0 | 6 |
| webkit | 963 | 72 | applied 565/565 | 82 | 0 | 0 | 24 | 106 |
| 1 | 616 | 68 | applied 565/565 | 242 | 0 | 0 | 70 | 312 |
| 2 | 842 | 86 | applied 565/565 | 85 | 0 | 0 | 11 | 96 |
| 3 | 676 | 58 | applied 565/565 | 139 | 0 | 0 | 23 | 162 |
| 4 | 687 | 87 | applied 565/565 | 122 | 0 | 0 | 6 | 128 |
| 5 | 676 | 70 | applied 565/565 | 96 | 0 | 0 | 48 | 144 |
| 6 | 791 | 87 | applied 565/565 | 129 | 0 | 0 | 15 | 144 |
| 7 | 687 | 73 | applied 565/565 | 137 | 0 | 0 | 7 | 144 |
| 8 | 662 | 63 | applied 565/565 | 172 | 0 | 0 | 12 | 184 |
| 9 | 665 | 69 | applied 565/565 | 178 | 0 | 0 | 28 | 206 |
| 10 | 674 | 66 | applied 565/565 | 230 | 0 | 0 | 4 | 234 |
| 11 | 699 | 76 | applied 565/565 | 155 | 0 | 0 | 1 | 156 |
| 12 | 662 | 69 | applied 565/565 | 154 | 0 | 0 | 11 | 165 |
| 13 | 808 | 83 | applied 565/565 | 221 | 0 | 0 | 51 | 272 |
| 14 | 778 | 86 | applied 565/565 | 219 | 0 | 0 | 23 | 242 |
| 15 | 863 | 87 | applied 565/565 | 165 | 0 | 0 | 59 | 224 |
| 16 | 631 | 66 | applied 565/565 | 181 | 0 | 0 | 11 | 192 |
| repeat | 1115 | 87 | applied 565/565 | 126 | 0 | 0 | 0 | 126 |
| TOTAL | — | — | — | 2880 | 0 | 0 | 421 | 3301 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1115 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46232572480 (2026-11-29), docs/tracking/branches/cursor/bundle-c1/lane-weights.json at evidence c4a252a2e (run 46232572480; 0 of 9 files unread); mean 13.6 s a repeated test, 285.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 3 on both projects; 21 tests selected, 21 repeated; budget 902 s at 13.6 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 12, webkit 9, 1 7, 2 11, 3 6, 4 12, 5 7, 6 11, 7 9, 8 7, 9 7, 10 7, 11 9, 12 7, 13 10, 14 11, 15 11, 16 7, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46232572480 (2026-11-29), docs/tracking/branches/cursor/bundle-c1/lane-weights.json at evidence c4a252a2e (run 46232572480; 0 of 9 files unread); mean 901 s, largest 902 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 902 s; planned/test seconds: 1 902/454, 2 902/631, 3 900/512, 4 901/482, 5 900/450, 6 901/581, 7 901/482, 8 900/498, 9 901/503, 10 901/490, 11 900/504, 12 901/499, 13 901/606, 14 900/572, 15 901/658, 16 902/469
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46234601928-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46234601928-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46234601928-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 46234601928-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46234601928-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 46234601928-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 46234601928-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46234601928-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 46234601928-local-6
  - 7: [e2e:teardown] deleted 49 user(s) owned by process 46234601928-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46234601928-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46234601928-local-9
  - 10: [e2e:teardown] deleted 11 user(s) owned by process 46234601928-local-10
  - 11: [e2e:teardown] deleted 43 user(s) owned by process 46234601928-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 46234601928-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 46234601928-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 46234601928-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46234601928-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 46234601928-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46234601928-local-repeat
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
RLS on 92 of 92 public tables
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
