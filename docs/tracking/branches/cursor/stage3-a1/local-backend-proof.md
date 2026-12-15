# Local backend proof (non-gating)

- Commit: `257594673d746aed3e5a53faeb6d882b9ec995d5`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49529676546

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 639 | 102 | applied 681/681 | 67 | 0 | 0 | 21 | 88 |
| email | 197 | 69 | applied 681/681 | 6 | 0 | 0 | 0 | 6 |
| webkit | 908 | 69 | applied 681/681 | 90 | 0 | 0 | 24 | 114 |
| 1 | 833 | 84 | applied 681/681 | 235 | 0 | 0 | 79 | 314 |
| 2 | 742 | 81 | applied 681/681 | 127 | 0 | 0 | 9 | 136 |
| 3 | 775 | 73 | applied 681/681 | 90 | 0 | 0 | 6 | 96 |
| 4 | 746 | 68 | applied 681/681 | 110 | 0 | 0 | 30 | 140 |
| 5 | 792 | 90 | applied 681/681 | 193 | 0 | 0 | 31 | 224 |
| 6 | 879 | 99 | applied 681/681 | 213 | 0 | 0 | 1 | 214 |
| 7 | 668 | 78 | applied 681/681 | 213 | 0 | 0 | 15 | 228 |
| 8 | 660 | 75 | applied 681/681 | 202 | 0 | 0 | 62 | 264 |
| 9 | 835 | 83 | applied 681/681 | 182 | 0 | 0 | 60 | 242 |
| 10 | 722 | 76 | applied 681/681 | 223 | 0 | 0 | 0 | 223 |
| 11 | 761 | 79 | applied 681/681 | 262 | 0 | 0 | 2 | 264 |
| 12 | 764 | 67 | applied 681/681 | 179 | 0 | 0 | 5 | 184 |
| 13 | 667 | 70 | applied 681/681 | 121 | 0 | 0 | 13 | 134 |
| 14 | 769 | 82 | applied 681/681 | 154 | 0 | 0 | 50 | 204 |
| 15 | 817 | 79 | applied 681/681 | 170 | 0 | 0 | 30 | 200 |
| 16 | 893 | 99 | applied 681/681 | 205 | 0 | 0 | 11 | 216 |
| repeat | 298 | 78 | applied 681/681 | 84 | 0 | 0 | 0 | 84 |
| TOTAL | — | — | — | 3126 | 0 | 0 | 449 | 3575 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 908 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49459000756 (2026-12-15), docs/tracking/branches/lovable/next/lane-weights.json at evidence 8c950bebf (run 49459000756; 0 of 47 files unread); mean 5.9 s a repeated test, 41.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 14 test-project measures at the weights' median 3.0 s (e2e/notice-control.spec.ts); Repeat: each 6 on both projects; 7 tests selected, 7 repeated; budget 1018 s at 5.9 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 8, webkit 8, 1 11, 2 10, 3 9, 4 8, 5 12, 6 14, 7 9, 8 9, 9 11, 10 9, 11 10, 12 8, 13 8, 14 10, 15 10, 16 14, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 49459000756 (2026-12-15), docs/tracking/branches/lovable/next/lane-weights.json at evidence 8c950bebf (run 49459000756; 0 of 47 files unread); mean 1017 s, largest 1018 s (+0 %); alone: none; unweighed (median 44 s): notice-control.spec.ts; repeat budget 1018 s; planned/test seconds: 1 1018/621, 2 1018/530, 3 1017/592, 4 1017/560, 5 1017/579, 6 1016/657, 7 1017/484, 8 1016/473, 9 1016/636, 10 1017/544, 11 1017/573, 12 1017/591, 13 1017/488, 14 1017/561, 15 1016/617, 16 1017/668
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49529676546-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49529676546-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49529676546-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 49529676546-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 49529676546-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 49529676546-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 49529676546-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 49529676546-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 49529676546-local-6
  - 7: [e2e:teardown] deleted 55 user(s) owned by process 49529676546-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 49529676546-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 49529676546-local-9
  - 10: [e2e:teardown] deleted 29 user(s) owned by process 49529676546-local-10
  - 11: [e2e:teardown] deleted 17 user(s) owned by process 49529676546-local-11
  - 12: [e2e:teardown] deleted 41 user(s) owned by process 49529676546-local-12
  - 13: [e2e:teardown] deleted 55 user(s) owned by process 49529676546-local-13
  - 14: [e2e:teardown] deleted 15 user(s) owned by process 49529676546-local-14
  - 15: [e2e:teardown] deleted 29 user(s) owned by process 49529676546-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 49529676546-local-16
  - repeat: [e2e:teardown] deleted 194 user(s) owned by process 49529676546-local-repeat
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
RLS on 123 of 123 public tables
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
