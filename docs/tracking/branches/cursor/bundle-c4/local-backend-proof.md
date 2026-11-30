# Local backend proof (non-gating)

- Commit: `beafba27b8886bd9afbd15f57d9660767dee12dd`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46412395343

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 72 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| email | 206 | 70 | applied 579/579 | 1 | 1 | 0 | 4 | 6 |
| webkit | not run | 72 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 1 | 1078 | 92 | applied 579/579 | 36 | 31 | 0 | 13 | 80 |
| 2 | not run | 70 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 71 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 4 | 1451 | 61 | applied 579/579 | 58 | 50 | 0 | 54 | 162 |
| 5 | not run | 60 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 73 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 69 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 75 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 81 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 72 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 89 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 70 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 69 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 90 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 73 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 69 | applied 579/579 | 0 | 0 | 0 | 0 | 0 |
| repeat | 1271 | 69 | applied 579/579 | 14 | 37 | 0 | 77 | 128 |
| TOTAL | — | — | — | 109 | 119 | 0 | 148 | 376 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 4 1451 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46398393024 (2026-11-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence 21fa33ae6 (run 46398393024; 0 of 14 files unread); mean 12.3 s a repeated test, 406.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.7 s; Repeat: each 2 on both projects; 33 tests selected, 33 repeated; budget 958 s at 12.3 s a test; directly changed: 5 of 5 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 1 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass; Not repeated (time cap): the serial pass's @global-state tests (DEC-415)
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 8, 1 12, 2 8, 3 8, 4 6, 5 6, 6 9, 7 8, 8 9, 9 10, 10 9, 11 12, 12 7, 13 8, 14 12, 15 9, 16 7, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46398393024 (2026-11-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence 21fa33ae6 (run 46398393024; 0 of 14 files unread); mean 956 s, largest 958 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 958 s; planned/test seconds: 1 957/868, 2 956/not run, 3 956/not run, 4 957/1289, 5 956/not run, 6 956/not run, 7 956/not run, 8 957/not run, 9 957/not run, 10 956/not run, 11 957/not run, 12 956/not run, 13 957/not run, 14 958/not run, 15 956/not run, 16 956/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 4 user(s) owned by process 46412395343-local-email
  - webkit: not found
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46412395343-local-1
  - 2: not found
  - 3: not found
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46412395343-local-4
  - 5: not found
  - 6: not found
  - 7: not found
  - 8: not found
  - 9: not found
  - 10: not found
  - 11: not found
  - 12: not found
  - 13: not found
  - 14: not found
  - 15: not found
  - 16: not found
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
Shaped apply (INC-1399): 2 pass(es); 1 file(s) of this change apply last
planted (INC-1399): 3 published global versions, 3 switches set
Restored (cron.launch_active_jobs, autovacuum, scheduler sessions): on on 1
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane smoke
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane email
- Step failure:
Step smoke: outcome failure
  
- auth-signup.spec.ts / A: sign-up + resend (needs a recipient-agnostic mail sink) / SU-3 a document published after the form's tick and before the first sign-in meets the acceptance before any page / email-serial — Error: expect(received).toBe(expected) // Object.is equality

## Lane webkit
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- admin-errors.spec.ts / ERB — the staff Errors pages (INC-1331) / ERB-1 a staff member sees the seeded group, a 1-day window leaves out a three-day-old report, the group opens, and Back keeps the window and kind / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-errors.spec.ts / ERB — the staff Errors pages (INC-1331) / ERB-2 signed out, and a staff member without errors:view, are shown no report / mobile-360 — Error: expect(page).toHaveURL(expected) failed
- admin-errors.spec.ts / ERB — the staff Errors pages (INC-1331) / ERB-1 a staff member sees the seeded group, a 1-day window leaves out a three-day-old report, the group opens, and Back keeps the window and kind / desktop-1280 — Error: expect(locator).toBeVisible() failed
- admin-errors.spec.ts / ERB — the staff Errors pages (INC-1331) / ERB-2 signed out, and a staff member without errors:view, are shown no report / desktop-1280 — Error: expect(page).toHaveURL(expected) failed
- auth-callback.spec.ts / C-3: an already-confirmed user gets the honest already-confirmed surface / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- dialogs.spec.ts / the full-screen surfaces on the one primitive (turn S6-4) / DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected / mobile-360 — Error: Timeout 30000ms exceeded while waiting on the predicate
- dialogs.spec.ts / the full-screen surfaces on the one primitive (turn S6-4) / DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected / desktop-1280 — Error: Timeout 30000ms exceeded while waiting on the predicate
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-70 /admin/ as staff: loads clean and says every failed read / mobile-360 — Error: /admin/ rpc admin_jobs_health (network): the read failed and the screen said nothing (no failure notice)
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-71 /admin/listings as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:66 stale allowance: read /admin/listings rest listing_packages GET
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:67 stale allowance: read /admin/listings/$listingId rest listing_packages GET
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-73 /admin/listings/$listingId/edit as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:70 stale allowance: read /admin/listings/$listingId/edit rpc get_posting_schema
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:74 stale allowance: read /admin/legal/$versionId rest countries GET
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-76 /admin/legal/edit as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:88 stale allowance: read /admin/legal/edit rest countries GET
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-77 /admin/translations as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:77 stale allowance: read /admin/translations rest countries GET
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:79 stale allowance: read /admin/translations/$lang rpc admin_entity_translation_stats
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-1 the row menu's Promote: while paid levels are off a level is set free; the row shows its end; the ad page's sheet names it current with its end / mobile-360 — Error: expect(locator).toBeVisible() failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-2 a level set meanwhile: the sheet's choice is refused by name — sameLevel with its end, lowerLevel — and nothing is written / mobile-360 — Error: expect(locator).toHaveText(expected) failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-5 the Reach section: the included reach (not self-serve) named current on a fresh ad; sameReach and lowerReach refused by name with nothing written; a wider reach set free; then nothing wider / mobile-360 — Error: expect(locator).toHaveText(expected) failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-3 staff Days: seven days on the ad page set source staff and an end; blank on the roster is open-ended; days on the baseline are refused at the field and nothing is sent / mobile-360 — Error: expect(locator).toBeVisible() failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-4 the staff ad page's level line: the level, its source and its end — staff with an end, staff open-ended, the launch offer, the baseline alone / mobile-360 — Error: expect(locator).toHaveText(expected) failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-1 the row menu's Promote: while paid levels are off a level is set free; the row shows its end; the ad page's sheet names it current with its end / desktop-1280 — Error: expect(locator).toBeVisible() failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-2 a level set meanwhile: the sheet's choice is refused by name — sameLevel with its end, lowerLevel — and nothing is written / desktop-1280 — Error: expect(locator).toHaveText(expected) failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-5 the Reach section: the included reach (not self-serve) named current on a fresh ad; sameReach and lowerReach refused by name with nothing written; a wider reach set free; then nothing wider / desktop-1280 — Error: expect(locator).toHaveText(expected) failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-3 staff Days: seven days on the ad page set source staff and an end; blank on the roster is open-ended; days on the baseline are refused at the field and nothing is sent / desktop-1280 — Error: expect(locator).toBeVisible() failed
- my-listings-promote.spec.ts / MY LISTINGS — Promote: the level sheet and the staff Days field (P-2 (b)) / LVP-4 the staff ad page's level line: the level, its source and its end — staff with an end, staff open-ended, the launch offer, the baseline alone / desktop-1280 — Error: expect(locator).toHaveText(expected) failed
- overlays.spec.ts / OVERLAYS — their code after the first paint (DEC-259) / DLG-E4+OVE-4 a staff page's first download carries no Radix popover or dialog code (the overlay chunk); the first press on Filters opens its panel on the same button / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- overlays.spec.ts / OVERLAYS — their code after the first paint (DEC-259) / DLG-E4+OVE-4 a staff page's first download carries no Radix popover or dialog code (the overlay chunk); the first press on Filters opens its panel on the same button / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- staff-gate.spec.ts / STAFF — the gate in front of every staff screen / STAFF-E1 a staff account with no verified factor meets the setup and no staff screen / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- staff-gate.spec.ts / STAFF — the gate in front of every staff screen / STAFF-E2 a staff account whose session has not used its factor is asked for its code before any staff screen draws / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- staff-gate.spec.ts / STAFF — the gate in front of every staff screen / STAFF-E1 a staff account with no verified factor meets the setup and no staff screen / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- staff-gate.spec.ts / STAFF — the gate in front of every staff screen / STAFF-E2 a staff account whose session has not used its factor is asked for its code before any staff screen draws / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.

## Lane 2
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 3
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 4
- Step failure:
Step smoke: outcome failure
  
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-4 the page Admin › Services › AI lists the seven features, and photo screening's switch says what off does / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4 / mobile-360 — Test timeout of 60000ms exceeded.
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-5 the spend by day: the last 30 days of the seven features, newest first; the page shows it under the table / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-4 the page Admin › Services › AI lists the seven features, and photo screening's switch says what off does / desktop-1280 — Error: expect(locator).toBeVisible() failed
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4 / desktop-1280 — Test timeout of 60000ms exceeded.
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-5 the spend by day: the last 30 days of the seven features, newest first; the page shows it under the table / desktop-1280 — Error: expect(locator).toBeVisible() failed
- admin-shell.spec.ts / Admin shell (U0) / A-6 admin fixture: gated section nav, section page + breadcrumb, deep link / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- admin-shell.spec.ts / Admin shell (U0) / A-7 moderator fixture: two sections (All listings, audit), other deep links refused, admin tab still visible / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-shell.spec.ts / Admin shell (U0) / A-4 admin TAB from marketplace navigates to /admin (INC-071) / mobile-360 — Error: expect(page).toHaveURL(expected) failed
- admin-shell.spec.ts / Admin shell (U0) / A-8 regular user: /admin still redirects home / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- admin-shell.spec.ts / Admin shell (U0) / A-5 the Categories group carries its sub-items, expands on a sub-route and gates each one / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-shell.spec.ts / Admin shell (U0) / IN-1 sub-items indent when open and share one folded icon column / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-shell.spec.ts / Admin shell (U0) / A-6 admin fixture: gated section nav, section page + breadcrumb, deep link / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- admin-shell.spec.ts / Admin shell (U0) / A-7 moderator fixture: two sections (All listings, audit), other deep links refused, admin tab still visible / desktop-1280 — Error: expect(locator).toBeVisible() failed
- admin-shell.spec.ts / Admin shell (U0) / A-4 admin TAB from marketplace navigates to /admin (INC-071) / desktop-1280 — Error: expect(page).toHaveURL(expected) failed
- admin-shell.spec.ts / Admin shell (U0) / A-8 regular user: /admin still redirects home / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- admin-shell.spec.ts / Admin shell (U0) / A-5 the Categories group carries its sub-items, expands on a sub-route and gates each one / desktop-1280 — Error: expect(locator).toBeVisible() failed
- admin-shell.spec.ts / Admin shell (U0) / IN-1 sub-items indent when open and share one folded icon column / desktop-1280 — Error: expect(locator).toBeVisible() failed
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-50 /admin/categories as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:65 stale allowance: read /admin/categories rest countries GET
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-51 /admin/attributes as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:63 stale allowance: read /admin/attributes rpc admin_list_categories
- failure-crawl-member-public.spec.ts / FAILURE CRAWL — public pages, signed in (DEC-459 c) / FCR-20 / as member: loads clean and says every failed read / mobile-360 — Error: expect(received).not.toBe(expected) // Object.is equality
- failure-crawl-member-public.spec.ts / FAILURE CRAWL — public pages, signed in (DEC-459 c) / FCR-21 /$name as member: loads clean and says every failed read / mobile-360 — Error: expect(received).not.toBe(expected) // Object.is equality
- failure-crawl-member-public.spec.ts / FAILURE CRAWL — public pages, signed in (DEC-459 c) / FCR-22 /c/$slug as member: loads clean and says every failed read / mobile-360 — Error: expect(received).not.toBe(expected) // Object.is equality
- failure-crawl-member-public.spec.ts / FAILURE CRAWL — public pages, signed in (DEC-459 c) / FCR-23 /l/$slug as member: loads clean and says every failed read / mobile-360 — Error: expect(received).not.toBe(expected) // Object.is equality
- sage-bands.spec.ts / Sage bands at 360, light / SGB-1 content bands share Sage; panel header belongs to rail (360, light) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 360, light / SGB-4 adjacent bands meet with one groove and one last-row drop (360, light) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 360, light / SGB-5 current tab and crumb share the location raised segment (360, light) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 360, dark / SGB-1 content bands share Sage; panel header belongs to rail (360, dark) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 360, dark / SGB-4 adjacent bands meet with one groove and one last-row drop (360, dark) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 360, dark / SGB-5 current tab and crumb share the location raised segment (360, dark) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 390, light / SGB-1 content bands share Sage; panel header belongs to rail (390, light) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 390, light / SGB-4 adjacent bands meet with one groove and one last-row drop (390, light) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 390, light / SGB-5 current tab and crumb share the location raised segment (390, light) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 390, dark / SGB-1 content bands share Sage; panel header belongs to rail (390, dark) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 390, dark / SGB-4 adjacent bands meet with one groove and one last-row drop (390, dark) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 390, dark / SGB-5 current tab and crumb share the location raised segment (390, dark) / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 834, light / SGB-1 content bands share Sage; panel header belongs to rail (834, light) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 834, light / SGB-4 adjacent bands meet with one groove and one last-row drop (834, light) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 834, light / SGB-5 current tab and crumb share the location raised segment (834, light) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 834, dark / SGB-1 content bands share Sage; panel header belongs to rail (834, dark) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 834, dark / SGB-4 adjacent bands meet with one groove and one last-row drop (834, dark) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 834, dark / SGB-5 current tab and crumb share the location raised segment (834, dark) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 1440, light / SGB-1 content bands share Sage; panel header belongs to rail (1440, light) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 1440, light / SGB-4 adjacent bands meet with one groove and one last-row drop (1440, light) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 1440, light / SGB-5 current tab and crumb share the location raised segment (1440, light) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 1440, dark / SGB-1 content bands share Sage; panel header belongs to rail (1440, dark) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 1440, dark / SGB-4 adjacent bands meet with one groove and one last-row drop (1440, dark) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- sage-bands.spec.ts / Sage bands at 1440, dark / SGB-5 current tab and crumb share the location raised segment (1440, dark) / desktop-1280 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- supabase-door.spec.ts / THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) / SBE-3 signed in: a listings page draws each card once and keeps the server's (DEC-266, INC-913) / mobile-360 — Error: the browser kept the card the server drew
- supabase-door.spec.ts / THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) / SBE-3 signed in: a listings page draws each card once and keeps the server's (DEC-266, INC-913) / desktop-1280 — Error: expect(locator).toBeAttached() failed

