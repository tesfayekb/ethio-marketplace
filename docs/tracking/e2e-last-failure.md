# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52618820842 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52618820842
- Commit: `b1c7ba58e1858c345d26e058b027e70b5f38df7c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-005cb94104ac… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 648 s, largest 789 s (lane 15, +22 %); within the 25 % limit
- Written (UTC): 2026-12-29T22:08:47.841Z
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
| `screening-start screening job [account id] rules refused transport` | 9 | shard 10, shard 12 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 10, shard 16 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 8, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 11 |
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
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 10, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · PW-183 under Amharic a year reads with its Ethiopian years, the same on the pick ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 10, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 8, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · AT-84 the Key fact tick ranks in tick order, unticks renumber, a fifth is greyed ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-32 a reactivate row carries its cell changes through commit and undo, and an  ×1 · SSD-5 /why-refused for a visitor draws its title, the rules then the fixes, each ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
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
| smoke | 2026-12-29T21:50:46.561Z | 6.0 min |
| email | 2026-12-29T21:53:28.652Z | 0.3 min |
| webkit | 2026-12-29T21:52:30.406Z | 15.5 min |
| shard 1 | 2026-12-29T21:51:32.345Z | 10.5 min |
| shard 2 | 2026-12-29T21:50:51.383Z | 10.9 min |
| shard 3 | 2026-12-29T21:50:43.185Z | 10.4 min |
| shard 4 | 2026-12-29T21:50:46.174Z | 11.6 min |
| shard 5 | 2026-12-29T21:51:24.304Z | 11.6 min |
| shard 6 | 2026-12-29T21:51:52.376Z | 11.5 min |
| shard 7 | 2026-12-29T21:51:21.206Z | 10.9 min |
| shard 8 | 2026-12-29T21:51:33.970Z | 12.1 min |
| shard 9 | 2026-12-29T21:54:23.523Z | 10.3 min |
| shard 10 | 2026-12-29T21:50:53.093Z | 9.2 min |
| shard 11 | 2026-12-29T21:50:35.854Z | 9.0 min |
| shard 12 | 2026-12-29T21:51:09.804Z | 9.6 min |
| shard 13 | 2026-12-29T21:50:44.945Z | 9.7 min |
| shard 14 | 2026-12-29T21:51:27.018Z | 12.0 min |
| shard 15 | 2026-12-29T21:52:01.815Z | 13.1 min |
| shard 16 | 2026-12-29T21:51:22.651Z | 10.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.0 min | shard 3 |
| `shell.spec.ts` | 234 | 9.7 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.0 min | shard 4 |
| `admin-services.spec.ts` | 48 | 8.4 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 7.5 min | webkit, shard 14 |
| `dialogs.spec.ts` | 36 | 7.4 min | webkit, shard 9 |
| `admin-translations-console.spec.ts` | 50 | 7.2 min | smoke, shard 8 |
| `admin-roles.spec.ts` | 32 | 7.2 min | shard 6 |
| `admin-categories-console.spec.ts` | 36 | 7.0 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 7.0 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 6.1 min | webkit, shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.9 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.6 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 16 |
| `failure-crawl-public.spec.ts` | 38 | 5.1 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.9 min | smoke, shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.7 min | shard 5 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 7 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 12 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 2 |
| `sage-bands.spec.ts` | 76 | 4.0 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.0 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.9 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 16 |
| `admin-guides.spec.ts` | 28 | 3.9 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 38 | 3.8 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.6 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 3.5 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 3.4 min | webkit, shard 7 |
| `admin-attributes-import.spec.ts` | 44 | 3.1 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 8 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 3 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 2 |
| `one-line-slots-admin.spec.ts` | 26 | 2.9 min | shard 1 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 11 |
| `exchange-rates.spec.ts` | 10 | 2.5 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 5 |
| `screening-test-sets.spec.ts` | 6 | 2.3 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 9 |
| `search-rules.spec.ts` | 14 | 2.3 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 5 |
| `phone-frame.spec.ts` | 30 | 2.0 min | shard 7 |
| `saved-searches.spec.ts` | 30 | 2.0 min | shard 6 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 6 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 15 |
| `search.spec.ts` | 42 | 1.3 min | webkit, shard 4 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 1.1 min | shard 15 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 13 |
| `press.spec.ts` | 22 | 1.1 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 12 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 1 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 11 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `find.spec.ts` | 26 | 0.7 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 1 |
| `settings.spec.ts` | 16 | 0.7 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.7 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 5 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 3 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `shops-deny.spec.ts` | 8 | 0.4 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 2 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 6 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 5 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 9 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 10 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `shops.spec.ts` | 6 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 14 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 13 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 15 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.3 s |
| `screening-test-sets.spec.ts` › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item | mobile-360 | 127.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 83.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 81.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.6 s |
