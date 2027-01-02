# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53225988439 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53225988439
- Commit: `156ba473950c006b0a6b065e4be69b06e80e054b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-179e2b279930… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 688 s, largest 801 s (lane 2, +16 %); within the 25 % limit
- Written (UTC): 2027-01-02T01:17:18.159Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

85 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 8, shard 11 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 8, shard 9, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 11 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 9, shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · ASP-2 a letter, a number and a language's ads: each dialog refuses what cannot b ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 8, shard 9, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · ASP-2 a letter, a number and a language's ads: each dialog refuses what cannot b ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 9, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · OLS-6 the admin tables stay one line, part 13 of 13 ×1 · SGS-1 the top band and the search pill (390, light) ×1 · SGS-3 the menu: surface, tiles and the selected row (834, light) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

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
| smoke | 2027-01-02T01:00:30.394Z | 6.2 min |
| email | 2027-01-02T01:00:50.887Z | 0.3 min |
| webkit | 2027-01-02T01:00:53.927Z | 13.1 min |
| shard 1 | 2027-01-02T00:59:40.206Z | 10.1 min |
| shard 2 | 2027-01-02T01:00:50.160Z | 13.3 min |
| shard 3 | 2027-01-02T00:59:47.407Z | 11.1 min |
| shard 4 | 2027-01-02T01:00:00.966Z | 10.5 min |
| shard 5 | 2027-01-02T01:00:56.736Z | 11.5 min |
| shard 6 | 2027-01-02T01:03:52.646Z | 12.5 min |
| shard 7 | 2027-01-02T01:00:59.619Z | 12.6 min |
| shard 8 | 2027-01-02T01:04:25.209Z | 9.3 min |
| shard 9 | 2027-01-02T01:00:23.502Z | 10.1 min |
| shard 10 | 2027-01-02T01:00:53.252Z | 11.1 min |
| shard 11 | 2027-01-02T01:00:02.045Z | 9.8 min |
| shard 12 | 2027-01-02T01:00:59.341Z | 12.8 min |
| shard 13 | 2027-01-02T01:00:47.344Z | 12.9 min |
| shard 14 | 2027-01-02T01:00:45.715Z | 13.1 min |
| shard 15 | 2027-01-02T01:01:16.931Z | 11.0 min |
| shard 16 | 2027-01-02T01:00:53.021Z | 11.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 13.1 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.4 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.3 min | shard 4 |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `admin-services.spec.ts` | 48 | 8.5 min | smoke, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 8.2 min | shard 6 |
| `admin-translations-console.spec.ts` | 50 | 8.1 min | smoke, shard 7 |
| `auth-signout.spec.ts` | 48 | 7.9 min | webkit, shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 7.3 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 7.0 min | shard 14 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 16 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 8 |
| `photo-pipeline.spec.ts` | 74 | 6.3 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 6.2 min | webkit, shard 5 |
| `import-security.spec.ts` | 36 | 6.2 min | shard 5 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 6.0 min | shard 10 |
| `admin-categories-console.spec.ts` | 36 | 5.9 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.7 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.5 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 5.4 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 38 | 5.1 min | shard 6 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 4.8 min | webkit, shard 6 |
| `failure-crawl-public.spec.ts` | 38 | 4.8 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 4.2 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 16 |
| `admin-guides.spec.ts` | 28 | 4.1 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 26 | 3.6 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 15 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 15 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 3.2 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 3.2 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 13 |
| `sage-ad-page.spec.ts` | 34 | 3.0 min | webkit, shard 10 |
| `sage-tiers.spec.ts` | 52 | 2.7 min | webkit, shard 14 |
| `search-rules.spec.ts` | 14 | 2.7 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 3 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 12 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 16 |
| `phone-frame.spec.ts` | 30 | 2.4 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 10 |
| `admin-attributes-import.spec.ts` | 44 | 2.1 min | shard 11 |
| `press.spec.ts` | 22 | 1.9 min | shard 6 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.7 min | smoke, shard 12 |
| `posting-routes-catalog.spec.ts` | 32 | 1.6 min | shard 16 |
| `saved-searches.spec.ts` | 32 | 1.3 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 1 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 9 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `post-wizard-market.spec.ts` | 4 | 1.0 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 11 |
| `my-listings-doors.spec.ts` | 36 | 1.0 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 11 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 3 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 12 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 7 |
| `find.spec.ts` | 32 | 0.8 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `settings.spec.ts` | 16 | 0.8 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 8 |
| `messages-safety.spec.ts` | 26 | 0.7 min | shard 16 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 5 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 6 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 6 |
| `screening-readings.spec.ts` | 18 | 0.6 min | shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 3 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 1 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 2 |
| `messages-seller-tools.spec.ts` | 30 | 0.4 min | shard 3 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 4 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 14 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 6 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 10 |
| `shops-deny.spec.ts` | 10 | 0.2 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `shops.spec.ts` | 6 | 0.2 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 4 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 8 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 14 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 1 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 12 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 13 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 11 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 326.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 187.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 137.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 106.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 97.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 95.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 91.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 87.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 85.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 82.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 81.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
