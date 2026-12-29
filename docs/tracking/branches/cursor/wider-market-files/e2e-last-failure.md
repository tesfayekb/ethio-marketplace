# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52428182436 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52428182436
- Commit: `02a79379a75b75dbb44b9eca1554d0850b3a9a08`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-bf69c026a6af… (0 read)
- Repeat: 58 of 1892 tests repeated — specs directly changed 6/10, importers of a changed helper 1/159; budget 1226 s
- Measured lane spread (DEC-375 b): mean 648 s, largest 780 s (lane 12, +20 %); within the 25 % limit
- Written (UTC): 2026-12-29T02:13:12.511Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

88 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 8 | shard 1, shard 12, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 1, shard 12, repeat |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 6, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 3, shard 6, shard 11 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 11 |
| `categories badHeader` (quiet) | 4 | shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 11 |

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 6, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · UG-8 every covered public route draws exactly one Guide signed out ×2 · AL-34 Allow on the listing's photos card shows a photo kept for review to buyers ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 3, shard 6, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · AL-34 Allow on the listing's photos card shows a photo kept for review to buyers ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 210 of 210

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-29T01:58:11.578Z | 6.0 min |
| email | 2026-12-29T01:55:56.775Z | 0.4 min |
| webkit | 2026-12-29T01:54:30.088Z | 11.3 min |
| shard 1 | 2026-12-29T01:54:23.948Z | 10.3 min |
| shard 2 | 2026-12-29T01:54:02.057Z | 10.3 min |
| shard 3 | 2026-12-29T01:54:56.570Z | 12.9 min |
| shard 4 | 2026-12-29T01:57:27.866Z | 12.0 min |
| shard 5 | 2026-12-29T01:54:32.368Z | 9.9 min |
| shard 6 | 2026-12-29T01:54:35.125Z | 10.3 min |
| shard 7 | 2026-12-29T01:53:59.381Z | 9.8 min |
| shard 8 | 2026-12-29T01:55:06.054Z | 10.9 min |
| shard 9 | 2026-12-29T01:54:51.209Z | 11.6 min |
| shard 10 | 2026-12-29T02:00:54.692Z | 11.4 min |
| shard 11 | 2026-12-29T01:54:49.493Z | 10.7 min |
| shard 12 | 2026-12-29T01:55:12.908Z | 13.0 min |
| shard 13 | 2026-12-29T01:55:00.067Z | 10.6 min |
| shard 14 | 2026-12-29T01:54:55.260Z | 10.4 min |
| shard 15 | 2026-12-29T01:54:06.347Z | 10.0 min |
| shard 16 | 2026-12-29T01:55:12.410Z | 8.7 min |
| repeat | 2026-12-29T01:55:25.003Z | 15.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 114 | 12.9 min | shard 13, repeat |
| `shell.spec.ts` | 234 | 10.4 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.1 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.0 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.9 min | shard 4 |
| `import-security.spec.ts` | 36 | 8.1 min | shard 12 |
| `admin-categories-console.spec.ts` | 44 | 7.7 min | shard 8, repeat |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 9 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 7 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 15 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 6 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 4 |
| `admin-attributes-import.spec.ts` | 132 | 6.2 min | shard 1, repeat |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.8 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 15 |
| `admin-attributes-links.spec.ts` | 38 | 5.3 min | shard 14, repeat |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 11 |
| `failure-crawl-public.spec.ts` | 36 | 5.1 min | shard 4 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 9 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 16 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 5 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 14 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 5 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 3.7 min | shard 6 |
| `admin-guides.spec.ts` | 28 | 3.7 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 16 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 11 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.4 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 10 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 9 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 16 |
| `saved-searches.spec.ts` | 66 | 2.7 min | shard 10, repeat |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 15 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 12 |
| `search-rules.spec.ts` | 14 | 2.5 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 7 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 10 |
| `find-bar.spec.ts` | 14 | 1.7 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 40 | 1.7 min | shard 4, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 10 |
| `press.spec.ts` | 22 | 1.5 min | shard 12 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 2 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 2 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 14 |
| `search.spec.ts` | 42 | 1.1 min | webkit, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 1 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 7 |
| `settings.spec.ts` | 16 | 0.9 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 15 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 16 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 3 |
| `find.spec.ts` | 26 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 9 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 16 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 3 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 12 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 8 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 8 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `rbac.spec.ts` | 6 | 0.3 min | shard 9 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 5 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 2 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 10 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 4, repeat |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 16 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 14 |
| `shops.spec.ts` | 6 | 0.2 min | shard 12 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.2 min | shard 9 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 5 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 13 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 303.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 63.8 s |
