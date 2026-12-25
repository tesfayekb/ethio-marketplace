# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51832644576
- Commit: `f6e29b7801ced126a6ad486b9e3bdeab5bf2a3e1`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0b42b774fe4f… (1 read: 51831876307 not green)
- Repeat: 32 of 121 tests repeated — specs directly changed 1/1, importers of a changed helper 3/12; budget 1078 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 16 recorded no results
- Written (UTC): 2026-12-25T19:15:08.471Z
- Passed: 2708 · Skipped: 333 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15
- Sources without results: shard 1, shard 16
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (17 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 8, shard 9 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 5, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 15 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 5 |
| `categories file too large` (quiet) | 2 | shard 15 |
| `categories nulByte` (quiet) | 2 | shard 15 |
| `categories unknownColumn` (quiet) | 2 | shard 15 |
| `countries badHeader` (quiet) | 2 | shard 15 |
| `countries nulByte` (quiet) | 2 | shard 15 |
| `countries tooManyRows` (quiet) | 2 | shard 15 |
| `countries unknownColumn` (quiet) | 2 | shard 15 |
| `countries wrongFile` (quiet) | 2 | shard 15 |
| `definitions nulByte` (quiet) | 2 | shard 15 |
| `definitions tooManyRows` (quiet) | 2 | shard 15 |
| `definitions unknownColumn` (quiet) | 2 | shard 15 |
| `links unknownColumn` (quiet) | 2 | shard 15 |
| `locations badHeader` (quiet) | 2 | shard 15 |
| `locations file too large` (quiet) | 2 | shard 15 |
| `locations nulByte` (quiet) | 2 | shard 15 |
| `locations unknownColumn` (quiet) | 2 | shard 15 |
| `locations wrongFile` (quiet) | 2 | shard 15 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 8, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PW-139 a category with no unit still asks Volume on the specifications page (bun ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 5, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MSD-4 the seller does not read the buyer's pending message and sees nothing unre ×1 · OFF-1 offline with a read waiting shows the shell's line once; back online it le ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · AU-14 a deactivated staff account holds no permission: the staff door refuses it ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · MSD-8 conversation_seen and conversation_archive change only the caller's own pa ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15 · unavailable: shard 1, shard 16

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T19:03:33.055Z | 6.7 min |
| email | 2026-12-25T19:04:34.826Z | 0.5 min |
| webkit | 2026-12-25T19:02:05.867Z | 10.1 min |
| shard 2 | 2026-12-25T19:01:35.606Z | 9.1 min |
| shard 3 | 2026-12-25T19:02:09.074Z | 11.2 min |
| shard 4 | 2026-12-25T19:02:03.630Z | 9.8 min |
| shard 5 | 2026-12-25T19:02:29.352Z | 8.7 min |
| shard 6 | 2026-12-25T19:02:09.844Z | 9.3 min |
| shard 7 | 2026-12-25T19:01:43.581Z | 8.8 min |
| shard 8 | 2026-12-25T19:02:00.080Z | 8.8 min |
| shard 9 | 2026-12-25T19:01:18.122Z | 9.2 min |
| shard 10 | 2026-12-25T19:01:59.023Z | 8.8 min |
| shard 11 | 2026-12-25T19:01:39.941Z | 8.7 min |
| shard 12 | 2026-12-25T19:02:27.056Z | 11.6 min |
| shard 13 | 2026-12-25T19:01:57.619Z | 8.8 min |
| shard 14 | 2026-12-25T19:02:06.781Z | 9.2 min |
| shard 15 | 2026-12-25T19:04:25.995Z | 9.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.1 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.0 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.8 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 8 |
| `ad-page.spec.ts` | 104 | 6.4 min | webkit, shard 12 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 12 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 14 |
| `admin-services.spec.ts` | 48 | 6.2 min | smoke, shard 15 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 5 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 5.4 min | webkit, shard 13 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 9 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.5 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 14 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 9 |
| `failure-crawl-public.spec.ts` | 34 | 4.2 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 9 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 15 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.3 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 11 |
| `failure-crawl-member-account.spec.ts` | 22 | 2.8 min | shard 7 |
| `admin-guides.spec.ts` | 26 | 2.7 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 22 | 2.7 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 14 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 2 |
| `phone-frame.spec.ts` | 30 | 2.2 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 13 |
| `press.spec.ts` | 22 | 1.3 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 13 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.8 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 2 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `settings.spec.ts` | 16 | 0.6 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 7 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 14 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 8 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `photo-pipeline.spec.ts` | 4 | 0.4 min | webkit |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 13 |
| `find.spec.ts` | 24 | 0.4 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 6 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.4 min | email |
| `rbac.spec.ts` | 6 | 0.4 min | shard 12 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 5 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 10 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 14 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 11 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 13 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `shops.spec.ts` | 6 | 0.2 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 9 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 12 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 15 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 2 |
| `submenu.spec.ts` | 4 | 0.1 min | smoke |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `legal-doors.spec.ts` | 2 | 0.1 min | smoke |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `shell-bands.spec.ts` | 2 | 0.0 min | smoke |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 301.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 79.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 77.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 62.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 60.6 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 51832644576-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51832644576-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 51832644576-local-webkit
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 2, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 51832644576-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 51832644576-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 3, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 51832644576-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 96 (pool 4, fresh 92)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 131 user(s) owned by process 51832644576-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 48 (pool 4, fresh 44)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 51832644576-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51832644576-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 43 (pool 4, fresh 39)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 51832644576-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51832644576-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 60 (pool 4, fresh 56)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 51832644576-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 3, fresh 31)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 51832644576-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 4, fresh 37)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 39 user(s) owned by process 51832644576-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 51832644576-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 90 (pool 4, fresh 86)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 87 user(s) owned by process 51832644576-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 56 (pool 4, fresh 52)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 51832644576-local-15
```

## Server errors: shard 1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).

## Server errors: shard 16

No `[ssr-error]` lines in the `shard 16` log (or no log was uploaded).

## Client errors: shard 16

No `[client-error]` lines in the `shard 16` log (or no log was uploaded).

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  367 [desktop-1280] › e2e/shell.spec.ts:3116:3 › L4b location picker › PN-1 an old own choice offers an unrelated same-market place, Keep and Switch (16.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  368 [desktop-1280] › e2e/shell.spec.ts:3195:3 › L4b location picker › PN-2 recent own picks and the saved place's descendants show no notice (15.3s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓  369 [desktop-1280] › e2e/shell.spec.ts:3257:3 › L4b location picker › LS-11 picking a second market renders its own tree and saves its own node (15.1s)
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓  205 [desktop-1280] › e2e/photo-pipeline.spec.ts:1844:3 › PHOTO PIPELINE › PP-29 a photo that may not fit the ad is stored with a warning the seller sees and no visitor reads (D154 B3) (6.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
  ✓  204 [desktop-1280] › e2e/post-wizard-place.spec.ts:1426:3 › POSTING WIZARD › PW-39 an approximate pin is stored as approx and drawn as an area, never a point (8.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```
