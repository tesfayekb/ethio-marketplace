# Local backend proof (non-gating)

- Commit: `2086443f06d1ddd1cef18371a06a6935f17a34d0`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50961724890

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 659 | 116 | applied 711/711 | 67 | 0 | 0 | 21 | 88 |
| email | 233 | 83 | applied 711/711 | 6 | 0 | 0 | 0 | 6 |
| webkit | 797 | 63 | applied 711/711 | 90 | 0 | 0 | 24 | 114 |
| 1 | 755 | 93 | applied 711/711 | 253 | 0 | 0 | 73 | 326 |
| 2 | 713 | 78 | applied 711/711 | 175 | 0 | 0 | 9 | 184 |
| 3 | 837 | 111 | applied 711/711 | 100 | 0 | 0 | 8 | 108 |
| 4 | 791 | 98 | applied 711/711 | 176 | 0 | 0 | 18 | 194 |
| 5 | 815 | 101 | applied 711/711 | 168 | 0 | 0 | 8 | 176 |
| 6 | 800 | 86 | applied 711/711 | 201 | 0 | 0 | 43 | 244 |
| 7 | 750 | 80 | applied 711/711 | 261 | 0 | 0 | 20 | 281 |
| 8 | 738 | 71 | applied 711/711 | 128 | 0 | 0 | 6 | 134 |
| 9 | 880 | 104 | applied 711/711 | 181 | 0 | 0 | 23 | 204 |
| 10 | 753 | 80 | applied 711/711 | 185 | 0 | 0 | 41 | 226 |
| 11 | 880 | 92 | applied 711/711 | 134 | 0 | 0 | 10 | 144 |
| 12 | 756 | 70 | applied 711/711 | 195 | 0 | 0 | 1 | 196 |
| 13 | 966 | 102 | applied 711/711 | 237 | 0 | 0 | 105 | 342 |
| 14 | 851 | 102 | applied 711/711 | 210 | 0 | 0 | 2 | 212 |
| 15 | 702 | 73 | applied 711/711 | 170 | 0 | 0 | 16 | 186 |
| 16 | 765 | 78 | applied 711/711 | 194 | 0 | 0 | 28 | 222 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3131 | 0 | 0 | 456 | 3587 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 13 966 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 17, email 11, webkit 7, 1 12, 2 9, 3 16, 4 14, 5 14, 6 11, 7 10, 8 8, 9 15, 10 10, 11 12, 12 8, 13 14, 14 14, 15 9, 16 10, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 50845924759 (2026-12-21), docs/tracking/lane-weights.json at evidence 20237d3fc (run 50845924759; 0 of 58 files unread); mean 1097 s, largest 1098 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1098 s; planned/test seconds: 1 1097/562, 2 1098/511, 3 1096/592, 4 1097/578, 5 1097/596, 6 1097/595, 7 1096/551, 8 1096/557, 9 1096/658, 10 1097/558, 11 1097/665, 12 1096/572, 13 1097/744, 14 1096/630, 15 1097/522, 16 1096/572
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50961724890-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50961724890-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50961724890-local-webkit
  - 1: [e2e:teardown] deleted 55 user(s) owned by process 50961724890-local-1
  - 2: [e2e:teardown] deleted 25 user(s) owned by process 50961724890-local-2
  - 3: [e2e:teardown] deleted 35 user(s) owned by process 50961724890-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 50961724890-local-4
  - 5: [e2e:teardown] deleted 9 user(s) owned by process 50961724890-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 50961724890-local-6
  - 7: [e2e:teardown] deleted 21 user(s) owned by process 50961724890-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 50961724890-local-8
  - 9: [e2e:teardown] deleted 89 user(s) owned by process 50961724890-local-9
  - 10: [e2e:teardown] deleted 47 user(s) owned by process 50961724890-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 50961724890-local-11
  - 12: [e2e:teardown] deleted 59 user(s) owned by process 50961724890-local-12
  - 13: [e2e:teardown] deleted 73 user(s) owned by process 50961724890-local-13
  - 14: [e2e:teardown] deleted 37 user(s) owned by process 50961724890-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 50961724890-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 50961724890-local-16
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
