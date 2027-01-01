# Local backend proof (non-gating)

- Commit: `c8ac34509e8b3a51d0667edcca7435bcaef0f643`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53190558560

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 566 | 87 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 254 | 117 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1218 | 136 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 1077 | 139 | applied 838/838 | 171 | 0 | 0 | 31 | 202 |
| 2 | 807 | 84 | applied 838/838 | 163 | 0 | 0 | 27 | 190 |
| 3 | 918 | 106 | applied 838/838 | 304 | 0 | 0 | 82 | 386 |
| 4 | 855 | 109 | applied 838/838 | 152 | 0 | 0 | 40 | 192 |
| 5 | 722 | 105 | applied 838/838 | 176 | 0 | 0 | 58 | 234 |
| 6 | 1030 | 136 | applied 838/838 | 221 | 0 | 0 | 1 | 222 |
| 7 | 789 | 89 | applied 838/838 | 157 | 0 | 0 | 21 | 178 |
| 8 | 741 | 105 | applied 838/838 | 228 | 0 | 0 | 76 | 304 |
| 9 | 955 | 124 | applied 838/838 | 249 | 0 | 0 | 3 | 252 |
| 10 | 1038 | 137 | applied 838/838 | 202 | 0 | 0 | 8 | 210 |
| 11 | 835 | 105 | applied 838/838 | 204 | 0 | 0 | 42 | 246 |
| 12 | 980 | 137 | applied 838/838 | 208 | 0 | 0 | 6 | 214 |
| 13 | 896 | 106 | applied 838/838 | 292 | 0 | 0 | 4 | 296 |
| 14 | 1022 | 137 | applied 838/838 | 230 | 0 | 0 | 6 | 236 |
| 15 | 861 | 106 | applied 838/838 | 173 | 0 | 0 | 21 | 194 |
| 16 | 866 | 107 | applied 838/838 | 170 | 0 | 0 | 7 | 177 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3465 | 0 | 0 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1218 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 12, email 18, webkit 21, 1 22, 2 11, 3 14, 4 16, 5 15, 6 21, 7 12, 8 15, 9 19, 10 21, 11 15, 12 21, 13 15, 14 21, 15 16, 16 16, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53182539744 (2027-01-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 7e80d040c (run 53182539744; 0 of 83 files unread); mean 1188 s, largest 1189 s (+0 %); alone: none; unweighed (median 37 s): none; repeat budget 1189 s; planned/test seconds: 1 1188/814, 2 1189/621, 3 1189/695, 4 1186/622, 5 1189/507, 6 1186/763, 7 1187/597, 8 1188/524, 9 1187/696, 10 1187/777, 11 1188/631, 12 1188/714, 13 1189/677, 14 1187/763, 15 1187/636, 16 1189/643
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53190558560-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53190558560-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53190558560-local-webkit
  - 1: [e2e:teardown] deleted 35 user(s) owned by process 53190558560-local-1
  - 2: [e2e:teardown] deleted 61 user(s) owned by process 53190558560-local-2
  - 3: [e2e:teardown] deleted 97 user(s) owned by process 53190558560-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 53190558560-local-4
  - 5: [e2e:teardown] deleted 33 user(s) owned by process 53190558560-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 53190558560-local-6
  - 7: [e2e:teardown] deleted 27 user(s) owned by process 53190558560-local-7
  - 8: [e2e:teardown] deleted 113 user(s) owned by process 53190558560-local-8
  - 9: [e2e:teardown] deleted 11 user(s) owned by process 53190558560-local-9
  - 10: [e2e:teardown] deleted 19 user(s) owned by process 53190558560-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 53190558560-local-11
  - 12: [e2e:teardown] deleted 137 user(s) owned by process 53190558560-local-12
  - 13: [e2e:teardown] deleted 41 user(s) owned by process 53190558560-local-13
  - 14: [e2e:teardown] deleted 77 user(s) owned by process 53190558560-local-14
  - 15: [e2e:teardown] deleted 39 user(s) owned by process 53190558560-local-15
  - 16: [e2e:teardown] deleted 33 user(s) owned by process 53190558560-local-16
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
RLS on 202 of 202 public tables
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
