# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52496255769 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52496255769
- Commit: `a272163975f1b9067140f1e7d8f58cb1715fd1ca`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-948a0d7d6e88… (0 read)
- Repeat: 25 of 25 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1187 s
- Measured lane spread (DEC-375 b): mean 654 s, largest 781 s (lane 1, +19 %); within the 25 % limit
- Written (UTC): 2026-12-29T10:22:09.547Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 9, shard 11 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 1, shard 2, shard 9 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 12 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 1, shard 2 |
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

- Count: 8 · Sources: shard 9, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · CI-4 image tab: generate persists three assets and regenerate re-versions them @ ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 1, shard 2, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · CI-4 image tab: generate persists three assets and regenerate re-versions them @ ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 1, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-29T10:03:33.835Z | 6.3 min |
| email | 2026-12-29T10:04:26.971Z | 0.4 min |
| webkit | 2026-12-29T10:04:55.616Z | 14.1 min |
| shard 1 | 2026-12-29T10:07:24.859Z | 13.0 min |
| shard 2 | 2026-12-29T10:03:50.133Z | 10.2 min |
| shard 3 | 2026-12-29T10:04:29.652Z | 12.3 min |
| shard 4 | 2026-12-29T10:04:42.052Z | 11.0 min |
| shard 5 | 2026-12-29T10:04:31.669Z | 10.9 min |
| shard 6 | 2026-12-29T10:04:10.621Z | 9.8 min |
| shard 7 | 2026-12-29T10:04:14.452Z | 10.8 min |
| shard 8 | 2026-12-29T10:04:12.065Z | 10.6 min |
| shard 9 | 2026-12-29T10:04:37.871Z | 11.6 min |
| shard 10 | 2026-12-29T10:06:07.526Z | 12.2 min |
| shard 11 | 2026-12-29T10:04:22.379Z | 10.7 min |
| shard 12 | 2026-12-29T10:09:14.186Z | 8.9 min |
| shard 13 | 2026-12-29T10:03:22.864Z | 9.4 min |
| shard 14 | 2026-12-29T10:04:18.482Z | 11.4 min |
| shard 15 | 2026-12-29T10:04:39.290Z | 9.9 min |
| shard 16 | 2026-12-29T10:04:37.570Z | 11.6 min |
| repeat | 2026-12-29T10:06:57.431Z | 14.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-console.spec.ts` | 150 | 20.8 min | smoke, shard 8, repeat |
| `shell.spec.ts` | 234 | 11.3 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 30 | 9.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.9 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.2 min | webkit, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.2 min | shard 10 |
| `admin-services.spec.ts` | 48 | 6.9 min | smoke, shard 13 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 6.7 min | webkit, shard 10 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 8 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 15 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 6 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.7 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.6 min | shard 9 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 11 |
| `admin-attributes-editor.spec.ts` | 38 | 5.1 min | shard 16 |
| `admin-categories-console.spec.ts` | 36 | 5.1 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 13 |
| `failure-crawl-public.spec.ts` | 36 | 5.0 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 5 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 3 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 9 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 4.6 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 4.2 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 1 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.0 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.0 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.5 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 26 | 3.3 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 15 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 11 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 12 |
| `admin-attributes-import.spec.ts` | 44 | 2.7 min | shard 7 |
| `search-rules.spec.ts` | 14 | 2.6 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 8 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 3 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 12 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 2 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 9 |
| `press.spec.ts` | 22 | 1.6 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 32 | 1.6 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 4 |
| `user-guides.spec.ts` | 20 | 1.5 min | shard 9 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 1 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 10 |
| `search.spec.ts` | 42 | 1.2 min | webkit, shard 3 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 2 |
| `saved-searches.spec.ts` | 22 | 1.0 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 11 |
| `settings.spec.ts` | 16 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 10 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 16 |
| `find.spec.ts` | 26 | 0.6 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 7 |
| `shell-bands.spec.ts` | 16 | 0.6 min | smoke, shard 16 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 11 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 10 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 3 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 14 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 7 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 13 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `shops.spec.ts` | 6 | 0.2 min | shard 10 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 11 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 12 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 13 |
| `admin-ai-providers.spec.ts` | 10 | 0.2 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.1 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 13 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 306.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 118.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 89.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 83.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 81.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 68.6 s |
