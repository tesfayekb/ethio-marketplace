# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50826509883 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50826509883
- Commit: `6a78a0a80a0220be7a34b22f8542c71ea290ff55`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-7d3fb350d4f4… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 581 s, largest 703 s (lane 2, +21 %); within the 25 % limit
- Written (UTC): 2026-12-21T15:12:15.449Z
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
| `screening-start screening job [account id] rules refused transport` | 7 | shard 6, shard 15 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 6, shard 11, shard 12 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 6, shard 11, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 4 |
| `definitions wrongFile` (quiet) | 4 | shard 4 |
| `categories file too large` (quiet) | 2 | shard 4 |
| `categories nulByte` (quiet) | 2 | shard 4 |
| `categories unknownColumn` (quiet) | 2 | shard 4 |
| `countries badHeader` (quiet) | 2 | shard 4 |
| `countries nulByte` (quiet) | 2 | shard 4 |
| `countries tooManyRows` (quiet) | 2 | shard 4 |
| `countries unknownColumn` (quiet) | 2 | shard 4 |
| `countries wrongFile` (quiet) | 2 | shard 4 |
| `definitions nulByte` (quiet) | 2 | shard 4 |
| `definitions tooManyRows` (quiet) | 2 | shard 4 |
| `definitions unknownColumn` (quiet) | 2 | shard 4 |
| `links unknownColumn` (quiet) | 2 | shard 4 |
| `locations badHeader` (quiet) | 2 | shard 4 |
| `locations file too large` (quiet) | 2 | shard 4 |
| `locations nulByte` (quiet) | 2 | shard 4 |
| `locations unknownColumn` (quiet) | 2 | shard 4 |
| `locations wrongFile` (quiet) | 2 | shard 4 |
| `strings badHeader` (quiet) | 2 | shard 4 |
| `strings emptyFile` (quiet) | 2 | shard 4 |
| `strings nulByte` (quiet) | 2 | shard 4 |
| `strings tooManyRows` (quiet) | 2 | shard 4 |
| `strings unknownColumn` (quiet) | 2 | shard 4 |
| `strings wrongFile` (quiet) | 2 | shard 4 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 6, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-3 a complete draft publishes to screening and never to active ×1 · PR-44 a business with its name and no first or last name publishes (INC-423) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 6, shard 11, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 6, shard 11, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-21T14:54:19.082Z | 6.6 min |
| email | 2026-12-21T14:54:38.393Z | 0.4 min |
| webkit | 2026-12-21T14:53:58.164Z | 11.8 min |
| shard 1 | 2026-12-21T14:54:05.027Z | 10.3 min |
| shard 2 | 2026-12-21T14:54:55.663Z | 11.7 min |
| shard 3 | 2026-12-21T14:54:51.586Z | 9.6 min |
| shard 4 | 2026-12-21T14:53:36.149Z | 7.5 min |
| shard 5 | 2026-12-21T14:55:07.618Z | 9.3 min |
| shard 6 | 2026-12-21T14:54:44.885Z | 9.2 min |
| shard 7 | 2026-12-21T14:54:50.751Z | 11.0 min |
| shard 8 | 2026-12-21T14:54:24.952Z | 9.3 min |
| shard 9 | 2026-12-21T14:55:29.438Z | 9.6 min |
| shard 10 | 2026-12-21T14:56:23.110Z | 8.8 min |
| shard 11 | 2026-12-21T14:53:59.067Z | 8.3 min |
| shard 12 | 2026-12-21T14:56:32.381Z | 10.2 min |
| shard 13 | 2026-12-21T14:54:12.455Z | 9.2 min |
| shard 14 | 2026-12-21T14:54:24.164Z | 10.5 min |
| shard 15 | 2026-12-21T14:55:56.543Z | 9.5 min |
| shard 16 | 2026-12-21T14:53:57.290Z | 10.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 9.4 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 7 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 5 |
| `admin-services.spec.ts` | 48 | 7.4 min | smoke, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.5 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 11 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 8 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.8 min | shard 14 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 10 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 3 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 13 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 2 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 8 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 4 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 9 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 3 |
| `choice-lists.spec.ts` | 96 | 4.5 min | shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 5 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 16 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.9 min | webkit, shard 7 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 5 |
| `posting-routes.spec.ts` | 80 | 3.7 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.8 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 9 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 2.5 min | webkit, shard 2 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 7 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 1 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 2.3 min | shard 16 |
| `one-line-slots-admin.spec.ts` | 20 | 2.2 min | shard 15 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 2.0 min | smoke, shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 10 |
| `phone-frame.spec.ts` | 28 | 1.7 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 5 |
| `press.spec.ts` | 22 | 1.4 min | shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 2 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 13 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 2 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.0 min | shard 13 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 305.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.5 s |
| `screening-test-sets.spec.ts` › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item | mobile-360 | 126.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 112.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 68.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.0 s |
| `screening-pipeline.spec.ts` › SCD-15 a reviewer who is not a decider cannot overturn a refusal or decide a severe hold, a hold placed by hand stops no posting, and a switch is not sealed by the dials' holder; each refusal writes nothing | desktop-1280 | 67.6 s |
