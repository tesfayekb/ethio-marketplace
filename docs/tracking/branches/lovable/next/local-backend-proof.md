# Local backend proof (non-gating)

- Commit: `0a4d4d2b09342f6f84260a8efe0f620f77c12735`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46230442948

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 544 | 86 | applied 565/565 | 41 | 0 | 0 | 17 | 58 |
| email | 231 | 86 | applied 565/565 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1079 | 86 | applied 565/565 | 82 | 0 | 0 | 24 | 106 |
| 1 | 736 | 68 | applied 565/565 | 97 | 0 | 0 | 15 | 112 |
| 2 | 656 | 66 | applied 565/565 | 296 | 0 | 0 | 94 | 390 |
| 3 | 604 | 66 | applied 565/565 | 78 | 0 | 0 | 14 | 92 |
| 4 | 641 | 68 | applied 565/565 | 109 | 0 | 0 | 13 | 122 |
| 5 | 591 | 70 | applied 565/565 | 156 | 0 | 0 | 0 | 156 |
| 6 | 606 | 67 | applied 565/565 | 144 | 0 | 0 | 18 | 162 |
| 7 | 590 | 57 | applied 565/565 | 179 | 0 | 0 | 3 | 182 |
| 8 | 636 | 70 | applied 565/565 | 184 | 0 | 0 | 50 | 234 |
| 9 | 634 | 67 | applied 565/565 | 240 | 0 | 0 | 72 | 312 |
| 10 | 634 | 68 | applied 565/565 | 171 | 0 | 0 | 47 | 218 |
| 11 | 752 | 88 | applied 565/565 | 129 | 0 | 0 | 17 | 146 |
| 12 | 794 | 87 | applied 565/565 | 160 | 0 | 0 | 0 | 160 |
| 13 | 754 | 69 | applied 565/565 | 156 | 0 | 0 | 22 | 178 |
| 14 | 653 | 66 | applied 565/565 | 163 | 0 | 0 | 7 | 170 |
| 15 | 697 | 69 | applied 565/565 | 182 | 0 | 0 | 1 | 183 |
| 16 | 700 | 87 | applied 565/565 | 175 | 0 | 0 | 7 | 182 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2748 | 0 | 0 | 421 | 3169 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1079 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 11, email 11, webkit 11, 1 7, 2 7, 3 7, 4 7, 5 7, 6 7, 7 6, 8 8, 9 7, 10 7, 11 12, 12 11, 13 8, 14 7, 15 7, 16 11, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 129 files, weights from run 46213398614 (2026-11-29), docs/tracking/branches/cursor/bundle-8c-3c/lane-weights.json at evidence e2df9a140 (run 46213398614; 0 of 8 files unread); mean 875 s, largest 877 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 877 s; planned/test seconds: 1 874/572, 2 874/489, 3 875/429, 4 876/458, 5 874/406, 6 877/440, 7 875/436, 8 875/455, 9 873/460, 10 874/468, 11 876/539, 12 874/591, 13 874/562, 14 875/466, 15 875/522, 16 875/498
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46230442948-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46230442948-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46230442948-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46230442948-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46230442948-local-2
  - 3: [e2e:teardown] deleted 49 user(s) owned by process 46230442948-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46230442948-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 46230442948-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46230442948-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46230442948-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 46230442948-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 46230442948-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46230442948-local-10
  - 11: [e2e:teardown] deleted 11 user(s) owned by process 46230442948-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 46230442948-local-12
  - 13: [e2e:teardown] deleted 25 user(s) owned by process 46230442948-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 46230442948-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 46230442948-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 46230442948-local-16
  - repeat: not found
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
