# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53115415020 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53115415020
- Commit: `7881d8ad16917e1ae69368ec7e3f75b87c9e3d04`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8e1f65fdff4b… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 675 s, largest 863 s (lane 1, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2027-01-01T09:14:32.014Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 2, shard 4, shard 10, shard 13 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 2, shard 4, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 7 |
| `definitions wrongFile` (quiet) | 4 | shard 7 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 2 |
| `categories file too large` (quiet) | 2 | shard 7 |
| `categories nulByte` (quiet) | 2 | shard 7 |
| `categories unknownColumn` (quiet) | 2 | shard 7 |
| `countries badHeader` (quiet) | 2 | shard 7 |
| `countries nulByte` (quiet) | 2 | shard 7 |
| `countries tooManyRows` (quiet) | 2 | shard 7 |
| `countries unknownColumn` (quiet) | 2 | shard 7 |
| `countries wrongFile` (quiet) | 2 | shard 7 |
| `definitions nulByte` (quiet) | 2 | shard 7 |
| `definitions tooManyRows` (quiet) | 2 | shard 7 |
| `definitions unknownColumn` (quiet) | 2 | shard 7 |
| `links unknownColumn` (quiet) | 2 | shard 7 |
| `locations badHeader` (quiet) | 2 | shard 7 |
| `locations file too large` (quiet) | 2 | shard 7 |
| `locations nulByte` (quiet) | 2 | shard 7 |
| `locations unknownColumn` (quiet) | 2 | shard 7 |
| `locations wrongFile` (quiet) | 2 | shard 7 |
| `strings badHeader` (quiet) | 2 | shard 7 |
| `strings emptyFile` (quiet) | 2 | shard 7 |
| `strings nulByte` (quiet) | 2 | shard 7 |
| `strings tooManyRows` (quiet) | 2 | shard 7 |
| `strings unknownColumn` (quiet) | 2 | shard 7 |
| `strings wrongFile` (quiet) | 2 | shard 7 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 2 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 2, shard 4, shard 10, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 2, shard 4, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-01T08:56:02.866Z | 7.1 min |
| email | 2027-01-01T08:55:25.153Z | 0.4 min |
| webkit | 2027-01-01T08:55:24.905Z | 11.8 min |
| shard 1 | 2027-01-01T08:56:13.078Z | 14.4 min |
| shard 2 | 2027-01-01T08:55:59.079Z | 12.5 min |
| shard 3 | 2027-01-01T08:54:57.908Z | 9.9 min |
| shard 4 | 2027-01-01T08:56:13.571Z | 11.9 min |
| shard 5 | 2027-01-01T08:55:33.726Z | 10.6 min |
| shard 6 | 2027-01-01T08:55:38.001Z | 9.0 min |
| shard 7 | 2027-01-01T09:00:38.009Z | 12.9 min |
| shard 8 | 2027-01-01T08:58:08.159Z | 12.0 min |
| shard 9 | 2027-01-01T08:54:52.551Z | 9.3 min |
| shard 10 | 2027-01-01T08:56:00.736Z | 11.3 min |
| shard 11 | 2027-01-01T08:55:35.132Z | 9.7 min |
| shard 12 | 2027-01-01T08:55:20.728Z | 10.8 min |
| shard 13 | 2027-01-01T08:57:48.345Z | 13.1 min |
| shard 14 | 2027-01-01T08:56:00.402Z | 11.7 min |
| shard 15 | 2027-01-01T08:55:34.364Z | 9.8 min |
| shard 16 | 2027-01-01T08:56:06.377Z | 11.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 12.0 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.7 min | shard 4 |
| `shell.spec.ts` | 234 | 11.4 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.2 min | shard 3 |
| `import-security.spec.ts` | 36 | 7.7 min | shard 7 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 8 |
| `admin-categories-console.spec.ts` | 36 | 7.2 min | shard 13 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 5 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 14 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 6 |
| `dialogs.spec.ts` | 36 | 6.5 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 50 | 6.5 min | smoke, shard 11 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.4 min | shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.0 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.9 min | webkit, shard 2 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 8 |
| `failure-crawl-public.spec.ts` | 38 | 5.5 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 12 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 38 | 5.0 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 12 |
| `mfa-stepup.spec.ts` | 28 | 4.8 min | webkit, shard 1 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 15 |
| `admin-translations-governance.spec.ts` | 36 | 4.7 min | smoke, shard 12 |
| `viewing-place.spec.ts` | 22 | 4.4 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 26 | 4.4 min | shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 4.3 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 4.3 min | shard 1 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.0 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.0 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 9 |
| `admin-attributes-import.spec.ts` | 44 | 3.5 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.2 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 3 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 5 |
| `search-rules.spec.ts` | 14 | 2.6 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 10 |
| `admin-guides.spec.ts` | 28 | 2.5 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 6 |
| `phone-frame.spec.ts` | 30 | 2.4 min | shard 16 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 8 |
| `exchange-rates.spec.ts` | 10 | 2.2 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 15 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 15 |
| `press.spec.ts` | 22 | 1.6 min | shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 32 | 1.5 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 4 |
| `search.spec.ts` | 44 | 1.3 min | webkit, shard 5 |
| `saved-searches.spec.ts` | 32 | 1.3 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 14 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 4 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 12 |
| `screening-pipeline.spec.ts` | 46 | 0.9 min | smoke, shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 3 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 13 |
| `find.spec.ts` | 32 | 0.9 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.8 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 15 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 13 |
| `settings.spec.ts` | 16 | 0.8 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.7 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 16 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 14 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 8 |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 5 |
| `messages-safety.spec.ts` | 22 | 0.5 min | shard 2 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 16 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 4 |
| `messages-seller-tools.spec.ts` | 28 | 0.4 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 1 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 13 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 9 |
| `shops-deny.spec.ts` | 10 | 0.4 min | shard 4 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 5 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 2 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 3 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 2 |
| `shops.spec.ts` | 6 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 10 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 3 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 2 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 1 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 11 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 127.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 117.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 100.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 95.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 90.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 90.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 87.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 82.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 82.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 69.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
