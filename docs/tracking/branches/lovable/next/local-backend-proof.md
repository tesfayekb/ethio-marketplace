# Local backend proof (non-gating)

- Commit: `b4d4e149741fc3de882931eac76bbfcf6f95b6fb`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46543500114

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 565 | 91 | applied 579/579 | 41 | 0 | 0 | 17 | 58 |
| email | 215 | 72 | applied 579/579 | 6 | 0 | 0 | 0 | 6 |
| webkit | 805 | 58 | applied 579/579 | 82 | 0 | 0 | 24 | 106 |
| 1 | 869 | 72 | applied 579/579 | 69 | 0 | 0 | 21 | 90 |
| 2 | 788 | 87 | applied 579/579 | 228 | 0 | 0 | 70 | 298 |
| 3 | 719 | 85 | applied 579/579 | 106 | 0 | 0 | 10 | 116 |
| 4 | 680 | 68 | applied 579/579 | 125 | 0 | 0 | 21 | 146 |
| 5 | 708 | 88 | applied 579/579 | 105 | 0 | 0 | 79 | 184 |
| 6 | 777 | 92 | applied 579/579 | 160 | 0 | 0 | 4 | 164 |
| 7 | 722 | 68 | applied 579/579 | 192 | 0 | 0 | 0 | 192 |
| 8 | 600 | 69 | applied 579/579 | 199 | 0 | 0 | 1 | 200 |
| 9 | 684 | 70 | applied 579/579 | 230 | 0 | 0 | 8 | 238 |
| 10 | 662 | 62 | applied 579/579 | 165 | 0 | 0 | 5 | 170 |
| 11 | 636 | 67 | applied 579/579 | 251 | 0 | 0 | 47 | 298 |
| 12 | 678 | 74 | applied 579/579 | 156 | 0 | 0 | 60 | 216 |
| 13 | 689 | 72 | applied 579/579 | 140 | 0 | 0 | 18 | 158 |
| 14 | 618 | 69 | applied 579/579 | 139 | 0 | 0 | 0 | 139 |
| 15 | 647 | 69 | applied 579/579 | 130 | 0 | 0 | 20 | 150 |
| 16 | 664 | 69 | applied 579/579 | 232 | 0 | 0 | 18 | 250 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2756 | 0 | 0 | 423 | 3179 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 869 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 12, email 9, webkit 6, 1 8, 2 12, 3 11, 4 7, 5 12, 6 12, 7 7, 8 7, 9 8, 10 7, 11 7, 12 9, 13 9, 14 7, 15 7, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46536894950 (2026-11-30), docs/tracking/branches/cursor/bundle-c5/lane-weights.json at evidence bd0e273f4 (run 46536894950; 0 of 16 files unread); mean 909 s, largest 910 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 910 s; planned/test seconds: 1 909/685, 2 908/575, 3 909/522, 4 908/496, 5 909/505, 6 910/566, 7 909/523, 8 908/429, 9 910/502, 10 909/498, 11 909/470, 12 910/487, 13 908/495, 14 909/438, 15 909/475, 16 908/474
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46543500114-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46543500114-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46543500114-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46543500114-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46543500114-local-2
  - 3: [e2e:teardown] deleted 55 user(s) owned by process 46543500114-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46543500114-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 46543500114-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 46543500114-local-6
  - 7: [e2e:teardown] deleted 15 user(s) owned by process 46543500114-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46543500114-local-8
  - 9: [e2e:teardown] deleted 9 user(s) owned by process 46543500114-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 46543500114-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46543500114-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 46543500114-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46543500114-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 46543500114-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 46543500114-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 46543500114-local-16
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
RLS on 96 of 96 public tables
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
