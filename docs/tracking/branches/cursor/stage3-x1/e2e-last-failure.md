# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50672740112 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50672740112
- Commit: `e1fa9d037f6ce2da16639ed9566e283e48688f8d`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3ac55bfb00f3… (0 read)
- Repeat: 122 of 1732 tests repeated — specs directly changed 5/5, importers of a changed helper 11/146; budget 1042 s
- Measured lane spread (DEC-375 b): mean 551 s, largest 624 s (lane 12, +13 %); within the 25 % limit
- Written (UTC): 2026-12-20T20:20:33.611Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

83 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 10, shard 12 |
| `screening-start screening job [account id] second refused transport` | 7 | shard 12, shard 15 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 2, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 14 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 10, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 7 · Sources: shard 12, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · FS-11 signing out keeps the place this browser chose (INC-532) ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 2, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FS-13 each wider place is headed in its own name: the region, then the country ( ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-20T20:03:00.167Z | 6.6 min |
| email | 2026-12-20T20:01:40.417Z | 0.3 min |
| webkit | 2026-12-20T20:01:48.118Z | 10.1 min |
| shard 1 | 2026-12-20T20:02:07.140Z | 9.6 min |
| shard 2 | 2026-12-20T20:04:11.127Z | 8.5 min |
| shard 3 | 2026-12-20T20:02:51.973Z | 9.7 min |
| shard 4 | 2026-12-20T20:02:44.633Z | 9.3 min |
| shard 5 | 2026-12-20T20:02:10.930Z | 8.7 min |
| shard 6 | 2026-12-20T20:02:13.343Z | 8.2 min |
| shard 7 | 2026-12-20T20:06:49.074Z | 10.1 min |
| shard 8 | 2026-12-20T20:02:01.579Z | 8.1 min |
| shard 9 | 2026-12-20T20:02:22.890Z | 9.3 min |
| shard 10 | 2026-12-20T20:02:43.798Z | 8.2 min |
| shard 11 | 2026-12-20T20:02:58.711Z | 9.2 min |
| shard 12 | 2026-12-20T20:02:49.295Z | 10.4 min |
| shard 13 | 2026-12-20T20:01:49.491Z | 8.2 min |
| shard 14 | 2026-12-20T20:02:45.992Z | 9.9 min |
| shard 15 | 2026-12-20T20:02:44.952Z | 10.0 min |
| shard 16 | 2026-12-20T20:05:33.855Z | 9.5 min |
| repeat | 2026-12-20T20:03:02.340Z | 16.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 13.8 min | webkit, shard 16, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.7 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.3 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.3 min | shard 3 |
| `admin-services.spec.ts` | 48 | 7.5 min | smoke, shard 12 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 7 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 8 |
| `import-security.spec.ts` | 36 | 6.0 min | shard 14 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 5 |
| `admin-categories-console.spec.ts` | 34 | 5.8 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 5.1 min | shard 10 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 4.9 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 11 |
| `failure-crawl-public.spec.ts` | 30 | 4.8 min | shard 7 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 4.0 min | smoke, shard 13 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 7 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 1 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.9 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 9 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 13 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 20 | 2.2 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 14 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 1 |
| `press.spec.ts` | 22 | 1.5 min | shard 7 |
| `ad-page-doors.spec.ts` | 90 | 1.5 min | shard 6, repeat |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 3 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 4 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 6 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 1 |
| `notifications-core.spec.ts` | 60 | 1.0 min | shard 13, repeat |
| `admin-errors.spec.ts` | 12 | 0.9 min | shard 11, repeat |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 2 |
| `notice-control.spec.ts` | 42 | 0.9 min | shard 12, repeat |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 13 |
| `settings.spec.ts` | 16 | 0.8 min | shard 15 |
| `messages-safety.spec.ts` | 48 | 0.8 min | shard 9, repeat |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 14 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 16 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 15 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 4, repeat |
| `ad-translation-jobs.spec.ts` | 48 | 0.6 min | smoke, shard 3, repeat |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 8 |
| `ad-translation-counts.spec.ts` | 42 | 0.6 min | smoke, shard 16, repeat |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `messages-seller-tools.spec.ts` | 36 | 0.6 min | shard 3, repeat |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 12 |
| `admin-ai-calls.spec.ts` | 6 | 0.5 min | shard 7, repeat |
| `messages-judge.spec.ts` | 36 | 0.5 min | shard 10, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 10 |
| `layout.spec.ts` | 18 | 0.4 min | webkit, shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.4 min | smoke |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.4 min | smoke, shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 15, repeat |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 15 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `error-reports.spec.ts` | 12 | 0.2 min | shard 14, repeat |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 9, repeat |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 13, repeat |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 84.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 81.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 63.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 62.0 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-83 /admin/safety as staff: loads clean and says every failed read | mobile-360 | 61.8 s |
