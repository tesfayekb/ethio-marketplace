# Local backend proof (non-gating)

- Commit: `12eeeea22d99f32fa774c8a390a4fd7bbadac213`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48918649720

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 638 | 98 | applied 667/667 | 73 | 0 | 0 | 17 | 90 |
| email | 220 | 77 | applied 667/667 | 6 | 0 | 0 | 0 | 6 |
| webkit | 778 | 75 | applied 667/667 | 90 | 0 | 0 | 24 | 114 |
| 1 | 877 | 78 | applied 667/667 | 115 | 0 | 0 | 15 | 130 |
| 2 | 898 | 89 | applied 667/667 | 310 | 0 | 0 | 74 | 384 |
| 3 | 688 | 75 | applied 667/667 | 159 | 0 | 0 | 12 | 171 |
| 4 | 760 | 90 | applied 667/667 | 137 | 0 | 0 | 5 | 142 |
| 5 | 697 | 71 | applied 667/667 | 172 | 0 | 0 | 20 | 192 |
| 6 | 901 | 99 | applied 667/667 | 204 | 0 | 0 | 48 | 252 |
| 7 | 669 | 76 | applied 667/667 | 178 | 0 | 0 | 52 | 230 |
| 8 | 841 | 99 | applied 667/667 | 146 | 0 | 0 | 22 | 168 |
| 9 | 793 | 90 | applied 667/667 | 233 | 0 | 0 | 1 | 234 |
| 10 | 826 | 97 | applied 667/667 | 166 | 0 | 0 | 24 | 190 |
| 11 | 688 | 74 | applied 667/667 | 166 | 0 | 0 | 8 | 174 |
| 12 | 706 | 77 | applied 667/667 | 148 | 0 | 0 | 10 | 158 |
| 13 | 676 | 74 | applied 667/667 | 159 | 0 | 0 | 7 | 166 |
| 14 | 827 | 98 | applied 667/667 | 175 | 0 | 0 | 95 | 270 |
| 15 | 684 | 76 | applied 667/667 | 186 | 0 | 0 | 0 | 186 |
| 16 | 880 | 98 | applied 667/667 | 180 | 0 | 0 | 8 | 188 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3003 | 0 | 0 | 442 | 3445 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 6 901 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 13, email 9, webkit 9, 1 10, 2 12, 3 9, 4 12, 5 9, 6 14, 7 9, 8 14, 9 12, 10 14, 11 9, 12 9, 13 9, 14 14, 15 9, 16 14, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 141 files, weights from run 48902630283 (2026-12-12), docs/tracking/branches/lovable/next/lane-weights.json at evidence e024ccdca (run 48902630283; 0 of 39 files unread); mean 963 s, largest 964 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 964 s; planned/test seconds: 1 963/682, 2 963/683, 3 964/501, 4 962/528, 5 963/517, 6 964/684, 7 964/476, 8 962/612, 9 963/604, 10 963/603, 11 964/512, 12 963/509, 13 964/479, 14 963/614, 15 963/503, 16 963/654
- Teardown:
  - smoke: [e2e:teardown] deleted 18 user(s) owned by process 48918649720-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48918649720-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48918649720-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 48918649720-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48918649720-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 48918649720-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 48918649720-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 48918649720-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 48918649720-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 48918649720-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 48918649720-local-8
  - 9: [e2e:teardown] deleted 125 user(s) owned by process 48918649720-local-9
  - 10: [e2e:teardown] deleted 35 user(s) owned by process 48918649720-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 48918649720-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 48918649720-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 48918649720-local-13
  - 14: [e2e:teardown] deleted 17 user(s) owned by process 48918649720-local-14
  - 15: [e2e:teardown] deleted 13 user(s) owned by process 48918649720-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 48918649720-local-16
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
RLS on 115 of 115 public tables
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
