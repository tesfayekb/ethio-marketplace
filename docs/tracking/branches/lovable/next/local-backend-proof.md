# Local backend proof (non-gating)

- Commit: `247ff0145d2efacdcda7ded50b02fb7f7be2c24e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50379165550

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 482 | 65 | applied 692/692 | 67 | 0 | 0 | 21 | 88 |
| email | 233 | 90 | applied 692/692 | 6 | 0 | 0 | 0 | 6 |
| webkit | 935 | 81 | applied 692/692 | 90 | 0 | 0 | 24 | 114 |
| 1 | 847 | 71 | applied 692/692 | 265 | 0 | 0 | 69 | 334 |
| 2 | 683 | 67 | applied 692/692 | 201 | 0 | 0 | 9 | 210 |
| 3 | 845 | 102 | applied 692/692 | 125 | 0 | 0 | 9 | 134 |
| 4 | 869 | 98 | applied 692/692 | 189 | 0 | 0 | 23 | 212 |
| 5 | 893 | 94 | applied 692/692 | 108 | 0 | 0 | 30 | 138 |
| 6 | 657 | 79 | applied 692/692 | 166 | 0 | 0 | 70 | 236 |
| 7 | 686 | 80 | applied 692/692 | 174 | 0 | 0 | 20 | 194 |
| 8 | 760 | 80 | applied 692/692 | 164 | 0 | 0 | 26 | 190 |
| 9 | 725 | 78 | applied 692/692 | 182 | 0 | 0 | 8 | 190 |
| 10 | 901 | 98 | applied 692/692 | 197 | 0 | 0 | 1 | 198 |
| 11 | 735 | 70 | applied 692/692 | 192 | 0 | 0 | 54 | 246 |
| 12 | 729 | 76 | applied 692/692 | 176 | 0 | 0 | 16 | 192 |
| 13 | 981 | 102 | applied 692/692 | 234 | 0 | 0 | 22 | 256 |
| 14 | 685 | 78 | applied 692/692 | 182 | 0 | 1 | 42 | 225 |
| 15 | 687 | 92 | applied 692/692 | 178 | 0 | 0 | 10 | 188 |
| 16 | 793 | 96 | applied 692/692 | 176 | 0 | 0 | 0 | 176 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3072 | 0 | 1 | 454 | 3527 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 13 981 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 7, email 12, webkit 10, 1 8, 2 8, 3 14, 4 14, 5 13, 6 9, 7 9, 8 10, 9 9, 10 14, 11 8, 12 9, 13 14, 14 9, 15 12, 16 13, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 150 files, weights from run 50303152457 (2026-12-18), docs/tracking/branches/cursor/stage3-b1/lane-weights.json at evidence db6fc93f3 (run 50303152457; 0 of 53 files unread); mean 1037 s, largest 1038 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1038 s; planned/test seconds: 1 1038/660, 2 1037/511, 3 1037/613, 4 1037/656, 5 1037/661, 6 1038/464, 7 1037/494, 8 1037/567, 9 1037/533, 10 1037/681, 11 1037/559, 12 1038/533, 13 1037/760, 14 1037/489, 15 1037/493, 16 1037/578
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50379165550-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50379165550-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50379165550-local-webkit
  - 1: [e2e:teardown] deleted 125 user(s) owned by process 50379165550-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 50379165550-local-2
  - 3: [e2e:teardown] deleted 11 user(s) owned by process 50379165550-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 50379165550-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 50379165550-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 50379165550-local-6
  - 7: [e2e:teardown] deleted 23 user(s) owned by process 50379165550-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 50379165550-local-8
  - 9: [e2e:teardown] deleted 63 user(s) owned by process 50379165550-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 50379165550-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 50379165550-local-11
  - 12: [e2e:teardown] deleted 9 user(s) owned by process 50379165550-local-12
  - 13: [e2e:teardown] deleted 21 user(s) owned by process 50379165550-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 50379165550-local-14
  - 15: [e2e:teardown] deleted 33 user(s) owned by process 50379165550-local-15
  - 16: [e2e:teardown] deleted 95 user(s) owned by process 50379165550-local-16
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
RLS on 128 of 128 public tables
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

## Lane 14
- admin-categories-console.spec.ts / C2 categories console / CT-8 every verb is reachable from the editor with no horizontal scroll / desktop-1280 — Error: expect(locator).toBeVisible() failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
