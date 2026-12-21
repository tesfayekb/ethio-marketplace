# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50816495550
- Commit: `c2e4cc76d32624ee4dd1db4dc729126d4ddd2825`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0cd4f5ce1548… (0 read)
- Repeat: 22 of 22 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1099 s
- Measured lane spread (DEC-375 b): mean 585 s, largest 770 s (lane 12, +32 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-21T14:21:05.835Z
- Passed: 3328 · Skipped: 435 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: smoke
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 6, shard 15 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 6, shard 11 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 12 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 6, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 6, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): ATR-1 Premium from the console: the badge, the preview's look, the History line, ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 166 of 166

## Timing (DEC-087, non-gating)

Results read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| email | 2026-12-21T14:02:31.568Z | 0.4 min |
| webkit | 2026-12-21T14:02:44.001Z | 11.4 min |
| shard 1 | 2026-12-21T14:02:18.803Z | 10.0 min |
| shard 2 | 2026-12-21T14:03:40.638Z | 9.0 min |
| shard 3 | 2026-12-21T14:02:38.161Z | 9.5 min |
| shard 4 | 2026-12-21T14:02:35.414Z | 7.5 min |
| shard 5 | 2026-12-21T14:03:27.972Z | 10.4 min |
| shard 6 | 2026-12-21T14:04:06.913Z | 9.8 min |
| shard 7 | 2026-12-21T14:03:40.013Z | 10.7 min |
| shard 8 | 2026-12-21T14:03:02.789Z | 10.0 min |
| shard 9 | 2026-12-21T14:03:04.514Z | 9.5 min |
| shard 10 | 2026-12-21T14:02:21.891Z | 8.9 min |
| shard 11 | 2026-12-21T14:04:02.405Z | 8.5 min |
| shard 12 | 2026-12-21T14:07:11.832Z | 12.8 min |
| shard 13 | 2026-12-21T14:05:21.924Z | 9.4 min |
| shard 14 | 2026-12-21T14:02:58.683Z | 9.6 min |
| shard 15 | 2026-12-21T14:06:00.773Z | 9.0 min |
| shard 16 | 2026-12-21T14:03:04.167Z | 11.5 min |
| repeat | 2026-12-21T14:03:39.166Z | 3.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 8.6 min | webkit, shard 12 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.5 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.3 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.2 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 8 |
| `admin-services.spec.ts` | 44 | 6.4 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 12 |
| `admin-translations-console.spec.ts` | 46 | 6.2 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 6.0 min | webkit, shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.8 min | shard 16 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 10 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 14 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 3 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 5 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 7 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 3 |
| `posting-routes.spec.ts` | 80 | 4.2 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 7 |
| `my-listings-doors.spec.ts` | 252 | 4.1 min | shard 5, repeat |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 14 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 4 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 2 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 6 |
| `admin-guides.spec.ts` | 24 | 3.2 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 9 |
| `admin-monetisation.spec.ts` | 30 | 2.9 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.7 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 2.7 min | webkit, shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 9 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 7 |
| `admin-translations-governance.spec.ts` | 16 | 2.4 min | shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 14 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 1 |
| `admin-countries.spec.ts` | 18 | 2.2 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 20 | 2.1 min | shard 15 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 11 |
| `phone-frame.spec.ts` | 28 | 1.9 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 10 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 5 |
| `press.spec.ts` | 22 | 1.4 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 1.3 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 8 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 5 |
| `admin-categories-images.spec.ts` | 4 | 1.2 min | webkit, shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 3 |
| `settings.spec.ts` | 16 | 1.0 min | shard 12 |
| `screening-pipeline.spec.ts` | 44 | 0.9 min | shard 1 |
| `name-check-queue.spec.ts` | 6 | 0.9 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 3 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 12 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 16 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 7 |
| `legal-doors.spec.ts` | 32 | 0.6 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 3 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 16 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `shell-bands.spec.ts` | 14 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 10 | 0.3 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 6 |
| `messages-safety.spec.ts` | 16 | 0.2 min | shard 1 |
| `menu-rows.spec.ts` | 2 | 0.2 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 8 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `public-readers.spec.ts` | 56 | 0.1 min | shard 7, repeat |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-translation-jobs.spec.ts` | 4 | 0.1 min | shard 10 |
| `ad-translation-counts.spec.ts` | 4 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `submenu-touch.spec.ts` | 6 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.0 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `i18n-bundle.spec.ts` | 2 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `submenu-look.spec.ts` | 2 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 291.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 136.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 115.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 83.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 80.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 65.0 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | desktop-1280 | 64.9 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 64.1 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50816495550-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50816495550-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 97 (pool 4, fresh 93)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 97 user(s) owned by process 50816495550-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 50816495550-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 69 (pool 4, fresh 65)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 71 user(s) owned by process 50816495550-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50816495550-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50816495550-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50816495550-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 85 user(s) owned by process 50816495550-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50816495550-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 50816495550-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 50816495550-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50816495550-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 50816495550-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 50816495550-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 3, fresh 19)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 50816495550-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50816495550-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 40 (pool 4, fresh 36)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 50816495550-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 50816495550-local-repeat
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `door-guard` (outcome failure) — check-doors live FAIL: class-mismatch edit_my_listing(uuid,jsonb,uuid[],text) — codes badShape,badValue,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEd

```text
Step door-guard: outcome failure
  check-doors self-test OK: 36 finding kinds fired on their planted fixtures, the clean pair fired nothing
  check-doors live FAIL: class-mismatch edit_my_listing(uuid,jsonb,uuid[],text) — codes badShape,badValue,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEditable,notYourListing,nothingChanged,postingHeld,renewFirst,staleAppeal,streetTooLong,unknownDial fo
```

```text
(no log tail was uploaded for this source)
```
