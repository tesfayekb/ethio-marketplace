# Local backend proof (non-gating)

- Commit: `33740d9d7fab7b02203b923d9c149f05a9bbda5b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48577322546

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 611 | 64 | applied 654/654 | 49 | 0 | 0 | 17 | 66 |
| email | 211 | 73 | applied 654/654 | 6 | 0 | 0 | 0 | 6 |
| webkit | 878 | 74 | applied 654/654 | 90 | 0 | 0 | 24 | 114 |
| 1 | 759 | 79 | applied 654/654 | 262 | 0 | 0 | 110 | 372 |
| 2 | 858 | 82 | applied 654/654 | 71 | 0 | 0 | 19 | 90 |
| 3 | 783 | 95 | applied 654/654 | 111 | 0 | 0 | 5 | 116 |
| 4 | 699 | 76 | applied 654/654 | 144 | 0 | 0 | 30 | 174 |
| 5 | 755 | 66 | applied 654/654 | 115 | 0 | 0 | 17 | 132 |
| 6 | 658 | 73 | applied 654/654 | 213 | 0 | 0 | 5 | 218 |
| 7 | 832 | 99 | applied 654/654 | 134 | 0 | 0 | 24 | 158 |
| 8 | 772 | 78 | applied 654/654 | 168 | 0 | 0 | 2 | 170 |
| 9 | 786 | 84 | applied 654/654 | 104 | 0 | 0 | 16 | 120 |
| 10 | 682 | 74 | applied 654/654 | 147 | 0 | 0 | 12 | 159 |
| 11 | 907 | 79 | applied 654/654 | 260 | 0 | 0 | 4 | 264 |
| 12 | 804 | 88 | applied 654/654 | 177 | 0 | 0 | 1 | 178 |
| 13 | 870 | 89 | applied 654/654 | 301 | 0 | 0 | 1 | 302 |
| 14 | 693 | 67 | applied 654/654 | 135 | 0 | 0 | 23 | 158 |
| 15 | 693 | 75 | applied 654/654 | 254 | 0 | 0 | 20 | 274 |
| 16 | 859 | 91 | applied 654/654 | 223 | 0 | 0 | 109 | 332 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2964 | 0 | 0 | 439 | 3403 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 11 907 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 7, email 9, webkit 9, 1 10, 2 10, 3 13, 4 9, 5 8, 6 8, 7 14, 8 10, 9 10, 10 9, 11 10, 12 11, 13 12, 14 8, 15 9, 16 12, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48563215496 (2026-12-10), docs/tracking/branches/cursor/stage2-b7/lane-weights.json at evidence eedf78eb2 (run 48563215496; 0 of 35 files unread); mean 1017 s, largest 1019 s (+0 %); alone: none; unweighed (median 45 s): none; repeat budget 1019 s; planned/test seconds: 1 1019/566, 2 1019/644, 3 1018/555, 4 1018/492, 5 1019/583, 6 1016/457, 7 1016/606, 8 1019/577, 9 1015/566, 10 1018/482, 11 1016/693, 12 1017/584, 13 1018/639, 14 1017/515, 15 1018/493, 16 1016/654
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48577322546-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48577322546-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48577322546-local-webkit
  - 1: [e2e:teardown] deleted 21 user(s) owned by process 48577322546-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48577322546-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 48577322546-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 48577322546-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 48577322546-local-5
  - 6: [e2e:teardown] deleted 65 user(s) owned by process 48577322546-local-6
  - 7: [e2e:teardown] deleted 25 user(s) owned by process 48577322546-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 48577322546-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 48577322546-local-9
  - 10: [e2e:teardown] deleted 17 user(s) owned by process 48577322546-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 48577322546-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 48577322546-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 48577322546-local-13
  - 14: [e2e:teardown] deleted 59 user(s) owned by process 48577322546-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 48577322546-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 48577322546-local-16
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
