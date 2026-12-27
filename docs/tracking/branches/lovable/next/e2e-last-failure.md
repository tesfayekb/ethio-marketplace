# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52077386030 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52077386030
- Commit: `a84bcd1c65f4cce481f713d9f243725d7cdc71a6`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-6a87e5ccc9f0… (1 read: 52076810621 not green)
- Repeat: 23 of 134 tests repeated — specs directly changed 2/2, importers of a changed helper 2/12; budget 1200 s
- Measured lane spread (DEC-375 b): mean 569 s, largest 654 s (lane 12, +15 %); within the 25 % limit
- Written (UTC): 2026-12-27T08:09:14.596Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 11 | shard 4, shard 5, shard 15 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 10, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 13 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 4, shard 10 |
| `categories file too large` (quiet) | 2 | shard 8 |
| `categories nulByte` (quiet) | 2 | shard 8 |
| `categories unknownColumn` (quiet) | 2 | shard 8 |
| `countries badHeader` (quiet) | 2 | shard 8 |
| `countries nulByte` (quiet) | 2 | shard 8 |
| `countries tooManyRows` (quiet) | 2 | shard 8 |
| `countries unknownColumn` (quiet) | 2 | shard 8 |
| `countries wrongFile` (quiet) | 2 | shard 8 |
| `definitions nulByte` (quiet) | 2 | shard 8 |
| `definitions tooManyRows` (quiet) | 2 | shard 8 |
| `definitions unknownColumn` (quiet) | 2 | shard 8 |
| `links unknownColumn` (quiet) | 2 | shard 8 |
| `locations badHeader` (quiet) | 2 | shard 8 |
| `locations file too large` (quiet) | 2 | shard 8 |
| `locations nulByte` (quiet) | 2 | shard 8 |
| `locations unknownColumn` (quiet) | 2 | shard 8 |
| `locations wrongFile` (quiet) | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 11 · Sources: shard 4, shard 5, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 10, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 4, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FCR-84 /admin/safety/dials as staff: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 208 of 208

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-27T07:56:30.175Z | 6.1 min |
| email | 2026-12-27T08:06:46.071Z | 0.4 min |
| webkit | 2026-12-27T07:55:59.733Z | 12.0 min |
| shard 1 | 2026-12-27T07:56:09.905Z | 9.9 min |
| shard 2 | 2026-12-27T07:55:24.825Z | 9.3 min |
| shard 3 | 2026-12-27T07:55:45.788Z | 10.2 min |
| shard 4 | 2026-12-27T07:58:01.769Z | 10.2 min |
| shard 5 | 2026-12-27T07:55:21.650Z | 9.4 min |
| shard 6 | 2026-12-27T07:55:57.598Z | 10.1 min |
| shard 7 | 2026-12-27T07:55:59.391Z | 9.4 min |
| shard 8 | 2026-12-27T07:56:07.854Z | 8.5 min |
| shard 9 | 2026-12-27T07:55:42.693Z | 9.2 min |
| shard 10 | 2026-12-27T07:55:29.947Z | 8.7 min |
| shard 11 | 2026-12-27T07:55:51.925Z | 9.2 min |
| shard 12 | 2026-12-27T07:55:52.003Z | 10.9 min |
| shard 13 | 2026-12-27T07:55:02.282Z | 9.1 min |
| shard 14 | 2026-12-27T07:55:15.772Z | 10.7 min |
| shard 15 | 2026-12-27T07:55:29.231Z | 8.7 min |
| shard 16 | 2026-12-27T07:58:04.994Z | 8.1 min |
| repeat | 2026-12-27T07:55:56.277Z | 12.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 24 | 11.9 min | shard 4, repeat |
| `failure-crawl-admin-content.spec.ts` | 24 | 9.6 min | shard 4, repeat |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 24 | 8.8 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.7 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 6 |
| `admin-services.spec.ts` | 48 | 7.0 min | smoke, shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 7 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 12 |
| `admin-listings.spec.ts` | 82 | 6.2 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 12 |
| `admin-categories-console.spec.ts` | 34 | 5.2 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 11 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 14 |
| `search-rules.spec.ts` | 30 | 4.8 min | shard 14, repeat |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.6 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 7 |
| `failure-crawl-public.spec.ts` | 34 | 4.5 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 15 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 3 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 5 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 16 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 16 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 11 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.3 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 1 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 2 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.0 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 24 | 2.8 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 14 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 3 |
| `admin-guides.spec.ts` | 26 | 2.3 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 12 |
| `exchange-rates.spec.ts` | 8 | 2.0 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 10 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 13 |
| `find.spec.ts` | 78 | 1.6 min | shard 6, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 10 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 5 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 9 |
| `screening-words.spec.ts` | 8 | 1.2 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 6 |
| `press.spec.ts` | 22 | 1.0 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 14 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 2 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.8 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 7 |
| `search.spec.ts` | 34 | 0.7 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 1 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 16 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 8 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 9 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.3 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 13 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 4 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 12 |
| `shops.spec.ts` | 6 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 10 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 5 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 292.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 118.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 97.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 81.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.3 s |
| `screening-words.spec.ts` › SWL-1 the word list's table and doors refuse a visitor, a member and staff without screening:dials; a refused call writes and meters nothing; a holder with no second factor is refused both doors, and with it reads and types | mobile-360 | 65.1 s |
