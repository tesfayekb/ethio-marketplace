# Local backend proof (non-gating)

- Commit: `ddf88ae5d0e2da5e981fa0b16667721491f16014`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49016896316

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 669 | 98 | applied 672/672 | 73 | 0 | 0 | 17 | 90 |
| email | 217 | 81 | applied 672/672 | 6 | 0 | 0 | 0 | 6 |
| webkit | 908 | 73 | applied 672/672 | 90 | 0 | 0 | 24 | 114 |
| 1 | 860 | 73 | applied 672/672 | 98 | 0 | 0 | 32 | 130 |
| 2 | 733 | 75 | applied 672/672 | 285 | 0 | 0 | 73 | 358 |
| 3 | 734 | 81 | applied 672/672 | 81 | 0 | 0 | 27 | 108 |
| 4 | 788 | 98 | applied 672/672 | 84 | 0 | 0 | 6 | 90 |
| 5 | 657 | 76 | applied 672/672 | 197 | 0 | 0 | 7 | 204 |
| 6 | 722 | 76 | applied 672/672 | 141 | 0 | 0 | 53 | 194 |
| 7 | 851 | 97 | applied 672/672 | 210 | 0 | 0 | 6 | 216 |
| 8 | 817 | 100 | applied 672/672 | 124 | 0 | 0 | 40 | 164 |
| 9 | 717 | 80 | applied 672/672 | 214 | 0 | 0 | 12 | 226 |
| 10 | 802 | 75 | applied 672/672 | 203 | 0 | 0 | 2 | 205 |
| 11 | 722 | 74 | applied 672/672 | 126 | 0 | 0 | 62 | 188 |
| 12 | 771 | 71 | applied 672/672 | 233 | 0 | 0 | 5 | 238 |
| 13 | 722 | 76 | applied 672/672 | 198 | 0 | 0 | 2 | 200 |
| 14 | 697 | 76 | applied 672/672 | 292 | 0 | 0 | 46 | 338 |
| 15 | 674 | 65 | applied 672/672 | 198 | 0 | 0 | 28 | 226 |
| 16 | 685 | 76 | applied 672/672 | 173 | 0 | 0 | 3 | 176 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3026 | 0 | 0 | 445 | 3471 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 908 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 10, webkit 9, 1 9, 2 9, 3 10, 4 14, 5 9, 6 9, 7 14, 8 14, 9 9, 10 9, 11 9, 12 8, 13 9, 14 9, 15 7, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 142 files, weights from run 49008874347 (2026-12-12), docs/tracking/lane-weights.json at evidence 7dea093b3 (run 49008874347; 0 of 41 files unread); mean 1045 s, largest 1045 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 1045 s; planned/test seconds: 1 1044/682, 2 1045/563, 3 1044/529, 4 1044/574, 5 1045/474, 6 1045/527, 7 1044/634, 8 1044/600, 9 1045/544, 10 1045/614, 11 1045/537, 12 1045/594, 13 1045/533, 14 1045/512, 15 1045/505, 16 1045/510
- Teardown:
  - smoke: [e2e:teardown] deleted 18 user(s) owned by process 49016896316-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49016896316-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49016896316-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 49016896316-local-1
  - 2: [e2e:teardown] deleted 45 user(s) owned by process 49016896316-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 49016896316-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 49016896316-local-4
  - 5: [e2e:teardown] deleted 23 user(s) owned by process 49016896316-local-5
  - 6: [e2e:teardown] deleted 23 user(s) owned by process 49016896316-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 49016896316-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 49016896316-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 49016896316-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 49016896316-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 49016896316-local-11
  - 12: [e2e:teardown] deleted 15 user(s) owned by process 49016896316-local-12
  - 13: [e2e:teardown] deleted 25 user(s) owned by process 49016896316-local-13
  - 14: [e2e:teardown] deleted 95 user(s) owned by process 49016896316-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 49016896316-local-15
  - 16: [e2e:teardown] deleted 49 user(s) owned by process 49016896316-local-16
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
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
