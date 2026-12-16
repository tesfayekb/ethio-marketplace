# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49834837662 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49834837662
- Commit: `e17f1d49d5fed77861dd16cb9055bf0286ec9a17`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a0ab2520c1e8… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 566 s, largest 671 s (lane 11, +19 %); within the 25 % limit
- Written (UTC): 2026-12-16T15:57:08.002Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 4, shard 12 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 4, shard 9 |
| `categories badHeader` (quiet) | 4 | shard 15, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 15, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 16 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 9, shard 15 |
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
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 4, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 4, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 9, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 166 of 166

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-16T15:40:40.077Z | 5.7 min |
| email | 2026-12-16T15:40:53.897Z | 0.4 min |
| webkit | 2026-12-16T15:42:11.099Z | 12.9 min |
| shard 1 | 2026-12-16T15:40:48.335Z | 10.4 min |
| shard 2 | 2026-12-16T15:42:53.024Z | 8.1 min |
| shard 3 | 2026-12-16T15:40:37.768Z | 8.9 min |
| shard 4 | 2026-12-16T15:40:28.537Z | 8.6 min |
| shard 5 | 2026-12-16T15:41:01.435Z | 8.6 min |
| shard 6 | 2026-12-16T15:40:41.063Z | 8.0 min |
| shard 7 | 2026-12-16T15:40:49.714Z | 9.5 min |
| shard 8 | 2026-12-16T15:40:48.377Z | 10.2 min |
| shard 9 | 2026-12-16T15:40:33.121Z | 8.5 min |
| shard 10 | 2026-12-16T15:47:52.029Z | 8.4 min |
| shard 11 | 2026-12-16T15:41:03.475Z | 11.2 min |
| shard 12 | 2026-12-16T15:41:14.708Z | 10.6 min |
| shard 13 | 2026-12-16T15:40:57.433Z | 10.2 min |
| shard 14 | 2026-12-16T15:43:38.409Z | 10.8 min |
| shard 15 | 2026-12-16T15:41:00.323Z | 10.3 min |
| shard 16 | 2026-12-16T15:41:29.050Z | 8.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.9 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.2 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.7 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 7 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 6.0 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 16 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 5 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 9 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.7 min | shard 12 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.5 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.4 min | webkit, shard 3 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 12 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 4.0 min | shard 14 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 16 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 4 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 15 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.1 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 12 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.9 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 18 | 2.8 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 5 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 11 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 12 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 0.9 min | smoke, shard 4 |
| `press.spec.ts` | 22 | 0.9 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 10 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 3 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 0.6 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 1 |
| `settings.spec.ts` | 16 | 0.6 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 3 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 2 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 13 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 14 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 292.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 138.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 65.8 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-93 /admin/safety/quality as staff: loads clean and says every failed read | mobile-360 | 61.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.0 s |
