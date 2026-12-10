# Local backend proof (non-gating)

- Commit: `cd08e1968cfb405061e8861a905e02b36ecd31c5`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48583624007

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 558 | 78 | applied 659/659 | 53 | 0 | 0 | 17 | 70 |
| email | 232 | 77 | applied 659/659 | 6 | 0 | 0 | 0 | 6 |
| webkit | 845 | 75 | applied 659/659 | 90 | 0 | 0 | 24 | 114 |
| 1 | 765 | 76 | applied 659/659 | 271 | 0 | 0 | 69 | 340 |
| 2 | 780 | 79 | applied 659/659 | 186 | 0 | 0 | 16 | 202 |
| 3 | 728 | 79 | applied 659/659 | 163 | 0 | 0 | 26 | 189 |
| 4 | 681 | 76 | applied 659/659 | 92 | 0 | 0 | 24 | 116 |
| 5 | 682 | 78 | applied 659/659 | 137 | 0 | 0 | 25 | 162 |
| 6 | 707 | 75 | applied 659/659 | 176 | 0 | 0 | 14 | 190 |
| 7 | 848 | 97 | applied 659/659 | 190 | 0 | 0 | 10 | 200 |
| 8 | 709 | 66 | applied 659/659 | 170 | 0 | 0 | 54 | 224 |
| 9 | 650 | 64 | applied 659/659 | 197 | 0 | 0 | 63 | 260 |
| 10 | 811 | 90 | applied 659/659 | 228 | 0 | 0 | 6 | 234 |
| 11 | 683 | 76 | applied 659/659 | 151 | 0 | 0 | 25 | 176 |
| 12 | 873 | 91 | applied 659/659 | 174 | 0 | 0 | 10 | 184 |
| 13 | 762 | 81 | applied 659/659 | 146 | 0 | 0 | 4 | 150 |
| 14 | 697 | 76 | applied 659/659 | 173 | 0 | 0 | 41 | 214 |
| 15 | 879 | 96 | applied 659/659 | 185 | 0 | 0 | 1 | 186 |
| 16 | 875 | 97 | applied 659/659 | 182 | 0 | 0 | 10 | 192 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2970 | 0 | 0 | 439 | 3409 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 15 879 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 9, 1 9, 2 10, 3 10, 4 9, 5 9, 6 9, 7 13, 8 7, 9 7, 10 12, 11 9, 12 12, 13 10, 14 9, 15 13, 16 13, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48577322546 (2026-12-10), docs/tracking/branches/lovable/next/lane-weights.json at evidence d128f5882 (run 48577322546; 0 of 35 files unread); mean 1036 s, largest 1037 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 1037 s; planned/test seconds: 1 1036/583, 2 1036/590, 3 1036/532, 4 1035/514, 5 1035/502, 6 1036/536, 7 1035/632, 8 1036/528, 9 1036/477, 10 1036/586, 11 1036/495, 12 1037/644, 13 1035/524, 14 1036/496, 15 1035/639, 16 1036/648
- Teardown:
  - smoke: [e2e:teardown] deleted 14 user(s) owned by process 48583624007-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48583624007-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48583624007-local-webkit
  - 1: [e2e:teardown] deleted 15 user(s) owned by process 48583624007-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48583624007-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 48583624007-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 48583624007-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 48583624007-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 48583624007-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 48583624007-local-7
  - 8: [e2e:teardown] deleted 21 user(s) owned by process 48583624007-local-8
  - 9: [e2e:teardown] deleted 73 user(s) owned by process 48583624007-local-9
  - 10: [e2e:teardown] deleted 11 user(s) owned by process 48583624007-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 48583624007-local-11
  - 12: [e2e:teardown] deleted 15 user(s) owned by process 48583624007-local-12
  - 13: [e2e:teardown] deleted 49 user(s) owned by process 48583624007-local-13
  - 14: [e2e:teardown] deleted 19 user(s) owned by process 48583624007-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 48583624007-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 48583624007-local-16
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
RLS on 114 of 114 public tables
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
