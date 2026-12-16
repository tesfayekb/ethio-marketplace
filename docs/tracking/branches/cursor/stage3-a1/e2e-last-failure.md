# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49710447244 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49710447244
- Commit: `ec3f3349e563fbbfa626fb014b3536fc3835a57c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-df528a240e00… (0 read)
- Repeat: 7 of 7 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1050 s
- Measured lane spread (DEC-375 b): mean 544 s, largest 693 s (lane 12, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-16T03:48:47.330Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 1, shard 5 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 1, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 12 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 1, shard 5 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 1, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · admin tables never overflow horizontally ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 1, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · EV-1 a guessed country never overrides Any area ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 1, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MON-2 gating: a reviewer has no entry and a deep link is turned away; a packages ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 166 of 166

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-16T03:33:26.578Z | 6.0 min |
| email | 2026-12-16T03:33:53.095Z | 0.4 min |
| webkit | 2026-12-16T03:37:28.650Z | 10.3 min |
| shard 1 | 2026-12-16T03:33:58.911Z | 9.1 min |
| shard 2 | 2026-12-16T03:33:41.456Z | 8.7 min |
| shard 3 | 2026-12-16T03:33:32.945Z | 8.2 min |
| shard 4 | 2026-12-16T03:33:56.894Z | 9.8 min |
| shard 5 | 2026-12-16T03:33:51.513Z | 8.1 min |
| shard 6 | 2026-12-16T03:34:33.259Z | 10.3 min |
| shard 7 | 2026-12-16T03:33:47.126Z | 7.9 min |
| shard 8 | 2026-12-16T03:33:35.923Z | 8.7 min |
| shard 9 | 2026-12-16T03:35:23.759Z | 8.4 min |
| shard 10 | 2026-12-16T03:38:13.396Z | 9.7 min |
| shard 11 | 2026-12-16T03:35:38.463Z | 8.7 min |
| shard 12 | 2026-12-16T03:34:38.734Z | 11.5 min |
| shard 13 | 2026-12-16T03:34:49.457Z | 10.1 min |
| shard 14 | 2026-12-16T03:33:35.171Z | 8.4 min |
| shard 15 | 2026-12-16T03:34:12.058Z | 8.6 min |
| shard 16 | 2026-12-16T03:33:34.766Z | 8.9 min |
| repeat | 2026-12-16T03:33:52.979Z | 1.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.1 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 3 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 6.8 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 10 |
| `import-security.spec.ts` | 36 | 6.5 min | shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 48 | 5.9 min | smoke, shard 8 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 15 |
| `admin-services.spec.ts` | 48 | 5.6 min | smoke, shard 7 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 7 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 9 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.7 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 6 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 4.6 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.4 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 7 |
| `ad-page.spec.ts` | 104 | 4.1 min | webkit, shard 3 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 5 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 9 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 4 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 16 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.7 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.6 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 16 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.3 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 2 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 18 | 2.0 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 1 |
| `sage-ad-page.spec.ts` | 34 | 2.0 min | webkit, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 7 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 8 |
| `notice-control.spec.ts` | 98 | 1.6 min | shard 11, repeat |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 6 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 15 |
| `press.spec.ts` | 22 | 1.3 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 10 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 7 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 5 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 13 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 4 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 3 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 6 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 6 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 12 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 11 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 63.7 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 62.5 s |
