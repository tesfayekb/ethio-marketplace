# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49315963489 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49315963489
- Commit: `3979d17ac19b560e6f9d728d04514de471c36f71`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-75dd0f43f46b… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 589 s, largest 680 s (lane 15, +15 %); within the 25 % limit
- Written (UTC): 2026-12-14T15:22:06.231Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 15 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 15, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 16 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 16 |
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

- Count: 9 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 15, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · IG-2 categories: dangerous cells refuse their own row and name the reason ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): @private-identity IG-3 locations-locations: a changed file cannot be committed a ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-14T15:04:09.392Z | 5.8 min |
| email | 2026-12-14T15:05:01.253Z | 0.4 min |
| webkit | 2026-12-14T15:05:10.376Z | 16.1 min |
| shard 1 | 2026-12-14T15:04:58.350Z | 10.8 min |
| shard 2 | 2026-12-14T15:05:16.657Z | 9.7 min |
| shard 3 | 2026-12-14T15:07:22.148Z | 9.4 min |
| shard 4 | 2026-12-14T15:04:28.499Z | 8.7 min |
| shard 5 | 2026-12-14T15:06:44.092Z | 10.9 min |
| shard 6 | 2026-12-14T15:08:12.555Z | 10.2 min |
| shard 7 | 2026-12-14T15:04:36.786Z | 8.9 min |
| shard 8 | 2026-12-14T15:04:58.967Z | 9.9 min |
| shard 9 | 2026-12-14T15:04:56.170Z | 11.0 min |
| shard 10 | 2026-12-14T15:04:30.439Z | 8.7 min |
| shard 11 | 2026-12-14T15:07:10.321Z | 9.2 min |
| shard 12 | 2026-12-14T15:04:25.033Z | 8.3 min |
| shard 13 | 2026-12-14T15:04:26.672Z | 9.1 min |
| shard 14 | 2026-12-14T15:04:45.176Z | 10.3 min |
| shard 15 | 2026-12-14T15:05:26.468Z | 11.3 min |
| shard 16 | 2026-12-14T15:04:57.738Z | 10.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.8 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.2 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.3 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.8 min | webkit, shard 7 |
| `dialogs.spec.ts` | 36 | 7.6 min | webkit, shard 2 |
| `admin-attributes-library.spec.ts` | 42 | 7.5 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 6 |
| `admin-screening.spec.ts` | 64 | 7.3 min | webkit, shard 9 |
| `import-security.spec.ts` | 36 | 7.3 min | shard 16 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 14 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 11 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.2 min | shard 6 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 3 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 10 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.8 min | shard 9 |
| `failure-crawl-public.spec.ts` | 30 | 4.8 min | shard 16 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 12 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 12 |
| `mfa-stepup.spec.ts` | 28 | 4.2 min | webkit, shard 8 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 2 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 1 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.8 min | shard 16 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 1 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 18 | 3.3 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.9 min | shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 2.8 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 7 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.7 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 13 |
| `admin-guides.spec.ts` | 24 | 2.4 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 10 |
| `screening-pipeline.spec.ts` | 46 | 1.7 min | smoke, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 5 |
| `phone-frame.spec.ts` | 28 | 1.5 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 7 |
| `press.spec.ts` | 22 | 1.2 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 2 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 2 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 10 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 13 |
| `user-guides.spec.ts` | 20 | 0.8 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 11 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 6 |
| `settings.spec.ts` | 16 | 0.7 min | shard 3 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 6 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 5 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 2 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 303.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 85.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 61.2 s |
