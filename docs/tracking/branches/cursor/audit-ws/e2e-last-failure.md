# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52907635199 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52907635199
- Commit: `c96f9fd408dafc30bf8dcb838bb23354ac280729`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a1ef2607e469… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 640 s, largest 751 s (lane 4, +17 %); within the 25 % limit
- Written (UTC): 2026-12-31T05:42:14.125Z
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
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 14 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 2, shard 4, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 9 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 9 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 4, shard 13 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 4 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 2, shard 4, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 4, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 4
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
| smoke | 2026-12-31T05:23:58.608Z | 6.2 min |
| email | 2026-12-31T05:24:21.543Z | 0.4 min |
| webkit | 2026-12-31T05:23:52.336Z | 11.7 min |
| shard 1 | 2026-12-31T05:23:25.800Z | 11.0 min |
| shard 2 | 2026-12-31T05:23:38.991Z | 10.3 min |
| shard 3 | 2026-12-31T05:24:37.298Z | 11.7 min |
| shard 4 | 2026-12-31T05:24:35.068Z | 12.5 min |
| shard 5 | 2026-12-31T05:25:44.281Z | 9.3 min |
| shard 6 | 2026-12-31T05:24:41.776Z | 10.6 min |
| shard 7 | 2026-12-31T05:24:04.846Z | 9.7 min |
| shard 8 | 2026-12-31T05:23:31.531Z | 9.2 min |
| shard 9 | 2026-12-31T05:24:54.664Z | 10.4 min |
| shard 10 | 2026-12-31T05:27:36.568Z | 11.5 min |
| shard 11 | 2026-12-31T05:24:08.241Z | 9.8 min |
| shard 12 | 2026-12-31T05:25:25.482Z | 12.3 min |
| shard 13 | 2026-12-31T05:24:09.392Z | 10.7 min |
| shard 14 | 2026-12-31T05:25:51.461Z | 11.9 min |
| shard 15 | 2026-12-31T05:23:19.165Z | 11.3 min |
| shard 16 | 2026-12-31T05:23:52.172Z | 8.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.9 min | shard 4 |
| `shell.spec.ts` | 234 | 10.2 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.9 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 7.3 min | webkit, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 7.1 min | webkit, shard 12 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 10 |
| `admin-translations-console.spec.ts` | 50 | 6.5 min | smoke, shard 8 |
| `admin-services.spec.ts` | 48 | 6.2 min | smoke, shard 5 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.0 min | shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.9 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 13 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 38 | 5.2 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 15 |
| `admin-categories-console.spec.ts` | 36 | 5.2 min | shard 9 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 10 |
| `failure-crawl-public.spec.ts` | 38 | 4.9 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 15 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 4.7 min | shard 14 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 1 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 3 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 26 | 4.4 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 4.3 min | smoke, shard 6 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 1 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 9 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.8 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 16 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.2 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 14 |
| `admin-guides.spec.ts` | 28 | 3.1 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.9 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 16 |
| `search-rules.spec.ts` | 14 | 2.6 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 2 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 11 |
| `admin-attributes-import.spec.ts` | 44 | 2.1 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 6 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 5 |
| `saved-searches.spec.ts` | 32 | 1.8 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `posting-routes-catalog.spec.ts` | 32 | 1.6 min | shard 14 |
| `search.spec.ts` | 44 | 1.6 min | webkit, shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 10 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 9 |
| `press.spec.ts` | 22 | 1.4 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 15 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 10 |
| `post-wizard-market.spec.ts` | 4 | 1.0 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 1 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 1 |
| `find.spec.ts` | 32 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 7 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 3 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 8 |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 10 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 3 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 9 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 3 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 12 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `messages-seller-tools.spec.ts` | 26 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `help-page.spec.ts` | 8 | 0.2 min | shard 2 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 5 |
| `shops.spec.ts` | 6 | 0.1 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 13 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 16 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 11 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 3 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 303.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 112.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 92.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 82.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 78.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
