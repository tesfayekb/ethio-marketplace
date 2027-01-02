# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53258399365 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53258399365
- Commit: `af1e54e2b34a0dd825ebade2d4d8a20a159ea110`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b0550d43e0dc… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 630 s, largest 750 s (lane 1, +19 %); within the 25 % limit
- Written (UTC): 2027-01-02T06:32:41.258Z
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
| `screening-start screening job [account id] rules refused transport` | 10 | shard 2, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 2, shard 7, shard 12 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 7, shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 7, shard 8 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 2, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 2, shard 7, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-1 gating: a plain user is refused; the section renders for an admin ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 7, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-2 roster: the ratified tree renders, search narrows it, nothing overflows ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 7, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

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
| smoke | 2027-01-02T06:15:06.671Z | 6.0 min |
| email | 2027-01-02T06:15:57.468Z | 0.4 min |
| webkit | 2027-01-02T06:15:30.136Z | 11.0 min |
| shard 1 | 2027-01-02T06:15:37.292Z | 12.5 min |
| shard 2 | 2027-01-02T06:16:59.591Z | 11.9 min |
| shard 3 | 2027-01-02T06:15:02.246Z | 10.9 min |
| shard 4 | 2027-01-02T06:15:24.546Z | 11.1 min |
| shard 5 | 2027-01-02T06:17:03.814Z | 9.8 min |
| shard 6 | 2027-01-02T06:14:56.919Z | 9.9 min |
| shard 7 | 2027-01-02T06:15:36.690Z | 9.6 min |
| shard 8 | 2027-01-02T06:15:22.543Z | 9.5 min |
| shard 9 | 2027-01-02T06:16:25.189Z | 9.2 min |
| shard 10 | 2027-01-02T06:15:53.237Z | 11.3 min |
| shard 11 | 2027-01-02T06:15:28.046Z | 10.5 min |
| shard 12 | 2027-01-02T06:15:47.190Z | 10.4 min |
| shard 13 | 2027-01-02T06:19:44.341Z | 11.9 min |
| shard 14 | 2027-01-02T06:15:17.777Z | 9.6 min |
| shard 15 | 2027-01-02T06:15:26.565Z | 10.0 min |
| shard 16 | 2027-01-02T06:17:26.489Z | 10.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 12.1 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 11.4 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.6 min | shard 3 |
| `shell.spec.ts` | 234 | 9.9 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 10 |
| `admin-listings.spec.ts` | 82 | 7.2 min | webkit, shard 5 |
| `admin-translations-console.spec.ts` | 50 | 6.7 min | smoke, shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.5 min | shard 8 |
| `admin-services.spec.ts` | 48 | 6.5 min | smoke, shard 14 |
| `admin-locations.spec.ts` | 46 | 6.2 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 6.1 min | webkit, shard 13 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 6 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 1 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 9 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 12 |
| `admin-categories-console.spec.ts` | 36 | 5.4 min | shard 7 |
| `failure-crawl-public.spec.ts` | 38 | 5.4 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 11 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 38 | 4.4 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.3 min | shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 15 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 4.0 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 4 |
| `posting-routes.spec.ts` | 80 | 3.8 min | shard 2 |
| `choice-lists.spec.ts` | 96 | 3.8 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.7 min | webkit, shard 10 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 26 | 3.1 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 9 |
| `search-rules.spec.ts` | 14 | 2.8 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 3 |
| `admin-guides.spec.ts` | 28 | 2.6 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 14 |
| `admin-attributes-import.spec.ts` | 44 | 2.3 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 12 |
| `exchange-rates.spec.ts` | 10 | 2.1 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 8 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 32 | 1.7 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 15 |
| `saved-searches.spec.ts` | 32 | 1.5 min | shard 8 |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 11 |
| `press.spec.ts` | 22 | 1.3 min | shard 5 |
| `search.spec.ts` | 44 | 1.2 min | webkit, shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 2 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 16 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 10 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 12 |
| `post-wizard-market.spec.ts` | 4 | 1.0 min | shard 6 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 6 |
| `my-listings-doors.spec.ts` | 36 | 0.9 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 7 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 9 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `find.spec.ts` | 32 | 0.7 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.7 min | shard 13 |
| `permissions-move.spec.ts` | 8 | 0.7 min | shard 1 |
| `settings.spec.ts` | 16 | 0.7 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 2 |
| `messages-seller-tools.spec.ts` | 30 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `screening-readings.spec.ts` | 18 | 0.6 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 10 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 9 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 5 |
| `messages-safety.spec.ts` | 26 | 0.5 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 13 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 2 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `help-page.spec.ts` | 8 | 0.3 min | shard 13 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 12 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 7 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 4 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `shops.spec.ts` | 6 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 11 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 6 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 4 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 341.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 182.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 99.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 97.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 94.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 88.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 87.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 87.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.8 s |
