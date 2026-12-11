# Local backend proof (non-gating)

- Commit: `4bc1ff237d3f83f7048d25dfc54fd1e7120729f5`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48863595246

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 822 | 99 | applied 664/664 | 63 | 0 | 0 | 17 | 80 |
| email | 250 | 101 | applied 664/664 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1083 | 97 | applied 664/664 | 90 | 0 | 0 | 24 | 114 |
| 1 | 911 | 92 | applied 664/664 | 128 | 0 | 0 | 18 | 146 |
| 2 | 790 | 91 | applied 664/664 | 299 | 0 | 0 | 77 | 376 |
| 3 | 764 | 82 | applied 664/664 | 177 | 0 | 0 | 11 | 188 |
| 4 | 700 | 71 | applied 664/664 | 131 | 0 | 0 | 5 | 136 |
| 5 | 774 | 79 | applied 664/664 | 109 | 0 | 0 | 15 | 124 |
| 6 | 685 | 71 | applied 664/664 | 123 | 0 | 0 | 36 | 159 |
| 7 | 760 | 81 | applied 664/664 | 199 | 0 | 0 | 39 | 238 |
| 8 | 791 | 92 | applied 664/664 | 198 | 0 | 0 | 10 | 208 |
| 9 | 664 | 75 | applied 664/664 | 147 | 0 | 0 | 13 | 160 |
| 10 | 715 | 78 | applied 664/664 | 182 | 0 | 0 | 4 | 186 |
| 11 | 947 | 99 | applied 664/664 | 205 | 0 | 0 | 75 | 280 |
| 12 | 703 | 76 | applied 664/664 | 156 | 0 | 0 | 12 | 168 |
| 13 | 728 | 68 | applied 664/664 | 177 | 0 | 0 | 47 | 224 |
| 14 | 657 | 62 | applied 664/664 | 163 | 0 | 0 | 3 | 166 |
| 15 | 700 | 65 | applied 664/664 | 262 | 0 | 0 | 10 | 272 |
| 16 | 806 | 91 | applied 664/664 | 174 | 0 | 0 | 26 | 200 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2989 | 0 | 0 | 442 | 3431 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1083 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 14, webkit 14, 1 13, 2 12, 3 10, 4 8, 5 9, 6 8, 7 10, 8 13, 9 9, 10 10, 11 14, 12 9, 13 8, 14 7, 15 7, 16 12, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 140 files, weights from run 48847839122 (2026-12-11), docs/tracking/branches/lovable/next/lane-weights.json at evidence 8f6782a58 (run 48847839122; 0 of 38 files unread); mean 1013 s, largest 1014 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 1014 s; planned/test seconds: 1 1014/716, 2 1013/597, 3 1014/547, 4 1014/518, 5 1014/567, 6 1013/503, 7 1014/558, 8 1013/586, 9 1014/479, 10 1013/525, 11 1013/719, 12 1012/512, 13 1013/549, 14 1013/493, 15 1014/524, 16 1014/598
- Teardown:
  - smoke: [e2e:teardown] deleted 14 user(s) owned by process 48863595246-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48863595246-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48863595246-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 48863595246-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48863595246-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 48863595246-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 48863595246-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 48863595246-local-5
  - 6: [e2e:teardown] deleted 17 user(s) owned by process 48863595246-local-6
  - 7: [e2e:teardown] deleted 17 user(s) owned by process 48863595246-local-7
  - 8: [e2e:teardown] deleted 75 user(s) owned by process 48863595246-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 48863595246-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 48863595246-local-10
  - 11: [e2e:teardown] deleted 43 user(s) owned by process 48863595246-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 48863595246-local-12
  - 13: [e2e:teardown] deleted 17 user(s) owned by process 48863595246-local-13
  - 14: [e2e:teardown] deleted 47 user(s) owned by process 48863595246-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 48863595246-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 48863595246-local-16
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
