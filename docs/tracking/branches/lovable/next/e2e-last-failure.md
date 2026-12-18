# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50248929184 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50248929184
- Commit: `103fc1aa907b22dcd7f31a42d6d3e53800f27623`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-af1823af6673… (0 read)
- Repeat: 47 of 126 tests repeated — specs directly changed 2/2, importers of a changed helper 1/12; budget 1048 s
- Measured lane spread (DEC-375 b): mean 561 s, largest 675 s (lane 16, +20 %); within the 25 % limit
- Written (UTC): 2026-12-18T08:01:32.124Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 7, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 11 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 8, shard 13 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 8, shard 13 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 7, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PW-131 an imitating name is refused when the step is saved ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · AL-23 Edit changes a specification: a refusal under its control, then the answer ×1 · FCR-7 /privacy as visitor: loads clean and says every failed read ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-18T07:38:04.954Z | 5.6 min |
| email | 2026-12-18T07:37:49.403Z | 0.3 min |
| webkit | 2026-12-18T07:37:25.821Z | 12.7 min |
| shard 1 | 2026-12-18T07:37:12.863Z | 10.7 min |
| shard 2 | 2026-12-18T07:47:53.242Z | 9.9 min |
| shard 3 | 2026-12-18T07:38:36.485Z | 10.4 min |
| shard 4 | 2026-12-18T07:42:19.706Z | 11.0 min |
| shard 5 | 2026-12-18T07:36:49.338Z | 7.5 min |
| shard 6 | 2026-12-18T07:36:54.544Z | 9.2 min |
| shard 7 | 2026-12-18T07:39:31.606Z | 10.9 min |
| shard 8 | 2026-12-18T07:37:21.758Z | 8.5 min |
| shard 9 | 2026-12-18T07:36:33.344Z | 8.9 min |
| shard 10 | 2026-12-18T07:36:44.480Z | 8.1 min |
| shard 11 | 2026-12-18T07:36:33.773Z | 9.0 min |
| shard 12 | 2026-12-18T07:36:38.061Z | 8.4 min |
| shard 13 | 2026-12-18T07:38:45.873Z | 8.8 min |
| shard 14 | 2026-12-18T07:38:25.377Z | 9.2 min |
| shard 15 | 2026-12-18T07:38:58.934Z | 8.0 min |
| shard 16 | 2026-12-18T07:38:42.868Z | 11.3 min |
| repeat | 2026-12-18T07:47:38.125Z | 13.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 16.7 min | smoke, shard 10, repeat |
| `shell.spec.ts` | 234 | 10.8 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.2 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 14 | 9.0 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.2 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 6.1 min | webkit, shard 16 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 5.7 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 4.9 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 3 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.8 min | webkit, shard 3 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 1 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 20 | 3.1 min | shard 1 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.0 min | shard 16 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 4 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 9 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 12 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 8 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 14 |
| `settings.spec.ts` | 48 | 1.9 min | shard 5, repeat |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 4 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 11 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 2 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 16 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 3 |
| `press.spec.ts` | 22 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 15 |
| `submenu.spec.ts` | 42 | 0.9 min | smoke, shard 4, repeat |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 15 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 10 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 11 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 2 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 13 |
| `auth-caller-gates.spec.ts` | 8 | 0.3 min | shard 9 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 4 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 13 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `offline.spec.ts` | 2 | 0.0 min | shard 9 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 303.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 94.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 87.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 84.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 66.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 61.2 s |
