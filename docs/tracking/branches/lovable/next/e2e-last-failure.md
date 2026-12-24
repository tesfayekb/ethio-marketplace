# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51608874583 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51608874583
- Commit: `16a9c514a1a73de2d2d144f2e6d0ffb7036f2da1`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-2ce5eae7b5b3… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 608 s, largest 736 s (lane 1, +21 %); within the 25 % limit
- Written (UTC): 2026-12-24T15:12:59.862Z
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
| `screening-start screening job [account id] rules refused transport` | 9 | shard 1, shard 16 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 15, shard 16 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 7, shard 11, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 10 |
| `categories file too large` (quiet) | 2 | shard 10 |
| `categories nulByte` (quiet) | 2 | shard 10 |
| `categories unknownColumn` (quiet) | 2 | shard 10 |
| `countries badHeader` (quiet) | 2 | shard 10 |
| `countries nulByte` (quiet) | 2 | shard 10 |
| `countries tooManyRows` (quiet) | 2 | shard 10 |
| `countries unknownColumn` (quiet) | 2 | shard 10 |
| `countries wrongFile` (quiet) | 2 | shard 10 |
| `definitions nulByte` (quiet) | 2 | shard 10 |
| `definitions tooManyRows` (quiet) | 2 | shard 10 |
| `definitions unknownColumn` (quiet) | 2 | shard 10 |
| `links unknownColumn` (quiet) | 2 | shard 10 |
| `locations badHeader` (quiet) | 2 | shard 10 |
| `locations file too large` (quiet) | 2 | shard 10 |
| `locations nulByte` (quiet) | 2 | shard 10 |
| `locations unknownColumn` (quiet) | 2 | shard 10 |
| `locations wrongFile` (quiet) | 2 | shard 10 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 15 |
| `strings badHeader` (quiet) | 2 | shard 10 |
| `strings emptyFile` (quiet) | 2 | shard 10 |
| `strings nulByte` (quiet) | 2 | shard 10 |
| `strings tooManyRows` (quiet) | 2 | shard 10 |
| `strings unknownColumn` (quiet) | 2 | shard 10 |
| `strings wrongFile` (quiet) | 2 | shard 10 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 1, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · CL-E7 the currency list stays in sight, centred (360, light) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 15, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AT-68 an import naming an unknown category is refused ×1 · FCR-80 /admin/errors/$group as staff: loads clean and says every failed read ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 7, shard 11, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · SGB-1 content bands share Sage; panel header belongs to rail (390, dark) ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FCR-26 /privacy as member: loads clean and says every failed read ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-24T14:57:42.553Z | 6.4 min |
| email | 2026-12-24T14:57:21.836Z | 0.3 min |
| webkit | 2026-12-24T14:57:04.625Z | 10.1 min |
| shard 1 | 2026-12-24T14:59:52.035Z | 12.3 min |
| shard 2 | 2026-12-24T14:57:51.025Z | 10.9 min |
| shard 3 | 2026-12-24T14:57:04.437Z | 9.8 min |
| shard 4 | 2026-12-24T14:57:51.598Z | 8.7 min |
| shard 5 | 2026-12-24T14:58:36.414Z | 10.7 min |
| shard 6 | 2026-12-24T14:57:55.538Z | 10.0 min |
| shard 7 | 2026-12-24T14:58:13.539Z | 10.1 min |
| shard 8 | 2026-12-24T14:57:03.847Z | 8.7 min |
| shard 9 | 2026-12-24T15:01:13.700Z | 8.0 min |
| shard 10 | 2026-12-24T14:59:02.390Z | 10.4 min |
| shard 11 | 2026-12-24T14:58:11.192Z | 11.2 min |
| shard 12 | 2026-12-24T15:01:29.930Z | 10.3 min |
| shard 13 | 2026-12-24T14:57:50.116Z | 10.5 min |
| shard 14 | 2026-12-24T14:59:25.099Z | 11.3 min |
| shard 15 | 2026-12-24T14:57:58.476Z | 10.7 min |
| shard 16 | 2026-12-24T14:57:07.632Z | 8.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.8 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.4 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.2 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.5 min | shard 11 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 6 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 12 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 4 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 8 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 6.4 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 6.3 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.9 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 14 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 8 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 9 |
| `ad-page.spec.ts` | 104 | 5.5 min | webkit, shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.6 min | shard 1 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.4 min | smoke, shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 5 |
| `admin-translations-governance.spec.ts` | 32 | 4.1 min | smoke, shard 14 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 2 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 4 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 2 |
| `sage-bands.spec.ts` | 76 | 3.9 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.5 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 20 | 3.4 min | shard 1 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 15 |
| `admin-guides.spec.ts` | 24 | 3.3 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.8 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 10 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 5 |
| `press.spec.ts` | 22 | 1.4 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 6 |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 2 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 9 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 2 |
| `user-guides.spec.ts` | 20 | 0.8 min | shard 3 |
| `settings.spec.ts` | 16 | 0.8 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 2 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 7 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 1 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 5 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 14 |
| `messages-seller-tools.spec.ts` | 18 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 3 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 15 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `find.spec.ts` | 20 | 0.2 min | shard 13 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 86.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 83.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.6 s |
