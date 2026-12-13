# Local backend proof (non-gating)

- Commit: `40f09022cdebe6a9b9fe69214cc4dbccb03b0436`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49068714967

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 608 | 79 | applied 673/673 | 68 | 0 | 0 | 20 | 88 |
| email | 246 | 99 | applied 673/673 | 6 | 0 | 0 | 0 | 6 |
| webkit | 885 | 76 | applied 673/673 | 90 | 0 | 0 | 24 | 114 |
| 1 | 843 | 75 | applied 673/673 | 127 | 1 | 0 | 26 | 154 |
| 2 | 796 | 74 | applied 673/673 | 244 | 0 | 0 | 74 | 318 |
| 3 | 789 | 87 | applied 673/673 | 123 | 1 | 0 | 18 | 142 |
| 4 | 699 | 67 | applied 673/673 | 97 | 0 | 0 | 41 | 138 |
| 5 | 813 | 98 | applied 673/673 | 131 | 0 | 0 | 17 | 148 |
| 6 | 713 | 76 | applied 673/673 | 265 | 0 | 0 | 5 | 270 |
| 7 | 716 | 82 | applied 673/673 | 164 | 0 | 0 | 10 | 174 |
| 8 | 659 | 76 | applied 673/673 | 170 | 0 | 0 | 2 | 172 |
| 9 | 865 | 90 | applied 673/673 | 228 | 0 | 0 | 76 | 304 |
| 10 | 890 | 99 | applied 673/673 | 171 | 0 | 0 | 5 | 176 |
| 11 | 941 | 99 | applied 673/673 | 143 | 1 | 0 | 7 | 151 |
| 12 | 760 | 80 | applied 673/673 | 207 | 0 | 0 | 51 | 258 |
| 13 | 908 | 99 | applied 673/673 | 237 | 0 | 0 | 15 | 252 |
| 14 | 825 | 89 | applied 673/673 | 222 | 0 | 0 | 2 | 224 |
| 15 | 750 | 76 | applied 673/673 | 155 | 0 | 0 | 11 | 166 |
| 16 | 719 | 63 | applied 673/673 | 176 | 2 | 0 | 44 | 222 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3024 | 5 | 0 | 448 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 11 941 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 10, email 14, webkit 9, 1 9, 2 9, 3 12, 4 8, 5 14, 6 9, 7 11, 8 9, 9 12, 10 14, 11 14, 12 10, 13 14, 14 12, 15 9, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 145 files, weights from run 49041140913 (2026-12-12), docs/tracking/branches/cursor/stage2-b12/lane-weights.json at evidence 3b5948cbe (run 49041140913; 0 of 42 files unread); mean 1022 s, largest 1023 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1023 s; planned/test seconds: 1 1023/677, 2 1022/608, 3 1021/582, 4 1020/529, 5 1023/603, 6 1022/527, 7 1022/521, 8 1022/489, 9 1023/638, 10 1021/662, 11 1022/725, 12 1020/559, 13 1022/689, 14 1023/611, 15 1021/577, 16 1023/560
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49068714967-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49068714967-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49068714967-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 49068714967-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49068714967-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49068714967-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 49068714967-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 49068714967-local-5
  - 6: [e2e:teardown] deleted 23 user(s) owned by process 49068714967-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 49068714967-local-7
  - 8: [e2e:teardown] deleted 9 user(s) owned by process 49068714967-local-8
  - 9: [e2e:teardown] deleted 17 user(s) owned by process 49068714967-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 49068714967-local-10
  - 11: [e2e:teardown] deleted 49 user(s) owned by process 49068714967-local-11
  - 12: [e2e:teardown] deleted 131 user(s) owned by process 49068714967-local-12
  - 13: [e2e:teardown] deleted 9 user(s) owned by process 49068714967-local-13
  - 14: [e2e:teardown] deleted 27 user(s) owned by process 49068714967-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 49068714967-local-15
  - 16: [e2e:teardown] deleted 13 user(s) owned by process 49068714967-local-16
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

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- legal-certify.spec.ts / Legal certification / LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today / mobile-360 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

## Lane 3
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-37 /dev/tall as member: loads clean and says every failed read / mobile-360 — Error: /dev/tall rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)

## Lane 11
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-70 /admin/ as staff: loads clean and says every failed read / mobile-360 — Error: /admin/ rpc my_notices_unseen (network): the read failed and the screen said nothing (no failure notice)

## Lane 16
- Step failure:
Step smoke: outcome failure
  
- auth-signout.spec.ts / U0j sign-out hard reset / SO-4 signed-out marketplace carries no gated UI / mobile-360 — Error: auth-derived queries survived the hard reset
- auth-signout.spec.ts / U0j sign-out hard reset / SO-4 signed-out marketplace carries no gated UI / desktop-1280 — Error: auth-derived queries survived the hard reset

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
