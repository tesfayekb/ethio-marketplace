# Local backend proof (non-gating)

- Commit: `7881d8ad16917e1ae69368ec7e3f75b87c9e3d04`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53115415020

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 697 | 129 | applied 832/832 | 67 | 0 | 0 | 21 | 88 |
| email | 256 | 110 | applied 832/832 | 6 | 0 | 0 | 0 | 6 |
| webkit | 942 | 107 | applied 832/832 | 92 | 0 | 0 | 24 | 116 |
| 1 | 1146 | 129 | applied 832/832 | 308 | 0 | 0 | 108 | 416 |
| 2 | 1018 | 136 | applied 832/832 | 228 | 0 | 0 | 28 | 256 |
| 3 | 799 | 92 | applied 832/832 | 127 | 0 | 0 | 67 | 194 |
| 4 | 999 | 134 | applied 832/832 | 149 | 0 | 0 | 11 | 160 |
| 5 | 878 | 113 | applied 832/832 | 243 | 0 | 0 | 3 | 246 |
| 6 | 762 | 105 | applied 832/832 | 191 | 0 | 0 | 13 | 204 |
| 7 | 1318 | 134 | applied 832/832 | 213 | 0 | 0 | 59 | 272 |
| 8 | 990 | 135 | applied 832/832 | 206 | 0 | 0 | 32 | 238 |
| 9 | 759 | 102 | applied 832/832 | 189 | 0 | 0 | 7 | 196 |
| 10 | 952 | 135 | applied 832/832 | 208 | 0 | 0 | 16 | 224 |
| 11 | 791 | 83 | applied 832/832 | 265 | 0 | 0 | 17 | 282 |
| 12 | 882 | 106 | applied 832/832 | 217 | 0 | 0 | 3 | 220 |
| 13 | 1065 | 140 | applied 832/832 | 219 | 0 | 0 | 10 | 229 |
| 14 | 970 | 135 | applied 832/832 | 182 | 0 | 0 | 10 | 192 |
| 15 | 781 | 83 | applied 832/832 | 230 | 0 | 0 | 4 | 234 |
| 16 | 942 | 137 | applied 832/832 | 119 | 0 | 0 | 45 | 164 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3459 | 0 | 0 | 478 | 3937 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 7 1318 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 20, email 16, webkit 16, 1 20, 2 21, 3 13, 4 21, 5 17, 6 14, 7 21, 8 21, 9 14, 10 21, 11 11, 12 15, 13 22, 14 21, 15 11, 16 21, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53108261466 (2027-01-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 9d1175085 (run 53108261466; 0 of 81 files unread); mean 1249 s, largest 1250 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1250 s; planned/test seconds: 1 1248/878, 2 1249/762, 3 1250/601, 4 1250/730, 5 1249/646, 6 1250/550, 7 1248/785, 8 1250/736, 9 1250/566, 10 1249/694, 11 1248/591, 12 1250/661, 13 1250/800, 14 1248/713, 15 1248/597, 16 1249/680
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53115415020-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53115415020-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53115415020-local-webkit
  - 1: [e2e:teardown] deleted 85 user(s) owned by process 53115415020-local-1
  - 2: [e2e:teardown] deleted 87 user(s) owned by process 53115415020-local-2
  - 3: [e2e:teardown] deleted 17 user(s) owned by process 53115415020-local-3
  - 4: [e2e:teardown] deleted 51 user(s) owned by process 53115415020-local-4
  - 5: [e2e:teardown] deleted 51 user(s) owned by process 53115415020-local-5
  - 6: [e2e:teardown] deleted 65 user(s) owned by process 53115415020-local-6
  - 7: [e2e:teardown] deleted 81 user(s) owned by process 53115415020-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 53115415020-local-8
  - 9: [e2e:teardown] deleted 119 user(s) owned by process 53115415020-local-9
  - 10: [e2e:teardown] deleted 21 user(s) owned by process 53115415020-local-10
  - 11: [e2e:teardown] deleted 65 user(s) owned by process 53115415020-local-11
  - 12: [e2e:teardown] deleted 35 user(s) owned by process 53115415020-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 53115415020-local-13
  - 14: [e2e:teardown] deleted 37 user(s) owned by process 53115415020-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 53115415020-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 53115415020-local-16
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
RLS on 201 of 201 public tables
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
