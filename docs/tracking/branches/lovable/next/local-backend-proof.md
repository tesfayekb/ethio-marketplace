# Local backend proof (non-gating)

- Commit: `01e915470d8ad545814c33def465eb9622e54195`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53272132541

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 590 | 89 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 210 | 84 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 878 | 105 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 913 | 114 | applied 838/838 | 170 | 0 | 0 | 10 | 180 |
| 2 | 1112 | 143 | applied 838/838 | 132 | 0 | 0 | 28 | 160 |
| 3 | 888 | 93 | applied 838/838 | 174 | 0 | 0 | 38 | 212 |
| 4 | 937 | 109 | applied 838/838 | 300 | 0 | 0 | 72 | 372 |
| 5 | 753 | 111 | applied 838/838 | 143 | 0 | 0 | 31 | 174 |
| 6 | 777 | 113 | applied 838/838 | 138 | 0 | 0 | 11 | 149 |
| 7 | 911 | 129 | applied 838/838 | 251 | 0 | 0 | 5 | 256 |
| 8 | 937 | 105 | applied 838/838 | 198 | 0 | 0 | 26 | 224 |
| 9 | 840 | 93 | applied 838/838 | 246 | 0 | 0 | 4 | 250 |
| 10 | 829 | 91 | applied 838/838 | 210 | 0 | 0 | 14 | 224 |
| 11 | 942 | 122 | applied 838/838 | 207 | 0 | 1 | 96 | 304 |
| 12 | 839 | 104 | applied 838/838 | 206 | 0 | 0 | 24 | 230 |
| 13 | 792 | 90 | applied 838/838 | 223 | 0 | 0 | 1 | 224 |
| 14 | 816 | 91 | applied 838/838 | 225 | 0 | 0 | 11 | 236 |
| 15 | 1086 | 152 | applied 838/838 | 288 | 0 | 0 | 58 | 346 |
| 16 | 1041 | 142 | applied 838/838 | 188 | 0 | 0 | 4 | 192 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3464 | 0 | 1 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 2 1112 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 12, email 11, webkit 15, 1 17, 2 22, 3 13, 4 16, 5 16, 6 17, 7 20, 8 15, 9 13, 10 12, 11 19, 12 15, 13 12, 14 12, 15 24, 16 22, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53268784761 (2027-01-02), docs/tracking/branches/cursor/s2f1/lane-weights.json at evidence 7722dc749 (run 53268784761; 0 of 84 files unread); mean 1197 s, largest 1198 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1198 s; planned/test seconds: 1 1197/689, 2 1196/834, 3 1197/672, 4 1197/709, 5 1196/545, 6 1196/566, 7 1196/640, 8 1196/715, 9 1197/639, 10 1197/628, 11 1197/695, 12 1198/633, 13 1196/594, 14 1197/607, 15 1197/810, 16 1196/765
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53272132541-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53272132541-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53272132541-local-webkit
  - 1: [e2e:teardown] deleted 111 user(s) owned by process 53272132541-local-1
  - 2: [e2e:teardown] deleted 69 user(s) owned by process 53272132541-local-2
  - 3: [e2e:teardown] deleted 23 user(s) owned by process 53272132541-local-3
  - 4: [e2e:teardown] deleted 89 user(s) owned by process 53272132541-local-4
  - 5: [e2e:teardown] deleted 33 user(s) owned by process 53272132541-local-5
  - 6: [e2e:teardown] deleted 21 user(s) owned by process 53272132541-local-6
  - 7: [e2e:teardown] deleted 45 user(s) owned by process 53272132541-local-7
  - 8: [e2e:teardown] deleted 43 user(s) owned by process 53272132541-local-8
  - 9: [e2e:teardown] deleted 29 user(s) owned by process 53272132541-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 53272132541-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 53272132541-local-11
  - 12: [e2e:teardown] deleted 37 user(s) owned by process 53272132541-local-12
  - 13: [e2e:teardown] deleted 25 user(s) owned by process 53272132541-local-13
  - 14: [e2e:teardown] deleted 89 user(s) owned by process 53272132541-local-14
  - 15: [e2e:teardown] deleted 93 user(s) owned by process 53272132541-local-15
  - 16: [e2e:teardown] deleted 55 user(s) owned by process 53272132541-local-16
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

## Lane 11
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
