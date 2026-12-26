# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51877229357 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51877229357
- Commit: `83236782b54834afccd53b2f37a90d80c222786d`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9aee9912febd… (0 read)
- Repeat: 9 of 9 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1121 s
- Measured lane spread (DEC-375 b): mean 602 s, largest 735 s (lane 6, +22 %); within the 25 % limit
- Written (UTC): 2026-12-26T01:47:12.783Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 6 | shard 13, shard 15 |
| `screening-start screening job [account id] rules refused transport` | 6 | shard 3, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 2 | shard 16 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 15, shard 16 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 13, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AG-8 the Monetisation console draws four Guides, and a product's open row brings ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 6 · Sources: shard 3, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×1 · PW-154 {country} in a label and its help reads the market's country in English ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 2 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AUM-1 after a starter's answer the seller's unread count is 1 ×1 · AUM-2 after an Away reply the seller's unread count is 1 ×1 · MSJ-4 a new account's message is judged at once and, with no answer from the jud ×1 · MSJ-5 two delivered messages of one conversation write one notice for the receiv ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 15, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · SAK-1 Ask a person under an upheld first appeal is confirmed at 360; the line sa ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-26T01:30:05.999Z | 6.8 min |
| email | 2026-12-26T01:29:19.162Z | 0.4 min |
| webkit | 2026-12-26T01:30:09.791Z | 12.5 min |
| shard 1 | 2026-12-26T01:35:00.218Z | 10.9 min |
| shard 2 | 2026-12-26T01:29:22.339Z | 9.0 min |
| shard 3 | 2026-12-26T01:28:54.190Z | 9.7 min |
| shard 4 | 2026-12-26T01:29:58.635Z | 11.5 min |
| shard 5 | 2026-12-26T01:29:31.798Z | 9.4 min |
| shard 6 | 2026-12-26T01:30:13.438Z | 12.3 min |
| shard 7 | 2026-12-26T01:29:30.590Z | 10.3 min |
| shard 8 | 2026-12-26T01:30:19.045Z | 10.5 min |
| shard 9 | 2026-12-26T01:31:22.200Z | 8.4 min |
| shard 10 | 2026-12-26T01:30:00.240Z | 10.3 min |
| shard 11 | 2026-12-26T01:29:13.888Z | 9.6 min |
| shard 12 | 2026-12-26T01:28:56.495Z | 8.0 min |
| shard 13 | 2026-12-26T01:34:12.957Z | 12.2 min |
| shard 14 | 2026-12-26T01:29:58.131Z | 10.2 min |
| shard 15 | 2026-12-26T01:34:20.023Z | 9.3 min |
| shard 16 | 2026-12-26T01:30:46.282Z | 8.8 min |
| repeat | 2026-12-26T01:29:43.355Z | 1.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.3 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 10.1 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.0 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.8 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 8.7 min | webkit, shard 6 |
| `admin-translations-console.spec.ts` | 48 | 7.7 min | smoke, shard 8 |
| `admin-services.spec.ts` | 48 | 7.7 min | smoke, shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 7.2 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 6.8 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 6.8 min | shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 5 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 8 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 12 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 7 |
| `post-wizard-where.spec.ts` | 32 | 5.1 min | shard 6 |
| `failure-crawl-public.spec.ts` | 34 | 4.9 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 4.6 min | shard 13 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 4 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 9 |
| `ad-page.spec.ts` | 104 | 4.4 min | webkit, shard 9 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 3.9 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 22 | 3.8 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 2 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 3 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.5 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 1 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 16 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.3 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 9 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 12 |
| `admin-guides.spec.ts` | 26 | 3.0 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 2.7 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.6 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 10 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 6 |
| `phone-frame.spec.ts` | 30 | 1.6 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 12 |
| `search.spec.ts` | 126 | 1.2 min | shard 12, repeat |
| `press.spec.ts` | 22 | 1.2 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 1.1 min | shard 13 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 10 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 16 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 8 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 16 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 3 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 10 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 13 |
| `settings.spec.ts` | 16 | 0.6 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `messages-deny.spec.ts` | 26 | 0.6 min | shard 6 |
| `find.spec.ts` | 24 | 0.5 min | shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 11 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 4 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `messages-seller-tools.spec.ts` | 24 | 0.3 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 14 |
| `shops.spec.ts` | 6 | 0.2 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 11 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 16 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `admin-ai-providers.spec.ts` | 10 | 0.2 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 3 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 11 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 292.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 79.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 69.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 66.5 s |
