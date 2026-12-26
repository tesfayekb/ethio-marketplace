# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51895780186 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51895780186
- Commit: `6b243e439370e285951b655a1d0b9a898deb372e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-6ca2daaabd28… (0 read)
- Repeat: 4 of 4 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1143 s
- Measured lane spread (DEC-375 b): mean 604 s, largest 709 s (lane 7, +17 %); within the 25 % limit
- Written (UTC): 2026-12-26T04:43:50.116Z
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
| `screening-start screening job [account id] rules refused transport` | 10 | shard 10, shard 11 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 10, shard 12, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 9 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 9 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 16 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `screening-start screening job [account id] second refused transport` | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 4 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 10, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · LT-9b roster shape, card twin: the edit icon sits inline beside the path line ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 10, shard 12, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · CT-2 roster: the ratified tree renders, search narrows it, nothing overflows ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · SO-8 a deactivated account is signed out at its next auth event and told why on  ×1 · SP-3 absolute: continuous activity does not save the session ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-82 a single-pick question made multi-pick: every ad's answer becomes a one-an ×1 · CT-42 the undo of an import removes a created chain and its guest link, whatever ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-26T04:24:07.367Z | 7.0 min |
| email | 2026-12-26T04:24:43.374Z | 0.3 min |
| webkit | 2026-12-26T04:25:48.221Z | 15.2 min |
| shard 1 | 2026-12-26T04:23:50.162Z | 10.5 min |
| shard 2 | 2026-12-26T04:23:28.674Z | 9.2 min |
| shard 3 | 2026-12-26T04:24:00.916Z | 11.0 min |
| shard 4 | 2026-12-26T04:25:00.573Z | 11.3 min |
| shard 5 | 2026-12-26T04:23:03.940Z | 8.1 min |
| shard 6 | 2026-12-26T04:22:52.559Z | 8.4 min |
| shard 7 | 2026-12-26T04:23:59.272Z | 11.8 min |
| shard 8 | 2026-12-26T04:29:40.705Z | 10.8 min |
| shard 9 | 2026-12-26T04:23:53.339Z | 10.8 min |
| shard 10 | 2026-12-26T04:23:13.588Z | 7.7 min |
| shard 11 | 2026-12-26T04:23:57.717Z | 11.0 min |
| shard 12 | 2026-12-26T04:24:02.449Z | 11.5 min |
| shard 13 | 2026-12-26T04:27:18.466Z | 9.2 min |
| shard 14 | 2026-12-26T04:23:26.046Z | 10.4 min |
| shard 15 | 2026-12-26T04:32:28.446Z | 10.6 min |
| shard 16 | 2026-12-26T04:22:56.733Z | 8.6 min |
| repeat | 2026-12-26T04:24:00.121Z | 3.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.2 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 24 | 10.2 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.3 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 2 |
| `admin-services.spec.ts` | 48 | 8.0 min | smoke, shard 8 |
| `dialogs.spec.ts` | 36 | 7.5 min | webkit, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 12 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 7 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 9 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 6 |
| `admin-categories-console.spec.ts` | 34 | 6.1 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.7 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.5 min | webkit, shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 6 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 14 |
| `failure-crawl-public.spec.ts` | 34 | 5.0 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 5.0 min | shard 7 |
| `admin-translations-governance.spec.ts` | 36 | 4.9 min | smoke, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 8 |
| `choice-lists.spec.ts` | 96 | 4.6 min | shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 6 |
| `breadcrumbs.spec.ts` | 56 | 3.4 min | shard 9, repeat |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 22 | 3.2 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.2 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.2 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 2 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 5 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 10 |
| `admin-guides.spec.ts` | 26 | 2.6 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 11 |
| `phone-frame.spec.ts` | 30 | 2.4 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 8 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 14 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 1 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 16 |
| `press.spec.ts` | 22 | 1.5 min | shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 15 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 4 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 6 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 11 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 8 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 6 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 16 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 9 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 5 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 5 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 8 |
| `settings.spec.ts` | 16 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 12 |
| `find.spec.ts` | 24 | 0.5 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.5 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 13 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 9 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 11 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 10 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 15 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 12 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 4 |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 2 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 8 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `search.spec.ts` | 18 | 0.2 min | shard 15 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 8 |
| `shops.spec.ts` | 6 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 16 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 301.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 136.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 87.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 63.5 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-83 /admin/safety as staff: loads clean and says every failed read | mobile-360 | 62.9 s |
