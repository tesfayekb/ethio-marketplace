# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52103318202 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52103318202
- Commit: `e2f6ab9e2112e128da5edd67244ff801792bd517`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e1ea7d2399e9… (0 read)
- Repeat: 119 of 1856 tests repeated — specs directly changed 3/3, importers of a changed helper 13/165; budget 1073 s; the time cap left 15 test runs; the time cap stopped the serial pass
- Measured lane spread (DEC-375 b): mean 621 s, largest 745 s (lane 14, +20 %); within the 25 % limit
- Written (UTC): 2026-12-27T12:13:56.148Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): repeat (2)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1193s for the test suite to run
(no place given)
```

```text
Timed out waiting 1193s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

88 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 8 | shard 7, shard 15, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 7, shard 15, repeat |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 3 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 2, shard 3 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 2 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 2 | shard 14 |
| `categories file too large` (quiet) | 2 | shard 15 |
| `categories nulByte` (quiet) | 2 | shard 15 |
| `categories unknownColumn` (quiet) | 2 | shard 15 |
| `countries badHeader` (quiet) | 2 | shard 15 |
| `countries nulByte` (quiet) | 2 | shard 15 |
| `countries tooManyRows` (quiet) | 2 | shard 15 |
| `countries unknownColumn` (quiet) | 2 | shard 15 |
| `countries wrongFile` (quiet) | 2 | shard 15 |
| `definitions nulByte` (quiet) | 2 | shard 15 |
| `definitions tooManyRows` (quiet) | 2 | shard 15 |
| `definitions unknownColumn` (quiet) | 2 | shard 15 |
| `links unknownColumn` (quiet) | 2 | shard 15 |
| `locations badHeader` (quiet) | 2 | shard 15 |
| `locations file too large` (quiet) | 2 | shard 15 |
| `locations nulByte` (quiet) | 2 | shard 15 |
| `locations unknownColumn` (quiet) | 2 | shard 15 |
| `locations wrongFile` (quiet) | 2 | shard 15 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 15 |

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 2, shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 2 · Sources: shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AP-18 the key-facts strip: ranked facts in rank order, the fallback when none, n ×1 · AP-19 the share image and the structured data ×1 · EDC-1 edit_my_listing answers badShape:price_amount for an amount that is no num ×1 · EDC-2 edit_my_listing answers badShape:price_bp for a share that is no whole num ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 198 of 198

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-27T11:47:34.245Z | 6.0 min |
| email | 2026-12-27T11:47:21.751Z | 0.3 min |
| webkit | 2026-12-27T11:52:08.328Z | 15.1 min |
| shard 1 | 2026-12-27T11:49:30.805Z | 12.3 min |
| shard 2 | 2026-12-27T11:47:31.768Z | 10.6 min |
| shard 3 | 2026-12-27T11:49:01.398Z | 11.6 min |
| shard 4 | 2026-12-27T11:47:52.080Z | 9.7 min |
| shard 5 | 2026-12-27T11:48:09.354Z | 10.2 min |
| shard 6 | 2026-12-27T11:48:23.796Z | 10.9 min |
| shard 7 | 2026-12-27T11:48:12.600Z | 8.9 min |
| shard 8 | 2026-12-27T11:47:34.940Z | 9.5 min |
| shard 9 | 2026-12-27T11:48:41.913Z | 8.5 min |
| shard 10 | 2026-12-27T11:47:57.392Z | 10.0 min |
| shard 11 | 2026-12-27T11:48:13.807Z | 9.9 min |
| shard 12 | 2026-12-27T11:47:53.331Z | 10.6 min |
| shard 13 | 2026-12-27T11:48:13.591Z | 9.7 min |
| shard 14 | 2026-12-27T11:48:30.917Z | 12.4 min |
| shard 15 | 2026-12-27T11:48:58.150Z | 11.4 min |
| shard 16 | 2026-12-27T11:51:13.591Z | 9.1 min |
| repeat | 2026-12-27T11:52:46.529Z | 19.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 16.8 min | webkit, shard 14, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.7 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 24 | 10.4 min | shard 3 |
| `shell.spec.ts` | 234 | 9.7 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.9 min | shard 4 |
| `dialogs.spec.ts` | 36 | 7.2 min | webkit, shard 1 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.5 min | webkit, shard 11 |
| `admin-categories-console.spec.ts` | 34 | 6.5 min | shard 14 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 10 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 7 |
| `admin-attributes-import.spec.ts` | 120 | 6.3 min | shard 7, repeat |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 8 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.9 min | shard 14 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.7 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.6 min | webkit, shard 3 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 13 |
| `failure-crawl-public.spec.ts` | 34 | 5.0 min | shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 4.9 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 6 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 9 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 9 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 4.0 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.4 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 24 | 3.3 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.1 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 3.0 min | webkit, shard 13 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 1 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 2.6 min | shard 14 |
| `admin-guides.spec.ts` | 26 | 2.4 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 16 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 4 |
| `search-rules.spec.ts` | 10 | 2.0 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 15 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 12 |
| `phone-frame.spec.ts` | 30 | 1.8 min | shard 15 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.7 min | webkit, shard 14 |
| `app-worker.spec.ts` | 48 | 1.7 min | webkit, shard 12, repeat |
| `ad-page-doors.spec.ts` | 90 | 1.6 min | shard 16, repeat |
| `exchange-rates.spec.ts` | 8 | 1.6 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 11 |
| `press.spec.ts` | 22 | 1.3 min | shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 1 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 10 |
| `admin-errors.spec.ts` | 12 | 1.0 min | shard 11, repeat |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 5 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 16 |
| `search.spec.ts` | 34 | 0.9 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 3 |
| `my-listings-doors.spec.ts` | 36 | 0.9 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 10 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 11 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 15 |
| `find.spec.ts` | 26 | 0.7 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `settings.spec.ts` | 16 | 0.6 min | shard 7 |
| `help-page.spec.ts` | 24 | 0.6 min | shard 8, repeat |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 2, repeat |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 5 |
| `messages-deny.spec.ts` | 26 | 0.6 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.6 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `admin-ai-calls.spec.ts` | 6 | 0.5 min | shard 1, repeat |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 4 |
| `desk-writer.spec.ts` | 24 | 0.4 min | shard 9, repeat |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 9 |
| `messages-seller-tools.spec.ts` | 26 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `admin-ai-providers.spec.ts` | 30 | 0.3 min | shard 3, repeat |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `ad-translation-jobs.spec.ts` | 24 | 0.3 min | smoke, shard 7, repeat |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 7 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 3 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 10 |
| `ad-translation-counts.spec.ts` | 22 | 0.3 min | smoke, shard 3, repeat |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 5 |
| `site-channels.spec.ts` | 12 | 0.3 min | shard 15, repeat |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 6 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `rbac.spec.ts` | 6 | 0.3 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `shops.spec.ts` | 6 | 0.2 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 7, repeat |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 6 | 0.1 min | shard 8, repeat |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 16, repeat |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 10 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 112.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 89.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 83.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 80.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 63.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.0 s |
