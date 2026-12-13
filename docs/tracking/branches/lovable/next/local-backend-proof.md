# Local backend proof (non-gating)

- Commit: `cfef10a7ac45c375c002ef5e73187036f47ecb8b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49074044134

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 562 | 77 | applied 673/673 | 68 | 0 | 0 | 20 | 88 |
| email | 193 | 77 | applied 673/673 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1096 | 98 | applied 673/673 | 90 | 0 | 0 | 24 | 114 |
| 1 | 677 | 72 | applied 673/673 | 237 | 0 | 0 | 69 | 306 |
| 2 | 837 | 97 | applied 673/673 | 111 | 0 | 0 | 31 | 142 |
| 3 | 789 | 99 | applied 673/673 | 127 | 0 | 0 | 5 | 132 |
| 4 | 892 | 99 | applied 673/673 | 244 | 0 | 0 | 22 | 266 |
| 5 | 722 | 62 | applied 673/673 | 91 | 0 | 0 | 9 | 100 |
| 6 | 833 | 103 | applied 673/673 | 213 | 0 | 0 | 1 | 214 |
| 7 | 688 | 77 | applied 673/673 | 143 | 0 | 0 | 11 | 154 |
| 8 | 657 | 77 | applied 673/673 | 123 | 0 | 0 | 11 | 134 |
| 9 | 890 | 99 | applied 673/673 | 170 | 0 | 0 | 16 | 186 |
| 10 | 931 | 128 | applied 673/673 | 141 | 0 | 0 | 23 | 164 |
| 11 | 888 | 97 | applied 673/673 | 169 | 1 | 0 | 6 | 176 |
| 12 | 713 | 76 | applied 673/673 | 163 | 0 | 0 | 87 | 250 |
| 13 | 1141 | 99 | applied 673/673 | 186 | 0 | 0 | 26 | 212 |
| 14 | 889 | 99 | applied 673/673 | 232 | 0 | 0 | 27 | 259 |
| 15 | 883 | 101 | applied 673/673 | 229 | 0 | 1 | 2 | 232 |
| 16 | 835 | 84 | applied 673/673 | 283 | 1 | 0 | 58 | 342 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3026 | 2 | 1 | 448 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 13 1141 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 14, 1 9, 2 13, 3 14, 4 14, 5 7, 6 15, 7 9, 8 9, 9 14, 10 17, 11 14, 12 9, 13 14, 14 14, 15 14, 16 11, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 145 files, weights from run 49069632102 (2026-12-13), docs/tracking/branches/cursor/stage2-b13/lane-weights.json at evidence 7817cd991 (run 49069632102; 0 of 43 files unread); mean 1048 s, largest 1050 s (+0 %); alone: none; unweighed (median 47 s): failure-crawl-admin-system.spec.ts; repeat budget 1050 s; planned/test seconds: 1 1047/500, 2 1049/617, 3 1047/564, 4 1047/667, 5 1048/561, 6 1047/611, 7 1048/512, 8 1048/459, 9 1049/674, 10 1049/531, 11 1048/673, 12 1050/533, 13 1049/918, 14 1049/673, 15 1050/661, 16 1049/630
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49074044134-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49074044134-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49074044134-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 49074044134-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49074044134-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 49074044134-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 49074044134-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 49074044134-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 49074044134-local-6
  - 7: [e2e:teardown] deleted 21 user(s) owned by process 49074044134-local-7
  - 8: [e2e:teardown] deleted 57 user(s) owned by process 49074044134-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 49074044134-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 49074044134-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 49074044134-local-11
  - 12: [e2e:teardown] deleted 19 user(s) owned by process 49074044134-local-12
  - 13: [e2e:teardown] deleted 15 user(s) owned by process 49074044134-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 49074044134-local-14
  - 15: [e2e:teardown] deleted 65 user(s) owned by process 49074044134-local-15
  - 16: [e2e:teardown] deleted 59 user(s) owned by process 49074044134-local-16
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

## Lane 11
- Step failure:
Step smoke: outcome failure
  
- settings.spec.ts / ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 / mobile-360 — Test timeout of 90000ms exceeded.

## Lane 15
- my-listings-ad.spec.ts / MY LISTINGS — one ad's page (bundle 16 turn 3) / MLA-15 Edit, complete: a second city and a channel apply at once from the Place and Contact steps; typed directions go to review; the pin map opens on the new city (D194, INC-659) / mobile-360 — Error: [e2e:mla] listing reap failed: deadlock detected

## Lane 16
- Step failure:
Step smoke: outcome failure
  
- legal-pages.spec.ts / Legal public pages / LGP-4 /legal/publishing is signed-in only: a visitor goes to sign in with the way back, then the soon state carries the publishing title (D236) / desktop-1280 — Error: expect(page).toHaveTitle(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
