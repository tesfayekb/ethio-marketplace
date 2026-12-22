# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50961724890 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50961724890
- Commit: `2086443f06d1ddd1cef18371a06a6935f17a34d0`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-2d4f420767ca… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 580 s, largest 731 s (lane 13, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-22T03:36:07.726Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

84 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 14 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 4, shard 14, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 2, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 12 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 4, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 15 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 4, shard 14, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 4, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AU-14 a deactivated staff account holds no permission: the staff door refuses it ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · PR-42 the door reads a padded answer as the value it stores ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · PR-40 a removed question or option is let go once, then the same body is refused ×1 · PR-41 the door refuses an answer the chosen options do not allow ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-22T03:22:47.060Z | 6.8 min |
| email | 2026-12-22T03:22:04.342Z | 0.4 min |
| webkit | 2026-12-22T03:23:05.988Z | 10.3 min |
| shard 1 | 2026-12-22T03:21:56.680Z | 9.2 min |
| shard 2 | 2026-12-22T03:22:05.322Z | 8.4 min |
| shard 3 | 2026-12-22T03:22:51.463Z | 9.7 min |
| shard 4 | 2026-12-22T03:22:18.251Z | 9.4 min |
| shard 5 | 2026-12-22T03:22:24.056Z | 9.7 min |
| shard 6 | 2026-12-22T03:22:08.021Z | 9.7 min |
| shard 7 | 2026-12-22T03:22:02.692Z | 9.0 min |
| shard 8 | 2026-12-22T03:21:43.775Z | 9.1 min |
| shard 9 | 2026-12-22T03:22:27.663Z | 10.7 min |
| shard 10 | 2026-12-22T03:24:06.606Z | 9.1 min |
| shard 11 | 2026-12-22T03:22:19.882Z | 10.9 min |
| shard 12 | 2026-12-22T03:21:47.178Z | 9.4 min |
| shard 13 | 2026-12-22T03:23:05.007Z | 12.2 min |
| shard 14 | 2026-12-22T03:22:26.760Z | 10.3 min |
| shard 15 | 2026-12-22T03:23:05.245Z | 8.5 min |
| shard 16 | 2026-12-22T03:21:54.231Z | 9.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 9.0 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.3 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 2 |
| `admin-services.spec.ts` | 48 | 7.6 min | smoke, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 13 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 7 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 10 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 3 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 16 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 5.5 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.0 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 5 |
| `ad-page.spec.ts` | 104 | 4.5 min | webkit, shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 4.3 min | shard 6 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 15 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 9 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 11 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 3 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 3.8 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 10 |
| `admin-guides.spec.ts` | 24 | 3.2 min | shard 14 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.9 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 2 |
| `admin-attributes-import.spec.ts` | 40 | 2.3 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 20 | 2.3 min | shard 16 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 5 |
| `press.spec.ts` | 22 | 1.4 min | shard 6 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 3 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 13 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 10 |
| `screening-pipeline.spec.ts` | 46 | 0.9 min | smoke, shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 13 |
| `settings.spec.ts` | 16 | 0.8 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 2 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 3 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 15 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 2 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 16 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 15 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 14 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 6 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 7 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 7 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 11 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 116.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 62.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 62.1 s |