## Lane 5
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 6
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 7
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 8
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 9
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 10
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 11
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 12
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 13
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 14
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 15
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 16
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-4 the page Admin › Services › AI lists the seven features, and photo screening's switch says what off does / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4 / mobile-360 — Test timeout of 60000ms exceeded.
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-5 the spend by day: the last 30 days of the seven features, newest first; the page shows it under the table / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-4 the page Admin › Services › AI lists the seven features, and photo screening's switch says what off does / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4 / mobile-360 — Test timeout of 60000ms exceeded.
- admin-services.spec.ts / ADMIN › SERVICES — the AI switches and meter (D158) / SV-5 the spend by day: the last 30 days of the seven features, newest first; the page shows it under the table / mobile-360 — Error: expect(locator).toBeVisible() failed
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E1 device am, account en: signing in switches to en; the cookie and an open tab follow / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E2 an account with no language takes the device's / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E4 an unpublished account language is ignored and kept / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E5 sign-out keeps the current language / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E6 impersonation leaves the staff member's own language as it was, at start and at end / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E1 device am, account en: signing in switches to en; the cookie and an open tab follow / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E2 an account with no language takes the device's / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E4 an unpublished account language is ignored and kept / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E5 sign-out keeps the current language / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- i18n-sign-in-language.spec.ts / D239 — the account's language at sign-in / D239-E6 impersonation leaves the staff member's own language as it was, at start and at end / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-2 gate: wrong code refused, correct code lets the action through / mobile-360 — Test timeout of 60000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-3 no factor: the staff screen explains the setup and the RPC is never called / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-8 the gate's dialog is not in the page's first download; the first step-up fetches it and draws it on the top layer / mobile-360 — Test timeout of 60000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-4 server: permission first, then step-up — the RPC refuses regardless of UI / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-5 unenroll requires a fresh verification / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-2 gate: wrong code refused, correct code lets the action through / mobile-360 — Test timeout of 60000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-3 no factor: the staff screen explains the setup and the RPC is never called / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-8 the gate's dialog is not in the page's first download; the first step-up fetches it and draws it on the top layer / mobile-360 — Test timeout of 60000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-4 server: permission first, then step-up — the RPC refuses regardless of UI / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f step-up authentication / MF-5 unenroll requires a fresh verification / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f-4 step-up freshness / MF-6 unenrolling the only factor drops the stepped-up state / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / U1f-4 step-up freshness / MF-7 a verification older than the window re-prompts / mobile-360 — Test timeout of 60000ms exceeded.
- mfa-stepup.spec.ts / U1f-4 step-up freshness / MF-6 unenrolling the only factor drops the stepped-up state / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / FIX-SCAN-1 step-up abort / MF-7b cancelling the prompt releases the caller and writes nothing / mobile-360 — Test timeout of 60000ms exceeded.
- mfa-stepup.spec.ts / FIX-SCAN-1 step-up abort / MF-7c a no-factor identity meets the setup, and nothing is written / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / INC-1234 one step-up, one prompt / MF-9 one code covers a category's creation and its picture step / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / INC-1147 a two-factor setup that survives a reload / MF-10 a reload mid-setup offers the setup back, and Start again begins a new one that confirms / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- mfa-stepup.spec.ts / INC-1147 a two-factor setup that survives a reload / MF-11 a setup that a newer start replaced says so, and the newer one still confirms / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- one-line-slots.spec.ts / OLS-2 a signed-in bar shows the short seller label whole / mobile-360 — TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
- Outside test — Timed out waiting 1078s for the test suite to run
- Outside test — Timed out waiting 1078s for the teardown for test suite to run

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
