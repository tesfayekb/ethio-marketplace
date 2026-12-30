# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52685041568 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52685041568
- Commit: `523d61c2ed23a7599764d40358cc1e9dba7b8b1e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c7a8d99c1d6e… (0 read)
- Repeat: 32 of 1903 tests repeated — specs directly changed 3/4, importers of a changed helper 3/166; budget 1161 s
- Measured lane spread (DEC-375 b): mean 621 s, largest 722 s (lane 16, +16 %); within the 25 % limit
- Written (UTC): 2026-12-30T05:40:36.141Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 4, shard 7 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 4, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 16 |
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
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 12 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 4, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 4, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-30T05:19:29.507Z | 6.2 min |
| email | 2026-12-30T05:18:52.674Z | 0.4 min |
| webkit | 2026-12-30T05:19:56.639Z | 12.9 min |
| shard 1 | 2026-12-30T05:19:26.043Z | 11.0 min |
| shard 2 | 2026-12-30T05:19:16.590Z | 10.3 min |
| shard 3 | 2026-12-30T05:19:25.372Z | 10.9 min |
| shard 4 | 2026-12-30T05:22:11.941Z | 10.0 min |
| shard 5 | 2026-12-30T05:19:48.470Z | 11.7 min |
| shard 6 | 2026-12-30T05:19:28.170Z | 11.3 min |
| shard 7 | 2026-12-30T05:19:18.711Z | 9.4 min |
| shard 8 | 2026-12-30T05:19:25.760Z | 8.7 min |
| shard 9 | 2026-12-30T05:19:15.003Z | 9.5 min |
| shard 10 | 2026-12-30T05:20:05.907Z | 8.6 min |
| shard 11 | 2026-12-30T05:19:15.888Z | 9.5 min |
| shard 12 | 2026-12-30T05:18:59.245Z | 9.7 min |
| shard 13 | 2026-12-30T05:22:40.894Z | 11.1 min |
| shard 14 | 2026-12-30T05:19:56.317Z | 12.0 min |
| shard 15 | 2026-12-30T05:19:30.013Z | 9.8 min |
| shard 16 | 2026-12-30T05:21:31.073Z | 12.0 min |
| repeat | 2026-12-30T05:24:17.586Z | 15.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 22.5 min | smoke, shard 5, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.8 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.8 min | shard 4 |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `admin-translations-console.spec.ts` | 50 | 7.6 min | smoke, shard 6 |
| `admin-screening.spec.ts` | 64 | 7.4 min | webkit, shard 14 |
| `admin-listings.spec.ts` | 82 | 6.7 min | webkit, shard 12 |
| `auth-signout.spec.ts` | 48 | 6.5 min | webkit, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 7 |
| `ad-page.spec.ts` | 104 | 6.2 min | webkit, shard 5 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 9 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 13 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 36 | 5.2 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 15 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.0 min | shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 9 |
| `failure-crawl-public.spec.ts` | 38 | 4.5 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 12 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 11 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 9 |
| `admin-attributes-editor.spec.ts` | 38 | 3.9 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 8 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.6 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.6 min | shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.4 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 8 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 14 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 15 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 3 |
| `admin-guides.spec.ts` | 28 | 2.5 min | shard 2 |
| `search-rules.spec.ts` | 14 | 2.4 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 9 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 5 |
| `phone-frame.spec.ts` | 30 | 2.1 min | shard 6 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 12 |
| `saved-searches.spec.ts` | 30 | 2.0 min | shard 14 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 1 |
| `admin-attributes-import.spec.ts` | 44 | 1.9 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 13 |
| `posting-routes-catalog.spec.ts` | 32 | 1.7 min | shard 6 |
| `search.spec.ts` | 48 | 1.5 min | webkit, shard 13, repeat |
| `press.spec.ts` | 22 | 1.3 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 16 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 2 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 4 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 10 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 10 |
| `find.spec.ts` | 38 | 0.8 min | shard 3, repeat |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 1, repeat |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `settings.spec.ts` | 16 | 0.6 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 14 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 16 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 4 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 9 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 14 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 7 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 15 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 16, repeat |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `shops.spec.ts` | 6 | 0.1 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 12 |
| `telegram-link.spec.ts` | 12 | 0.1 min | shard 7, repeat |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 11 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 79.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 65.9 s |
