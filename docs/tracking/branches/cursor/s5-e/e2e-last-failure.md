# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52237961753 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52237961753
- Commit: `f1caaa30c2dc256023183ca04332849fb734f569`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-90641acc01c7… (0 read)
- Repeat: 31 of 31 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1160 s
- Measured lane spread (DEC-375 b): mean 599 s, largest 691 s (lane 5, +15 %); within the 25 % limit
- Written (UTC): 2026-12-28T06:43:04.680Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 7, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 11 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 12, shard 15 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 3 | shard 7, shard 8 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 10, shard 12 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 7, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · PW-27 the mobile strip walks back to a step already done, and no further ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 12, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · SP-3 absolute: continuous activity does not save the session ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 3 · Sources: shard 7, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AL-25 Edit refuses an enforcer without a second factor, and writes nothing ×1 · AP-34 seller_feed_page: the seller's live ads by his alias in the feed's order,  ×1 · AP-6 views count once per address and never for the owner; shares count by chann ×1 · AT-21 a changed link commits and the batch undoes ×1 · AT-29 an imported label_am is pending, silent when blank, and undone ×1 · AT-37 a delete after the file's own unlink is accepted and undone ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 10, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PW-47 a level lists the host's own children first, guests next and other- last ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · SO-9 a deactivated account's password sign-in never shows the signed-in screen ( ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 204 of 204

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-28T06:23:04.539Z | 6.4 min |
| email | 2026-12-28T06:20:57.275Z | 0.4 min |
| webkit | 2026-12-28T06:21:23.074Z | 13.2 min |
| shard 1 | 2026-12-28T06:20:37.057Z | 11.0 min |
| shard 2 | 2026-12-28T06:20:15.851Z | 10.2 min |
| shard 3 | 2026-12-28T06:22:06.028Z | 10.0 min |
| shard 4 | 2026-12-28T06:19:59.276Z | 10.6 min |
| shard 5 | 2026-12-28T06:21:06.288Z | 11.5 min |
| shard 6 | 2026-12-28T06:21:11.312Z | 10.9 min |
| shard 7 | 2026-12-28T06:20:06.535Z | 8.9 min |
| shard 8 | 2026-12-28T06:20:23.781Z | 8.9 min |
| shard 9 | 2026-12-28T06:22:22.043Z | 9.6 min |
| shard 10 | 2026-12-28T06:20:02.958Z | 10.0 min |
| shard 11 | 2026-12-28T06:23:21.292Z | 9.4 min |
| shard 12 | 2026-12-28T06:20:04.140Z | 9.8 min |
| shard 13 | 2026-12-28T06:20:41.699Z | 9.3 min |
| shard 14 | 2026-12-28T06:21:16.509Z | 10.3 min |
| shard 15 | 2026-12-28T06:25:03.291Z | 9.4 min |
| shard 16 | 2026-12-28T06:20:39.156Z | 9.9 min |
| repeat | 2026-12-28T06:22:19.851Z | 19.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.6 min | shard 1 |
| `shell.spec.ts` | 234 | 9.8 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 9.6 min | shard 2 |
| `search-rules.spec.ts` | 48 | 9.3 min | shard 9, repeat |
| `exchange-rates.spec.ts` | 40 | 9.1 min | shard 5, repeat |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.6 min | shard 4 |
| `admin-services.spec.ts` | 48 | 8.1 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 7 |
| `search.spec.ts` | 168 | 6.4 min | webkit, shard 5, repeat |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 8 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 2 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 12 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.5 min | shard 14 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.1 min | webkit, shard 11 |
| `admin-categories-console.spec.ts` | 34 | 5.1 min | shard 13 |
| `failure-crawl-public.spec.ts` | 34 | 5.0 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.0 min | shard 16 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 6 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 5 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 8 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.3 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 1 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 13 |
| `admin-guides.spec.ts` | 28 | 3.0 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 22 | 2.9 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 11 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 7 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 1 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 4 |
| `press.spec.ts` | 22 | 1.3 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 10 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 6 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 12 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 7 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 1 |
| `settings.spec.ts` | 16 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 8 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 5 |
| `find.spec.ts` | 26 | 0.5 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 15 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 12 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 13 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 1 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 6 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 3 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 6 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 13 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 2 |
| `screening-readings.spec.ts` | 14 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 8 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 11 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `saved-searches.spec.ts` | 10 | 0.2 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 8 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 15 |
| `shops.spec.ts` | 6 | 0.1 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 12 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 10 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 4 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 1 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 88.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 62.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 59.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 59.7 s |
