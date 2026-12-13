# Local backend proof (non-gating)

- Commit: `e749c24659a2d2e2b742feef54bbede8f519724b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49097880004

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 659 | 99 | applied 674/674 | 67 | 0 | 0 | 21 | 88 |
| email | 216 | 80 | applied 674/674 | 6 | 0 | 0 | 0 | 6 |
| webkit | 898 | 69 | applied 674/674 | 90 | 0 | 0 | 24 | 114 |
| 1 | 849 | 91 | applied 674/674 | 229 | 0 | 0 | 71 | 300 |
| 2 | 638 | 63 | applied 674/674 | 117 | 0 | 0 | 21 | 138 |
| 3 | 700 | 77 | applied 674/674 | 140 | 0 | 1 | 23 | 164 |
| 4 | 691 | 78 | applied 674/674 | 128 | 0 | 0 | 28 | 156 |
| 5 | 700 | 68 | applied 674/674 | 256 | 0 | 0 | 56 | 312 |
| 6 | 709 | 76 | applied 674/674 | 149 | 0 | 0 | 0 | 149 |
| 7 | 716 | 79 | applied 674/674 | 160 | 0 | 0 | 36 | 196 |
| 8 | 676 | 75 | applied 674/674 | 257 | 0 | 0 | 41 | 298 |
| 9 | 926 | 98 | applied 674/674 | 231 | 0 | 0 | 19 | 250 |
| 10 | 731 | 78 | applied 674/674 | 128 | 0 | 0 | 14 | 142 |
| 11 | 724 | 77 | applied 674/674 | 148 | 0 | 0 | 18 | 166 |
| 12 | 734 | 78 | applied 674/674 | 124 | 0 | 0 | 6 | 130 |
| 13 | 832 | 91 | applied 674/674 | 209 | 0 | 0 | 1 | 210 |
| 14 | 768 | 80 | applied 674/674 | 153 | 0 | 0 | 63 | 216 |
| 15 | 748 | 78 | applied 674/674 | 269 | 0 | 0 | 3 | 272 |
| 16 | 696 | 64 | applied 674/674 | 166 | 0 | 0 | 4 | 170 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3027 | 0 | 1 | 449 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 9 926 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 10, webkit 8, 1 12, 2 7, 3 9, 4 9, 5 8, 6 9, 7 10, 8 9, 9 14, 10 10, 11 9, 12 10, 13 12, 14 10, 15 9, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49087537796 (2026-12-13), docs/tracking/branches/lovable/next/lane-weights.json at evidence a7102d0cf (run 49087537796; 0 of 43 files unread); mean 994 s, largest 995 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 995 s; planned/test seconds: 1 994/629, 2 995/480, 3 993/516, 4 995/509, 5 994/528, 6 994/513, 7 994/524, 8 994/488, 9 994/701, 10 994/537, 11 993/549, 12 994/534, 13 994/612, 14 993/574, 15 994/559, 16 995/526
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49097880004-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49097880004-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49097880004-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 49097880004-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 49097880004-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49097880004-local-3
  - 4: [e2e:teardown] deleted 65 user(s) owned by process 49097880004-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 49097880004-local-5
  - 6: [e2e:teardown] deleted 29 user(s) owned by process 49097880004-local-6
  - 7: [e2e:teardown] deleted 101 user(s) owned by process 49097880004-local-7
  - 8: [e2e:teardown] deleted 17 user(s) owned by process 49097880004-local-8
  - 9: [e2e:teardown] deleted 13 user(s) owned by process 49097880004-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 49097880004-local-10
  - 11: [e2e:teardown] deleted 13 user(s) owned by process 49097880004-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 49097880004-local-12
  - 13: [e2e:teardown] deleted 17 user(s) owned by process 49097880004-local-13
  - 14: [e2e:teardown] deleted 35 user(s) owned by process 49097880004-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 49097880004-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 49097880004-local-16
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
lane seed: screening-gates.sql applied
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane 3
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
