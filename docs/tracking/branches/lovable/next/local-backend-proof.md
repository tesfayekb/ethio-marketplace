# Local backend proof (non-gating)

- Commit: `c8128c2968cbdac4002f035a0d4b7d253a55a76a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48847839122

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 557 | 75 | applied 664/664 | 63 | 0 | 0 | 17 | 80 |
| email | 211 | 75 | applied 664/664 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1129 | 101 | applied 664/664 | 90 | 0 | 0 | 24 | 114 |
| 1 | 785 | 79 | applied 664/664 | 309 | 0 | 0 | 79 | 388 |
| 2 | 835 | 74 | applied 664/664 | 117 | 0 | 0 | 19 | 136 |
| 3 | 728 | 77 | applied 664/664 | 185 | 0 | 0 | 59 | 244 |
| 4 | 732 | 77 | applied 664/664 | 111 | 0 | 0 | 27 | 138 |
| 5 | 685 | 68 | applied 664/664 | 163 | 0 | 0 | 105 | 268 |
| 6 | 678 | 77 | applied 664/664 | 115 | 0 | 0 | 9 | 124 |
| 7 | 711 | 78 | applied 664/664 | 146 | 0 | 0 | 14 | 160 |
| 8 | 665 | 77 | applied 664/664 | 134 | 0 | 0 | 16 | 150 |
| 9 | 673 | 63 | applied 664/664 | 116 | 0 | 0 | 26 | 142 |
| 10 | 792 | 80 | applied 664/664 | 266 | 0 | 0 | 6 | 272 |
| 11 | 781 | 79 | applied 664/664 | 227 | 0 | 0 | 3 | 230 |
| 12 | 842 | 89 | applied 664/664 | 235 | 0 | 0 | 3 | 238 |
| 13 | 670 | 76 | applied 664/664 | 179 | 0 | 0 | 0 | 179 |
| 14 | 814 | 88 | applied 664/664 | 181 | 0 | 0 | 9 | 190 |
| 15 | 880 | 99 | applied 664/664 | 201 | 0 | 0 | 17 | 218 |
| 16 | 871 | 82 | applied 664/664 | 145 | 0 | 0 | 9 | 154 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2989 | 0 | 0 | 442 | 3431 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1129 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 14, 1 10, 2 9, 3 9, 4 9, 5 8, 6 10, 7 10, 8 9, 9 7, 10 10, 11 10, 12 12, 13 9, 14 12, 15 14, 16 10, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 140 files, weights from run 48797397155 (2026-12-11), docs/tracking/branches/lovable/next/lane-weights.json at evidence 952750558 (run 48797397155; 0 of 38 files unread); mean 1041 s, largest 1043 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 1043 s; planned/test seconds: 1 1043/574, 2 1039/656, 3 1043/550, 4 1039/549, 5 1042/508, 6 1041/484, 7 1043/517, 8 1042/482, 9 1041/495, 10 1039/594, 11 1043/581, 12 1041/627, 13 1043/465, 14 1043/602, 15 1039/651, 16 1041/528
- Teardown:
  - smoke: [e2e:teardown] deleted 14 user(s) owned by process 48847839122-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48847839122-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48847839122-local-webkit
  - 1: [e2e:teardown] deleted 75 user(s) owned by process 48847839122-local-1
  - 2: [e2e:teardown] deleted 13 user(s) owned by process 48847839122-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 48847839122-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 48847839122-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 48847839122-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 48847839122-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 48847839122-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 48847839122-local-8
  - 9: [e2e:teardown] deleted 47 user(s) owned by process 48847839122-local-9
  - 10: [e2e:teardown] deleted 9 user(s) owned by process 48847839122-local-10
  - 11: [e2e:teardown] deleted 27 user(s) owned by process 48847839122-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 48847839122-local-12
  - 13: [e2e:teardown] deleted 27 user(s) owned by process 48847839122-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 48847839122-local-14
  - 15: [e2e:teardown] deleted 25 user(s) owned by process 48847839122-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 48847839122-local-16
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
RLS on 115 of 115 public tables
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
