# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53190558560 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53190558560
- Commit: `c8ac34509e8b3a51d0667edcca7435bcaef0f643`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ad490ec087b2… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 656 s, largest 800 s (lane 1, +22 %); within the 25 % limit
- Written (UTC): 2027-01-01T20:12:13.572Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 2, shard 13 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 2, shard 8, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 15, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 15, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 16 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 16 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 2, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 2, shard 8, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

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
| smoke | 2027-01-01T19:54:27.827Z | 6.1 min |
| email | 2027-01-01T19:55:00.502Z | 0.3 min |
| webkit | 2027-01-01T19:55:44.856Z | 15.7 min |
| shard 1 | 2027-01-01T19:55:45.793Z | 13.3 min |
| shard 2 | 2027-01-01T19:54:30.203Z | 10.2 min |
| shard 3 | 2027-01-01T19:55:03.520Z | 11.4 min |
| shard 4 | 2027-01-01T19:55:12.698Z | 10.2 min |
| shard 5 | 2027-01-01T19:55:33.417Z | 8.3 min |
| shard 6 | 2027-01-01T19:55:50.950Z | 12.5 min |
| shard 7 | 2027-01-01T19:54:28.929Z | 9.8 min |
| shard 8 | 2027-01-01T19:54:56.949Z | 8.6 min |
| shard 9 | 2027-01-01T19:56:49.276Z | 11.4 min |
| shard 10 | 2027-01-01T19:55:43.792Z | 12.7 min |
| shard 11 | 2027-01-01T19:54:56.990Z | 10.3 min |
| shard 12 | 2027-01-01T19:55:49.087Z | 11.7 min |
| shard 13 | 2027-01-01T19:54:59.404Z | 11.1 min |
| shard 14 | 2027-01-01T19:58:33.468Z | 12.5 min |
| shard 15 | 2027-01-01T19:56:19.868Z | 10.4 min |
| shard 16 | 2027-01-01T19:58:19.230Z | 10.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.6 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 9.8 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.8 min | shard 4 |
| `shell.spec.ts` | 234 | 9.5 min | shard 3 |
| `admin-translations-console.spec.ts` | 50 | 7.8 min | smoke, shard 6 |
| `admin-listings.spec.ts` | 82 | 7.7 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 7.4 min | webkit, shard 6 |
| `admin-screening.spec.ts` | 64 | 7.3 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 6.9 min | webkit, shard 1 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 10 |
| `admin-services.spec.ts` | 48 | 6.5 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 7 |
| `photo-pipeline.spec.ts` | 74 | 6.0 min | webkit, shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 6.0 min | shard 10 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.8 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.7 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 5.5 min | shard 9 |
| `admin-categories-console.spec.ts` | 36 | 5.5 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 14 |
| `failure-crawl-public.spec.ts` | 38 | 5.0 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.0 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 12 |
| `admin-attributes-editor.spec.ts` | 38 | 4.5 min | shard 15 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 10 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 4.2 min | webkit, shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.9 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 26 | 3.4 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 11 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.1 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 4 |
| `search-rules.spec.ts` | 14 | 2.8 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 2.8 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 7 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 9 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 16 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 12 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 2 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 4 |
| `admin-attributes-import.spec.ts` | 44 | 1.9 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 16 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `press.spec.ts` | 22 | 1.7 min | shard 14 |
| `phone-frame.spec.ts` | 30 | 1.7 min | shard 8 |
| `saved-searches.spec.ts` | 32 | 1.6 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 6 |
| `search.spec.ts` | 44 | 1.5 min | webkit, shard 9 |
| `user-guides.spec.ts` | 20 | 1.5 min | shard 12 |
| `screening-words.spec.ts` | 8 | 1.4 min | shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 1 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 1 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 13 |
| `post-wizard-market.spec.ts` | 4 | 1.1 min | shard 10 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 10 |
| `settings.spec.ts` | 16 | 1.1 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 2 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 3 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 13 |
| `layout.spec.ts` | 18 | 0.8 min | webkit, shard 14 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 5 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 12 |
| `messages-safety.spec.ts` | 26 | 0.7 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 12 |
| `find.spec.ts` | 32 | 0.7 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 7 |
| `messages-seller-tools.spec.ts` | 30 | 0.6 min | shard 12 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 3 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 16 |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 1 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 6 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 7 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 15 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 15 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 7 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 14 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 5 |
| `shops.spec.ts` | 6 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 9 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 4 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 129.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 88.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 88.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 81.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `screening-words.spec.ts` › SWL-1 the word list's table and doors refuse a visitor, a member and staff without screening:dials; a refused call writes and meters nothing; a holder with no second factor is refused both doors, and with it reads and types | mobile-360 | 75.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 71.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 69.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
