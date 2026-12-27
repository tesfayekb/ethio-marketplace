# Local backend proof (non-gating)

- Commit: `c6e7b12b14b1b7065cbd8a7d02092313847152fc`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52025480345

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 579 | 89 | applied 758/758 | 67 | 0 | 0 | 21 | 88 |
| email | 224 | 87 | applied 758/758 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1014 | 89 | applied 758/758 | 74 | 16 | 0 | 24 | 114 |
| 1 | 843 | 86 | applied 758/758 | 217 | 34 | 0 | 75 | 326 |
| 2 | 722 | 87 | applied 758/758 | 97 | 14 | 0 | 9 | 120 |
| 3 | 898 | 103 | applied 758/758 | 172 | 10 | 0 | 64 | 246 |
| 4 | 937 | 112 | applied 758/758 | 109 | 11 | 0 | 34 | 154 |
| 5 | 918 | 102 | applied 758/758 | 171 | 32 | 0 | 39 | 242 |
| 6 | 973 | 117 | applied 758/758 | 137 | 11 | 0 | 16 | 164 |
| 7 | 820 | 89 | applied 758/758 | 178 | 24 | 0 | 4 | 206 |
| 8 | 788 | 89 | applied 758/758 | 161 | 14 | 0 | 5 | 180 |
| 9 | 677 | 71 | applied 758/758 | 134 | 39 | 0 | 39 | 212 |
| 10 | 755 | 89 | applied 758/758 | 157 | 2 | 0 | 19 | 178 |
| 11 | 836 | 103 | applied 758/758 | 209 | 14 | 1 | 2 | 226 |
| 12 | 825 | 89 | applied 758/758 | 297 | 8 | 0 | 5 | 310 |
| 13 | 1006 | 105 | applied 758/758 | 216 | 12 | 0 | 11 | 239 |
| 14 | 729 | 93 | applied 758/758 | 203 | 2 | 0 | 1 | 206 |
| 15 | 1023 | 112 | applied 758/758 | 240 | 0 | 0 | 22 | 262 |
| 16 | 870 | 90 | applied 758/758 | 197 | 23 | 0 | 78 | 298 |
| repeat | 947 | 88 | applied 758/758 | 186 | 18 | 0 | 0 | 204 |
| TOTAL | — | — | — | 3228 | 284 | 1 | 468 | 3981 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 15 1023 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51996494612 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence de2b1fa56 (run 51996494612; 0 of 67 files unread); mean 2.1 s a repeated test, 36.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.9 s; Repeat: each 6 on both projects; 17 tests selected, 17 repeated; budget 1113 s at 2.1 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 11, webkit 12, 1 11, 2 11, 3 15, 4 16, 5 14, 6 17, 7 12, 8 11, 9 9, 10 11, 11 15, 12 12, 13 15, 14 13, 15 16, 16 12, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 165 files, weights from run 51996494612 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence de2b1fa56 (run 51996494612; 0 of 67 files unread); mean 1112 s, largest 1113 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1113 s; planned/test seconds: 1 1112/665, 2 1113/548, 3 1112/669, 4 1112/691, 5 1113/686, 6 1112/740, 7 1112/615, 8 1113/590, 9 1113/507, 10 1113/571, 11 1112/599, 12 1112/621, 13 1113/799, 14 1112/537, 15 1112/788, 16 1113/669
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52025480345-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52025480345-local-email
  - webkit: [e2e:teardown] deleted 6 user(s) owned by process 52025480345-local-webkit
  - 1: [e2e:teardown] deleted 45 user(s) owned by process 52025480345-local-1
  - 2: [e2e:teardown] deleted 57 user(s) owned by process 52025480345-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 52025480345-local-3
  - 4: [e2e:teardown] deleted 83 user(s) owned by process 52025480345-local-4
  - 5: [e2e:teardown] deleted 37 user(s) owned by process 52025480345-local-5
  - 6: [e2e:teardown] deleted 21 user(s) owned by process 52025480345-local-6
  - 7: [e2e:teardown] deleted 73 user(s) owned by process 52025480345-local-7
  - 8: [e2e:teardown] deleted 11 user(s) owned by process 52025480345-local-8
  - 9: [e2e:teardown] deleted 69 user(s) owned by process 52025480345-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 52025480345-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 52025480345-local-11
  - 12: [e2e:teardown] deleted 85 user(s) owned by process 52025480345-local-12
  - 13: [e2e:teardown] deleted 65 user(s) owned by process 52025480345-local-13
  - 14: [e2e:teardown] deleted 35 user(s) owned by process 52025480345-local-14
  - 15: [e2e:teardown] deleted 95 user(s) owned by process 52025480345-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 52025480345-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52025480345-local-repeat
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
RLS on 177 of 177 public tables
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

