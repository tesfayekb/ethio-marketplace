# Local backend proof (non-gating)

- Commit: `09cdfece8b3e043b7e26f6b0b724f6345ef2cd0a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46334999439

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 455 | 69 | applied 576/576 | 41 | 0 | 0 | 17 | 58 |
| email | 184 | 68 | applied 576/576 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1277 | 68 | applied 576/576 | 74 | 8 | 0 | 24 | 106 |
| 1 | 623 | 68 | applied 576/576 | 224 | 0 | 0 | 80 | 304 |
| 2 | 744 | 68 | applied 576/576 | 110 | 0 | 0 | 20 | 130 |
| 3 | 712 | 71 | applied 576/576 | 120 | 0 | 0 | 12 | 132 |
| 4 | 691 | 74 | applied 576/576 | 165 | 8 | 0 | 7 | 180 |
| 5 | 761 | 88 | applied 576/576 | 99 | 0 | 0 | 17 | 116 |
| 6 | 586 | 69 | applied 576/576 | 172 | 0 | 0 | 38 | 210 |
| 7 | 1156 | 87 | applied 576/576 | 186 | 6 | 0 | 20 | 212 |
| 8 | 690 | 69 | applied 576/576 | 199 | 0 | 0 | 11 | 210 |
| 9 | 701 | 69 | applied 576/576 | 137 | 0 | 0 | 1 | 138 |
| 10 | 747 | 76 | applied 576/576 | 172 | 0 | 0 | 20 | 192 |
| 11 | 832 | 88 | applied 576/576 | 170 | 14 | 0 | 6 | 190 |
| 12 | 809 | 88 | applied 576/576 | 200 | 0 | 0 | 21 | 221 |
| 13 | 657 | 75 | applied 576/576 | 125 | 0 | 0 | 7 | 132 |
| 14 | 1145 | 68 | applied 576/576 | 97 | 63 | 0 | 6 | 166 |
| 15 | 689 | 74 | applied 576/576 | 188 | 0 | 0 | 6 | 194 |
| 16 | 807 | 88 | applied 576/576 | 170 | 0 | 0 | 108 | 278 |
| repeat | 1088 | 69 | applied 576/576 | 390 | 0 | 0 | 18 | 408 |
| TOTAL | — | — | — | 3045 | 99 | 0 | 439 | 3583 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1277 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (11 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (13 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (9 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat cost: weights from run 46323453371 (2026-11-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 347b43e5b (run 46323453371; 0 of 11 files unread); mean 4.9 s a repeated test, 446.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 964 tests selected, 91 repeated; budget 894 s at 4.9 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 7 of 59; Repeat in WebKit (DEC-371): 11 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 7, webkit 7, 1 7, 2 7, 3 8, 4 9, 5 12, 6 7, 7 11, 8 7, 9 7, 10 9, 11 12, 12 12, 13 9, 14 7, 15 9, 16 12, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46323453371 (2026-11-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 347b43e5b (run 46323453371; 0 of 11 files unread); mean 893 s, largest 894 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 894 s; planned/test seconds: 1 892/458, 2 892/591, 3 894/524, 4 893/498, 5 893/559, 6 892/421, 7 894/947, 8 893/504, 9 894/517, 10 892/556, 11 894/628, 12 893/592, 13 892/472, 14 893/970, 15 894/493, 16 892/593
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46334999439-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46334999439-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46334999439-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46334999439-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 46334999439-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46334999439-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-8
  - 9: [e2e:teardown] deleted 49 user(s) owned by process 46334999439-local-9
  - 10: [e2e:teardown] deleted 9 user(s) owned by process 46334999439-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 46334999439-local-11
  - 12: [e2e:teardown] deleted 27 user(s) owned by process 46334999439-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46334999439-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 46334999439-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 46334999439-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 46334999439-local-16
  - repeat: [e2e:teardown] deleted 38 user(s) owned by process 46334999439-local-repeat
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
  
- admin-screening.spec.ts / ADMIN SCREENING / SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5) / webkit-1280 — Error: {"error":"server error","incident":"[account id]"}
- admin-screening.spec.ts / ADMIN SCREENING / SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5) / webkit-390 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-12 a stored photo is drawn on the photo step through a link that expires / webkit-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) / webkit-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-12 a stored photo is drawn on the photo step through a link that expires / webkit-390 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) / webkit-390 — Error: expect(locator).toHaveAttribute(expected) failed
- post-wizard-category.spec.ts / POSTING WIZARD / PW-4 a photo is prepared on the device, stored stripped, and removable / webkit-1280 — Error: PW-4: the tile never reached the stored state
- post-wizard-category.spec.ts / POSTING WIZARD / PW-4 a photo is prepared on the device, stored stripped, and removable / webkit-390 — Error: PW-4: the tile never reached the stored state

## Lane 4
- Step failure:
Step smoke: outcome failure
  
- legal-doors.spec.ts / Legal doors / LG-3 finality: a published scratch row refuses updates, deletes only for the service role's cleanup; the draft doors behave / mobile-360 — Error: [e2e:legal] seed document: badValue:country
- legal-doors.spec.ts / Legal doors / LG-4 accept_legal writes the caller's own row with language, adult statement and session method; every refusal named / mobile-360 — Error: [e2e:legal] seed document: badValue:country
- legal-doors.spec.ts / Legal doors / LG-5 my_legal_status lists the version in force until accepted, again after a material version, and scopes country documents to the home country / mobile-360 — Error: [e2e:legal] seed document: badValue:country
- legal-doors.spec.ts / Legal doors / LG-3 finality: a published scratch row refuses updates, deletes only for the service role's cleanup; the draft doors behave / desktop-1280 — Error: [e2e:legal] seed document: badValue:country
- legal-doors.spec.ts / Legal doors / LG-4 accept_legal writes the caller's own row with language, adult statement and session method; every refusal named / desktop-1280 — Error: [e2e:legal] seed document: badValue:country
- legal-doors.spec.ts / Legal doors / LG-5 my_legal_status lists the version in force until accepted, again after a material version, and scopes country documents to the home country / desktop-1280 — Error: [e2e:legal] seed document: badValue:country
- posting-routes.spec.ts / POSTING ROUTES / PR-50 photos on drafts stop past 50 in 7 days with no ad submitted, and come back once one is (D185) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- posting-routes.spec.ts / POSTING ROUTES / PR-50 photos on drafts stop past 50 in 7 days with no ad submitted, and come back once one is (D185) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}

## Lane 7
- Step failure:
Step smoke: outcome failure
  
- post-wizard-category.spec.ts / POSTING WIZARD / PW-4 a photo is prepared on the device, stored stripped, and removable / mobile-360 — Error: PW-4: the tile never reached the stored state
- post-wizard-category.spec.ts / POSTING WIZARD / PW-141 Photos coming soon: the tick shows only with no photo, is saved, draws the ribbon, and goes when a photo is added (bundle 4 steps 14, 15) / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- post-wizard-category.spec.ts / POSTING WIZARD / PW-54 the wizard walks category, specifications, photos, details and resumes at the first unfinished step / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- post-wizard-category.spec.ts / POSTING WIZARD / PW-4 a photo is prepared on the device, stored stripped, and removable / desktop-1280 — Error: PW-4: the tile never reached the stored state
- post-wizard-category.spec.ts / POSTING WIZARD / PW-141 Photos coming soon: the tick shows only with no photo, is saved, draws the ribbon, and goes when a photo is added (bundle 4 steps 14, 15) / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- post-wizard-category.spec.ts / POSTING WIZARD / PW-54 the wizard walks category, specifications, photos, details and resumes at the first unfinished step / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed

## Lane 11
- Step failure:
Step smoke: outcome failure
  
- admin-screening.spec.ts / ADMIN SCREENING / SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- admin-screening.spec.ts / ADMIN SCREENING / SC-21 Photo changes on live ads: a seller's additions, edit and removal are listed with their warnings and marked reviewed (D154 B5) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- legal-certify.spec.ts / Legal certification / LG-15 my_listing_certification lists the statements for all countries and the ad's countries, never another country's; another seller is refused / mobile-360 — Error: [e2e:certify] seed document: badValue:country
- legal-certify.spec.ts / Legal certification / LG-19 a photo added to a published ad needs the certification; a draft's photo does not / mobile-360 — Error: expect(received).toBe(expected) // Object.is equality
- legal-certify.spec.ts / Legal certification / LG-27 an owed acceptance refuses a photo added to a published ad; no photo row is written / mobile-360 — Error: expect(received).toBe(expected) // Object.is equality
- legal-certify.spec.ts / Legal certification / LG-28 while an acceptance is owed, the table guard refuses the seller's own changes to a live ad and nothing is written / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- legal-certify.spec.ts / Legal certification / LG-29 taking an ad down is never held: while an acceptance is owed the seller marks one ad sold, closes one, removes one, and removes a photo / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- legal-certify.spec.ts / Legal certification / LG-30 a draft stays the seller's own while an acceptance is owed: its pin, photos-soon, cover and a draft save change / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- legal-certify.spec.ts / Legal certification / LG-15 my_listing_certification lists the statements for all countries and the ad's countries, never another country's; another seller is refused / desktop-1280 — Error: [e2e:certify] seed document: badValue:country
- legal-certify.spec.ts / Legal certification / LG-19 a photo added to a published ad needs the certification; a draft's photo does not / desktop-1280 — Error: expect(received).toBe(expected) // Object.is equality
- legal-certify.spec.ts / Legal certification / LG-27 an owed acceptance refuses a photo added to a published ad; no photo row is written / desktop-1280 — Error: expect(received).toBe(expected) // Object.is equality
- legal-certify.spec.ts / Legal certification / LG-28 while an acceptance is owed, the table guard refuses the seller's own changes to a live ad and nothing is written / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- legal-certify.spec.ts / Legal certification / LG-29 taking an ad down is never held: while an acceptance is owed the seller marks one ad sold, closes one, removes one, and removes a photo / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- legal-certify.spec.ts / Legal certification / LG-30 a draft stays the seller's own while an acceptance is owed: its pin, photos-soon, cover and a draft save change / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}

## Lane 14
- Step failure:
Step smoke: outcome failure
  
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-1 a JPEG carrying GPS, XMP and ICC is stored as image data only (REQ-036) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-2 a PNG and a WebP carrying metadata chunks are stored as image data only / mobile-360 — Error: meta.png: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-3 a PDF renamed .jpg is refused unsupportedFormat / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-4 a variant over its size dial is refused by name / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-5 the policy pass refuses the cover and stores nothing / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-6 another seller's listing answers as an absent one does (404) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-7 the photo past the ad's level cap is refused tooManyPhotos / mobile-360 — Error: upload 1: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-8 DELETE removes the row and the objects; POST makes a photo the cover / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-34 another account's DELETE on an active ad's photo changes nothing / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-12 a stored photo is drawn on the photo step through a link that expires / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-13 photo links: the owner and staff get them; another seller and no session do not / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-14 a photo removed while it uploads, or while it waits its turn, never comes back / mobile-360 — Error: PP-14: the held send was not stored: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-15 a photo stored in an earlier visit can be made the cover, which moves it first, and removed / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-16 a photo dropped on the step is added like a picked one / mobile-360 — Error: PP-16: the dropped photo was not stored
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-17 Move earlier and Move later put a photo at its place, and the first is the cover / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-19 Next and Back wait while a photo is sent, and the cover carries its ribbon / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-20 a draft begun on /post takes its own address, and a reload opens it again / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-21 a published ad's cover photo reaches the feed card, signed for a visitor without a session / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-22 the buyer's preview is a gallery: thumbnails, arrows, a swipe and a full-screen viewer / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-23 the gallery draws the middle size, and on a computer a wide photo's top meets the first thumbnail (D162, INC-613) / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-24 a middle size over its cap is refused by name and nothing is stored (D162) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-25 an edited photo takes the old photo's place; its objects go; at the cap it is still taken (D154 B2) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-26 a refused edit leaves the old photo as it was; a photo not on the listing is gone (D154 B2) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-27 Edit turns a photo and crops the cover, each saved in its place (D154 B2) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-28 a refused edit keeps the editor open with its reason and the photo as it was (D154 B2) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-29 a photo that may not fit the ad is stored with a warning the seller sees and no visitor reads (D154 B3) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-30 Remove background is on the cover only; the preview lies on the house background; Keep stores it as the cover (D159) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-31 the background route: the seller's own cover only, two tries an ad, then spent; nothing stored (D159) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-32 a failed or unsure photo is kept hidden with its review; nudity is refused and stored nowhere (D178, D183) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-33 the seller is told why a photo is hidden: the rule it may break, or an unsure check (D178) / mobile-360 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-1 a JPEG carrying GPS, XMP and ICC is stored as image data only (REQ-036) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-2 a PNG and a WebP carrying metadata chunks are stored as image data only / desktop-1280 — Error: meta.png: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-3 a PDF renamed .jpg is refused unsupportedFormat / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-4 a variant over its size dial is refused by name / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-5 the policy pass refuses the cover and stores nothing / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-6 another seller's listing answers as an absent one does (404) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-7 the photo past the ad's level cap is refused tooManyPhotos / desktop-1280 — Error: upload 1: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-8 DELETE removes the row and the objects; POST makes a photo the cover / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-34 another account's DELETE on an active ad's photo changes nothing / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-12 a stored photo is drawn on the photo step through a link that expires / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-13 photo links: the owner and staff get them; another seller and no session do not / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-14 a photo removed while it uploads, or while it waits its turn, never comes back / desktop-1280 — Error: PP-14: the held send was not stored: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-15 a photo stored in an earlier visit can be made the cover, which moves it first, and removed / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-16 a photo dropped on the step is added like a picked one / desktop-1280 — Error: PP-16: the dropped photo was not stored
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-17 Move earlier and Move later put a photo at its place, and the first is the cover / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-18 a photo dragged onto another photo takes its place (computer) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-19 Next and Back wait while a photo is sent, and the cover carries its ribbon / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-20 a draft begun on /post takes its own address, and a reload opens it again / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-21 a published ad's cover photo reaches the feed card, signed for a visitor without a session / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-22 the buyer's preview is a gallery: thumbnails, arrows, a swipe and a full-screen viewer / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-23 the gallery draws the middle size, and on a computer a wide photo's top meets the first thumbnail (D162, INC-613) / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-35 photos of every shape fit the photo step, the preview's gallery and the viewer (INC-1121) / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-24 a middle size over its cap is refused by name and nothing is stored (D162) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-25 an edited photo takes the old photo's place; its objects go; at the cap it is still taken (D154 B2) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-26 a refused edit leaves the old photo as it was; a photo not on the listing is gone (D154 B2) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-27 Edit turns a photo and crops the cover, each saved in its place (D154 B2) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-28 a refused edit keeps the editor open with its reason and the photo as it was (D154 B2) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-29 a photo that may not fit the ad is stored with a warning the seller sees and no visitor reads (D154 B3) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-30 Remove background is on the cover only; the preview lies on the house background; Keep stores it as the cover (D159) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-31 the background route: the seller's own cover only, two tries an ad, then spent; nothing stored (D159) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-32 a failed or unsure photo is kept hidden with its review; nudity is refused and stored nowhere (D178, D183) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}
- photo-pipeline.spec.ts / PHOTO PIPELINE / PP-33 the seller is told why a photo is hidden: the rule it may break, or an unsure check (D178) / desktop-1280 — Error: {"error":"server error","incident":"[account id]"}

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
