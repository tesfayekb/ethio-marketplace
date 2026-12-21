# Local backend proof (non-gating)

- Commit: `fc06abd7f4b49443849c0b3e23431b2859e109c4`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50773503155

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 501 | 66 | applied 704/704 | 67 | 0 | 0 | 21 | 88 |
| email | 230 | 94 | applied 704/704 | 6 | 0 | 0 | 0 | 6 |
| webkit | 986 | 72 | applied 704/704 | 90 | 0 | 0 | 24 | 114 |
| 1 | 853 | 77 | applied 704/704 | 270 | 0 | 0 | 70 | 340 |
| 2 | 736 | 74 | applied 704/704 | 186 | 0 | 0 | 30 | 216 |
| 3 | 695 | 69 | applied 704/704 | 103 | 0 | 0 | 9 | 112 |
| 4 | 732 | 81 | applied 704/704 | 135 | 0 | 0 | 31 | 166 |
| 5 | 927 | 111 | applied 704/704 | 139 | 0 | 0 | 19 | 158 |
| 6 | 864 | 97 | applied 704/704 | 155 | 0 | 0 | 15 | 170 |
| 7 | 824 | 107 | applied 704/704 | 135 | 0 | 0 | 13 | 148 |
| 8 | 706 | 79 | applied 704/704 | 152 | 0 | 0 | 8 | 160 |
| 9 | 756 | 88 | applied 704/704 | 229 | 0 | 0 | 55 | 284 |
| 10 | 785 | 82 | applied 704/704 | 183 | 0 | 1 | 22 | 206 |
| 11 | 738 | 79 | applied 704/704 | 256 | 0 | 0 | 3 | 259 |
| 12 | 997 | 106 | applied 704/704 | 282 | 0 | 0 | 2 | 284 |
| 13 | 693 | 81 | applied 704/704 | 256 | 0 | 0 | 18 | 274 |
| 14 | 871 | 106 | applied 704/704 | 163 | 0 | 0 | 97 | 260 |
| 15 | 781 | 93 | applied 704/704 | 165 | 0 | 0 | 11 | 176 |
| 16 | 780 | 98 | applied 704/704 | 142 | 0 | 0 | 8 | 150 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3114 | 0 | 1 | 456 | 3571 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 12 997 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 8, email 13, webkit 9, 1 10, 2 9, 3 8, 4 10, 5 16, 6 14, 7 15, 8 10, 9 12, 10 11, 11 10, 12 15, 13 10, 14 15, 15 12, 16 14, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50758551354 (2026-12-21), docs/tracking/branches/lovable/next/lane-weights.json at evidence f0af3eda8 (run 50758551354; 0 of 57 files unread); mean 1073 s, largest 1074 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1074 s; planned/test seconds: 1 1073/667, 2 1073/562, 3 1073/521, 4 1074/545, 5 1074/699, 6 1073/637, 7 1074/596, 8 1074/514, 9 1073/552, 10 1073/591, 11 1073/553, 12 1073/757, 13 1074/521, 14 1072/645, 15 1072/554, 16 1074/554
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50773503155-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50773503155-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50773503155-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 50773503155-local-1
  - 2: [e2e:teardown] deleted 49 user(s) owned by process 50773503155-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 50773503155-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 50773503155-local-4
  - 5: [e2e:teardown] deleted 101 user(s) owned by process 50773503155-local-5
  - 6: [e2e:teardown] deleted 11 user(s) owned by process 50773503155-local-6
  - 7: [e2e:teardown] deleted 17 user(s) owned by process 50773503155-local-7
  - 8: [e2e:teardown] deleted 55 user(s) owned by process 50773503155-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 50773503155-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 50773503155-local-10
  - 11: [e2e:teardown] deleted 49 user(s) owned by process 50773503155-local-11
  - 12: [e2e:teardown] deleted 45 user(s) owned by process 50773503155-local-12
  - 13: [e2e:teardown] deleted 9 user(s) owned by process 50773503155-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 50773503155-local-14
  - 15: [e2e:teardown] deleted 53 user(s) owned by process 50773503155-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 50773503155-local-16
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
RLS on 136 of 136 public tables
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

## Lane 10
- one-line-slots.spec.ts / OLS-2 a signed-in bar shows the short seller label whole / mobile-360 — Error: the switcher lists the public languages

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
