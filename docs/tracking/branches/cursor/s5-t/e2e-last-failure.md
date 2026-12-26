# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51904091976 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51904091976
- Commit: `7d876250d86231c741d93c20734d7bd467c2da83`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d8a5db78dfae… (0 read)
- Repeat: 21 of 21 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1132 s; the time cap left 21 test runs
- Measured lane spread (DEC-375 b): mean 595 s, largest 749 s (lane 10, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-26T06:04:47.954Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): repeat (2)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1252s for the test suite to run
(no place given)
```

```text
Timed out waiting 1252s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 6, shard 7 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 1, shard 2, shard 7 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 14 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 1, shard 7 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 6, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PW-74 a step-3 round trip keeps every answer (INC-329, small model list) ×2 · AT-73b a failed holders read shows its error, keeps the confirm disabled and rem ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 1, shard 2, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 1, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · PR-5 assist answers from the facts alone, within the field caps ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-26T05:45:04.869Z | 5.8 min |
| email | 2026-12-26T05:43:47.039Z | 0.4 min |
| webkit | 2026-12-26T05:43:06.630Z | 10.6 min |
| shard 1 | 2026-12-26T05:43:32.069Z | 10.9 min |
| shard 2 | 2026-12-26T05:44:07.164Z | 10.3 min |
| shard 3 | 2026-12-26T05:43:04.144Z | 9.9 min |
| shard 4 | 2026-12-26T05:43:09.127Z | 9.4 min |
| shard 5 | 2026-12-26T05:43:58.775Z | 9.7 min |
| shard 6 | 2026-12-26T05:42:54.042Z | 7.8 min |
| shard 7 | 2026-12-26T05:43:33.037Z | 8.6 min |
| shard 8 | 2026-12-26T05:43:59.678Z | 10.6 min |
| shard 9 | 2026-12-26T05:43:22.172Z | 7.9 min |
| shard 10 | 2026-12-26T05:48:34.153Z | 12.5 min |
| shard 11 | 2026-12-26T05:43:50.698Z | 10.1 min |
| shard 12 | 2026-12-26T05:43:34.099Z | 9.8 min |
| shard 13 | 2026-12-26T05:45:26.129Z | 10.7 min |
| shard 14 | 2026-12-26T05:43:58.809Z | 12.2 min |
| shard 15 | 2026-12-26T05:47:12.595Z | 9.6 min |
| shard 16 | 2026-12-26T05:43:45.698Z | 8.7 min |
| repeat | 2026-12-26T05:43:14.337Z | 20.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `exchange-rates.spec.ts` | 56 | 12.9 min | shard 8, repeat |
| `find-bar.spec.ts` | 98 | 10.4 min | shard 3, repeat |
| `failure-crawl-admin-people.spec.ts` | 24 | 10.2 min | shard 2 |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.8 min | shard 3 |
| `admin-services.spec.ts` | 48 | 8.0 min | smoke, shard 5 |
| `admin-listings.spec.ts` | 82 | 7.9 min | webkit, shard 13 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 10 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 12 |
| `admin-roles.spec.ts` | 32 | 6.4 min | shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.7 min | shard 10 |
| `ad-page.spec.ts` | 104 | 5.7 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 15 |
| `failure-crawl-public.spec.ts` | 34 | 5.2 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 4.9 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 7 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 2 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 10 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 3 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.9 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.2 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 13 |
| `admin-guides.spec.ts` | 26 | 3.0 min | shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 2.9 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 22 | 2.9 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 7 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 10 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 6 |
| `press.spec.ts` | 22 | 1.5 min | shard 5 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 9 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 7 |
| `search.spec.ts` | 140 | 0.9 min | shard 12, repeat |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 11 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 13 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 10 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 1 |
| `settings.spec.ts` | 16 | 0.6 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `find.spec.ts` | 24 | 0.6 min | shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 4 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 13 |
| `messages-seller-tools.spec.ts` | 24 | 0.3 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 1 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 6 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 2 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 11 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 15 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 9 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `shops.spec.ts` | 6 | 0.2 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `messages-judge.spec.ts` | 12 | 0.1 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 6 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 82.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 81.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 59.2 s |
