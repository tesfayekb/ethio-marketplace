# Local backend proof (non-gating)

- Commit: `cf75152d5dcd14223a84172bbdbf99bbd064450a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53282753957

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 605 | 108 | applied 856/856 | 67 | 0 | 0 | 21 | 88 |
| email | 301 | 143 | applied 856/856 | 6 | 0 | 0 | 0 | 6 |
| webkit | 942 | 108 | applied 856/856 | 92 | 0 | 0 | 24 | 116 |
| 1 | 1082 | 95 | applied 856/856 | 140 | 0 | 0 | 74 | 214 |
| 2 | 1029 | 118 | applied 856/856 | 135 | 0 | 0 | 25 | 160 |
| 3 | 876 | 112 | applied 856/856 | 146 | 0 | 0 | 12 | 158 |
| 4 | 1080 | 139 | applied 856/856 | 336 | 0 | 0 | 112 | 448 |
| 5 | 814 | 109 | applied 856/856 | 146 | 0 | 0 | 12 | 158 |
| 6 | 809 | 93 | applied 856/856 | 217 | 0 | 0 | 1 | 218 |
| 7 | 967 | 137 | applied 856/856 | 121 | 0 | 0 | 11 | 132 |
| 8 | 882 | 109 | applied 856/856 | 211 | 0 | 0 | 20 | 231 |
| 9 | 832 | 92 | applied 856/856 | 234 | 0 | 0 | 22 | 256 |
| 10 | 996 | 146 | applied 856/856 | 275 | 0 | 0 | 11 | 286 |
| 11 | 772 | 92 | applied 856/856 | 311 | 0 | 0 | 19 | 330 |
| 12 | 841 | 92 | applied 856/856 | 245 | 0 | 0 | 17 | 262 |
| 13 | 972 | 141 | applied 856/856 | 192 | 0 | 0 | 50 | 242 |
| 14 | 884 | 109 | applied 856/856 | 206 | 0 | 0 | 36 | 242 |
| 15 | 1114 | 145 | applied 856/856 | 229 | 0 | 0 | 9 | 238 |
| 16 | 925 | 113 | applied 856/856 | 178 | 0 | 0 | 2 | 180 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3487 | 0 | 0 | 478 | 3965 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 15 1114 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 15, email 22, webkit 15, 1 13, 2 18, 3 16, 4 22, 5 16, 6 13, 7 21, 8 16, 9 13, 10 23, 11 13, 12 13, 13 22, 14 16, 15 23, 16 17, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 176 files, weights from run 53275214969 (2027-01-02), docs/tracking/lane-weights.json at evidence 2bc911f57 (run 53275214969; 0 of 84 files unread); mean 1211 s, largest 1212 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1212 s; planned/test seconds: 1 1211/799, 2 1211/785, 3 1211/643, 4 1211/811, 5 1211/587, 6 1211/608, 7 1211/702, 8 1211/655, 9 1211/630, 10 1211/731, 11 1211/574, 12 1212/645, 13 1212/707, 14 1211/653, 15 1211/846, 16 1212/690
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53282753957-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53282753957-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53282753957-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 53282753957-local-1
  - 2: [e2e:teardown] deleted 83 user(s) owned by process 53282753957-local-2
  - 3: [e2e:teardown] deleted 31 user(s) owned by process 53282753957-local-3
  - 4: [e2e:teardown] deleted 189 user(s) owned by process 53282753957-local-4
  - 5: [e2e:teardown] deleted 53 user(s) owned by process 53282753957-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 53282753957-local-6
  - 7: [e2e:teardown] deleted 125 user(s) owned by process 53282753957-local-7
  - 8: [e2e:teardown] deleted 95 user(s) owned by process 53282753957-local-8
  - 9: [e2e:teardown] deleted 9 user(s) owned by process 53282753957-local-9
  - 10: [e2e:teardown] deleted 17 user(s) owned by process 53282753957-local-10
  - 11: [e2e:teardown] deleted 97 user(s) owned by process 53282753957-local-11
  - 12: [e2e:teardown] deleted 39 user(s) owned by process 53282753957-local-12
  - 13: [e2e:teardown] deleted 11 user(s) owned by process 53282753957-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 53282753957-local-14
  - 15: [e2e:teardown] deleted 19 user(s) owned by process 53282753957-local-15
  - 16: [e2e:teardown] deleted 13 user(s) owned by process 53282753957-local-16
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
RLS on 207 of 207 public tables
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
