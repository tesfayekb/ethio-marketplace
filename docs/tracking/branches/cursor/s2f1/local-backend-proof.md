# Local backend proof (non-gating)

- Commit: `23ad6a0099230c851150fff68000c8b33928ac9c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53255855283

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 564 | 89 | applied 856/856 | 67 | 0 | 0 | 21 | 88 |
| email | 222 | 93 | applied 856/856 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1194 | 143 | applied 856/856 | 92 | 0 | 0 | 24 | 116 |
| 1 | 913 | 105 | applied 856/856 | 148 | 4 | 0 | 22 | 174 |
| 2 | 855 | 104 | applied 856/856 | 169 | 0 | 0 | 9 | 178 |
| 3 | 842 | 106 | applied 856/856 | 124 | 0 | 0 | 22 | 146 |
| 4 | 907 | 106 | applied 856/856 | 287 | 0 | 0 | 101 | 388 |
| 5 | 722 | 106 | applied 856/856 | 248 | 0 | 0 | 74 | 322 |
| 6 | 965 | 127 | applied 856/856 | 131 | 0 | 0 | 17 | 148 |
| 7 | 773 | 109 | applied 856/856 | 213 | 0 | 0 | 25 | 238 |
| 8 | 827 | 107 | applied 856/856 | 167 | 0 | 0 | 16 | 183 |
| 9 | 967 | 128 | applied 856/856 | 252 | 0 | 0 | 88 | 340 |
| 10 | 999 | 138 | applied 856/856 | 202 | 0 | 0 | 2 | 204 |
| 11 | 858 | 92 | applied 856/856 | 247 | 0 | 0 | 1 | 248 |
| 12 | 822 | 120 | applied 856/856 | 167 | 0 | 0 | 7 | 174 |
| 13 | 774 | 104 | applied 856/856 | 227 | 0 | 0 | 25 | 252 |
| 14 | 1034 | 139 | applied 856/856 | 225 | 0 | 0 | 11 | 236 |
| 15 | 949 | 109 | applied 856/856 | 270 | 0 | 0 | 6 | 276 |
| 16 | 833 | 89 | applied 856/856 | 239 | 2 | 0 | 7 | 248 |
| repeat | 1596 | 136 | applied 856/856 | 498 | 0 | 0 | 22 | 520 |
| TOTAL | — | — | — | 3979 | 6 | 0 | 500 | 4485 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1596 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-editor.spec.ts (19 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (18 tests); Not repeated: e2e/admin-categories-home.spec.ts (5 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-errors.spec.ts (2 tests); Not repeated: e2e/admin-guides.spec.ts (14 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-roles.spec.ts (16 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-console.spec.ts (25 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-translations-governance.spec.ts (18 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/app-worker.spec.ts (4 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (4 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dark-cards.spec.ts (2 tests); Not repeated: e2e/desk-writer.spec.ts (4 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/exchange-rates.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (10 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (15 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (12 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (10 tests); Not repeated: e2e/failure-crawl-public.spec.ts (19 tests); Not repeated: e2e/feed-bench-path.spec.ts (1 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/find-bar.spec.ts (7 tests); Not repeated: e2e/find.spec.ts (16 tests); Not repeated: e2e/fonts.spec.ts (1 tests); Not repeated: e2e/help-page.spec.ts (4 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-bundle.spec.ts (3 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/i18n-sign-in-language.spec.ts (6 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-accept.spec.ts (6 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/legal-certify.spec.ts (25 tests); Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/legal-history.spec.ts (3 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/mail-sender.spec.ts (5 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/messages-deny.spec.ts (13 tests); Not repeated: e2e/messages-judge.spec.ts (6 tests); Not repeated: e2e/messages-safety.spec.ts (13 tests); Not repeated: e2e/messages-seller-tools.spec.ts (15 tests); Not repeated: e2e/mfa-stepup.spec.ts (13 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (18 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/notice-control.spec.ts (7 tests); Not repeated: e2e/notifications-core.spec.ts (10 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (13 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/permissions-move.spec.ts (4 tests); Not repeated: e2e/phone-frame.spec.ts (15 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-market.spec.ts (2 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (16 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/records-hold.spec.ts (1 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/saved-searches.spec.ts (16 tests); Not repeated: e2e/screening-judge.spec.ts (12 tests); Not repeated: e2e/screening-photos.spec.ts (4 tests); Not repeated: e2e/screening-pipeline.spec.ts (23 tests); Not repeated: e2e/screening-readings.spec.ts (9 tests); Not repeated: e2e/screening-test-sets.spec.ts (3 tests); Not repeated: e2e/screening-words.spec.ts (4 tests); Not repeated: e2e/search-rules.spec.ts (7 tests); Not repeated: e2e/search.spec.ts (21 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/seller-profile.spec.ts (3 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (8 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/shops-deny.spec.ts (5 tests); Not repeated: e2e/shops.spec.ts (3 tests); Not repeated: e2e/site-channels.spec.ts (2 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/staff-inbox.spec.ts (6 tests); Not repeated: e2e/staff-read-conversations.spec.ts (4 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/telegram-deny.spec.ts (2 tests); Not repeated: e2e/telegram-link.spec.ts (2 tests); Not repeated: e2e/user-guides.spec.ts (10 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat cost: weights from run 53249473641 (2027-01-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 458721e0f (run 53249473641; 0 of 83 files unread); mean 5.0 s a repeated test, 605.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 22 test-project measures at the weights' median 2.8 s (e2e/account-bans.spec.ts, e2e/account-stops.spec.ts, e2e/report-endings.spec.ts); Repeat: each 2 on both projects; 1926 tests selected, 122 repeated; budget 1213 s at 5.0 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 12 of 170; Repeat in WebKit (DEC-371): 11 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 11 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 13, webkit 23, 1 15, 2 15, 3 15, 4 15, 5 15, 6 19, 7 16, 8 15, 9 19, 10 22, 11 13, 12 18, 13 15, 14 22, 15 16, 16 12, repeat 21
- Lane plan (DEC-375 b): 16 lanes over 176 files, weights from run 53249473641 (2027-01-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 458721e0f (run 53249473641; 0 of 83 files unread); mean 1213 s, largest 1213 s (+0 %); alone: none; unweighed (median 41 s): account-bans.spec.ts, account-stops.spec.ts, report-endings.spec.ts; repeat budget 1213 s; planned/test seconds: 1 1213/711, 2 1213/636, 3 1213/650, 4 1213/687, 5 1212/515, 6 1213/702, 7 1213/572, 8 1212/608, 9 1212/699, 10 1213/737, 11 1213/659, 12 1213/586, 13 1213/565, 14 1212/765, 15 1213/718, 16 1212/638
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53255855283-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53255855283-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53255855283-local-webkit
  - 1: [e2e:teardown] deleted 35 user(s) owned by process 53255855283-local-1
  - 2: [e2e:teardown] deleted 19 user(s) owned by process 53255855283-local-2
  - 3: [e2e:teardown] deleted 27 user(s) owned by process 53255855283-local-3
  - 4: [e2e:teardown] deleted 35 user(s) owned by process 53255855283-local-4
  - 5: [e2e:teardown] deleted 29 user(s) owned by process 53255855283-local-5
  - 6: [e2e:teardown] deleted 29 user(s) owned by process 53255855283-local-6
  - 7: [e2e:teardown] deleted 121 user(s) owned by process 53255855283-local-7
  - 8: [e2e:teardown] deleted 53 user(s) owned by process 53255855283-local-8
  - 9: [e2e:teardown] deleted 27 user(s) owned by process 53255855283-local-9
  - 10: [e2e:teardown] deleted 43 user(s) owned by process 53255855283-local-10
  - 11: [e2e:teardown] deleted 21 user(s) owned by process 53255855283-local-11
  - 12: [e2e:teardown] deleted 33 user(s) owned by process 53255855283-local-12
  - 13: [e2e:teardown] deleted 103 user(s) owned by process 53255855283-local-13
  - 14: [e2e:teardown] deleted 37 user(s) owned by process 53255855283-local-14
  - 15: [e2e:teardown] deleted 163 user(s) owned by process 53255855283-local-15
  - 16: [e2e:teardown] deleted 45 user(s) owned by process 53255855283-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 53255855283-local-repeat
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
RLS on 207 of 207 public tables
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
  
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on / mobile-360 — Error: NCT-4: each member event with its control data and no channel while email is off
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled / mobile-360 — Error: NCT-7: every event-channel row of a listed event is enabled
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on / desktop-1280 — Error: NCT-4: each member event with its control data and no channel while email is off
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled / desktop-1280 — Error: NCT-7: every event-channel row of a listed event is enabled

## Lane 16
- Step failure:
Step smoke: outcome failure
  
- notifications-core.spec.ts / NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) / NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file / mobile-360 — Error: NTC-10: the table holds the events file's rows
- notifications-core.spec.ts / NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) / NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file / desktop-1280 — Error: NTC-10: the table holds the events file's rows

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
