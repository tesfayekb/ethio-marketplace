# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49529676546 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49529676546
- Commit: `257594673d746aed3e5a53faeb6d882b9ec995d5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0455187e2536… (0 read)
- Repeat: 7 of 7 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1018 s
- Measured lane spread (DEC-375 b): mean 563 s, largest 655 s (lane 16, +16 %); within the 25 % limit
- Written (UTC): 2026-12-15T11:47:30.372Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

77 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 6 | shard 2, shard 16 |
| `screening-start screening job [account id] rules refused transport` | 6 | shard 2, shard 7 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 12 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 16 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 2, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AP-45 the tabs on a wide screen @webkit ×1 · FCR-51 /admin/attributes as staff: loads clean and says every failed read ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 6 · Sources: shard 2, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-51 /admin/attributes as staff: loads clean and says every failed read ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · NTC-1 a person refuses a scratch seller's ad through the staff door: the seller  ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · AP-52 an ad without photos loads its category picture at once with high priority ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-15T11:36:02.462Z | 6.8 min |
| email | 2026-12-15T11:35:49.129Z | 0.3 min |
| webkit | 2026-12-15T11:33:55.934Z | 11.7 min |
| shard 1 | 2026-12-15T11:34:32.906Z | 10.2 min |
| shard 2 | 2026-12-15T11:34:08.711Z | 8.7 min |
| shard 3 | 2026-12-15T11:33:38.709Z | 9.7 min |
| shard 4 | 2026-12-15T11:33:42.098Z | 9.2 min |
| shard 5 | 2026-12-15T11:34:12.395Z | 9.4 min |
| shard 6 | 2026-12-15T11:34:21.869Z | 10.7 min |
| shard 7 | 2026-12-15T11:33:41.832Z | 7.9 min |
| shard 8 | 2026-12-15T11:38:56.956Z | 7.7 min |
| shard 9 | 2026-12-15T11:36:00.779Z | 10.4 min |
| shard 10 | 2026-12-15T11:33:35.200Z | 8.9 min |
| shard 11 | 2026-12-15T11:33:44.106Z | 9.4 min |
| shard 12 | 2026-12-15T11:33:26.905Z | 9.7 min |
| shard 13 | 2026-12-15T11:33:33.981Z | 8.0 min |
| shard 14 | 2026-12-15T11:34:04.897Z | 9.2 min |
| shard 15 | 2026-12-15T11:33:57.737Z | 10.1 min |
| shard 16 | 2026-12-15T11:34:24.844Z | 10.9 min |
| repeat | 2026-12-15T11:33:43.146Z | 1.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.9 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.6 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.1 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 11 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 15 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 5 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 7 |
| `ad-page.spec.ts` | 104 | 6.0 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 8 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 4 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 14 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.8 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 5 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.3 min | webkit, shard 1 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 4.1 min | smoke, shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 7 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.1 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 5 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 9 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.7 min | shard 1 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 18 | 2.4 min | shard 15 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 2 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 10 |
| `notice-control.spec.ts` | 98 | 1.7 min | shard 16, repeat |
| `press.spec.ts` | 22 | 1.6 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 13 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 7 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 14 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 10 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 8 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 7 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 7 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 13 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 16 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 5 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 12 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 7 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 16 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.2 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 65.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 63.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 61.6 s |
