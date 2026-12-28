# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52284200928 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52284200928
- Commit: `c5776ca4ab728d150e7450c724fe2be8ae1c9031`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f905417aca00… (0 read)
- Repeat: 14 of 14 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1254 s
- Measured lane spread (DEC-375 b): mean 617 s, largest 746 s (lane 8, +21 %); within the 25 % limit
- Written (UTC): 2026-12-28T11:44:31.574Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

83 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 9 | shard 4, shard 11, shard 14 |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 13, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 5 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 5 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 4 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 13 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 4 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 9 · Sources: shard 4, shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-10 /auth/reset as visitor: loads clean and says every failed read ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 13, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · AT-77 an import whose end state asks a child first is refused whole at the commi ×1 · FCR-10 /auth/reset as visitor: loads clean and says every failed read ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-1 with every free slot in use the next baseline publish is refused naming th ×1 · SWP-4 a level ending within three days reminds the seller once; a second sweep a ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 208 of 208

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-28T11:25:43.793Z | 6.2 min |
| email | 2026-12-28T11:25:13.421Z | 0.3 min |
| webkit | 2026-12-28T11:25:09.997Z | 11.9 min |
| shard 1 | 2026-12-28T11:25:04.445Z | 10.3 min |
| shard 2 | 2026-12-28T11:25:34.921Z | 11.1 min |
| shard 3 | 2026-12-28T11:25:46.333Z | 10.9 min |
| shard 4 | 2026-12-28T11:25:36.154Z | 9.8 min |
| shard 5 | 2026-12-28T11:26:14.217Z | 9.2 min |
| shard 6 | 2026-12-28T11:26:23.766Z | 10.2 min |
| shard 7 | 2026-12-28T11:25:54.411Z | 9.3 min |
| shard 8 | 2026-12-28T11:26:19.061Z | 12.4 min |
| shard 9 | 2026-12-28T11:26:11.801Z | 10.1 min |
| shard 10 | 2026-12-28T11:25:38.989Z | 11.0 min |
| shard 11 | 2026-12-28T11:25:13.593Z | 9.5 min |
| shard 12 | 2026-12-28T11:29:18.211Z | 9.2 min |
| shard 13 | 2026-12-28T11:34:19.173Z | 9.2 min |
| shard 14 | 2026-12-28T11:29:25.624Z | 10.0 min |
| shard 15 | 2026-12-28T11:25:31.966Z | 10.9 min |
| shard 16 | 2026-12-28T11:28:50.878Z | 11.3 min |
| repeat | 2026-12-28T11:25:11.412Z | 4.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.8 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.0 min | shard 1 |
| `shell.spec.ts` | 234 | 9.6 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.4 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 6 |
| `admin-translations-console.spec.ts` | 48 | 7.6 min | smoke, shard 8 |
| `admin-screening.spec.ts` | 64 | 7.1 min | webkit, shard 16 |
| `admin-services.spec.ts` | 48 | 7.0 min | smoke, shard 15 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 6.6 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 10 |
| `posting-routes-catalog.spec.ts` | 196 | 5.8 min | shard 7, repeat |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 13 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 5 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 9 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 6 |
| `failure-crawl-public.spec.ts` | 36 | 4.5 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 11 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 10 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 13 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.8 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 26 | 3.7 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.6 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 2 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 3 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 1 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 12 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 14 |
| `search-rules.spec.ts` | 12 | 2.6 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.6 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 9 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 3 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 5 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 4 |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 3 |
| `press.spec.ts` | 22 | 1.3 min | shard 10 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 8 |
| `search.spec.ts` | 42 | 1.2 min | webkit, shard 9 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 12 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 6 |
| `my-listings-doors.spec.ts` | 36 | 0.9 min | shard 8 |
| `settings.spec.ts` | 16 | 0.8 min | shard 6 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 13 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 1 |
| `find.spec.ts` | 26 | 0.6 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 16 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 5 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 6 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 4 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 10 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 10 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 11 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 14 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 12 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 13 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `saved-searches.spec.ts` | 10 | 0.2 min | shard 7 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 2 |
| `shops.spec.ts` | 6 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 1 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 15 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 7 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 94.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 81.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 62.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 60.1 s |
