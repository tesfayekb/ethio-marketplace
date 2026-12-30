# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52781557342 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52781557342
- Commit: `0ba5a06c1a2fa3bcf3cb77c46dbb338257061d9d`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-1e80615cadd5… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 636 s, largest 787 s (lane 1, +24 %); within the 25 % limit
- Written (UTC): 2026-12-30T15:58:29.291Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

82 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 9, shard 13 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 7 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 10 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 10 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 10 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 7, shard 9 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 2 | shard 9, shard 15 |
| `categories file too large` (quiet) | 2 | shard 10 |
| `categories nulByte` (quiet) | 2 | shard 10 |
| `categories unknownColumn` (quiet) | 2 | shard 10 |
| `countries badHeader` (quiet) | 2 | shard 10 |
| `countries nulByte` (quiet) | 2 | shard 10 |
| `countries tooManyRows` (quiet) | 2 | shard 10 |
| `countries unknownColumn` (quiet) | 2 | shard 10 |
| `countries wrongFile` (quiet) | 2 | shard 10 |
| `definitions nulByte` (quiet) | 2 | shard 10 |
| `definitions tooManyRows` (quiet) | 2 | shard 10 |
| `definitions unknownColumn` (quiet) | 2 | shard 10 |
| `links unknownColumn` (quiet) | 2 | shard 10 |
| `locations badHeader` (quiet) | 2 | shard 10 |
| `locations file too large` (quiet) | 2 | shard 10 |
| `locations nulByte` (quiet) | 2 | shard 10 |
| `locations unknownColumn` (quiet) | 2 | shard 10 |
| `locations wrongFile` (quiet) | 2 | shard 10 |
| `strings badHeader` (quiet) | 2 | shard 10 |
| `strings emptyFile` (quiet) | 2 | shard 10 |
| `strings nulByte` (quiet) | 2 | shard 10 |
| `strings tooManyRows` (quiet) | 2 | shard 10 |
| `strings unknownColumn` (quiet) | 2 | shard 10 |
| `strings wrongFile` (quiet) | 2 | shard 10 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 9, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · SGB-1 content bands share Sage; panel header belongs to rail (390, light) ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AL-23 Edit changes a specification: a refusal under its control, then the answer ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 7, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · SGB-2 track and segments keep their geometry (834, dark) ×1 · SSD-1 a refused ad's panel shows its reason, its fix, who decided and Fix it, wh ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 2 · Sources: shard 9, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AP-34 seller_feed_page: the seller's live ads by his alias in the feed's order,  ×1 · AT-37 a delete after the file's own unlink is accepted and undone ×1 · CT-19 a create and a rename commit through the doors and undo ×1 · SC-16 a reviewer without a fresh second factor cannot decide ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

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
| smoke | 2026-12-30T15:37:05.888Z | 6.0 min |
| email | 2026-12-30T15:36:11.325Z | 0.3 min |
| webkit | 2026-12-30T15:37:39.247Z | 15.2 min |
| shard 1 | 2026-12-30T15:37:39.188Z | 13.1 min |
| shard 2 | 2026-12-30T15:36:45.867Z | 10.9 min |
| shard 3 | 2026-12-30T15:37:29.739Z | 11.4 min |
| shard 4 | 2026-12-30T15:37:24.435Z | 12.0 min |
| shard 5 | 2026-12-30T15:37:30.774Z | 9.7 min |
| shard 6 | 2026-12-30T15:39:49.222Z | 9.8 min |
| shard 7 | 2026-12-30T15:36:47.880Z | 10.9 min |
| shard 8 | 2026-12-30T15:36:47.603Z | 8.9 min |
| shard 9 | 2026-12-30T15:36:53.769Z | 9.6 min |
| shard 10 | 2026-12-30T15:37:22.779Z | 12.6 min |
| shard 11 | 2026-12-30T15:36:38.792Z | 9.7 min |
| shard 12 | 2026-12-30T15:38:25.416Z | 12.3 min |
| shard 13 | 2026-12-30T15:37:57.321Z | 10.7 min |
| shard 14 | 2026-12-30T15:36:47.433Z | 8.7 min |
| shard 15 | 2026-12-30T15:36:46.389Z | 9.3 min |
| shard 16 | 2026-12-30T15:38:15.285Z | 10.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.1 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.2 min | shard 4 |
| `shell.spec.ts` | 234 | 9.8 min | shard 2 |
| `admin-services.spec.ts` | 48 | 7.6 min | smoke, shard 10 |
| `import-security.spec.ts` | 36 | 7.5 min | shard 10 |
| `admin-listings.spec.ts` | 82 | 7.5 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 12 |
| `admin-translations-console.spec.ts` | 50 | 6.6 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 6 |
| `ad-page.spec.ts` | 104 | 6.4 min | webkit, shard 1 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 13 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 9 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.5 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 36 | 5.4 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 15 |
| `failure-crawl-public.spec.ts` | 38 | 4.6 min | shard 14 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.6 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.5 min | smoke, shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 3 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 4.1 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 10 |
| `admin-attributes-editor.spec.ts` | 38 | 3.9 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 13 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.8 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.7 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 16 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 3.3 min | webkit, shard 12 |
| `admin-guides.spec.ts` | 28 | 3.2 min | shard 16 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 9 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 6 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 15 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 12 |
| `search-rules.spec.ts` | 14 | 2.4 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 1 |
| `admin-attributes-import.spec.ts` | 44 | 2.1 min | shard 6 |
| `phone-frame.spec.ts` | 30 | 2.1 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 6 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 15 |
| `press.spec.ts` | 22 | 1.6 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 4 |
| `saved-searches.spec.ts` | 32 | 1.5 min | shard 5 |
| `search.spec.ts` | 44 | 1.4 min | webkit, shard 3 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 3 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 8 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 2 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 15 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 16 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 4 |
| `find.spec.ts` | 32 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 13 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 9 |
| `settings.spec.ts` | 16 | 0.7 min | shard 16 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 16 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 2 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 12 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 2 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 1 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 7 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 3 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 11 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 14 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `shops.spec.ts` | 6 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 12 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 3 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 3 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 15 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 305.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 116.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 99.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 87.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 85.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 84.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 83.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 68.8 s |
