# Local backend proof (non-gating)

- Commit: `2e473fe002abfd8f40dbae11c0c153882c64f337`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46632384768

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 74 | applied 581/581 | 0 | 0 | 0 | 0 | 0 |
| email | 241 | 88 | applied 581/581 | 6 | 0 | 0 | 0 | 6 |
| webkit | 897 | 70 | applied 581/581 | 90 | 0 | 0 | 24 | 114 |
| 1 | 696 | 68 | applied 581/581 | 238 | 0 | 0 | 70 | 308 |
| 2 | 708 | 69 | applied 581/581 | 114 | 0 | 0 | 64 | 178 |
| 3 | 737 | 68 | applied 581/581 | 166 | 0 | 0 | 14 | 180 |
| 4 | 671 | 69 | applied 581/581 | 80 | 0 | 0 | 16 | 96 |
| 5 | 603 | 69 | applied 581/581 | 141 | 0 | 0 | 7 | 148 |
| 6 | 625 | 68 | applied 581/581 | 247 | 0 | 0 | 13 | 260 |
| 7 | 626 | 69 | applied 581/581 | 123 | 0 | 0 | 11 | 134 |
| 8 | 670 | 71 | applied 581/581 | 169 | 0 | 0 | 1 | 170 |
| 9 | 719 | 73 | applied 581/581 | 244 | 0 | 0 | 2 | 246 |
| 10 | 638 | 70 | applied 581/581 | 130 | 0 | 0 | 59 | 189 |
| 11 | 663 | 68 | applied 581/581 | 182 | 0 | 0 | 22 | 204 |
| 12 | 654 | 69 | applied 581/581 | 196 | 0 | 0 | 48 | 244 |
| 13 | 654 | 70 | applied 581/581 | 189 | 0 | 0 | 25 | 214 |
| 14 | 608 | 66 | applied 581/581 | 83 | 0 | 0 | 7 | 90 |
| 15 | 644 | 68 | applied 581/581 | 136 | 0 | 0 | 16 | 152 |
| 16 | 696 | 69 | applied 581/581 | 197 | 0 | 0 | 7 | 204 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2731 | 0 | 0 | 406 | 3137 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 897 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 12, webkit 8, 1 8, 2 8, 3 7, 4 7, 5 7, 6 7, 7 8, 8 8, 9 9, 10 7, 11 7, 12 7, 13 7, 14 7, 15 7, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46624617189 (2026-12-01), docs/tracking/branches/cursor/bundle-c10/lane-weights.json at evidence 878e28c73 (run 46624617189; 0 of 21 files unread); mean 879 s, largest 880 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 880 s; planned/test seconds: 1 880/507, 2 878/521, 3 879/551, 4 878/492, 5 878/433, 6 880/433, 7 878/433, 8 880/478, 9 878/526, 10 878/464, 11 879/484, 12 878/480, 13 878/463, 14 880/455, 15 878/469, 16 879/473
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46632384768-local-webkit
  - 1: [e2e:teardown] deleted 51 user(s) owned by process 46632384768-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 46632384768-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 46632384768-local-5
  - 6: [e2e:teardown] deleted 11 user(s) owned by process 46632384768-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-9
  - 10: [e2e:teardown] deleted 11 user(s) owned by process 46632384768-local-10
  - 11: [e2e:teardown] deleted 9 user(s) owned by process 46632384768-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 46632384768-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 46632384768-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 46632384768-local-15
  - 16: [e2e:teardown] deleted 17 user(s) owned by process 46632384768-local-16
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

## Lane smoke
- Step failure:
Step database-security-lints: outcome failure
  custom_role_holds_reserved ERROR 0
  ::error::custom_role_holds_reserved: no baseline for this name
  function_search_path_mutable WARN 3
  ::warning::function_search_path_mutable 3 is above its baseline 0
  impersonation_reach ERROR 0
  member_role_overreach ERROR 0
  ::error::member_role_overreach: no baseline for this name
  permission_held_not_live ERROR 0
  ::error::permission_held_not_live: no baseline for this name
  rls_disabled_in_public ERROR 0
  security_definer_view ERROR 0
  table_writable_by_client WARN 0
  public surface: 0 unlisted anon functions; 0 stale lines
- No JSON results; smoke skipped

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
