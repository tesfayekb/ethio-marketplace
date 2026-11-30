# Local backend proof (non-gating)

- Commit: `ef19be2e883239363572e3c4b8acb352ee855503`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46398393024

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 455 | 68 | applied 578/578 | 41 | 0 | 0 | 17 | 58 |
| email | 232 | 90 | applied 578/578 | 6 | 0 | 0 | 0 | 6 |
| webkit | 919 | 71 | applied 578/578 | 82 | 0 | 0 | 24 | 106 |
| 1 | 844 | 67 | applied 578/578 | 101 | 0 | 0 | 15 | 116 |
| 2 | 693 | 70 | applied 578/578 | 227 | 0 | 0 | 69 | 296 |
| 3 | 658 | 58 | applied 578/578 | 145 | 0 | 0 | 27 | 172 |
| 4 | 729 | 88 | applied 578/578 | 137 | 0 | 0 | 53 | 190 |
| 5 | 795 | 90 | applied 578/578 | 123 | 0 | 0 | 13 | 136 |
| 6 | 631 | 68 | applied 578/578 | 188 | 0 | 0 | 1 | 189 |
| 7 | 647 | 67 | applied 578/578 | 105 | 0 | 0 | 11 | 116 |
| 8 | 798 | 90 | applied 578/578 | 152 | 0 | 0 | 4 | 156 |
| 9 | 733 | 73 | applied 578/578 | 185 | 0 | 0 | 5 | 190 |
| 10 | 781 | 79 | applied 578/578 | 153 | 0 | 0 | 33 | 186 |
| 11 | 788 | 88 | applied 578/578 | 212 | 0 | 0 | 2 | 214 |
| 12 | 686 | 71 | applied 578/578 | 143 | 0 | 0 | 23 | 166 |
| 13 | 766 | 72 | applied 578/578 | 153 | 0 | 0 | 3 | 156 |
| 14 | 803 | 88 | applied 578/578 | 221 | 0 | 0 | 3 | 224 |
| 15 | 726 | 74 | applied 578/578 | 226 | 0 | 0 | 56 | 282 |
| 16 | 869 | 88 | applied 578/578 | 155 | 0 | 0 | 63 | 218 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2755 | 0 | 0 | 422 | 3177 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 919 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 7, email 12, webkit 8, 1 7, 2 7, 3 6, 4 12, 5 12, 6 7, 7 7, 8 12, 9 9, 10 10, 11 12, 12 8, 13 8, 14 12, 15 9, 16 12, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46383099754 (2026-11-30), docs/tracking/branches/cursor/bundle-c3b/lane-weights.json at evidence ba1a2409f (run 46383099754; 0 of 14 files unread); mean 925 s, largest 926 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 926 s; planned/test seconds: 1 925/667, 2 925/504, 3 925/496, 4 925/498, 5 926/565, 6 926/441, 7 926/457, 8 925/577, 9 926/523, 10 925/580, 11 925/569, 12 926/497, 13 926/514, 14 925/580, 15 924/509, 16 925/654
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46398393024-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46398393024-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46398393024-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46398393024-local-1
  - 2: [e2e:teardown] deleted 15 user(s) owned by process 46398393024-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46398393024-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46398393024-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46398393024-local-5
  - 6: [e2e:teardown] deleted 11 user(s) owned by process 46398393024-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46398393024-local-7
  - 8: [e2e:teardown] deleted 49 user(s) owned by process 46398393024-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 46398393024-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 46398393024-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 46398393024-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 46398393024-local-12
  - 13: [e2e:teardown] deleted 43 user(s) owned by process 46398393024-local-13
  - 14: [e2e:teardown] deleted 11 user(s) owned by process 46398393024-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 46398393024-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 46398393024-local-16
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
RLS on 96 of 96 public tables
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
