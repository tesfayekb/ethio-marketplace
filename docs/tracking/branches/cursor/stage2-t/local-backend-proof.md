# Local backend proof (non-gating)

- Commit: `0a9b4c20f81ebaea296eda41ca113a52a3e66c5f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47582120157

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 578 | 87 | applied 612/612 | 47 | 0 | 0 | 17 | 64 |
| email | 177 | 59 | applied 612/612 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1154 | 95 | applied 612/612 | 90 | 0 | 0 | 24 | 114 |
| 1 | 673 | 73 | applied 612/612 | 251 | 0 | 0 | 69 | 320 |
| 2 | 779 | 93 | applied 612/612 | 117 | 0 | 0 | 65 | 182 |
| 3 | 793 | 93 | applied 612/612 | 102 | 0 | 0 | 80 | 182 |
| 4 | 671 | 74 | applied 612/612 | 121 | 0 | 0 | 17 | 138 |
| 5 | 746 | 93 | applied 612/612 | 51 | 0 | 0 | 27 | 78 |
| 6 | 649 | 73 | applied 612/612 | 232 | 0 | 0 | 8 | 240 |
| 7 | 817 | 92 | applied 612/612 | 185 | 0 | 0 | 1 | 186 |
| 8 | 708 | 70 | applied 612/612 | 149 | 0 | 0 | 1 | 150 |
| 9 | 810 | 90 | applied 612/612 | 165 | 0 | 0 | 4 | 169 |
| 10 | 672 | 70 | applied 612/612 | 170 | 0 | 0 | 6 | 176 |
| 11 | 670 | 72 | applied 612/612 | 219 | 0 | 0 | 75 | 294 |
| 12 | 641 | 60 | applied 612/612 | 140 | 0 | 0 | 20 | 160 |
| 13 | 678 | 72 | applied 612/612 | 224 | 0 | 0 | 2 | 226 |
| 14 | 714 | 73 | applied 612/612 | 190 | 0 | 0 | 0 | 190 |
| 15 | 714 | 73 | applied 612/612 | 242 | 0 | 0 | 8 | 250 |
| 16 | 731 | 63 | applied 612/612 | 143 | 0 | 0 | 3 | 146 |
| repeat | 916 | 92 | applied 612/612 | 140 | 0 | 0 | 8 | 148 |
| TOTAL | — | — | — | 2984 | 0 | 0 | 435 | 3419 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1154 s
- Repeat lane (DEC-283): Repeat cost: weights from run 47569904876 (2026-12-05), docs/tracking/branches/lovable/next/lane-weights.json at evidence 15236b20c (run 47569904876; 0 of 25 files unread); mean 11.8 s a repeated test, 438.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 2 on both projects; 37 tests selected, 37 repeated; budget 952 s at 11.8 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 8 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 6, webkit 13, 1 9, 2 13, 3 13, 4 8, 5 13, 6 8, 7 12, 8 8, 9 12, 10 8, 11 8, 12 6, 13 8, 14 8, 15 9, 16 7, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47569904876 (2026-12-05), docs/tracking/branches/lovable/next/lane-weights.json at evidence 15236b20c (run 47569904876; 0 of 25 files unread); mean 950 s, largest 952 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 952 s; planned/test seconds: 1 951/486, 2 951/568, 3 950/584, 4 951/477, 5 952/524, 6 949/471, 7 951/608, 8 949/542, 9 951/597, 10 949/488, 11 952/485, 12 949/481, 13 949/482, 14 949/525, 15 950/529, 16 949/564
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47582120157-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47582120157-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47582120157-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 47582120157-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47582120157-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47582120157-local-3
  - 4: [e2e:teardown] deleted 15 user(s) owned by process 47582120157-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 47582120157-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 47582120157-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 47582120157-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 47582120157-local-8
  - 9: [e2e:teardown] deleted 9 user(s) owned by process 47582120157-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 47582120157-local-10
  - 11: [e2e:teardown] deleted 9 user(s) owned by process 47582120157-local-11
  - 12: [e2e:teardown] deleted 55 user(s) owned by process 47582120157-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 47582120157-local-13
  - 14: [e2e:teardown] deleted 47 user(s) owned by process 47582120157-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 47582120157-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 47582120157-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 47582120157-local-repeat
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
RLS on 105 of 105 public tables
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
