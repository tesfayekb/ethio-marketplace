# Local backend proof (non-gating)

- Commit: `1bd9a2a84ff7e92db2cf3659bbac46780c9b8dd7`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46207346834

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 470 | 68 | applied 565/565 | 40 | 0 | 0 | 16 | 56 |
| email | 242 | 90 | applied 565/565 | 6 | 0 | 0 | 0 | 6 |
| webkit | 747 | 67 | applied 565/565 | 80 | 0 | 0 | 24 | 104 |
| 1 | 639 | 68 | applied 565/565 | 219 | 0 | 0 | 78 | 297 |
| 2 | 758 | 57 | applied 565/565 | 70 | 0 | 0 | 16 | 86 |
| 3 | 609 | 60 | applied 565/565 | 118 | 0 | 0 | 14 | 132 |
| 4 | 627 | 67 | applied 565/565 | 73 | 0 | 0 | 15 | 88 |
| 5 | 697 | 87 | applied 565/565 | 122 | 0 | 0 | 38 | 160 |
| 6 | 673 | 71 | applied 565/565 | 105 | 0 | 0 | 11 | 116 |
| 7 | 609 | 66 | applied 565/565 | 205 | 0 | 1 | 124 | 330 |
| 8 | 705 | 76 | applied 565/565 | 163 | 0 | 0 | 9 | 172 |
| 9 | 780 | 89 | applied 565/565 | 131 | 0 | 0 | 9 | 140 |
| 10 | 556 | 68 | applied 565/565 | 203 | 0 | 0 | 29 | 232 |
| 11 | 652 | 67 | applied 565/565 | 265 | 0 | 0 | 11 | 276 |
| 12 | 693 | 76 | applied 565/565 | 157 | 0 | 0 | 7 | 164 |
| 13 | 669 | 78 | applied 565/565 | 159 | 0 | 0 | 1 | 160 |
| 14 | 634 | 66 | applied 565/565 | 202 | 0 | 0 | 2 | 204 |
| 15 | 563 | 66 | applied 565/565 | 174 | 0 | 0 | 14 | 188 |
| 16 | 767 | 89 | applied 565/565 | 208 | 0 | 0 | 2 | 210 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2700 | 0 | 1 | 420 | 3121 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 9 780 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 7, email 12, webkit 7, 1 7, 2 6, 3 6, 4 7, 5 12, 6 8, 7 7, 8 9, 9 12, 10 7, 11 7, 12 9, 13 10, 14 7, 15 7, 16 12, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 127 files, weights from run 46189080027 (2026-11-28), docs/tracking/branches/lovable/next/lane-weights.json at evidence b170a0fde (run 46189080027; 0 of 7 files unread); mean 898 s, largest 899 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 899 s; planned/test seconds: 1 898/454, 2 899/598, 3 899/440, 4 899/466, 5 898/489, 6 898/485, 7 898/429, 8 898/491, 9 898/577, 10 898/402, 11 898/469, 12 899/491, 13 898/469, 14 899/452, 15 898/375, 16 898/558
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46207346834-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46207346834-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46207346834-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46207346834-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46207346834-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 46207346834-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46207346834-local-4
  - 5: [e2e:teardown] deleted 11 user(s) owned by process 46207346834-local-5
  - 6: [e2e:teardown] deleted 6 user(s) owned by process 46207346834-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46207346834-local-7
  - 8: [e2e:teardown] deleted 9 user(s) owned by process 46207346834-local-8
  - 9: [e2e:teardown] deleted 47 user(s) owned by process 46207346834-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46207346834-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 46207346834-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 46207346834-local-12
  - 13: [e2e:teardown] deleted 35 user(s) owned by process 46207346834-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 46207346834-local-14
  - 15: [e2e:teardown] deleted 11 user(s) owned by process 46207346834-local-15
  - 16: [e2e:teardown] deleted 9 user(s) owned by process 46207346834-local-16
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

## Lane 7
- choice-lists.spec.ts / choice lists at 1440, dark / CL-E10 the account menu's parts equal the other lists' (1440, dark) / desktop-1280 — Error: expect(locator).toBeVisible() failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
