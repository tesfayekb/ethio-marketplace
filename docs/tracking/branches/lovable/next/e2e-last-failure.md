# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52422289379 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52422289379
- Commit: `a33a23208d7cc9360b59f208d0653d70ad0657db`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-02347c6a8152… (0 read)
- Repeat: 33 of 150 tests repeated — specs directly changed 3/3, importers of a changed helper 2/12; budget 1191 s
- Measured lane spread (DEC-375 b): mean 632 s, largest 788 s (lane 13, +25 %); within the 25 % limit
- Written (UTC): 2026-12-29T01:34:40.210Z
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
| `screening-start screening job [account id] rules refused transport` | 8 | shard 2, shard 5 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 9, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 2, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 13 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 5, shard 9 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 2 | shard 10, shard 11 |
| `categories file too large` (quiet) | 2 | shard 13 |
| `categories nulByte` (quiet) | 2 | shard 13 |
| `categories unknownColumn` (quiet) | 2 | shard 13 |
| `countries badHeader` (quiet) | 2 | shard 13 |
| `countries nulByte` (quiet) | 2 | shard 13 |
| `countries tooManyRows` (quiet) | 2 | shard 13 |
| `countries unknownColumn` (quiet) | 2 | shard 13 |
| `countries wrongFile` (quiet) | 2 | shard 13 |
| `definitions nulByte` (quiet) | 2 | shard 13 |
| `definitions tooManyRows` (quiet) | 2 | shard 13 |
| `definitions unknownColumn` (quiet) | 2 | shard 13 |
| `links unknownColumn` (quiet) | 2 | shard 13 |
| `locations badHeader` (quiet) | 2 | shard 13 |
| `locations file too large` (quiet) | 2 | shard 13 |
| `locations nulByte` (quiet) | 2 | shard 13 |
| `locations unknownColumn` (quiet) | 2 | shard 13 |
| `locations wrongFile` (quiet) | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 2, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-17 an inherited row names its origin and clears the child's card flag ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 9, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×3 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 5, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · STAFF-E1 a staff account with no verified factor meets the setup and no staff sc ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 2 · Sources: shard 10, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-29 an imported label_am is pending, silent when blank, and undone ×1 · AT-58 a rank swap within one category imports through the route ×1 · MLA-5 Mark as sold asks first; then the ad is sold for good (D175 1) ×1 · SGB-4 adjacent bands meet with one groove and one last-row drop (360, dark) ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 220 of 220

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-29T01:11:34.300Z | 6.8 min |
| email | 2026-12-29T01:10:12.630Z | 0.4 min |
| webkit | 2026-12-29T01:10:32.899Z | 11.4 min |
| shard 1 | 2026-12-29T01:11:11.252Z | 11.5 min |
| shard 2 | 2026-12-29T01:10:15.901Z | 10.5 min |
| shard 3 | 2026-12-29T01:10:40.787Z | 10.7 min |
| shard 4 | 2026-12-29T01:11:26.889Z | 11.2 min |
| shard 5 | 2026-12-29T01:10:42.897Z | 8.1 min |
| shard 6 | 2026-12-29T01:11:18.893Z | 12.0 min |
| shard 7 | 2026-12-29T01:11:17.797Z | 11.0 min |
| shard 8 | 2026-12-29T01:11:12.547Z | 10.6 min |
| shard 9 | 2026-12-29T01:15:11.194Z | 10.4 min |
| shard 10 | 2026-12-29T01:12:51.854Z | 9.8 min |
| shard 11 | 2026-12-29T01:09:59.243Z | 8.8 min |
| shard 12 | 2026-12-29T01:10:39.790Z | 9.4 min |
| shard 13 | 2026-12-29T01:11:50.378Z | 13.1 min |
| shard 14 | 2026-12-29T01:11:15.558Z | 11.7 min |
| shard 15 | 2026-12-29T01:10:36.624Z | 9.7 min |
| shard 16 | 2026-12-29T01:12:18.928Z | 9.9 min |
| repeat | 2026-12-29T01:11:42.249Z | 15.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.3 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.3 min | shard 3 |
| `shell.spec.ts` | 234 | 9.7 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 24 | 9.5 min | shard 16, repeat |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.4 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.6 min | webkit, shard 6 |
| `search-rules.spec.ts` | 42 | 7.7 min | shard 1, repeat |
| `admin-translations-console.spec.ts` | 48 | 7.5 min | smoke, shard 7 |
| `import-security.spec.ts` | 36 | 7.1 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 13 |
| `auth-signout.spec.ts` | 48 | 6.5 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 6.4 min | shard 8 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 12 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 5 |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 7 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 16 |
| `ad-page.spec.ts` | 104 | 5.8 min | webkit, shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 10 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 5.0 min | smoke, shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.0 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 4.8 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 6 |
| `admin-translations-governance.spec.ts` | 36 | 4.6 min | smoke, shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 9 |
| `failure-crawl-public.spec.ts` | 36 | 4.4 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 2 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 1 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 28 | 4.0 min | shard 10, repeat |
| `failure-crawl-member-public.spec.ts` | 20 | 3.6 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 13 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 8 |
| `user-guides.spec.ts` | 60 | 2.8 min | shard 8, repeat |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 11 |
| `saved-searches.spec.ts` | 66 | 2.7 min | shard 8, repeat |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 13 |
| `admin-guides.spec.ts` | 28 | 2.5 min | shard 5 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 15 |
| `phone-frame.spec.ts` | 30 | 2.2 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 2 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 9 |
| `press.spec.ts` | 22 | 1.6 min | shard 9 |
| `search.spec.ts` | 42 | 1.6 min | webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 28 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 3 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 14 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 6 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `find.spec.ts` | 26 | 0.7 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 2 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 16 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.6 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 7 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 10 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 5 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 9 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 2 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 2 |
| `shops.spec.ts` | 6 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 3 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 5 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 12 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 89.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 83.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 77.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.7 s |
