# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52895266489 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52895266489
- Commit: `b5369604e37975d04432402fab8377b4f42c3b5e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b07e5c0fc9f9… (0 read)
- Repeat: 4 of 4 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1203 s
- Measured lane spread (DEC-375 b): mean 635 s, largest 799 s (lane 2, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-31T03:58:56.093Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 5, shard 15 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 5, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 16 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 12 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 5, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · AT-12 an approved am attribute label renders in am and falls back to EN ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 5, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AT-12 an approved am attribute label renders in am and falls back to EN ×1 · FS-10 nothing anywhere: the invitation card comes first, with the category and t ×1 · FS-4 nothing in the chosen place: the invitation first, then the wider place ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FS-7 a card without a photo draws the nearest category picture, else the placeho ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FS-7 a card without a photo draws the nearest category picture, else the placeho ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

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
| smoke | 2026-12-31T03:45:02.267Z | 5.8 min |
| email | 2026-12-31T03:43:42.461Z | 0.4 min |
| webkit | 2026-12-31T03:42:39.084Z | 11.1 min |
| shard 1 | 2026-12-31T03:43:10.189Z | 11.0 min |
| shard 2 | 2026-12-31T03:43:36.695Z | 13.3 min |
| shard 3 | 2026-12-31T03:43:51.549Z | 11.7 min |
| shard 4 | 2026-12-31T03:43:37.613Z | 11.4 min |
| shard 5 | 2026-12-31T03:43:00.576Z | 9.3 min |
| shard 6 | 2026-12-31T03:42:57.199Z | 9.2 min |
| shard 7 | 2026-12-31T03:42:47.987Z | 9.4 min |
| shard 8 | 2026-12-31T03:45:41.330Z | 9.3 min |
| shard 9 | 2026-12-31T03:43:34.227Z | 11.0 min |
| shard 10 | 2026-12-31T03:43:01.399Z | 9.2 min |
| shard 11 | 2026-12-31T03:44:33.016Z | 11.4 min |
| shard 12 | 2026-12-31T03:44:34.558Z | 11.9 min |
| shard 13 | 2026-12-31T03:43:11.170Z | 11.2 min |
| shard 14 | 2026-12-31T03:42:36.024Z | 10.4 min |
| shard 15 | 2026-12-31T03:48:26.292Z | 9.5 min |
| shard 16 | 2026-12-31T03:42:59.989Z | 10.2 min |
| repeat | 2026-12-31T03:42:48.713Z | 3.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.0 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.7 min | shard 1 |
| `shell.spec.ts` | 234 | 10.7 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.9 min | shard 3 |
| `admin-translations-console.spec.ts` | 50 | 7.2 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 5 |
| `admin-services.spec.ts` | 48 | 6.2 min | smoke, shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.1 min | shard 12 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 11 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 4 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 7 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 5.7 min | shard 16 |
| `admin-categories-console.spec.ts` | 36 | 5.6 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 5.4 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 12 |
| `choice-lists.spec.ts` | 96 | 5.0 min | shard 12 |
| `failure-crawl-public.spec.ts` | 38 | 4.9 min | shard 11 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 2 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 3 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 6 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 11 |
| `permissions-move.spec.ts` | 56 | 4.0 min | shard 5, repeat |
| `admin-attributes-editor.spec.ts` | 38 | 4.0 min | shard 10 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 10 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.8 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 1 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 26 | 3.3 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 6 |
| `search-rules.spec.ts` | 14 | 3.0 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 2 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 5 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 8 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 6 |
| `admin-attributes-import.spec.ts` | 44 | 2.4 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 11 |
| `saved-searches.spec.ts` | 32 | 1.9 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `press.spec.ts` | 22 | 1.5 min | shard 12 |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 16 |
| `search.spec.ts` | 44 | 1.4 min | webkit, shard 12 |
| `posting-routes-catalog.spec.ts` | 32 | 1.3 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 13 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 9 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 4 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 3 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 14 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 9 |
| `find.spec.ts` | 32 | 0.8 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 1 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 12 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 7 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 4 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 3 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 1 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 14 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 1 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 11 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 13 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 16 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `shops.spec.ts` | 6 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 2 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 10 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 7 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 12 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 15 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 1 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 112.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 94.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 84.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 81.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 80.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 65.9 s |
