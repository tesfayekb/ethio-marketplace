# Local backend proof (non-gating)

- Commit: `cf5dcb8acedaf15b608a41f73bff463826ec8b88`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52546907082

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 694 | 133 | applied 811/811 | 67 | 0 | 0 | 21 | 88 |
| email | 284 | 134 | applied 811/811 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1182 | 133 | applied 811/811 | 92 | 0 | 0 | 24 | 116 |
| 1 | 1059 | 138 | applied 811/811 | 313 | 1 | 1 | 79 | 394 |
| 2 | 1014 | 129 | applied 811/811 | 119 | 0 | 0 | 29 | 148 |
| 3 | 910 | 107 | applied 811/811 | 159 | 0 | 0 | 53 | 212 |
| 4 | 1014 | 133 | applied 811/811 | 222 | 0 | 0 | 60 | 282 |
| 5 | 763 | 83 | applied 811/811 | 172 | 0 | 0 | 12 | 184 |
| 6 | 954 | 130 | applied 811/811 | 118 | 0 | 0 | 32 | 150 |
| 7 | 996 | 130 | applied 811/811 | 183 | 0 | 0 | 7 | 190 |
| 8 | 898 | 107 | applied 811/811 | 153 | 0 | 0 | 3 | 156 |
| 9 | 793 | 100 | applied 811/811 | 239 | 0 | 0 | 9 | 248 |
| 10 | 989 | 118 | applied 811/811 | 216 | 0 | 0 | 8 | 224 |
| 11 | 832 | 102 | applied 811/811 | 276 | 0 | 0 | 2 | 278 |
| 12 | 754 | 105 | applied 811/811 | 276 | 0 | 0 | 6 | 282 |
| 13 | 745 | 101 | applied 811/811 | 226 | 0 | 0 | 7 | 233 |
| 14 | 1040 | 132 | applied 811/811 | 219 | 0 | 0 | 31 | 250 |
| 15 | 807 | 103 | applied 811/811 | 222 | 0 | 0 | 62 | 284 |
| 16 | 803 | 109 | applied 811/811 | 151 | 0 | 0 | 33 | 184 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3429 | 1 | 1 | 478 | 3909 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1182 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 20, email 21, webkit 20, 1 21, 2 20, 3 16, 4 21, 5 11, 6 20, 7 20, 8 15, 9 14, 10 18, 11 15, 12 15, 13 14, 14 20, 15 14, 16 15, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52525579741 (2026-12-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1d468e539 (run 52525579741; 0 of 74 files unread); mean 1206 s, largest 1207 s (+0 %); alone: none; unweighed (median 35 s): none; repeat budget 1207 s; planned/test seconds: 1 1207/784, 2 1205/746, 3 1204/668, 4 1204/757, 5 1204/578, 6 1205/682, 7 1204/732, 8 1207/675, 9 1205/589, 10 1207/731, 11 1205/620, 12 1204/537, 13 1205/545, 14 1207/776, 15 1207/613, 16 1207/574
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52546907082-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52546907082-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52546907082-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 52546907082-local-1
  - 2: [e2e:teardown] deleted 43 user(s) owned by process 52546907082-local-2
  - 3: [e2e:teardown] deleted 27 user(s) owned by process 52546907082-local-3
  - 4: [e2e:teardown] deleted 27 user(s) owned by process 52546907082-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 52546907082-local-5
  - 6: [e2e:teardown] deleted 61 user(s) owned by process 52546907082-local-6
  - 7: [e2e:teardown] deleted 79 user(s) owned by process 52546907082-local-7
  - 8: [e2e:teardown] deleted 81 user(s) owned by process 52546907082-local-8
  - 9: [e2e:teardown] deleted 83 user(s) owned by process 52546907082-local-9
  - 10: [e2e:teardown] deleted 45 user(s) owned by process 52546907082-local-10
  - 11: [e2e:teardown] deleted 27 user(s) owned by process 52546907082-local-11
  - 12: [e2e:teardown] deleted 59 user(s) owned by process 52546907082-local-12
  - 13: [e2e:teardown] deleted 29 user(s) owned by process 52546907082-local-13
  - 14: [e2e:teardown] deleted 65 user(s) owned by process 52546907082-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 52546907082-local-15
  - 16: [e2e:teardown] deleted 81 user(s) owned by process 52546907082-local-16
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
RLS on 198 of 198 public tables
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

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- shell.spec.ts / HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level / mobile-360 — Error: expect(received).toBeGreaterThan(expected)
- shell.spec.ts / HM-3 the strip mirrors the menu's level; its back item returns it one level up / mobile-360 — Error: expect(received).toBeGreaterThan(expected)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
