# Local backend proof (non-gating)

- Commit: `43df3cd2c0941d1c56ec94a22f03e46489f8d641`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49124212726

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 520 | 76 | applied 674/674 | 67 | 0 | 0 | 21 | 88 |
| email | 184 | 75 | applied 674/674 | 6 | 0 | 0 | 0 | 6 |
| webkit | 878 | 67 | applied 674/674 | 90 | 0 | 0 | 24 | 114 |
| 1 | 803 | 78 | applied 674/674 | 317 | 0 | 0 | 69 | 386 |
| 2 | 852 | 99 | applied 674/674 | 156 | 0 | 1 | 75 | 232 |
| 3 | 804 | 97 | applied 674/674 | 61 | 0 | 0 | 12 | 73 |
| 4 | 624 | 76 | applied 674/674 | 266 | 0 | 0 | 22 | 288 |
| 5 | 699 | 77 | applied 674/674 | 144 | 0 | 0 | 56 | 200 |
| 6 | 680 | 75 | applied 674/674 | 165 | 0 | 0 | 15 | 180 |
| 7 | 837 | 91 | applied 674/674 | 137 | 0 | 0 | 77 | 214 |
| 8 | 878 | 100 | applied 674/674 | 131 | 0 | 0 | 9 | 140 |
| 9 | 660 | 76 | applied 674/674 | 149 | 0 | 0 | 5 | 154 |
| 10 | 687 | 77 | applied 674/674 | 183 | 0 | 0 | 1 | 184 |
| 11 | 885 | 101 | applied 674/674 | 177 | 0 | 0 | 17 | 194 |
| 12 | 726 | 78 | applied 674/674 | 137 | 0 | 0 | 29 | 166 |
| 13 | 673 | 77 | applied 674/674 | 177 | 0 | 0 | 5 | 182 |
| 14 | 734 | 77 | applied 674/674 | 245 | 0 | 0 | 5 | 250 |
| 15 | 751 | 90 | applied 674/674 | 161 | 0 | 0 | 1 | 162 |
| 16 | 796 | 72 | applied 674/674 | 258 | 0 | 0 | 6 | 264 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3027 | 0 | 1 | 449 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 11 885 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 8, 1 10, 2 14, 3 14, 4 9, 5 9, 6 9, 7 12, 8 14, 9 9, 10 9, 11 14, 12 9, 13 9, 14 9, 15 12, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49097880004 (2026-12-13), docs/tracking/branches/cursor/stage2-b14/lane-weights.json at evidence ec69ff3e9 (run 49097880004; 0 of 44 files unread); mean 1016 s, largest 1016 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1016 s; planned/test seconds: 1 1016/615, 2 1016/632, 3 1015/592, 4 1015/446, 5 1015/527, 6 1016/508, 7 1016/623, 8 1015/660, 9 1016/481, 10 1015/522, 11 1015/656, 12 1015/530, 13 1016/504, 14 1016/554, 15 1015/531, 16 1015/613
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49124212726-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49124212726-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49124212726-local-webkit
  - 1: [e2e:teardown] deleted 121 user(s) owned by process 49124212726-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 49124212726-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 49124212726-local-3
  - 4: [e2e:teardown] deleted 9 user(s) owned by process 49124212726-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 49124212726-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 49124212726-local-6
  - 7: [e2e:teardown] deleted 49 user(s) owned by process 49124212726-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 49124212726-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 49124212726-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 49124212726-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 49124212726-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 49124212726-local-12
  - 13: [e2e:teardown] deleted 9 user(s) owned by process 49124212726-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 49124212726-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 49124212726-local-15
  - 16: [e2e:teardown] deleted 21 user(s) owned by process 49124212726-local-16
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

## Lane 2
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
