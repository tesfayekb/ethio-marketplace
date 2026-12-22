# Local backend proof (non-gating)

- Commit: `e604197badf2b4adb6e77e6c029ccfc62b90a4b8`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50971750523

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 540 | 69 | applied 711/711 | 67 | 0 | 0 | 21 | 88 |
| email | 184 | 67 | applied 711/711 | 6 | 0 | 0 | 0 | 6 |
| webkit | 878 | 79 | applied 711/711 | 90 | 0 | 0 | 24 | 114 |
| 1 | 815 | 80 | applied 711/711 | 256 | 0 | 0 | 70 | 326 |
| 2 | 888 | 105 | applied 711/711 | 113 | 0 | 0 | 13 | 126 |
| 3 | 690 | 79 | applied 711/711 | 122 | 0 | 0 | 84 | 206 |
| 4 | 915 | 104 | applied 711/711 | 161 | 0 | 0 | 63 | 224 |
| 5 | 884 | 103 | applied 711/711 | 234 | 0 | 0 | 2 | 236 |
| 6 | 674 | 71 | applied 711/711 | 152 | 0 | 0 | 22 | 174 |
| 7 | 831 | 100 | applied 711/711 | 196 | 0 | 0 | 66 | 262 |
| 8 | 918 | 103 | applied 711/711 | 194 | 0 | 0 | 0 | 194 |
| 9 | 770 | 88 | applied 711/711 | 131 | 0 | 0 | 22 | 153 |
| 10 | 952 | 106 | applied 711/711 | 177 | 0 | 0 | 5 | 182 |
| 11 | 697 | 78 | applied 711/711 | 166 | 0 | 0 | 16 | 182 |
| 12 | 726 | 81 | applied 711/711 | 178 | 0 | 0 | 14 | 192 |
| 13 | 818 | 85 | applied 711/711 | 280 | 0 | 0 | 10 | 290 |
| 14 | 953 | 105 | applied 711/711 | 243 | 0 | 0 | 11 | 254 |
| 15 | 776 | 86 | applied 711/711 | 174 | 0 | 0 | 4 | 178 |
| 16 | 753 | 87 | applied 711/711 | 191 | 0 | 0 | 9 | 200 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3131 | 0 | 0 | 456 | 3587 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 14 953 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 8, email 8, webkit 10, 1 10, 2 15, 3 9, 4 15, 5 14, 6 9, 7 14, 8 15, 9 12, 10 15, 11 10, 12 10, 13 11, 14 15, 15 11, 16 12, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 50961724890 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence 2aa8d088a (run 50961724890; 0 of 58 files unread); mean 1090 s, largest 1091 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1091 s; planned/test seconds: 1 1091/626, 2 1090/661, 3 1090/521, 4 1090/683, 5 1091/661, 6 1090/499, 7 1090/606, 8 1091/693, 9 1090/542, 10 1091/714, 11 1090/510, 12 1090/540, 13 1090/616, 14 1090/720, 15 1090/575, 16 1090/553
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50971750523-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50971750523-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50971750523-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 50971750523-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 50971750523-local-2
  - 3: [e2e:teardown] deleted 55 user(s) owned by process 50971750523-local-3
  - 4: [e2e:teardown] deleted 19 user(s) owned by process 50971750523-local-4
  - 5: [e2e:teardown] deleted 45 user(s) owned by process 50971750523-local-5
  - 6: [e2e:teardown] deleted 47 user(s) owned by process 50971750523-local-6
  - 7: [e2e:teardown] deleted 21 user(s) owned by process 50971750523-local-7
  - 8: [e2e:teardown] deleted 65 user(s) owned by process 50971750523-local-8
  - 9: [e2e:teardown] deleted 9 user(s) owned by process 50971750523-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 50971750523-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 50971750523-local-11
  - 12: [e2e:teardown] deleted 39 user(s) owned by process 50971750523-local-12
  - 13: [e2e:teardown] deleted 57 user(s) owned by process 50971750523-local-13
  - 14: [e2e:teardown] deleted 49 user(s) owned by process 50971750523-local-14
  - 15: [e2e:teardown] deleted 57 user(s) owned by process 50971750523-local-15
  - 16: [e2e:teardown] deleted 19 user(s) owned by process 50971750523-local-16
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
