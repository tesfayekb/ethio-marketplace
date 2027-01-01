# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53088814521 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53088814521
- Commit: `9c0bb7c9ed0e6927d897113eeb654e73b2c8379e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f36af9b2748c… (1 read: 53083406079 not green)
- Repeat: 30 of 30 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1200 s
- Measured lane spread (DEC-375 b): mean 670 s, largest 788 s (lane 13, +18 %); within the 25 % limit
- Written (UTC): 2027-01-01T04:59:33.344Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 5, shard 9, shard 14 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 5, shard 9, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 2, shard 14 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 5, shard 9, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FCR-11 /dev/primitives as visitor: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 5, shard 9, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FSL-1 with every free slot in use the next baseline publish is refused naming th ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 2, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): D239-E5 sign-out keeps the current language ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-01T04:39:42.367Z | 7.0 min |
| email | 2027-01-01T04:37:26.997Z | 0.3 min |
| webkit | 2027-01-01T04:42:46.387Z | 15.9 min |
| shard 1 | 2027-01-01T04:36:56.141Z | 11.3 min |
| shard 2 | 2027-01-01T04:37:22.648Z | 12.0 min |
| shard 3 | 2027-01-01T04:37:06.400Z | 11.8 min |
| shard 4 | 2027-01-01T04:36:23.242Z | 11.5 min |
| shard 5 | 2027-01-01T04:37:22.240Z | 10.2 min |
| shard 6 | 2027-01-01T04:37:05.051Z | 13.1 min |
| shard 7 | 2027-01-01T04:37:29.923Z | 12.3 min |
| shard 8 | 2027-01-01T04:36:52.441Z | 10.4 min |
| shard 9 | 2027-01-01T04:35:57.976Z | 9.7 min |
| shard 10 | 2027-01-01T04:36:02.620Z | 9.6 min |
| shard 11 | 2027-01-01T04:37:44.729Z | 10.2 min |
| shard 12 | 2027-01-01T04:39:05.223Z | 10.1 min |
| shard 13 | 2027-01-01T04:37:32.239Z | 13.1 min |
| shard 14 | 2027-01-01T04:36:53.527Z | 11.8 min |
| shard 15 | 2027-01-01T04:36:25.167Z | 10.0 min |
| shard 16 | 2027-01-01T04:37:01.376Z | 11.5 min |
| repeat | 2027-01-01T04:36:08.551Z | 6.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.7 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.0 min | shard 3 |
| `shell.spec.ts` | 234 | 9.6 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.7 min | webkit, shard 7 |
| `admin-services.spec.ts` | 48 | 8.3 min | smoke, shard 5 |
| `admin-translations-console.spec.ts` | 50 | 8.0 min | smoke, shard 6 |
| `admin-screening.spec.ts` | 64 | 7.9 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 7.4 min | webkit, shard 3 |
| `post-wizard-specs.spec.ts` | 82 | 7.3 min | shard 13 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 11 |
| `admin-categories-console.spec.ts` | 36 | 6.4 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.2 min | shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 9 |
| `failure-crawl-public.spec.ts` | 38 | 5.2 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 9 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.7 min | smoke, shard 8 |
| `one-line-slots-admin.spec.ts` | 26 | 4.7 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.7 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 11 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.4 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.2 min | shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.0 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 38 | 4.0 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.8 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 10 |
| `admin-guides.spec.ts` | 28 | 3.7 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 10 |
| `sage-ad-page.spec.ts` | 34 | 3.5 min | webkit, shard 13 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 1 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 9 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 11 |
| `search-rules.spec.ts` | 14 | 2.8 min | shard 2 |
| `admin-attributes-import.spec.ts` | 44 | 2.8 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 2.6 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 9 |
| `exchange-rates.spec.ts` | 10 | 2.5 min | shard 1 |
| `messages-seller-tools.spec.ts` | 196 | 2.5 min | shard 10, repeat |
| `messages-safety.spec.ts` | 154 | 2.5 min | shard 13, repeat |
| `sage-tiers.spec.ts` | 52 | 2.5 min | webkit, shard 7 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 12 |
| `saved-searches.spec.ts` | 32 | 2.3 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 7 |
| `shops-deny.spec.ts` | 70 | 1.9 min | shard 13, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.9 min | smoke, webkit, shard 2 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `search.spec.ts` | 44 | 1.5 min | webkit, shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 2 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 1.4 min | webkit, shard 3 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 4 |
| `press.spec.ts` | 22 | 1.3 min | shard 1 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 16 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 9 |
| `posting-routes-catalog.spec.ts` | 32 | 1.0 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `find.spec.ts` | 32 | 0.8 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 5 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 6 |
| `permissions-move.spec.ts` | 8 | 0.7 min | shard 8 |
| `settings.spec.ts` | 16 | 0.7 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 7 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 2 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 15 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 11 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 1 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 3 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 14 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 10 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.4 min | smoke |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 11 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 7 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 4 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 16 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 12 |
| `shops.spec.ts` | 6 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 137.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 88.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 85.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.5 s |
