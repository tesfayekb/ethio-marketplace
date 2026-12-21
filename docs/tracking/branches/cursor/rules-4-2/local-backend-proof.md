# Local backend proof (non-gating)

- Commit: `d4fda1334e426716510ebc310db41dc12233049a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50721290575

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 619 | 102 | applied 703/703 | 67 | 0 | 0 | 21 | 88 |
| email | 205 | 81 | applied 703/703 | 6 | 0 | 0 | 0 | 6 |
| webkit | 930 | 82 | applied 703/703 | 90 | 0 | 0 | 24 | 114 |
| 1 | 754 | 79 | applied 703/703 | 255 | 1 | 0 | 94 | 350 |
| 2 | 844 | 103 | applied 703/703 | 99 | 0 | 0 | 19 | 118 |
| 3 | 848 | 102 | applied 703/703 | 213 | 0 | 0 | 27 | 240 |
| 4 | 729 | 81 | applied 703/703 | 143 | 0 | 0 | 25 | 168 |
| 5 | 890 | 103 | applied 703/703 | 193 | 0 | 0 | 57 | 250 |
| 6 | 766 | 74 | applied 703/703 | 200 | 0 | 0 | 8 | 208 |
| 7 | 951 | 104 | applied 703/703 | 169 | 0 | 0 | 69 | 238 |
| 8 | 732 | 74 | applied 703/703 | 186 | 0 | 0 | 13 | 199 |
| 9 | 790 | 84 | applied 703/703 | 132 | 0 | 0 | 8 | 140 |
| 10 | 793 | 90 | applied 703/703 | 178 | 0 | 0 | 6 | 184 |
| 11 | 702 | 77 | applied 703/703 | 193 | 0 | 0 | 3 | 196 |
| 12 | 789 | 85 | applied 703/703 | 191 | 0 | 0 | 3 | 194 |
| 13 | 885 | 102 | applied 703/703 | 185 | 0 | 0 | 13 | 198 |
| 14 | 817 | 84 | applied 703/703 | 226 | 0 | 0 | 0 | 226 |
| 15 | 753 | 85 | applied 703/703 | 238 | 0 | 0 | 48 | 286 |
| 16 | 625 | 63 | applied 703/703 | 148 | 0 | 0 | 16 | 164 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3112 | 1 | 0 | 454 | 3567 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 7 951 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 10, webkit 11, 1 9, 2 14, 3 14, 4 10, 5 14, 6 9, 7 15, 8 9, 9 11, 10 12, 11 9, 12 11, 13 14, 14 11, 15 11, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50697458360 (2026-12-21), docs/tracking/branches/cursor/stage2-1642/lane-weights.json at evidence 4c6c8d453 (run 50697458360; 0 of 56 files unread); mean 1093 s, largest 1094 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1094 s; planned/test seconds: 1 1094/580, 2 1092/618, 3 1094/628, 4 1094/554, 5 1093/657, 6 1094/578, 7 1093/717, 8 1094/551, 9 1094/567, 10 1094/584, 11 1093/510, 12 1093/578, 13 1094/656, 14 1093/618, 15 1093/562, 16 1094/469
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50721290575-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50721290575-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50721290575-local-webkit
  - 1: [e2e:teardown] deleted 45 user(s) owned by process 50721290575-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 50721290575-local-2
  - 3: [e2e:teardown] deleted 43 user(s) owned by process 50721290575-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 50721290575-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 50721290575-local-5
  - 6: [e2e:teardown] deleted 17 user(s) owned by process 50721290575-local-6
  - 7: [e2e:teardown] deleted 19 user(s) owned by process 50721290575-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 50721290575-local-8
  - 9: [e2e:teardown] deleted 41 user(s) owned by process 50721290575-local-9
  - 10: [e2e:teardown] deleted 21 user(s) owned by process 50721290575-local-10
  - 11: [e2e:teardown] deleted 13 user(s) owned by process 50721290575-local-11
  - 12: [e2e:teardown] deleted 83 user(s) owned by process 50721290575-local-12
  - 13: [e2e:teardown] deleted 33 user(s) owned by process 50721290575-local-13
  - 14: [e2e:teardown] deleted 77 user(s) owned by process 50721290575-local-14
  - 15: [e2e:teardown] deleted 33 user(s) owned by process 50721290575-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 50721290575-local-16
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

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-30 /account as member: loads clean and says every failed read / mobile-360 — Error: /account rpc my_seller_line (server): page error TypeError: Failed to fetch

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
