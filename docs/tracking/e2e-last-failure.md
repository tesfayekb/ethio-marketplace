# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53275214969 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53275214969
- Commit: `fccd552edce4570ef14fe3d5b65384d46b548a59`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-fb481e190a37… (0 read)
- Repeat: 109 of 1926 tests repeated — specs directly changed 3/3, importers of a changed helper 12/170; budget 1240 s
- Measured lane spread (DEC-375 b): mean 659 s, largest 792 s (lane 16, +20 %); within the 25 % limit
- Written (UTC): 2027-01-02T09:28:02.685Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 1, shard 8 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 8, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 16 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 11, shard 14 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 4 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 1, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · AT-44 the v2 definition cells commit, export and round-trip unchanged ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AT-44 the v2 definition cells commit, export and round-trip unchanged ×1 · LGA-10 every version is listed under its document, and the text in force reads i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-27 a leaf delete undoes with its Amharic name; a parent delete names its chil ×1 · MSD-1 a buyer's first message stores one conversation with its two party rows an ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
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
| smoke | 2027-01-02T09:08:49.281Z | 6.6 min |
| email | 2027-01-02T09:07:39.061Z | 0.4 min |
| webkit | 2027-01-02T09:07:41.937Z | 11.5 min |
| shard 1 | 2027-01-02T09:10:55.959Z | 11.8 min |
| shard 2 | 2027-01-02T09:08:13.450Z | 11.3 min |
| shard 3 | 2027-01-02T09:07:45.870Z | 12.0 min |
| shard 4 | 2027-01-02T09:08:20.262Z | 12.3 min |
| shard 5 | 2027-01-02T09:07:55.415Z | 10.7 min |
| shard 6 | 2027-01-02T09:10:13.326Z | 10.3 min |
| shard 7 | 2027-01-02T09:07:13.213Z | 8.9 min |
| shard 8 | 2027-01-02T09:07:33.934Z | 8.3 min |
| shard 9 | 2027-01-02T09:08:38.225Z | 12.2 min |
| shard 10 | 2027-01-02T09:12:58.489Z | 12.5 min |
| shard 11 | 2027-01-02T09:07:33.300Z | 8.9 min |
| shard 12 | 2027-01-02T09:07:21.692Z | 9.1 min |
| shard 13 | 2027-01-02T09:07:24.738Z | 10.2 min |
| shard 14 | 2027-01-02T09:07:54.755Z | 11.2 min |
| shard 15 | 2027-01-02T09:08:34.875Z | 12.8 min |
| shard 16 | 2027-01-02T09:08:29.284Z | 13.2 min |
| repeat | 2027-01-02T09:08:20.950Z | 18.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 14.8 min | webkit, shard 9, repeat |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.6 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.7 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.5 min | shard 3 |
| `shell.spec.ts` | 234 | 9.8 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 54 | 8.3 min | shard 2, repeat |
| `import-security.spec.ts` | 36 | 7.3 min | shard 16 |
| `admin-screening.spec.ts` | 64 | 7.2 min | webkit, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 7.1 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 7.1 min | shard 10 |
| `admin-services.spec.ts` | 48 | 6.9 min | smoke, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 6 |
| `admin-translations-console.spec.ts` | 50 | 6.8 min | smoke, shard 5 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 14 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 16 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 9 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 12 |
| `admin-categories-console.spec.ts` | 36 | 5.3 min | shard 7 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 5 |
| `failure-crawl-public.spec.ts` | 38 | 5.3 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 5.0 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 4.9 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 11 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.3 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 3 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 38 | 4.1 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 4 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 14 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.5 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.5 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 14 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 8 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 5 |
| `exchange-rates.spec.ts` | 10 | 2.8 min | shard 12 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 8 |
| `search-rules.spec.ts` | 14 | 2.6 min | shard 13 |
| `admin-guides.spec.ts` | 28 | 2.6 min | shard 1 |
| `saved-searches.spec.ts` | 32 | 2.5 min | shard 15 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 3 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 11 |
| `admin-attributes-import.spec.ts` | 44 | 2.2 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 4 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 15 |
| `press.spec.ts` | 22 | 1.8 min | shard 10 |
| `ad-page-doors.spec.ts` | 90 | 1.7 min | shard 15, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 16 |
| `posting-routes-catalog.spec.ts` | 32 | 1.4 min | shard 5 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 2 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 16 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 14 |
| `post-wizard-market.spec.ts` | 4 | 1.1 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 16 |
| `search.spec.ts` | 44 | 1.0 min | webkit, shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 12 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 7 |
| `find.spec.ts` | 32 | 0.7 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `permissions-move.spec.ts` | 8 | 0.7 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 10 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 6 |
| `settings.spec.ts` | 16 | 0.6 min | shard 7 |
| `ad-translation-counts.spec.ts` | 42 | 0.6 min | smoke, shard 14, repeat |
| `messages-safety.spec.ts` | 26 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 9 |
| `ad-translation-jobs.spec.ts` | 48 | 0.6 min | smoke, shard 1, repeat |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 6 |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 1, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 5 |
| `account-stops.spec.ts` | 24 | 0.5 min | shard 9, repeat |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 4 |
| `messages-seller-tools.spec.ts` | 30 | 0.5 min | shard 3 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `admin-ai-providers.spec.ts` | 36 | 0.4 min | shard 9, repeat |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 16 |
| `report-endings.spec.ts` | 30 | 0.4 min | shard 8, repeat |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 13 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 7, repeat |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 11 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 4 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 12, repeat |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `account-bans.spec.ts` | 12 | 0.3 min | shard 2, repeat |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 6 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 13 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 11 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 5, repeat |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 2 |
| `seller-profile.spec.ts` | 6 | 0.2 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `shops.spec.ts` | 6 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 8 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 10 |
| `rail-first-paint.spec.ts` | 12 | 0.1 min | shard 4, repeat |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 4, repeat |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 6 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.0 min | shard 1 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 328.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 179.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 118.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 110.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 99.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 95.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 93.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 88.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 81.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 80.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
