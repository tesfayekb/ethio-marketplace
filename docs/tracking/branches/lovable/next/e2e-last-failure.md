# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52073832308
- Commit: `1505fdd52bb45cdcac362fb264116fb820e9d37e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-87f657f6075c… (1 read: 52073231388 not green)
- Repeat: 23 of 134 tests repeated — specs directly changed 2/2, importers of a changed helper 2/12; budget 1200 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1 recorded no results
- Written (UTC): 2026-12-27T07:45:41.310Z
- Passed: 3140 · Skipped: 341 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: shard 1
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

86 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 4, shard 5 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 4, shard 10, shard 15 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 10 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 13 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 10 |
| `categories file too large` (quiet) | 2 | shard 8 |
| `categories nulByte` (quiet) | 2 | shard 8 |
| `categories unknownColumn` (quiet) | 2 | shard 8 |
| `countries badHeader` (quiet) | 2 | shard 8 |
| `countries nulByte` (quiet) | 2 | shard 8 |
| `countries tooManyRows` (quiet) | 2 | shard 8 |
| `countries unknownColumn` (quiet) | 2 | shard 8 |
| `countries wrongFile` (quiet) | 2 | shard 8 |
| `definitions nulByte` (quiet) | 2 | shard 8 |
| `definitions tooManyRows` (quiet) | 2 | shard 8 |
| `definitions unknownColumn` (quiet) | 2 | shard 8 |
| `links unknownColumn` (quiet) | 2 | shard 8 |
| `locations badHeader` (quiet) | 2 | shard 8 |
| `locations file too large` (quiet) | 2 | shard 8 |
| `locations nulByte` (quiet) | 2 | shard 8 |
| `locations unknownColumn` (quiet) | 2 | shard 8 |
| `locations wrongFile` (quiet) | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 4, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 4, shard 10, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · VP-10 a browser pick saved before D106 (no time) loses to the account's place ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 208 of 208

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: shard 1

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-27T07:21:29.288Z | 5.8 min |
| email | 2026-12-27T07:21:53.357Z | 0.4 min |
| webkit | 2026-12-27T07:22:06.103Z | 14.4 min |
| shard 2 | 2026-12-27T07:24:04.503Z | 9.5 min |
| shard 3 | 2026-12-27T07:26:33.587Z | 10.7 min |
| shard 4 | 2026-12-27T07:21:57.191Z | 10.8 min |
| shard 5 | 2026-12-27T07:24:03.465Z | 11.6 min |
| shard 6 | 2026-12-27T07:24:44.040Z | 11.1 min |
| shard 7 | 2026-12-27T07:22:23.073Z | 11.5 min |
| shard 8 | 2026-12-27T07:21:49.121Z | 8.2 min |
| shard 9 | 2026-12-27T07:31:27.826Z | 9.7 min |
| shard 10 | 2026-12-27T07:23:01.032Z | 10.1 min |
| shard 11 | 2026-12-27T07:21:25.500Z | 8.6 min |
| shard 12 | 2026-12-27T07:21:29.838Z | 10.0 min |
| shard 13 | 2026-12-27T07:22:01.606Z | 11.3 min |
| shard 14 | 2026-12-27T07:21:51.643Z | 10.9 min |
| shard 15 | 2026-12-27T07:23:24.117Z | 11.6 min |
| shard 16 | 2026-12-27T07:21:52.866Z | 8.8 min |
| repeat | 2026-12-27T07:21:35.189Z | 12.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 24 | 12.4 min | shard 4, repeat |
| `failure-crawl-admin-content.spec.ts` | 24 | 9.8 min | shard 4, repeat |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.0 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.0 min | shard 2 |
| `admin-services.spec.ts` | 48 | 8.6 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 7.6 min | smoke, shard 7 |
| `dialogs.spec.ts` | 36 | 7.5 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 6.7 min | webkit, shard 15 |
| `admin-listings.spec.ts` | 82 | 6.7 min | webkit, shard 9 |
| `admin-categories-console.spec.ts` | 34 | 6.3 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 13 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 14 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 5.7 min | shard 7 |
| `ad-page.spec.ts` | 104 | 5.5 min | webkit, shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 11 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 4.8 min | smoke, shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 4.8 min | shard 6 |
| `failure-crawl-public.spec.ts` | 34 | 4.7 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 16 |
| `search-rules.spec.ts` | 30 | 4.6 min | shard 14, repeat |
| `my-listings-ad.spec.ts` | 38 | 4.6 min | shard 15 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 10 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 10 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 16 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.6 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 11 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 24 | 3.0 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 2 |
| `failure-crawl-member-account.spec.ts` | 22 | 2.9 min | shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 2.9 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 3 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 14 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 10 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 15 |
| `admin-guides.spec.ts` | 26 | 2.4 min | shard 2 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 6 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 10 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 8 |
| `find.spec.ts` | 78 | 1.7 min | shard 6, repeat |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 5 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 4 |
| `exchange-rates.spec.ts` | 8 | 1.5 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 14 |
| `press.spec.ts` | 22 | 1.0 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 10 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 2 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 7 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 11 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 13 |
| `layout.spec.ts` | 18 | 0.8 min | webkit, shard 5 |
| `search.spec.ts` | 34 | 0.8 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 15 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 4 | 0.5 min | smoke |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 2 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 9 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 10 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 6 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 16 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 9 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 11 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 11 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 4 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 13 |
| `shops.spec.ts` | 6 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 12 |
| `ad-translation-counts.spec.ts` | 10 | 0.1 min | smoke |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 3 |
| `submenu.spec.ts` | 4 | 0.1 min | smoke |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 5 |
| `shell-bands.spec.ts` | 2 | 0.0 min | smoke |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 84.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 77.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 69.0 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.8 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52073832308-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52073832308-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52073832308-local-webkit
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 68 (pool 3, fresh 65)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 52073832308-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 50 (pool 4, fresh 46)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 52073832308-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 75 (pool 2, fresh 73)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 89 user(s) owned by process 52073832308-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 74 (pool 4, fresh 70)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 52073832308-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52073832308-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 58 (pool 4, fresh 54)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 52073832308-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 38 (pool 4, fresh 34)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 52073832308-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 52073832308-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52073832308-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 52073832308-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 52073832308-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 75 user(s) owned by process 52073832308-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 56 (pool 4, fresh 52)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 52073832308-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52073832308-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 2, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 52073832308-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 52073832308-local-repeat
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓  390 [desktop-1280] › e2e/shell.spec.ts:2871:3 › L4b location picker › the location row uses the width-specific label (819ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  391 [desktop-1280] › e2e/shell.spec.ts:2890:3 › L4b location picker › LS-3 an open market is guessed from the edge country, never saved (876ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
  ✓  392 [desktop-1280] › e2e/shell.spec.ts:2902:3 › L4b location picker › LS-4 a closed market is not guessed (834ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓  393 [desktop-1280] › e2e/shell.spec.ts:2916:3 › L4b location picker › LS-5 no header and no cookie: no guess, and the markets route caches (816ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  394 [desktop-1280] › e2e/shell.spec.ts:3016:3 › L4b location picker › LS-6 the nearest curated metro wins by geometry (7.9s)
```
