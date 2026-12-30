# Local backend proof (non-gating)

- Commit: `af6c59eabffa68734ef02fa7fec528abc2aa41a5`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52733503707

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 726 | 136 | applied 819/819 | 67 | 0 | 0 | 21 | 88 |
| email | 270 | 123 | applied 819/819 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1060 | 121 | applied 819/819 | 92 | 0 | 0 | 24 | 116 |
| 1 | 996 | 132 | applied 819/819 | 109 | 0 | 0 | 41 | 150 |
| 2 | 860 | 104 | applied 819/819 | 153 | 0 | 0 | 17 | 170 |
| 3 | 1024 | 117 | applied 819/819 | 293 | 0 | 0 | 73 | 366 |
| 4 | 911 | 115 | applied 819/819 | 226 | 0 | 0 | 10 | 236 |
| 5 | 716 | 103 | applied 819/819 | 141 | 0 | 0 | 32 | 173 |
| 6 | 794 | 86 | applied 819/819 | 194 | 0 | 0 | 46 | 240 |
| 7 | 931 | 136 | applied 819/819 | 180 | 0 | 0 | 20 | 200 |
| 8 | 806 | 86 | applied 819/819 | 134 | 0 | 0 | 8 | 142 |
| 9 | 913 | 119 | applied 819/819 | 197 | 0 | 0 | 9 | 206 |
| 10 | 992 | 139 | applied 819/819 | 135 | 0 | 0 | 29 | 164 |
| 11 | 852 | 109 | applied 819/819 | 225 | 0 | 0 | 49 | 274 |
| 12 | 971 | 112 | applied 819/819 | 226 | 0 | 0 | 8 | 234 |
| 13 | 854 | 80 | applied 819/819 | 302 | 0 | 0 | 6 | 308 |
| 14 | 757 | 100 | applied 819/819 | 242 | 0 | 0 | 6 | 248 |
| 15 | 884 | 109 | applied 819/819 | 249 | 0 | 0 | 63 | 312 |
| 16 | 820 | 104 | applied 819/819 | 274 | 0 | 0 | 16 | 290 |
| repeat | 1140 | 119 | applied 819/819 | 384 | 0 | 0 | 0 | 384 |
| TOTAL | — | — | — | 3829 | 0 | 0 | 478 | 4307 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1140 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52729080858 (2026-12-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence 77e61932b (run 52729080858; 0 of 76 files unread); mean 4.9 s a repeated test, 157.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.6 s; Repeat: each 6 on both projects; 32 tests selected, 32 repeated; budget 1175 s at 4.9 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 21, email 18, webkit 18, 1 20, 2 15, 3 17, 4 17, 5 14, 6 11, 7 21, 8 12, 9 18, 10 22, 11 16, 12 17, 13 10, 14 14, 15 16, 16 14, repeat 18
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52729080858 (2026-12-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence 77e61932b (run 52729080858; 0 of 76 files unread); mean 1173 s, largest 1175 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1175 s; planned/test seconds: 1 1175/730, 2 1172/639, 3 1173/773, 4 1173/661, 5 1173/499, 6 1173/606, 7 1174/669, 8 1172/605, 9 1175/663, 10 1173/728, 11 1174/612, 12 1175/695, 13 1174/674, 14 1174/566, 15 1173/658, 16 1173/609
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52733503707-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52733503707-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52733503707-local-webkit
  - 1: [e2e:teardown] deleted 17 user(s) owned by process 52733503707-local-1
  - 2: [e2e:teardown] deleted 45 user(s) owned by process 52733503707-local-2
  - 3: [e2e:teardown] deleted 11 user(s) owned by process 52733503707-local-3
  - 4: [e2e:teardown] deleted 45 user(s) owned by process 52733503707-local-4
  - 5: [e2e:teardown] deleted 55 user(s) owned by process 52733503707-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 52733503707-local-6
  - 7: [e2e:teardown] deleted 57 user(s) owned by process 52733503707-local-7
  - 8: [e2e:teardown] deleted 59 user(s) owned by process 52733503707-local-8
  - 9: [e2e:teardown] deleted 89 user(s) owned by process 52733503707-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 52733503707-local-10
  - 11: [e2e:teardown] deleted 41 user(s) owned by process 52733503707-local-11
  - 12: [e2e:teardown] deleted 31 user(s) owned by process 52733503707-local-12
  - 13: [e2e:teardown] deleted 45 user(s) owned by process 52733503707-local-13
  - 14: [e2e:teardown] deleted 31 user(s) owned by process 52733503707-local-14
  - 15: [e2e:teardown] deleted 37 user(s) owned by process 52733503707-local-15
  - 16: [e2e:teardown] deleted 161 user(s) owned by process 52733503707-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 52733503707-local-repeat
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
RLS on 199 of 199 public tables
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
