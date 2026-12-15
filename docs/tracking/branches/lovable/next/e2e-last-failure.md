# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49426633316 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49426633316
- Commit: `abf8bddd9d55f850cb9c45b7c1d3944b7529c411`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d689e28225cd… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 534 s, largest 616 s (lane 5, +15 %); within the 25 % limit
- Written (UTC): 2026-12-15T00:29:36.718Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

77 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 1, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 7, shard 12 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 1, shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 1, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · AP-52 an ad without photos loads its category picture at once with high priority ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · LS-10 a saved area beats the deepest guess ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 7, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 1, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LS-10 a saved area beats the deepest guess ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FS-10 nothing anywhere: the invitation card comes first, with the category and t ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-15T00:15:10.533Z | 5.7 min |
| email | 2026-12-15T00:17:08.147Z | 0.3 min |
| webkit | 2026-12-15T00:17:04.817Z | 11.6 min |
| shard 1 | 2026-12-15T00:15:01.049Z | 10.1 min |
| shard 2 | 2026-12-15T00:15:42.929Z | 7.7 min |
| shard 3 | 2026-12-15T00:15:32.828Z | 9.3 min |
| shard 4 | 2026-12-15T00:15:09.889Z | 9.7 min |
| shard 5 | 2026-12-15T00:15:51.054Z | 10.3 min |
| shard 6 | 2026-12-15T00:17:58.533Z | 8.3 min |
| shard 7 | 2026-12-15T00:15:36.596Z | 9.7 min |
| shard 8 | 2026-12-15T00:15:28.192Z | 9.1 min |
| shard 9 | 2026-12-15T00:15:03.935Z | 8.4 min |
| shard 10 | 2026-12-15T00:15:27.814Z | 8.0 min |
| shard 11 | 2026-12-15T00:14:41.948Z | 8.4 min |
| shard 12 | 2026-12-15T00:15:19.959Z | 8.1 min |
| shard 13 | 2026-12-15T00:15:18.858Z | 8.7 min |
| shard 14 | 2026-12-15T00:15:15.678Z | 8.3 min |
| shard 15 | 2026-12-15T00:15:24.835Z | 8.9 min |
| shard 16 | 2026-12-15T00:15:46.592Z | 9.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.0 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.5 min | smoke, shard 7 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 2 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 6 |
| `admin-services.spec.ts` | 48 | 5.8 min | smoke, shard 16 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 9 |
| `admin-listings.spec.ts` | 82 | 5.7 min | webkit, shard 10 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 13 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 4 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.2 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 1 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.3 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 14 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 4 |
| `failure-crawl-public.spec.ts` | 30 | 4.1 min | shard 13 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 5 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 3.8 min | webkit, shard 3 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 10 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 10 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 8 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 1 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 14 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.4 min | shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 12 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 7 |
| `one-line-slots-admin.spec.ts` | 18 | 2.0 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 15 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 14 |
| `phone-frame.spec.ts` | 28 | 1.7 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 4 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 5 |
| `press.spec.ts` | 22 | 1.1 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 11 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 15 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 4 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `settings.spec.ts` | 16 | 0.6 min | shard 10 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 1 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 5 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 3 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 9 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 87.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 58.0 s |
