# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51066287736 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51066287736
- Commit: `4c9cb1231b0effe94dc224f86d073bc753f8d7a0`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8dbf85ef7c79… (0 read)
- Repeat: 37 of 37 tests repeated — specs directly changed 3/3, importers of a changed helper 1/1; budget 1100 s
- Measured lane spread (DEC-375 b): mean 609 s, largest 793 s (lane 16, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-22T13:34:18.282Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 16 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 13, shard 14, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 16 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 13, shard 14 |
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

- Count: 9 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · Legal counts, for a version in force, the people who signed in after it took eff ×1 · LGA-8 the user page shows the storage consent ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 13, shard 14, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LGA-22 base_languages answers a legal viewer the extra languages by code and ref ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 13, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-22T13:24:31.426Z | 5.5 min |
| email | 2026-12-22T13:17:25.905Z | 0.3 min |
| webkit | 2026-12-22T13:16:55.069Z | 12.6 min |
| shard 1 | 2026-12-22T13:19:59.527Z | 11.7 min |
| shard 2 | 2026-12-22T13:16:40.434Z | 10.2 min |
| shard 3 | 2026-12-22T13:17:27.204Z | 10.7 min |
| shard 4 | 2026-12-22T13:22:39.455Z | 10.0 min |
| shard 5 | 2026-12-22T13:16:50.455Z | 8.9 min |
| shard 6 | 2026-12-22T13:16:57.332Z | 9.1 min |
| shard 7 | 2026-12-22T13:17:16.532Z | 10.0 min |
| shard 8 | 2026-12-22T13:22:25.821Z | 11.0 min |
| shard 9 | 2026-12-22T13:17:09.772Z | 10.5 min |
| shard 10 | 2026-12-22T13:17:51.445Z | 10.2 min |
| shard 11 | 2026-12-22T13:17:18.659Z | 8.9 min |
| shard 12 | 2026-12-22T13:17:38.482Z | 8.7 min |
| shard 13 | 2026-12-22T13:17:17.396Z | 10.0 min |
| shard 14 | 2026-12-22T13:16:58.788Z | 8.9 min |
| shard 15 | 2026-12-22T13:17:59.259Z | 10.5 min |
| shard 16 | 2026-12-22T13:17:17.914Z | 13.2 min |
| repeat | 2026-12-22T13:20:05.520Z | 6.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.5 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.4 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.4 min | shard 3 |
| `admin-services.spec.ts` | 48 | 7.2 min | smoke, shard 16 |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 8 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 6.6 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 10 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 2 |
| `photo-pipeline.spec.ts` | 74 | 6.1 min | webkit, shard 11 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 15 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 12 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 5.3 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 2 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 10 |
| `legal-admin.spec.ts` | 48 | 4.5 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.4 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 1 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 4.2 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.9 min | webkit, shard 5 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.8 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.1 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 20 | 2.8 min | shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 5 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 14 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 8 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 8 |
| `messages-deny.spec.ts` | 154 | 1.9 min | shard 15, repeat |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 14 |
| `messages-safety.spec.ts` | 140 | 1.8 min | shard 5, repeat |
| `phone-frame.spec.ts` | 28 | 1.8 min | shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 7 |
| `messages-seller-tools.spec.ts` | 126 | 1.6 min | shard 16, repeat |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 7 |
| `notice-control.spec.ts` | 98 | 1.5 min | shard 14, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 11 |
| `press.spec.ts` | 22 | 1.2 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 10 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 6 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 12 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 6 |
| `settings.spec.ts` | 16 | 0.9 min | shard 1 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 11 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 14 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 15 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 8 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 9 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 11 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 10 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 6 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 97.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 83.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 79.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 64.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 62.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 61.7 s |
