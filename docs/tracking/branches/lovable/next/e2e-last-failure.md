# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52729080858 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52729080858
- Commit: `b764543876d5c12eb7e3c45f96faa2b2e1a1a508`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e48fd7dd0476… (0 read)
- Repeat: 32 of 32 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1187 s
- Measured lane spread (DEC-375 b): mean 629 s, largest 803 s (lane 14, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-30T10:38:04.097Z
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
| `screening-start screening job [account id] rules refused transport` | 8 | shard 7, shard 15 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 6, shard 7 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 6, shard 7 |
| `categories badHeader` (quiet) | 4 | shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 15 |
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
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 14 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 6 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 7, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · AL-2 All listings: the views, the filters and newest first ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 6, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AL-2 All listings: the views, the filters and newest first ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 6, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-29 an imported label_am is pending, silent when blank, and undone ×1 · AT-30 an unlinked delete undoes and a linked delete names its categories ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-30T10:21:40.472Z | 6.5 min |
| email | 2026-12-30T10:22:41.304Z | 0.4 min |
| webkit | 2026-12-30T10:25:11.955Z | 11.6 min |
| shard 1 | 2026-12-30T10:21:21.031Z | 10.3 min |
| shard 2 | 2026-12-30T10:21:37.612Z | 10.6 min |
| shard 3 | 2026-12-30T10:21:16.072Z | 10.6 min |
| shard 4 | 2026-12-30T10:21:29.119Z | 10.6 min |
| shard 5 | 2026-12-30T10:21:27.304Z | 9.5 min |
| shard 6 | 2026-12-30T10:21:51.046Z | 10.3 min |
| shard 7 | 2026-12-30T10:27:15.028Z | 8.7 min |
| shard 8 | 2026-12-30T10:21:16.914Z | 10.4 min |
| shard 9 | 2026-12-30T10:21:43.683Z | 10.0 min |
| shard 10 | 2026-12-30T10:22:12.763Z | 9.9 min |
| shard 11 | 2026-12-30T10:21:04.561Z | 10.3 min |
| shard 12 | 2026-12-30T10:20:58.843Z | 9.9 min |
| shard 13 | 2026-12-30T10:22:27.230Z | 11.9 min |
| shard 14 | 2026-12-30T10:23:53.882Z | 13.4 min |
| shard 15 | 2026-12-30T10:21:22.893Z | 9.8 min |
| shard 16 | 2026-12-30T10:21:54.971Z | 11.5 min |
| repeat | 2026-12-30T10:25:18.895Z | 11.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.3 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 1 |
| `shell.spec.ts` | 234 | 9.6 min | shard 3 |
| `saved-searches.spec.ts` | 224 | 9.3 min | shard 11, repeat |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 4 |
| `admin-services.spec.ts` | 48 | 8.7 min | smoke, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 8 |
| `admin-categories-console.spec.ts` | 36 | 6.9 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 50 | 6.4 min | smoke, shard 5 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 11 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 6.0 min | shard 14 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.7 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.6 min | shard 6 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 11 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 4.7 min | shard 14 |
| `failure-crawl-public.spec.ts` | 38 | 4.7 min | shard 10 |
| `find.spec.ts` | 224 | 4.6 min | shard 8, repeat |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 6 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.3 min | smoke, shard 8 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.3 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.2 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 38 | 4.1 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 4 |
| `one-line-slots-admin.spec.ts` | 26 | 4.1 min | shard 16 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 16 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 5 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 1 |
| `admin-guides.spec.ts` | 28 | 2.5 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 7 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 13 |
| `search-rules.spec.ts` | 14 | 2.4 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 9 |
| `exchange-rates.spec.ts` | 10 | 2.2 min | shard 13 |
| `admin-attributes-import.spec.ts` | 44 | 1.9 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 1 |
| `find-bar.spec.ts` | 14 | 1.7 min | shard 15 |
| `press.spec.ts` | 22 | 1.6 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 16 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 6 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 3 |
| `search.spec.ts` | 44 | 1.3 min | webkit, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 32 | 1.2 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 1 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 12 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 13 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 15 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 14 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 15 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `locations-tree.spec.ts` | 8 | 0.6 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 14 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 7 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 9 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `messages-seller-tools.spec.ts` | 26 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 12 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 4 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 14 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 1 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 8 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `shops.spec.ts` | 6 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 6 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 5 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 12 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 84.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 79.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 61.1 s |