## Lane webkit
- Step failure:
Step smoke: outcome failure
  
- auth-signout.spec.ts / F1-7d the end of a session / SO-16 a sign-out and a fresh sign-in in one tab, with a second tab open, keep the fresh session (INC-1218) @webkit / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / F1-7d the end of a session / SO-16 a sign-out and a fresh sign-in in one tab, with a second tab open, keep the fresh session (INC-1218) @webkit / webkit-390 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / webkit-390 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 390, light / SCS-1 heading and card read their tokens (390, light) / webkit-390 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 390, dark / SCS-1 heading and card read their tokens (390, dark) / webkit-390 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 834, light / SCS-1 heading and card read their tokens (834, light) / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 834, dark / SCS-1 heading and card read their tokens (834, dark) / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 1440, light / SCS-1 heading and card read their tokens (1440, light) / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 1440, dark / SCS-1 heading and card read their tokens (1440, dark) / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 390, light / STG-1 each tier's card reads its tokens, flag and ribbon (390, light) / webkit-390 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 390, dark / STG-1 each tier's card reads its tokens, flag and ribbon (390, dark) / webkit-390 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 834, light / STG-1 each tier's card reads its tokens, flag and ribbon (834, light) / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 834, dark / STG-1 each tier's card reads its tokens, flag and ribbon (834, dark) / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 1440, light / STG-1 each tier's card reads its tokens, flag and ribbon (1440, light) / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 1440, dark / STG-1 each tier's card reads its tokens, flag and ribbon (1440, dark) / webkit-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- press.spec.ts / The raised press (light) / PSP-1 a press raises each primitive at once and nothing moves (light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The raised press (light) / PSP-1 a press raises each primitive at once and nothing moves (light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The raised press (dark) / PSP-1 a press raises each primitive at once and nothing moves (dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The raised press (dark) / PSP-1 a press raises each primitive at once and nothing moves (dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-2 the chosen item is current before its page lands; the frame waits / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-3 a superseded choice brings the old mark back / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-5 the bottom bar marks the page from any door (D271) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-7 a chosen panel tab is current before its page lands; the old tab is not / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-9 the panel switcher checks the chosen panel before its page lands; the heading waits / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-2 the chosen item is current before its page lands; the frame waits / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-3 a superseded choice brings the old mark back / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-7 a chosen panel tab is current before its page lands; the old tab is not / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The chosen mark moves at once / PS-9 the panel switcher checks the chosen panel before its page lands; the heading waits / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The tap tick (D272) / PS-6 the Settings switch: on by default, kept per device, and it governs the tick / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The tap tick (D272) / PS-8 a browser that cannot vibrate (the iPhone, D277) shows no tick row, and a tap makes no switch / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The tap tick (D272) / PS-6 the Settings switch: on by default, kept per device, and it governs the tick / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- press.spec.ts / The tap tick (D272) / PS-8 a browser that cannot vibrate (the iPhone, D277) shows no tick row, and a tap makes no switch / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / password visibility stays inside the full-width field / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- shell.spec.ts / RM-3 the menu ends above the tappable bottom bar and identity stays inside / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / password visibility stays inside the full-width field / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- shell.spec.ts / mobile chrome / the menu follows the active panel / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / panel-scoped chrome / location row is present on Marketplace and absent on Account / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / panel-scoped chrome / location row is present on Marketplace and absent on Account / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / panel follows the route / /settings shows the Account context, and returning shows categories / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / panel follows the route / admin panel is absent for a normal signed-in user / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / panel header band (U0d) / the desktop rail switcher NAVIGATES to the panel's home (U0e) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / rail scroll regions (U0f) / menu: items scroll, menu fixed, identity pinned / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / rail scroll regions (U0f) / footer never covers the rail's Sign out / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / i18n gate is non-blocking (U4f-2) / TR-18 a regular user is still redirected off /admin before the list resolves / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / i18n gate is non-blocking (U4f-2) / TR-18 a regular user is still redirected off /admin before the list resolves / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / U4h device language star / TR-27 a star set signed-out survives reload, sign-in and sign-out / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / U4h device language star / TR-37 the account carries onto a starless device, and (D239) over a star too / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / U4h device language star / TR-27 a star set signed-out survives reload, sign-in and sign-out / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell.spec.ts / U4h device language star / TR-37 the account carries onto a starless device, and (D239) over a star too / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 2
- Step failure:
Step smoke: outcome failure
  
- admin-audit.spec.ts / U3 audit & security / AS-1 gating: a plain user is refused, a moderator reads the log / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-1 impersonation: super admin opens a read-only session and ends it / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-7 View as seller on a listing's page opens the seller's read-only view; on another page the bar's Open brings it back and End now ends it uf:A6.2 uf:A12.7 / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-2 dual-actor audit: start and end are both recorded / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-3 server refusals: self and a super-admin target / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-5 server refusal: a caller who is not a super admin / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-6 the active-session check runs for staff only, never on a member's page / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / AS-1 gating: a plain user is refused, a moderator reads the log / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-1 impersonation: super admin opens a read-only session and ends it / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-7 View as seller on a listing's page opens the seller's read-only view; on another page the bar's Open brings it back and End now ends it uf:A6.2 uf:A12.7 / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-2 dual-actor audit: start and end are both recorded / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-3 server refusals: self and a super-admin target / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-5 server refusal: a caller who is not a super admin / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-audit.spec.ts / U3 audit & security / IMP-6 the active-session check runs for staff only, never on a member's page / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 3
- Step failure:
Step smoke: outcome failure
  
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-40 an address never reveals: only the visitor's own tap does (D201 §14) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-26 the heart: signed out sign-in return; signed in saves and unsaves with counts; owner sees saves and no heart / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-40 an address never reveals: only the visitor's own tap does (D201 §14) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-countries.spec.ts / L2b countries console / CO-1 gating: a plain user is refused; the roster, its toolbar and the header's transfer group render for an admin / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-countries.spec.ts / L2b countries console / CO-1 gating: a plain user is refused; the roster, its toolbar and the header's transfer group render for an admin / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- legal-pages.spec.ts / Legal public pages / LGP-7 signed out, the acceptance screen sends the visitor to sign in with the way back, and the sign-in lands on its next uf:S5.8 / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- legal-pages.spec.ts / Legal public pages / LGP-7 signed out, the acceptance screen sends the visitor to sign in with the way back, and the sign-in lands on its next uf:S5.8 / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 4
- Step failure:
Step smoke: outcome failure
  
- auth-signin-errors.spec.ts / B-1: wrong password is rejected and no session is created / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signin-errors.spec.ts / B-2: unknown email is rejected and no session is created / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signin-errors.spec.ts / B-3: wrong-password and unknown-email are indistinguishable / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signin-errors.spec.ts / B-4: unconfirmed account cannot sign in / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signin-errors.spec.ts / B-5: one sign-in after a 12h-expired prior session lands with a session / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 390, light / SCS-1 heading and card read their tokens (390, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 390, dark / SCS-1 heading and card read their tokens (390, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 834, light / SCS-1 heading and card read their tokens (834, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 834, dark / SCS-1 heading and card read their tokens (834, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 1440, light / SCS-1 heading and card read their tokens (1440, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-cards.spec.ts / Sage cards at 1440, dark / SCS-1 heading and card read their tokens (1440, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 5
- Step failure:
Step smoke: outcome failure
  
- admin-listings.spec.ts / ADMIN LISTINGS — the console's doors / AL-8 Restore: not by the owner, not without a second factor; a severe removal by a super admin only / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-listings.spec.ts / ADMIN LISTINGS — the console's doors / AL-8 Restore: not by the owner, not without a second factor; a severe removal by a super admin only / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-users.spec.ts / U1 admin users / AU-6 negative: a base user cannot call the status RPC / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-users.spec.ts / U1 admin users / AU-6 negative: a base user cannot call the status RPC / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- post-wizard-session.spec.ts / POSTING WIZARD — the sign-in / PW-194 signed out, a draft's address sends the visitor to sign in with the way back, and the sign-in opens that draft uf:S7.1 / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- post-wizard-session.spec.ts / POSTING WIZARD — the sign-in / PW-195 a sign-in ended in another tab, or by the idle policy, lands the open form on Home with the notice; the draft is kept and its address brings the person back to it uf:S7.16 / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- post-wizard-session.spec.ts / POSTING WIZARD — the sign-in / PW-194 signed out, a draft's address sends the visitor to sign in with the way back, and the sign-in opens that draft uf:S7.1 / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- post-wizard-session.spec.ts / POSTING WIZARD — the sign-in / PW-195 a sign-in ended in another tab, or by the idle policy, lands the open form on Home with the notice; the draft is kept and its address brings the person back to it uf:S7.16 / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 360, light / SGB-1 content bands share Sage; panel header belongs to rail (360, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 360, light / SGB-4 adjacent bands meet with one groove and one last-row drop (360, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 360, light / SGB-5 current tab and crumb share the location raised segment (360, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 360, dark / SGB-1 content bands share Sage; panel header belongs to rail (360, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 360, dark / SGB-4 adjacent bands meet with one groove and one last-row drop (360, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 360, dark / SGB-5 current tab and crumb share the location raised segment (360, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 390, light / SGB-1 content bands share Sage; panel header belongs to rail (390, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 390, light / SGB-4 adjacent bands meet with one groove and one last-row drop (390, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 390, light / SGB-5 current tab and crumb share the location raised segment (390, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 390, dark / SGB-1 content bands share Sage; panel header belongs to rail (390, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 390, dark / SGB-4 adjacent bands meet with one groove and one last-row drop (390, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 390, dark / SGB-5 current tab and crumb share the location raised segment (390, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 834, light / SGB-1 content bands share Sage; panel header belongs to rail (834, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 834, light / SGB-4 adjacent bands meet with one groove and one last-row drop (834, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 834, light / SGB-5 current tab and crumb share the location raised segment (834, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 834, dark / SGB-1 content bands share Sage; panel header belongs to rail (834, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 834, dark / SGB-4 adjacent bands meet with one groove and one last-row drop (834, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 834, dark / SGB-5 current tab and crumb share the location raised segment (834, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 1440, light / SGB-1 content bands share Sage; panel header belongs to rail (1440, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 1440, light / SGB-4 adjacent bands meet with one groove and one last-row drop (1440, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 1440, light / SGB-5 current tab and crumb share the location raised segment (1440, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 1440, dark / SGB-1 content bands share Sage; panel header belongs to rail (1440, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 1440, dark / SGB-4 adjacent bands meet with one groove and one last-row drop (1440, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-bands.spec.ts / Sage bands at 1440, dark / SGB-5 current tab and crumb share the location raised segment (1440, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 6
- Step failure:
Step smoke: outcome failure
  
- admin-attributes-library.spec.ts / C3 attributes console / AT-1 gating: a plain user is refused; the library renders for an admin / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-attributes-library.spec.ts / C3 attributes console / AT-16 a user without attributes:view gets 403 and sees no export control / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-attributes-library.spec.ts / C3 attributes console / AT-1 gating: a plain user is refused; the library renders for an admin / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-attributes-library.spec.ts / C3 attributes console / AT-16 a user without attributes:view gets 403 and sees no export control / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- settings.spec.ts / S-2: settings renders all three sections and offers no Link Google and no Unlink / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- settings.spec.ts / S-3 (U-4): wrong current password is rejected; correct one rotates the password / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- settings.spec.ts / S-4: the password renders as its own method and cannot be removed alone / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- settings.spec.ts / ACS-E1: a password change with a wrong current password is refused and the old password still signs in / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- settings.spec.ts / account mail (needs the temporary backend's mail sink) / ACS-E4: a password change sends the password-changed notice to the account's address, with the subject the repository holds / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- settings.spec.ts / account mail (needs the temporary backend's mail sink) / ACS-E6: a new password equal to the current one is refused in the words for it (INC-1274) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- submenu.spec.ts / D240 the admin, account and seller menus' side panels / SMN-E12 the seller's Settings row opens the Seller Centre's own settings; no member menu has a group / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 7
- Step failure:
Step smoke: outcome failure
  
- admin-categories-console.spec.ts / C2 categories console / CT-1 gating: a plain user is refused; the section renders for an admin / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-categories-console.spec.ts / C2 categories console / CT-7 step-up: the server refuses the write until AAL2 is proven / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-categories-console.spec.ts / C2 categories console / CT-7b browse paths: an unproven factor cannot move a pointer / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-categories-console.spec.ts / C2 categories console / CT-1 gating: a plain user is refused; the section renders for an admin / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-categories-console.spec.ts / C2 categories console / CT-7 step-up: the server refuses the write until AAL2 is proven / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-categories-console.spec.ts / C2 categories console / CT-7b browse paths: an unproven factor cannot move a pointer / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-3 no factor: the staff screen explains the setup and the RPC is never called / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-4 server: permission first, then step-up — the RPC refuses regardless of UI / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-5 unenroll requires a fresh verification / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-3 no factor: the staff screen explains the setup and the RPC is never called / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-4 server: permission first, then step-up — the RPC refuses regardless of UI / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f step-up authentication / MF-5 unenroll requires a fresh verification / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f-4 step-up freshness / MF-6 unenrolling the only factor drops the stepped-up state / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / U1f-4 step-up freshness / MF-6 unenrolling the only factor drops the stepped-up state / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / FIX-SCAN-1 step-up abort / MF-7c a no-factor identity meets the setup, and nothing is written / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / FIX-SCAN-1 step-up abort / MF-7c a no-factor identity meets the setup, and nothing is written / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / INC-1234 one step-up, one prompt / MF-9 one code covers a category's creation and its picture step / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / INC-1234 one step-up, one prompt / MF-9 one code covers a category's creation and its picture step / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / INC-1147 a two-factor setup that survives a reload / MF-10 a reload mid-setup offers the setup back, and Start again begins a new one that confirms / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / INC-1147 a two-factor setup that survives a reload / MF-11 a setup that a newer start replaced says so, and the newer one still confirms / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / INC-1147 a two-factor setup that survives a reload / MF-10 a reload mid-setup offers the setup back, and Start again begins a new one that confirms / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- mfa-stepup.spec.ts / INC-1147 a two-factor setup that survives a reload / MF-11 a setup that a newer start replaced says so, and the newer one still confirms / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 8
- Step failure:
Step smoke: outcome failure
  
- admin-translations-console.spec.ts / U4b translations console / TR-1 gating: a permissionless user is refused; a super admin sees the roster / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-translations-console.spec.ts / U4b translations console / TR-7b sync after a step-up prompt still reports its counts / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-translations-console.spec.ts / U4b translations console / TR-1 gating: a permissionless user is refused; a super admin sees the roster / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-translations-console.spec.ts / U4b translations console / TR-7b sync after a step-up prompt still reports its counts / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E1 device am, account en: signing in switches to en; the cookie and an open tab follow / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E2 an account with no language takes the device's / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E4 an unpublished account language is ignored and kept / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E5 sign-out keeps the current language / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E6 impersonation leaves the staff member's own language as it was, at start and at end / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E1 device am, account en: signing in switches to en; the cookie and an open tab follow / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E2 an account with no language takes the device's / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E4 an unpublished account language is ignored and kept / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E5 sign-out keeps the current language / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E6 impersonation leaves the staff member's own language as it was, at start and at end / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 9
- Step failure:
Step smoke: outcome failure
  
- admin-shell.spec.ts / Admin shell (U0) / A-8 regular user: /admin still redirects home / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-shell.spec.ts / Admin shell (U0) / A-8 regular user: /admin still redirects home / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0j sign-out hard reset / SO-2 settings: confirmed sign-out empties the gated surface / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0j sign-out hard reset / SO-2 settings: confirmed sign-out empties the gated surface / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-1 idle: the warning appears, then the session is hard-reset / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-9 the notice after an idle sign-out says why, and Dismiss takes it away uf:S6d.2 / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-2 stay signed in extends past the original deadline / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-3 absolute: continuous activity does not save the session / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-6 stale stamps from a previous session never sign the new one out / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-7 reload of a live session keeps its clocks (no silent extension) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-8 the session notice on a phone is docked on the bottom bar, the Post disc over it / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-1 idle: the warning appears, then the session is hard-reset / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-9 the notice after an idle sign-out says why, and Dismiss takes it away uf:S6d.2 / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-2 stay signed in extends past the original deadline / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-3 absolute: continuous activity does not save the session / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-6 stale stamps from a previous session never sign the new one out / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / U0k session policy / SP-7 reload of a live session keeps its clocks (no silent extension) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / D189 deactivated session / SO-9 a deactivated account's password sign-in never shows the signed-in screen (INC-661) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / D189 deactivated session / SO-10 a signed-in tab's reload never shows the Sign in link before the account menu (INC-667) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / D189 deactivated session / SO-9 a deactivated account's password sign-in never shows the signed-in screen (INC-661) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / D189 deactivated session / SO-10 a signed-in tab's reload never shows the Sign in link before the account menu (INC-667) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / F1-7d the end of a session / SO-14 a refresh the server refuses ends the session once: the notice offers sign-in, nothing says it could not be loaded, and the sign-in after it sticks (INC-1218) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / F1-7d the end of a session / SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / F1-7d the end of a session / SO-16 a sign-out and a fresh sign-in in one tab, with a second tab open, keep the fresh session (INC-1218) @webkit / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / F1-7d the end of a session / SO-14 a refresh the server refuses ends the session once: the notice offers sign-in, nothing says it could not be loaded, and the sign-in after it sticks (INC-1218) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / F1-7d the end of a session / SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-signout.spec.ts / F1-7d the end of a session / SO-16 a sign-out and a fresh sign-in in one tab, with a second tab open, keep the fresh session (INC-1218) @webkit / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 390, light / STG-1 each tier's card reads its tokens, flag and ribbon (390, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 390, light / STG-2 the tier word and every ribbon word meet 4.5 : 1 where they are read (390, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 390, dark / STG-1 each tier's card reads its tokens, flag and ribbon (390, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 390, dark / STG-2 the tier word and every ribbon word meet 4.5 : 1 where they are read (390, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 834, light / STG-1 each tier's card reads its tokens, flag and ribbon (834, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 834, light / STG-2 the tier word and every ribbon word meet 4.5 : 1 where they are read (834, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 834, dark / STG-1 each tier's card reads its tokens, flag and ribbon (834, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 834, dark / STG-2 the tier word and every ribbon word meet 4.5 : 1 where they are read (834, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 1440, light / STG-1 each tier's card reads its tokens, flag and ribbon (1440, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 1440, light / STG-2 the tier word and every ribbon word meet 4.5 : 1 where they are read (1440, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 1440, dark / STG-1 each tier's card reads its tokens, flag and ribbon (1440, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-tiers.spec.ts / Sage tiers at 1440, dark / STG-2 the tier word and every ribbon word meet 4.5 : 1 where they are read (1440, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 10
- Step failure:
Step smoke: outcome failure
  
- admin-roles.spec.ts / U2 roles console / RP-6 revocation path: unenrolling the factor refuses the next change / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-roles.spec.ts / U2 roles console / RP-6 revocation path: unenrolling the factor refuses the next change / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 11
- Step failure:
Step smoke: outcome failure
  
- admin-locations.spec.ts / L2a locations console / LT-1 gating: a plain user is refused; the roster, its toolbar and the header's actions render for an admin / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-locations.spec.ts / L2a locations console / LT-6 step-up: an unproven factor cannot move a row; once proven the move carries the descendants / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-locations.spec.ts / L2a locations console / LT-1 gating: a plain user is refused; the roster, its toolbar and the header's actions render for an admin / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-locations.spec.ts / L2a locations console / LT-6 step-up: an unproven factor cannot move a row; once proven the move carries the descendants / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-monetisation.spec.ts / P-1b Admin › Monetisation / MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow / mobile-360 — Test timeout of 60000ms exceeded.
- import-security.spec.ts / IMPORT-GATE attributes / @private-identity IG-3 attributes: a changed file cannot be committed and previews are rate limited / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE attributes / @private-identity IG-3 attributes: a changed file cannot be committed and previews are rate limited / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE categories / @private-identity IG-3 categories: a changed file cannot be committed and previews are rate limited / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE categories / @private-identity IG-3 categories: a changed file cannot be committed and previews are rate limited / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE translations / @private-identity IG-3 translations: a changed file cannot be committed and previews are rate limited / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE translations / @private-identity IG-3 translations: a changed file cannot be committed and previews are rate limited / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE locations-countries / @private-identity IG-3 locations-countries: a changed file cannot be committed and previews are rate limited / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE locations-countries / @private-identity IG-3 locations-countries: a changed file cannot be committed and previews are rate limited / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE locations-locations / @private-identity IG-3 locations-locations: a changed file cannot be committed and previews are rate limited / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- import-security.spec.ts / IMPORT-GATE locations-locations / @private-identity IG-3 locations-locations: a changed file cannot be committed and previews are rate limited / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 12
- Step failure:
Step smoke: outcome failure
  
- admin-categories-lifecycle.spec.ts / CAT-IE categories import/export / CT-23 an importer without step-up is refused at the preview and writes nothing / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-categories-lifecycle.spec.ts / CAT-IE categories import/export / CT-23 an importer without step-up is refused at the preview and writes nothing / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- legal-accept.spec.ts / Legal acceptance / LAC-5 a sign-in through the form with an acceptance owed lands on the screen first, no page between (INC-823) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- legal-accept.spec.ts / Legal acceptance / LAC-6 with nothing owed the same sign-in lands on the return path directly / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- legal-accept.spec.ts / Legal acceptance / LAC-5 a sign-in through the form with an acceptance owed lands on the screen first, no page between (INC-823) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- legal-accept.spec.ts / Legal acceptance / LAC-6 with nothing owed the same sign-in lands on the return path directly / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- post-wizard-category.spec.ts / POSTING WIZARD / PW-182 D119: the sign-in return keeps the invite's category and place, through the password door and the callback (INC-530) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- post-wizard-category.spec.ts / POSTING WIZARD / PW-182 D119: the sign-in return keeps the invite's category and place, through the password door and the callback (INC-530) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 13
- Step failure:
Step smoke: outcome failure
  
- auth-callback.spec.ts / C-3: an already-confirmed user gets the honest already-confirmed surface / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-reset.spec.ts / R-3: a recovery link sets a new password, and the old one stops working / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- auth-reset.spec.ts / R-10: a recovery link's new password equal to the current one is refused in the reset page's words uf:S17.7 / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- feed-screens.spec.ts / FEED SCREENS / FS-19 a sign-in ended in another tab lands the listings page on Home with the notice; the listings page's Sign in brings the person back to it; an idle sign-out lands on Home too uf:S1.21 / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- feed-screens.spec.ts / FEED SCREENS / FS-19 a sign-in ended in another tab lands the listings page on Home with the notice; the listings page's Sign in brings the person back to it; an idle sign-out lands on Home too uf:S1.21 / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-6 while words are typed the box lists the categories and the ads that match; a row opens its category or its ad, the last row and the Search button search, and Escape puts the list away uf:S1.52 uf:S1.53 / desktop-1280 — Test timeout of 60000ms exceeded.
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- staff-gate.spec.ts / STAFF — the gate in front of every staff screen / STAFF-E1 a staff account with no verified factor meets the setup and no staff screen / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- staff-gate.spec.ts / STAFF — the gate in front of every staff screen / STAFF-E2 a staff account whose session has not used its factor is asked for its code before any staff screen draws / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- staff-gate.spec.ts / STAFF — the gate in front of every staff screen / STAFF-E1 a staff account with no verified factor meets the setup and no staff screen / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- staff-gate.spec.ts / STAFF — the gate in front of every staff screen / STAFF-E2 a staff account whose session has not used its factor is asked for its code before any staff screen draws / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 14
- Step failure:
Step smoke: outcome failure
  
- rbac.spec.ts / RBAC client seam / R-7 regular user: no Admin tab, and /admin redirects home / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- rbac.spec.ts / RBAC client seam / R-7 regular user: no Admin tab, and /admin redirects home / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane 16
- Step failure:
Step smoke: outcome failure
  
- admin-screening.spec.ts / ADMIN SCREENING / SC-4 a person with no role cannot decide / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-screening.spec.ts / ADMIN SCREENING / SC-16 a reviewer without a fresh second factor cannot decide / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-screening.spec.ts / ADMIN SCREENING / SC-8 a person who is not a reviewer reads nothing and reveals nothing, and no row is written / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-screening.spec.ts / ADMIN SCREENING / SC-4 a person with no role cannot decide / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-screening.spec.ts / ADMIN SCREENING / SC-16 a reviewer without a fresh second factor cannot decide / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- admin-screening.spec.ts / ADMIN SCREENING / SC-8 a person who is not a reviewer reads nothing and reveals nothing, and no row is written / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 360, light / CL-E3 the account list and the panel switch (360, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 360, light / CL-E10 the account menu's parts equal the other lists' (360, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 360, light / CL-E9 the facade menus stay in sight (360, light) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 360, dark / CL-E3 the account list and the panel switch (360, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 360, dark / CL-E10 the account menu's parts equal the other lists' (360, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 360, dark / CL-E9 the facade menus stay in sight (360, dark) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 1440, light / CL-E3 the account list and the panel switch (1440, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 1440, light / CL-E10 the account menu's parts equal the other lists' (1440, light) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 1440, dark / CL-E3 the account list and the panel switch (1440, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- choice-lists.spec.ts / choice lists at 1440, dark / CL-E10 the account menu's parts equal the other lists' (1440, dark) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- one-line-slots.spec.ts / OLS-2 a signed-in bar shows the short seller label whole / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-ad-page.spec.ts / The tier on every view of an ad (turn T1) / SAP-3 the seller's own page, the edit's Review preview and Screening's preview carry the tier look / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- sage-ad-page.spec.ts / The tier on every view of an ad (turn T1) / SAP-3 the seller's own page, the edit's Review preview and Screening's preview carry the tier look / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell-bands.spec.ts / D258 band rows, fine pointer / BND-E1 every band row is 40 px and the menu starts on its boundary (signed in) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- shell-bands.spec.ts / D258 band rows, coarse pointer / BND-E1 every band row is 44 px and the menu starts on its boundary (signed in) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- supabase-door.spec.ts / THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) / SBE-4 signed out, the client's download fails: the sign-in form says so and its button works again (INC-915) / mobile-360 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:
- supabase-door.spec.ts / THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) / SBE-4 signed out, the client's download fails: the sign-in form says so and its button works again (INC-915) / desktop-1280 — Error: locator.click: Error: strict mode violation: locator('form button[type="submit"]') resolved to 2 elements:

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-6 while words are typed the box lists the categories and the ads that match; a row opens its category or its ad, the last row and the Search button search, and Escape puts the list away uf:S1.52 uf:S1.53 / desktop-1280 — Test timeout of 60000ms exceeded.
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-6 while words are typed the box lists the categories and the ads that match; a row opens its category or its ad, the last row and the Search button search, and Escape puts the list away uf:S1.52 uf:S1.53 / desktop-1280 — Test timeout of 60000ms exceeded.
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-6 while words are typed the box lists the categories and the ads that match; a row opens its category or its ad, the last row and the Search button search, and Escape puts the list away uf:S1.52 uf:S1.53 / desktop-1280 — Test timeout of 60000ms exceeded.
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-6 while words are typed the box lists the categories and the ads that match; a row opens its category or its ad, the last row and the Search button search, and Escape puts the list away uf:S1.52 uf:S1.53 / desktop-1280 — Test timeout of 60000ms exceeded.
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-6 while words are typed the box lists the categories and the ads that match; a row opens its category or its ad, the last row and the Search button search, and Escape puts the list away uf:S1.52 uf:S1.53 / desktop-1280 — Test timeout of 60000ms exceeded.
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- search.spec.ts / SEARCH ROUTE / SRW-6 while words are typed the box lists the categories and the ads that match; a row opens its category or its ad, the last row and the Search button search, and Escape puts the list away uf:S1.52 uf:S1.53 / desktop-1280 — Test timeout of 60000ms exceeded.
- search.spec.ts / SEARCH ROUTE / SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48 / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
