# Local backend proof (non-gating)

- Commit: `064152d3e8cbe067aa563a628023c26884d70a09`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46526045270

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 530 | 74 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 209 | 73 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 933 | 75 | applied 580/580 | 82 | 0 | 0 | 24 | 106 |
| 1 | 849 | 66 | applied 580/580 | 158 | 0 | 0 | 12 | 170 |
| 2 | 658 | 67 | applied 580/580 | 252 | 0 | 0 | 70 | 322 |
| 3 | 692 | 72 | applied 580/580 | 101 | 0 | 0 | 7 | 108 |
| 4 | 615 | 71 | applied 580/580 | 167 | 0 | 0 | 63 | 230 |
| 5 | 807 | 92 | applied 580/580 | 117 | 0 | 0 | 9 | 126 |
| 6 | 632 | 68 | applied 580/580 | 180 | 0 | 0 | 22 | 202 |
| 7 | 670 | 69 | applied 580/580 | 57 | 0 | 0 | 25 | 82 |
| 8 | 744 | 76 | applied 580/580 | 158 | 0 | 0 | 8 | 166 |
| 9 | 769 | 89 | applied 580/580 | 179 | 0 | 0 | 25 | 204 |
| 10 | 647 | 67 | applied 580/580 | 216 | 0 | 0 | 14 | 230 |
| 11 | 712 | 73 | applied 580/580 | 185 | 0 | 0 | 85 | 270 |
| 12 | 817 | 93 | applied 580/580 | 186 | 0 | 0 | 0 | 186 |
| 13 | 695 | 73 | applied 580/580 | 171 | 0 | 0 | 1 | 172 |
| 14 | 609 | 69 | applied 580/580 | 151 | 0 | 0 | 24 | 175 |
| 15 | 649 | 70 | applied 580/580 | 199 | 0 | 0 | 15 | 214 |
| 16 | 650 | 69 | applied 580/580 | 150 | 0 | 0 | 2 | 152 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2756 | 0 | 0 | 423 | 3179 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 933 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 9, 1 7, 2 7, 3 9, 4 7, 5 12, 6 7, 7 7, 8 9, 9 12, 10 7, 11 9, 12 12, 13 9, 14 7, 15 7, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46459915260 (2026-11-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1474ff22f (run 46459915260; 0 of 15 files unread); mean 951 s, largest 952 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 952 s; planned/test seconds: 1 951/671, 2 950/496, 3 950/501, 4 951/418, 5 952/584, 6 951/449, 7 951/500, 8 950/551, 9 950/553, 10 950/485, 11 950/514, 12 950/597, 13 952/510, 14 952/449, 15 951/482, 16 950/461
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46526045270-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46526045270-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46526045270-local-webkit
  - 1: [e2e:teardown] deleted 11 user(s) owned by process 46526045270-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46526045270-local-2
  - 3: [e2e:teardown] deleted 15 user(s) owned by process 46526045270-local-3
  - 4: [e2e:teardown] deleted 9 user(s) owned by process 46526045270-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46526045270-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 46526045270-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46526045270-local-7
  - 8: [e2e:teardown] deleted 29 user(s) owned by process 46526045270-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 46526045270-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46526045270-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46526045270-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 46526045270-local-12
  - 13: [e2e:teardown] deleted 47 user(s) owned by process 46526045270-local-13
  - 14: [e2e:teardown] deleted 9 user(s) owned by process 46526045270-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 46526045270-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 46526045270-local-16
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
