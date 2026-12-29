# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52438446397 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52438446397
- Commit: `2768825148f8c1ba30b37d7d9ed168d601af677f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0beb5d506e1b… (0 read)
- Repeat: 68 of 1892 tests repeated — specs directly changed 5/7, importers of a changed helper 3/162; budget 1193 s
- Measured lane spread (DEC-375 b): mean 642 s, largest 833 s (lane 1, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-29T03:29:32.211Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

91 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 9, shard 11 |
| `definitions badHeader` (quiet) | 8 | shard 5, shard 14, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 5, shard 14, repeat |
| `screening-start screening job [account id] first refused transport` | 6 | shard 1, shard 9, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 13 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 1, shard 7, shard 11 |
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
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 13 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 11 |

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 9, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 1, shard 9, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-92 /admin/safety/languages as staff: loads clean and says every failed read ×1 · LDR-7 promote_options answers the ad's reach and each reach row by set_listing_r ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 1, shard 7, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FS-9 four listings in the chosen place: no card after them until the list ends,  ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AP-51 the first photo is in the server's page at its signed link, loads at once  ×1 · CT-37 undoing a category delete restores its attribute links or names the skippe ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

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
| smoke | 2026-12-29T03:12:25.549Z | 5.9 min |
| email | 2026-12-29T03:12:25.766Z | 0.4 min |
| webkit | 2026-12-29T03:11:27.748Z | 10.9 min |
| shard 1 | 2026-12-29T03:12:36.469Z | 13.9 min |
| shard 2 | 2026-12-29T03:11:18.458Z | 10.3 min |
| shard 3 | 2026-12-29T03:12:13.256Z | 10.7 min |
| shard 4 | 2026-12-29T03:12:07.738Z | 10.1 min |
| shard 5 | 2026-12-29T03:12:33.851Z | 10.7 min |
| shard 6 | 2026-12-29T03:14:37.448Z | 12.3 min |
| shard 7 | 2026-12-29T03:12:29.618Z | 10.6 min |
| shard 8 | 2026-12-29T03:12:00.653Z | 8.9 min |
| shard 9 | 2026-12-29T03:12:52.122Z | 10.9 min |
| shard 10 | 2026-12-29T03:12:56.269Z | 11.6 min |
| shard 11 | 2026-12-29T03:12:42.834Z | 11.5 min |
| shard 12 | 2026-12-29T03:12:22.413Z | 10.3 min |
| shard 13 | 2026-12-29T03:12:13.957Z | 9.8 min |
| shard 14 | 2026-12-29T03:14:48.238Z | 9.1 min |
| shard 15 | 2026-12-29T03:16:34.707Z | 9.7 min |
| shard 16 | 2026-12-29T03:12:03.313Z | 10.8 min |
| repeat | 2026-12-29T03:13:47.911Z | 14.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 114 | 12.6 min | shard 10, repeat |
| `shell.spec.ts` | 234 | 11.1 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.6 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 9.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.9 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 9 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 11 |
| `import-security.spec.ts` | 36 | 6.7 min | shard 5 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 14 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 44 | 6.1 min | shard 8, repeat |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 7 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.8 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 16 |
| `admin-attributes-import.spec.ts` | 132 | 5.4 min | shard 14, repeat |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.2 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 15 |
| `failure-crawl-public.spec.ts` | 36 | 5.0 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.9 min | smoke, shard 1 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 9 |
| `admin-attributes-links.spec.ts` | 38 | 4.6 min | shard 14, repeat |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 3 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 6 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 16 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.0 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.0 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 3.6 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 3 |
| `one-line-slots-admin.spec.ts` | 26 | 3.3 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 9 |
| `posting-routes-catalog.spec.ts` | 96 | 3.0 min | shard 13, repeat |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 14 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 8 |
| `search-rules.spec.ts` | 14 | 2.6 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 2.6 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 13 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 2 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 15 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 7 |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 12 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 9 |
| `saved-searches.spec.ts` | 22 | 1.3 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 11 |
| `search.spec.ts` | 42 | 1.3 min | webkit, shard 5 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 4 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 1 |
| `press.spec.ts` | 22 | 1.1 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 10 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 2 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 6 |
| `settings.spec.ts` | 16 | 0.9 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 10, repeat |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 10 |
| `messages-seller-tools.spec.ts` | 26 | 0.6 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.6 min | shard 7 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 12 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `find.spec.ts` | 26 | 0.5 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 13 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 13 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 4 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 5 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 7 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 12 |
| `admin-ai-providers.spec.ts` | 30 | 0.3 min | shard 7, repeat |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 1 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 11 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 13 |
| `shops.spec.ts` | 6 | 0.2 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 11 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 12, repeat |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 10 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 4 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 1 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 1 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-93 /admin/safety/quality as staff: loads clean and says every failed read | mobile-360 | 61.9 s |
