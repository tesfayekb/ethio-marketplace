# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52424472429 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52424472429
- Commit: `4077f86124f9e3e25525da4c0336acb1f3b41d2e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-07425b63fe22… (0 read)
- Repeat: 65 of 1884 tests repeated — specs directly changed 5/7, importers of a changed helper 3/162; budget 1191 s
- Measured lane spread (DEC-375 b): mean 655 s, largest 783 s (lane 2, +20 %); within the 25 % limit
- Written (UTC): 2026-12-29T01:48:17.171Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

89 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 5, shard 10 |
| `definitions badHeader` (quiet) | 8 | shard 2, shard 13, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 2, shard 13, repeat |
| `screening-start screening job [account id] first refused transport` | 6 | shard 5, shard 9, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 2, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 13 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 2 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 9 |

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 5, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · AT-17 an inherited row names its origin and clears the child's card flag ×1 · CT-23 an importer without step-up is refused at the preview and writes nothing ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 5, shard 9, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FCR-91 /admin/safety/readings as staff: loads clean and says every failed read ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-37 undoing a category delete restores its attribute links or names the skippe ×1 · FR-9 a sold ad stays in the feed for 30 days after it sold, after the live ads ( ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-29T01:27:03.605Z | 6.6 min |
| email | 2026-12-29T01:29:47.876Z | 0.4 min |
| webkit | 2026-12-29T01:28:09.744Z | 15.1 min |
| shard 1 | 2026-12-29T01:29:59.337Z | 11.5 min |
| shard 2 | 2026-12-29T01:28:05.980Z | 13.1 min |
| shard 3 | 2026-12-29T01:27:37.747Z | 12.9 min |
| shard 4 | 2026-12-29T01:26:31.415Z | 10.3 min |
| shard 5 | 2026-12-29T01:26:34.177Z | 8.2 min |
| shard 6 | 2026-12-29T01:28:04.301Z | 11.4 min |
| shard 7 | 2026-12-29T01:27:11.884Z | 9.7 min |
| shard 8 | 2026-12-29T01:27:38.680Z | 11.4 min |
| shard 9 | 2026-12-29T01:26:47.652Z | 8.5 min |
| shard 10 | 2026-12-29T01:27:33.230Z | 12.4 min |
| shard 11 | 2026-12-29T01:34:55.772Z | 12.2 min |
| shard 12 | 2026-12-29T01:30:47.626Z | 9.5 min |
| shard 13 | 2026-12-29T01:27:23.825Z | 12.5 min |
| shard 14 | 2026-12-29T01:27:31.547Z | 11.1 min |
| shard 15 | 2026-12-29T01:28:57.712Z | 9.8 min |
| shard 16 | 2026-12-29T01:27:26.707Z | 10.2 min |
| repeat | 2026-12-29T01:30:19.973Z | 15.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 114 | 13.3 min | shard 10, repeat |
| `failure-crawl-admin-people.spec.ts` | 30 | 12.4 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.3 min | shard 1 |
| `shell.spec.ts` | 234 | 10.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.7 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.2 min | webkit, shard 6 |
| `admin-categories-console.spec.ts` | 44 | 7.9 min | shard 11, repeat |
| `admin-attributes-import.spec.ts` | 132 | 7.2 min | shard 2, repeat |
| `dialogs.spec.ts` | 36 | 7.0 min | webkit, shard 7 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 7 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.3 min | shard 13 |
| `import-security.spec.ts` | 36 | 6.3 min | shard 13 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 6.3 min | webkit, shard 14 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 16 |
| `admin-services.spec.ts` | 48 | 6.2 min | smoke, shard 12 |
| `photo-pipeline.spec.ts` | 74 | 6.0 min | webkit, shard 3 |
| `admin-attributes-links.spec.ts` | 38 | 5.7 min | shard 11, repeat |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 5.3 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.2 min | shard 2 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 6 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.4 min | shard 13 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 16 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 3 |
| `failure-crawl-public.spec.ts` | 36 | 4.3 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 1 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.9 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 3.9 min | shard 11 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.8 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 15 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 13 |
| `one-line-slots-admin.spec.ts` | 26 | 3.1 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 2.7 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 5 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 13 |
| `admin-guides.spec.ts` | 28 | 2.4 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 15 |
| `search-rules.spec.ts` | 12 | 2.2 min | shard 1 |
| `phone-frame.spec.ts` | 30 | 2.1 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 16 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 40 | 1.9 min | shard 10, repeat |
| `my-listings-page.spec.ts` | 24 | 1.8 min | webkit, shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 9 |
| `ad-page-doors.spec.ts` | 90 | 1.6 min | shard 3, repeat |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 3 |
| `search.spec.ts` | 42 | 1.4 min | webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 15 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 1 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `press.spec.ts` | 22 | 1.1 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 2 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 1 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.9 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 10 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 10 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 11 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 15 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 3 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 13, repeat |
| `find.spec.ts` | 26 | 0.6 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 1 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 8 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 5 |
| `staff-inbox.spec.ts` | 12 | 0.5 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 10 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 7 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 6 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 4 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.3 min | shard 11 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `saved-searches.spec.ts` | 10 | 0.2 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 15 |
| `shops.spec.ts` | 6 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 11 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 9 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `telegram-deny.spec.ts` | 12 | 0.1 min | shard 9, repeat |
| `fonts.spec.ts` | 2 | 0.1 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 5 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 126.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 115.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 99.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 95.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 89.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 83.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 81.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 66.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.2 s |
