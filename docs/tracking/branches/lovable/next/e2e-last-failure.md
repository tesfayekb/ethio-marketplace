# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52260863232 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52260863232
- Commit: `39793da1f8c832397d3c2f3261d5d63a743e5f31`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-cad82e334359… (0 read)
- Repeat: 30 of 125 tests repeated — specs directly changed 1/1, importers of a changed helper 3/12; budget 1124 s
- Measured lane spread (DEC-375 b): mean 669 s, largest 786 s (lane 14, +18 %); within the 25 % limit
- Written (UTC): 2026-12-28T09:17:37.514Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

83 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 3, shard 5 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 12, shard 14, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 5, shard 14, shard 15 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 3, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · ASF-6 Exceptions and the decision log open from the admin menu at 360, 768 and 1 ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 12, shard 14, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PW-34 a colour detail offers stemmed swatches, and an unmapped list shows no tra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 5, shard 14, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-27 a leaf delete undoes with its Amharic name; a parent delete names its chil ×1 · IG-1 categories: malformed, foreign, oversized and unreadable files are refused  ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-35 an imported category name is in the name table after commit and gone after ×1 · MLA-9 Rented and Filled: a sold ad takes its category's word (call H) ×1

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
| smoke | 2026-12-28T09:02:28.297Z | 6.8 min |
| email | 2026-12-28T08:59:05.903Z | 0.3 min |
| webkit | 2026-12-28T09:03:31.746Z | 12.6 min |
| shard 1 | 2026-12-28T08:59:05.131Z | 11.4 min |
| shard 2 | 2026-12-28T08:59:20.363Z | 10.6 min |
| shard 3 | 2026-12-28T08:59:49.092Z | 11.5 min |
| shard 4 | 2026-12-28T09:01:16.257Z | 10.7 min |
| shard 5 | 2026-12-28T08:58:56.544Z | 8.9 min |
| shard 6 | 2026-12-28T09:00:02.868Z | 12.0 min |
| shard 7 | 2026-12-28T09:00:14.066Z | 12.1 min |
| shard 8 | 2026-12-28T09:00:14.727Z | 11.5 min |
| shard 9 | 2026-12-28T09:00:11.461Z | 11.6 min |
| shard 10 | 2026-12-28T08:59:24.353Z | 10.7 min |
| shard 11 | 2026-12-28T09:02:15.122Z | 11.1 min |
| shard 12 | 2026-12-28T08:59:18.747Z | 9.3 min |
| shard 13 | 2026-12-28T08:59:27.363Z | 10.1 min |
| shard 14 | 2026-12-28T09:00:08.333Z | 13.1 min |
| shard 15 | 2026-12-28T09:00:13.011Z | 12.7 min |
| shard 16 | 2026-12-28T09:00:07.392Z | 10.9 min |
| repeat | 2026-12-28T08:59:55.765Z | 16.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 21.1 min | smoke, shard 5, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.2 min | shard 3 |
| `shell.spec.ts` | 234 | 10.0 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 30 | 9.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.8 min | shard 4 |
| `import-security.spec.ts` | 36 | 8.8 min | shard 14 |
| `admin-listings.spec.ts` | 82 | 8.6 min | webkit, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 8.0 min | shard 6 |
| `admin-translations-console.spec.ts` | 48 | 7.6 min | smoke, shard 8 |
| `admin-roles.spec.ts` | 32 | 7.2 min | shard 9 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 7 |
| `photo-pipeline.spec.ts` | 74 | 6.7 min | webkit, shard 9 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.3 min | shard 11 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.1 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 12 |
| `failure-crawl-public.spec.ts` | 40 | 5.8 min | shard 16, repeat |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 13 |
| `admin-users.spec.ts` | 28 | 5.2 min | shard 14 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 10 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.9 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.8 min | webkit, shard 7 |
| `admin-translations-governance.spec.ts` | 36 | 4.8 min | smoke, shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.7 min | shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.7 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.6 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 4.6 min | webkit, shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 3 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 24 | 4.3 min | shard 11, repeat |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 4 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 3.9 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.7 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.6 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 3.3 min | webkit, shard 6 |
| `one-line-slots-admin.spec.ts` | 26 | 3.1 min | shard 12 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 14 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 2.9 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 5 |
| `admin-guides.spec.ts` | 28 | 2.6 min | shard 1 |
| `exchange-rates.spec.ts` | 10 | 2.5 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 14 |
| `search-rules.spec.ts` | 12 | 2.1 min | shard 16 |
| `find-bar.spec.ts` | 14 | 2.0 min | shard 10 |
| `my-listings-page.spec.ts` | 24 | 1.9 min | webkit, shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `phone-frame.spec.ts` | 30 | 1.8 min | shard 10 |
| `breadcrumbs.spec.ts` | 24 | 1.7 min | shard 7, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 15 |
| `press.spec.ts` | 22 | 1.5 min | shard 16 |
| `search.spec.ts` | 42 | 1.3 min | webkit, shard 4 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 2 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 3 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 9 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 15 |
| `settings.spec.ts` | 16 | 0.9 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 10 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 12 |
| `find.spec.ts` | 26 | 0.7 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 3 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 11 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 7 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `rbac.spec.ts` | 6 | 0.3 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 15 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.3 min | shard 14 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 7 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 6 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 16 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 14 |
| `shops.spec.ts` | 6 | 0.2 min | shard 12 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 16 |
| `saved-searches.spec.ts` | 10 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 305.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 135.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 101.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 85.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 78.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 67.8 s |
