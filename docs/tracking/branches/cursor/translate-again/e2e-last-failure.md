# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51697796515 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51697796515
- Commit: `df4c899bab32f3d7fbe7b488c0ac3e9e50aa8b88`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-741d7492b4a7… (0 read)
- Repeat: 17 of 17 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1068 s
- Measured lane spread (DEC-375 b): mean 590 s, largest 686 s (lane 1, +16 %); within the 25 % limit
- Written (UTC): 2026-12-25T01:18:12.076Z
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
| `screening-start screening job [account id] rules refused transport` | 9 | shard 12, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 15 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 4, shard 12 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 4 |
| `categories file too large` (quiet) | 2 | shard 5 |
| `categories nulByte` (quiet) | 2 | shard 5 |
| `categories unknownColumn` (quiet) | 2 | shard 5 |
| `countries badHeader` (quiet) | 2 | shard 5 |
| `countries nulByte` (quiet) | 2 | shard 5 |
| `countries tooManyRows` (quiet) | 2 | shard 5 |
| `countries unknownColumn` (quiet) | 2 | shard 5 |
| `countries wrongFile` (quiet) | 2 | shard 5 |
| `definitions nulByte` (quiet) | 2 | shard 5 |
| `definitions tooManyRows` (quiet) | 2 | shard 5 |
| `definitions unknownColumn` (quiet) | 2 | shard 5 |
| `links unknownColumn` (quiet) | 2 | shard 5 |
| `locations badHeader` (quiet) | 2 | shard 5 |
| `locations file too large` (quiet) | 2 | shard 5 |
| `locations nulByte` (quiet) | 2 | shard 5 |
| `locations unknownColumn` (quiet) | 2 | shard 5 |
| `locations wrongFile` (quiet) | 2 | shard 5 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 2, shard 4 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 12, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PW-158 a pointer to a category that is gone draws nothing and no braces ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 4, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 2, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T01:01:01.873Z | 5.8 min |
| email | 2026-12-25T01:01:22.636Z | 0.4 min |
| webkit | 2026-12-25T01:01:02.524Z | 10.8 min |
| shard 1 | 2026-12-25T01:05:55.353Z | 11.4 min |
| shard 2 | 2026-12-25T01:00:52.794Z | 9.1 min |
| shard 3 | 2026-12-25T01:00:56.104Z | 9.2 min |
| shard 4 | 2026-12-25T01:01:55.442Z | 11.0 min |
| shard 5 | 2026-12-25T01:02:38.179Z | 8.0 min |
| shard 6 | 2026-12-25T01:01:15.535Z | 8.6 min |
| shard 7 | 2026-12-25T01:02:21.725Z | 10.1 min |
| shard 8 | 2026-12-25T01:03:23.814Z | 9.3 min |
| shard 9 | 2026-12-25T01:01:55.069Z | 10.3 min |
| shard 10 | 2026-12-25T01:01:57.858Z | 11.4 min |
| shard 11 | 2026-12-25T01:01:18.681Z | 9.3 min |
| shard 12 | 2026-12-25T01:01:07.605Z | 9.1 min |
| shard 13 | 2026-12-25T01:01:23.375Z | 9.7 min |
| shard 14 | 2026-12-25T01:01:57.309Z | 11.3 min |
| shard 15 | 2026-12-25T01:01:05.460Z | 8.1 min |
| shard 16 | 2026-12-25T01:01:56.548Z | 11.2 min |
| repeat | 2026-12-25T01:05:49.495Z | 11.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-governance.spec.ts` | 136 | 15.0 min | smoke, shard 9, repeat |
| `shell.spec.ts` | 234 | 11.1 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.8 min | shard 2 |
| `admin-services.spec.ts` | 48 | 8.7 min | smoke, shard 10 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.6 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.5 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 13 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 7 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 12 |
| `admin-categories-console.spec.ts` | 34 | 5.8 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 8 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 6 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 16 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 5 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 13 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 5.0 min | shard 4 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 4.6 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 14 |
| `failure-crawl-public.spec.ts` | 30 | 4.3 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 4.3 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 6 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.7 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 20 | 3.5 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.2 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 3.0 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 2.9 min | webkit, shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 8 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.7 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 2 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 7 |
| `phone-frame.spec.ts` | 28 | 1.8 min | shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `press.spec.ts` | 22 | 1.5 min | shard 10 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 14 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 9 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 11 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 8 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 7 |
| `find.spec.ts` | 24 | 0.5 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 10 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 3 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `messages-seller-tools.spec.ts` | 24 | 0.5 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 16 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 14 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 1 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 2 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 6 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 11 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 12 |
| `shops.spec.ts` | 6 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 97.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 92.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 63.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 62.4 s |
