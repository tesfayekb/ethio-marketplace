# Local backend proof (non-gating)

- Commit: `ee901bed2c3907efbd44d77d428e4fabaf6a2624`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46450841896

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 477 | 69 | applied 578/578 | 41 | 0 | 0 | 17 | 58 |
| email | 208 | 70 | applied 578/578 | 6 | 0 | 0 | 0 | 6 |
| webkit | 876 | 67 | applied 578/578 | 80 | 2 | 0 | 24 | 106 |
| 1 | 919 | 74 | applied 578/578 | 96 | 0 | 0 | 12 | 108 |
| 2 | 928 | 87 | applied 578/578 | 270 | 0 | 10 | 70 | 350 |
| 3 | 708 | 67 | applied 578/578 | 120 | 0 | 1 | 83 | 204 |
| 4 | 617 | 60 | applied 578/578 | 173 | 0 | 0 | 17 | 190 |
| 5 | 748 | 67 | applied 578/578 | 74 | 0 | 0 | 24 | 98 |
| 6 | 775 | 89 | applied 578/578 | 125 | 0 | 0 | 50 | 175 |
| 7 | 757 | 73 | applied 578/578 | 255 | 2 | 1 | 12 | 270 |
| 8 | 635 | 66 | applied 578/578 | 128 | 2 | 1 | 3 | 134 |
| 9 | 662 | 69 | applied 578/578 | 115 | 0 | 0 | 7 | 122 |
| 10 | 790 | 61 | applied 578/578 | 203 | 6 | 0 | 3 | 212 |
| 11 | 641 | 68 | applied 578/578 | 111 | 0 | 0 | 15 | 126 |
| 12 | 681 | 67 | applied 578/578 | 213 | 0 | 0 | 5 | 218 |
| 13 | 692 | 71 | applied 578/578 | 127 | 2 | 0 | 1 | 130 |
| 14 | 904 | 90 | applied 578/578 | 214 | 0 | 1 | 9 | 224 |
| 15 | 668 | 59 | applied 578/578 | 210 | 0 | 0 | 46 | 256 |
| 16 | 664 | 69 | applied 578/578 | 167 | 0 | 0 | 25 | 192 |
| repeat | 1023 | 67 | applied 578/578 | 16 | 0 | 0 | 16 | 32 |
| TOTAL | — | — | — | 2744 | 14 | 14 | 439 | 3211 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1023 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (12 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (13 tests); Repeat by id: e2e/failure-crawl-public.spec.ts — FCR-82 (1 of 14 tests, the ids on lines this push changed); Repeat cost: weights from run 46417432924 (2026-11-30), docs/tracking/branches/cursor/bundle-c4/lane-weights.json at evidence 9032c08f7 (run 46417432924; 0 of 15 files unread); mean 55.4 s a repeated test, 443.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 62 tests selected, 8 repeated; budget 960 s at 55.4 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 2 of 7; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 7, webkit 7, 1 9, 2 12, 3 7, 4 6, 5 7, 6 12, 7 9, 8 7, 9 7, 10 7, 11 7, 12 7, 13 8, 14 11, 15 6, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46417432924 (2026-11-30), docs/tracking/branches/cursor/bundle-c4/lane-weights.json at evidence 9032c08f7 (run 46417432924; 0 of 15 files unread); mean 958 s, largest 960 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 960 s; planned/test seconds: 1 959/707, 2 958/719, 3 958/526, 4 958/441, 5 958/554, 6 960/570, 7 958/544, 8 958/454, 9 958/474, 10 959/541, 11 957/462, 12 959/524, 13 957/518, 14 958/633, 15 957/498, 16 959/478
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46450841896-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46450841896-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 46450841896-local-3
  - 4: [e2e:teardown] deleted 9 user(s) owned by process 46450841896-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 46450841896-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46450841896-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46450841896-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 46450841896-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-11
  - 12: [e2e:teardown] deleted 13 user(s) owned by process 46450841896-local-12
  - 13: [e2e:teardown] deleted 61 user(s) owned by process 46450841896-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46450841896-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 46450841896-local-15
  - 16: [e2e:teardown] deleted 9 user(s) owned by process 46450841896-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46450841896-local-repeat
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

## Lane webkit
- Step failure:
Step smoke: outcome failure
  
- post-wizard-category.spec.ts / POSTING WIZARD / PW-3 a folder is browsable and never selectable; its leaf is (D11) / webkit-1280 — Error: expect(locator).toBeVisible() failed
- post-wizard-category.spec.ts / POSTING WIZARD / PW-3 a folder is browsable and never selectable; its leaf is (D11) / webkit-390 — Error: expect(locator).toBeVisible() failed

## Lane 2
- shell.spec.ts / app shell / the self-drawing spinner renders while the feed loads / mobile-360 — Error: browser.newContext: Target page, context or browser has been closed
- shell.spec.ts / app shell / an empty category shows the invitation alone, never the old box (D215) / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed
- shell.spec.ts / app shell / the feed body is centred with equal left and right gutters / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed
- shell.spec.ts / app shell / FT-1 the footer brand and three link columns fit every width / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed
- shell.spec.ts / corner-block grid / the lockup's second line spans the wordmark exactly / desktop-1280 — Error: browserContext.close: Test ended.
- shell.spec.ts / tablet chrome (md = 768px) / tablets get the persistent rail and the FULL controls / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed
- shell.spec.ts / rail scroll regions (U0f) / FT-5 at 360 the footer's content sits within an equal 8 px inset above and below (D253) / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed
- shell.spec.ts / desktop layout laws (U0g) / C1: the subband stays beneath the top band while content scrolls / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed
- shell.spec.ts / L4b location picker / LS-3 an open market is guessed from the edge country, never saved / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed
- shell.spec.ts / L4b location picker / LS-6 the nearest curated metro wins by geometry / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed

## Lane 3
- i18n-layers.spec.ts / STRINGS LAYERS — what a page's first download carries (DEC-258) / SLE-2 a page that declares the member layer draws its strings once they are in / mobile-360 — Error: browser.newContext: Target page, context or browser has been closed

## Lane 7
- Step failure:
Step smoke: outcome failure
  
- post-wizard-bundle2.spec.ts / POSTING WIZARD — bundle 2 place and contact / PW-128 a number typed before the phone library arrives is saved only once read / mobile-360 — Error: PW-128: a number was saved before the library read it
- post-wizard-bundle2.spec.ts / POSTING WIZARD — bundle 2 place and contact / PW-128 a number typed before the phone library arrives is saved only once read / desktop-1280 — Error: PW-128: a number was saved before the library read it
- primitives-law.spec.ts / display primitives law (test-once responsiveness) / L9 cardUntil=lg keeps cards at 768 until lg / desktop-1280 — Error: browser.newContext: Target page, context or browser has been closed

## Lane 8
- Step failure:
Step smoke: outcome failure
  
- i18n-coverage.spec.ts / i18n chrome coverage (Amharic) / the mobile drawer renders no English fallback / mobile-360 — Error: browser.newContext: Target page, context or browser has been closed
- supabase-door.spec.ts / THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) / SBE-6 signed in, the client's download fails: the visitor is unknown, never signed out — no Sign in, the notice offers Refresh, and Settings shows its error view, never the sign-in page (INC-914) / mobile-360 — Error: the app reloaded once for the failed chunk (INC-640)
- supabase-door.spec.ts / THE CLIENT'S DOOR — the Supabase client off public pages (DEC-261) / SBE-6 signed in, the client's download fails: the visitor is unknown, never signed out — no Sign in, the notice offers Refresh, and Settings shows its error view, never the sign-in page (INC-914) / desktop-1280 — Error: expect(locator).toBeVisible() failed

