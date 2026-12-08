# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48031343458
- Commit: `bb48b4d0508039617df4f0f9d53f327f198058b2`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-55198124dfd6… (0 read)
- Repeat: 31 of 101 tests repeated — specs directly changed 2/2, importers of a changed helper 1/9; budget 999 s
- Measured lane spread (DEC-375 b): mean 560 s, largest 781 s (lane 1, +39 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-08T09:59:41.788Z
- Passed: 3045 · Skipped: 434 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### admin-shell.spec.ts › Admin shell (U0) › A-7 moderator fixture: seven sections [listings, safety, safetyExceptions, safetyLog, safetyDials, safetyPolicy, audit], other deep links refused, admin tab still visible

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: moderator section census drifted

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "listings",
    "safety",
    "safetyExceptions",
    "safetyLog",
+   "safetyReadings",
    "safetyDials",
    "safetyPolicy",
    "audit",
  ]
--- further error 1 ---
Error: moderator section census drifted

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "listings",
    "safety",
    "safetyExceptions",
    "safetyLog",
+   "safetyReadings",
    "safetyDials",
    "safetyPolicy",
    "audit",
  ]

  223 |       "audit",
  224 |     ];
```

Context: context file not found for `admin-shell-Admin-shell-U0-A-7-moderator-fixture-seven-sections-listings-safety-safetyExceptions-safetyLog-safetyDials-safetyPolicy-audit-other-deep-links-refused-admin-tab-still-visible-mobile-360` — Playwright's name `admin-shell-Admin-shell-U0-4ee86-sed-admin-tab-still-visible-mobile-360`; this run carried 0 context file(s); of the same spec: none

### admin-shell.spec.ts › Admin shell (U0) › A-7 moderator fixture: seven sections [listings, safety, safetyExceptions, safetyLog, safetyDials, safetyPolicy, audit], other deep links refused, admin tab still visible

- Source: `shard 3`
- Project: `desktop-1280`

```text
Error: moderator section census drifted

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "listings",
    "safety",
    "safetyExceptions",
    "safetyLog",
+   "safetyReadings",
    "safetyDials",
    "safetyPolicy",
    "audit",
  ]
--- further error 1 ---
Error: moderator section census drifted

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "listings",
    "safety",
    "safetyExceptions",
    "safetyLog",
+   "safetyReadings",
    "safetyDials",
    "safetyPolicy",
    "audit",
  ]

  223 |       "audit",
  224 |     ];
```

Context: context file not found for `admin-shell-Admin-shell-U0-A-7-moderator-fixture-seven-sections-listings-safety-safetyExceptions-safetyLog-safetyDials-safetyPolicy-audit-other-deep-links-refused-admin-tab-still-visible-desktop-1280` — Playwright's name `admin-shell-Admin-shell-U0-4ee86-sed-admin-tab-still-visible-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 16 |
| `categories file too large` (quiet) | 2 | shard 16 |
| `categories nulByte` (quiet) | 2 | shard 16 |
| `categories unknownColumn` (quiet) | 2 | shard 16 |
| `countries badHeader` (quiet) | 2 | shard 16 |
| `countries nulByte` (quiet) | 2 | shard 16 |
| `countries tooManyRows` (quiet) | 2 | shard 16 |
| `countries unknownColumn` (quiet) | 2 | shard 16 |
| `countries wrongFile` (quiet) | 2 | shard 16 |
| `definitions nulByte` (quiet) | 2 | shard 16 |
| `definitions tooManyRows` (quiet) | 2 | shard 16 |
| `definitions unknownColumn` (quiet) | 2 | shard 16 |
| `links unknownColumn` (quiet) | 2 | shard 16 |
| `locations badHeader` (quiet) | 2 | shard 16 |
| `locations file too large` (quiet) | 2 | shard 16 |
| `locations nulByte` (quiet) | 2 | shard 16 |
| `locations unknownColumn` (quiet) | 2 | shard 16 |
| `locations wrongFile` (quiet) | 2 | shard 16 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4 · CL-E5 the currency picker (1440, light) ×2 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×2

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 158 of 158

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-08T09:42:04.622Z | 5.8 min |
| email | 2026-12-08T09:41:47.118Z | 0.3 min |
| webkit | 2026-12-08T09:41:54.924Z | 11.4 min |
| shard 1 | 2026-12-08T09:42:29.105Z | 13.0 min |
| shard 2 | 2026-12-08T09:42:57.084Z | 11.1 min |
| shard 3 | 2026-12-08T09:42:23.205Z | 9.5 min |
| shard 4 | 2026-12-08T09:42:16.117Z | 10.7 min |
| shard 5 | 2026-12-08T09:44:18.186Z | 8.9 min |
| shard 6 | 2026-12-08T09:41:43.351Z | 7.5 min |
| shard 7 | 2026-12-08T09:41:59.106Z | 7.5 min |
| shard 8 | 2026-12-08T09:42:21.518Z | 9.5 min |
| shard 9 | 2026-12-08T09:43:47.312Z | 8.8 min |
| shard 10 | 2026-12-08T09:42:07.518Z | 8.6 min |
| shard 11 | 2026-12-08T09:42:07.279Z | 9.6 min |
| shard 12 | 2026-12-08T09:41:27.900Z | 8.6 min |
| shard 13 | 2026-12-08T09:44:54.999Z | 8.4 min |
| shard 14 | 2026-12-08T09:42:14.024Z | 9.3 min |
| shard 15 | 2026-12-08T09:46:02.132Z | 8.3 min |
| shard 16 | 2026-12-08T09:42:22.066Z | 10.0 min |
| repeat | 2026-12-08T09:42:43.916Z | 16.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 18.5 min | smoke, shard 10, repeat |
| `failure-crawl-admin-system.spec.ts` | 28 | 12.0 min | shard 2, repeat |
| `shell.spec.ts` | 234 | 11.1 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.5 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 5 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 9 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.9 min | webkit, shard 1 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 12 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 11 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 6 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 16 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 5 |
| `failure-crawl-public.spec.ts` | 30 | 4.4 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 2 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 8 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 15 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 3 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 3.5 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.7 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 10 |
| `legal-certify.spec.ts` | 48 | 2.6 min | shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.4 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 10 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 5 |
| `admin-guides.spec.ts` | 14 | 2.0 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 10 | 1.9 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 14 |
| `my-listings-screening.spec.ts` | 36 | 1.9 min | shard 7, repeat |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 3 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 9 |
| `phone-frame.spec.ts` | 18 | 1.4 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 9 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 11 |
| `press.spec.ts` | 22 | 1.1 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 1 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 7 |
| `settings.spec.ts` | 16 | 1.0 min | shard 1 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 3 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `screening-pipeline.spec.ts` | 44 | 0.8 min | smoke, shard 9 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 5 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 4 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 8 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 6 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 10 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 9 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 305.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 81.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 66.4 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 1, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 48031343458-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 48031343458-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 48031343458-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 38 (pool 2, fresh 36)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 53 user(s) owned by process 48031343458-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 3, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 3, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 48031343458-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 48031343458-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 48031343458-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 48031343458-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 60 (pool 4, fresh 56)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 48031343458-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 48031343458-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 48031343458-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 48031343458-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 4, fresh 40)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 53 user(s) owned by process 48031343458-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 2, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 22 user(s) owned by process 48031343458-local-repeat
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 48031343458-local-repeat
```

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

No `[client-error]` lines in the `shard 3` log (or no log was uploaded).
