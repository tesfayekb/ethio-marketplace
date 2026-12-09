# Local backend proof (non-gating)

- Commit: `b40e3ee406e3ae7396db7849eb8652e07ff8c77c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48341948299

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 682 | 101 | applied 648/648 | 49 | 0 | 0 | 17 | 66 |
| email | 316 | 94 | applied 648/648 | 6 | 0 | 0 | 0 | 6 |
| webkit | 883 | 75 | applied 648/648 | 90 | 0 | 0 | 24 | 114 |
| 1 | 807 | 73 | applied 648/648 | 111 | 0 | 0 | 15 | 126 |
| 2 | 766 | 77 | applied 648/648 | 264 | 0 | 0 | 74 | 338 |
| 3 | 696 | 73 | applied 648/648 | 135 | 0 | 0 | 9 | 144 |
| 4 | 759 | 73 | applied 648/648 | 128 | 0 | 0 | 6 | 134 |
| 5 | 888 | 98 | applied 648/648 | 159 | 0 | 0 | 10 | 169 |
| 6 | 679 | 76 | applied 648/648 | 232 | 0 | 0 | 38 | 270 |
| 7 | 675 | 75 | applied 648/648 | 191 | 0 | 0 | 41 | 232 |
| 8 | 685 | 74 | applied 648/648 | 162 | 0 | 0 | 60 | 222 |
| 9 | 880 | 92 | applied 648/648 | 201 | 0 | 0 | 61 | 262 |
| 10 | 729 | 72 | applied 648/648 | 138 | 0 | 0 | 28 | 166 |
| 11 | 733 | 78 | applied 648/648 | 164 | 0 | 0 | 8 | 172 |
| 12 | 797 | 90 | applied 648/648 | 194 | 0 | 0 | 18 | 212 |
| 13 | 827 | 96 | applied 648/648 | 141 | 0 | 0 | 23 | 164 |
| 14 | 706 | 75 | applied 648/648 | 208 | 0 | 0 | 2 | 210 |
| 15 | 700 | 75 | applied 648/648 | 159 | 0 | 0 | 3 | 162 |
| 16 | 669 | 73 | applied 648/648 | 224 | 0 | 0 | 2 | 226 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2956 | 0 | 0 | 439 | 3395 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 5 888 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 13, webkit 9, 1 8, 2 9, 3 8, 4 8, 5 14, 6 9, 7 8, 8 8, 9 12, 10 9, 11 10, 12 12, 13 13, 14 9, 15 8, 16 8, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48325468738 (2026-12-09), docs/tracking/branches/cursor/cg/lane-weights.json at evidence d5eb919d7 (run 48325468738; 0 of 33 files unread); mean 1010 s, largest 1012 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 1012 s; planned/test seconds: 1 1010/618, 2 1010/566, 3 1011/514, 4 1010/581, 5 1010/657, 6 1011/467, 7 1012/476, 8 1009/484, 9 1009/669, 10 1010/547, 11 1011/535, 12 1009/594, 13 1009/606, 14 1011/504, 15 1010/489, 16 1011/488
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48341948299-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48341948299-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48341948299-local-webkit
  - 1: [e2e:teardown] deleted 13 user(s) owned by process 48341948299-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48341948299-local-2
  - 3: [e2e:teardown] deleted 47 user(s) owned by process 48341948299-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 48341948299-local-4
  - 5: [e2e:teardown] deleted 11 user(s) owned by process 48341948299-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 48341948299-local-6
  - 7: [e2e:teardown] deleted 67 user(s) owned by process 48341948299-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 48341948299-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 48341948299-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 48341948299-local-10
  - 11: [e2e:teardown] deleted 15 user(s) owned by process 48341948299-local-11
  - 12: [e2e:teardown] deleted 11 user(s) owned by process 48341948299-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 48341948299-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 48341948299-local-14
  - 15: [e2e:teardown] deleted 31 user(s) owned by process 48341948299-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 48341948299-local-16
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
RLS on 109 of 109 public tables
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
