# Local backend proof (non-gating)

- Commit: `5be7a10a8d821860ad9af620f0db81eebfa411fe`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46791239191

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 497 | 70 | applied 588/588 | 41 | 0 | 0 | 17 | 58 |
| email | 216 | 72 | applied 588/588 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1130 | 90 | applied 588/588 | 90 | 0 | 0 | 24 | 114 |
| 1 | 823 | 88 | applied 588/588 | 247 | 0 | 0 | 69 | 316 |
| 2 | 647 | 68 | applied 588/588 | 90 | 0 | 0 | 18 | 108 |
| 3 | 1009 | 69 | applied 588/588 | 78 | 0 | 0 | 18 | 96 |
| 4 | 681 | 58 | applied 588/588 | 147 | 0 | 0 | 55 | 202 |
| 5 | 659 | 71 | applied 588/588 | 150 | 0 | 0 | 0 | 150 |
| 6 | 583 | 59 | applied 588/588 | 182 | 0 | 0 | 0 | 182 |
| 7 | 868 | 79 | applied 588/588 | 169 | 0 | 0 | 7 | 176 |
| 8 | 819 | 87 | applied 588/588 | 218 | 0 | 0 | 60 | 278 |
| 9 | 789 | 87 | applied 588/588 | 229 | 0 | 0 | 75 | 304 |
| 10 | 757 | 78 | applied 588/588 | 136 | 0 | 0 | 12 | 148 |
| 11 | 780 | 70 | applied 588/588 | 97 | 0 | 0 | 31 | 128 |
| 12 | 716 | 69 | applied 588/588 | 140 | 0 | 0 | 10 | 150 |
| 13 | 884 | 69 | applied 588/588 | 187 | 0 | 0 | 1 | 188 |
| 14 | 652 | 61 | applied 588/588 | 227 | 0 | 0 | 7 | 234 |
| 15 | 682 | 69 | applied 588/588 | 167 | 0 | 0 | 6 | 173 |
| 16 | 777 | 84 | applied 588/588 | 177 | 0 | 0 | 13 | 190 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2778 | 0 | 0 | 423 | 3201 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1130 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 8, email 9, webkit 12, 1 12, 2 8, 3 7, 4 6, 5 8, 6 6, 7 10, 8 12, 9 12, 10 10, 11 7, 12 7, 13 8, 14 6, 15 8, 16 11, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46768052854 (2026-12-01), docs/tracking/branches/cursor/bundle-c10/lane-weights.json at evidence 246703926 (run 46768052854; 0 of 21 files unread); mean 956 s, largest 957 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 957 s; planned/test seconds: 1 956/611, 2 957/482, 3 957/554, 4 957/525, 5 956/478, 6 957/420, 7 956/494, 8 956/615, 9 956/582, 10 956/556, 11 956/458, 12 957/560, 13 956/489, 14 955/474, 15 956/493, 16 955/584
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46791239191-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46791239191-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46791239191-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46791239191-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46791239191-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46791239191-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46791239191-local-4
  - 5: [e2e:teardown] deleted 21 user(s) owned by process 46791239191-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46791239191-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46791239191-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 46791239191-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46791239191-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46791239191-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46791239191-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 46791239191-local-12
  - 13: [e2e:teardown] deleted 55 user(s) owned by process 46791239191-local-13
  - 14: [e2e:teardown] deleted 5 user(s) owned by process 46791239191-local-14
  - 15: [e2e:teardown] deleted 27 user(s) owned by process 46791239191-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 46791239191-local-16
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