## Lane 10
- Step failure:
Step smoke: outcome failure
  
- press.spec.ts / The chosen mark moves at once / PS-2 the chosen item is current before its page lands; the frame waits / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- press.spec.ts / The chosen mark moves at once / PS-7 a chosen panel tab is current before its page lands; the old tab is not / mobile-360 — Error: expect(locator).toHaveCount(expected) failed
- press.spec.ts / The chosen mark moves at once / PS-9 the panel switcher checks the chosen panel before its page lands; the heading waits / mobile-360 — Error: expect(locator).toHaveText(expected) failed
- press.spec.ts / The chosen mark moves at once / PS-2 the chosen item is current before its page lands; the frame waits / desktop-1280 — Error: expect(locator).toBeVisible() failed
- press.spec.ts / The chosen mark moves at once / PS-7 a chosen panel tab is current before its page lands; the old tab is not / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed
- press.spec.ts / The chosen mark moves at once / PS-9 the panel switcher checks the chosen panel before its page lands; the heading waits / desktop-1280 — Error: expect(locator).toHaveText(expected) failed

## Lane 13
- Step failure:
Step smoke: outcome failure
  
- on-demand-failure.spec.ts / ON-DEMAND FAILURE — a failed download says so and offers a refresh (INC-911) / ODE-1 a menu whose code cannot download: the notice says so, the page stays, Close hides it and Refresh reloads / mobile-360 — Error: expect(locator).toBeVisible() failed
- on-demand-failure.spec.ts / ON-DEMAND FAILURE — a failed download says so and offers a refresh (INC-911) / ODE-1 a menu whose code cannot download: the notice says so, the page stays, Close hides it and Refresh reloads / desktop-1280 — Error: expect(locator).toBeVisible() failed

## Lane 14
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog / mobile-360 — Error: expect(locator).toContainText(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
