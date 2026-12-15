# Local backend proof (non-gating)

- Commit: `8ede104b9714b22327c24d887bc34895c768a894`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49441082127

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 602 | 93 | applied 676/676 | 67 | 0 | 0 | 21 | 88 |
| email | 219 | 79 | applied 676/676 | 6 | 0 | 0 | 0 | 6 |
| webkit | 883 | 76 | applied 676/676 | 90 | 0 | 0 | 24 | 114 |
| 1 | 969 | 99 | applied 676/676 | 267 | 0 | 0 | 69 | 336 |
| 2 | 694 | 75 | applied 676/676 | 125 | 0 | 0 | 65 | 190 |
| 3 | 843 | 99 | applied 676/676 | 192 | 0 | 0 | 44 | 236 |
| 4 | 834 | 97 | applied 676/676 | 119 | 0 | 0 | 73 | 192 |
| 5 | 680 | 76 | applied 676/676 | 248 | 0 | 0 | 9 | 257 |
| 6 | 712 | 75 | applied 676/676 | 119 | 0 | 0 | 1 | 120 |
| 7 | 786 | 87 | applied 676/676 | 132 | 0 | 0 | 44 | 176 |
| 8 | 732 | 78 | applied 676/676 | 151 | 0 | 1 | 24 | 176 |
| 9 | 873 | 96 | applied 676/676 | 164 | 0 | 0 | 2 | 166 |
| 10 | 723 | 78 | applied 676/676 | 145 | 0 | 0 | 7 | 152 |
| 11 | 914 | 101 | applied 676/676 | 200 | 0 | 0 | 0 | 200 |
| 12 | 753 | 80 | applied 676/676 | 156 | 0 | 0 | 2 | 158 |
| 13 | 883 | 100 | applied 676/676 | 212 | 0 | 0 | 30 | 242 |
| 14 | 868 | 89 | applied 676/676 | 222 | 0 | 0 | 16 | 238 |
| 15 | 782 | 77 | applied 676/676 | 222 | 0 | 0 | 4 | 226 |
| 16 | 743 | 77 | applied 676/676 | 190 | 0 | 0 | 14 | 204 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3027 | 0 | 1 | 449 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 969 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 13, email 10, webkit 9, 1 14, 2 9, 3 14, 4 13, 5 9, 6 9, 7 11, 8 9, 9 13, 10 9, 11 14, 12 10, 13 14, 14 12, 15 9, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49426633316 (2026-12-15), docs/tracking/branches/lovable/next/lane-weights.json at evidence 38282e1d6 (run 49426633316; 0 of 47 files unread); mean 1000 s, largest 1002 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 1002 s; planned/test seconds: 1 1002/754, 2 1000/506, 3 1000/627, 4 1000/618, 5 999/490, 6 1002/516, 7 1000/576, 8 1002/532, 9 999/657, 10 1000/537, 11 1000/694, 12 999/559, 13 1002/656, 14 1000/654, 15 1000/589, 16 1001/547
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49441082127-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49441082127-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49441082127-local-webkit
  - 1: [e2e:teardown] deleted 55 user(s) owned by process 49441082127-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49441082127-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49441082127-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 49441082127-local-4
  - 5: [e2e:teardown] deleted 29 user(s) owned by process 49441082127-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 49441082127-local-6
  - 7: [e2e:teardown] deleted 25 user(s) owned by process 49441082127-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 49441082127-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 49441082127-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 49441082127-local-10
  - 11: [e2e:teardown] deleted 33 user(s) owned by process 49441082127-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 49441082127-local-12
  - 13: [e2e:teardown] deleted 97 user(s) owned by process 49441082127-local-13
  - 14: [e2e:teardown] deleted 5 user(s) owned by process 49441082127-local-14
  - 15: [e2e:teardown] deleted 17 user(s) owned by process 49441082127-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 49441082127-local-16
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

## Lane 8
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
