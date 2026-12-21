# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50758551354 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50758551354
- Commit: `f2705ae949bc7676eb76842724a80cbea639efad`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-675499a0c6a6… (0 read)
- Repeat: 26 of 105 tests repeated — specs directly changed 0/0, importers of a changed helper 3/12; budget 1064 s
- Measured lane spread (DEC-375 b): mean 579 s, largest 741 s (lane 12, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-21T08:37:08.589Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 6, shard 10 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 7, shard 8, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 8 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 6, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 7, shard 8, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AP-22 a new account is held to five reveals its first day (D201 §6b) ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 180 of 180

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-21T08:21:16.722Z | 6.0 min |
| email | 2026-12-21T08:21:42.603Z | 0.3 min |
| webkit | 2026-12-21T08:22:00.349Z | 14.3 min |
| shard 1 | 2026-12-21T08:21:41.082Z | 8.7 min |
| shard 2 | 2026-12-21T08:21:48.851Z | 9.9 min |
| shard 3 | 2026-12-21T08:22:08.017Z | 10.8 min |
| shard 4 | 2026-12-21T08:21:11.186Z | 8.7 min |
| shard 5 | 2026-12-21T08:22:07.444Z | 9.1 min |
| shard 6 | 2026-12-21T08:25:44.305Z | 8.2 min |
| shard 7 | 2026-12-21T08:23:17.970Z | 9.1 min |
| shard 8 | 2026-12-21T08:22:53.937Z | 10.0 min |
| shard 9 | 2026-12-21T08:20:51.658Z | 8.4 min |
| shard 10 | 2026-12-21T08:21:46.579Z | 10.4 min |
| shard 11 | 2026-12-21T08:21:17.516Z | 8.9 min |
| shard 12 | 2026-12-21T08:21:50.845Z | 12.4 min |
| shard 13 | 2026-12-21T08:24:35.073Z | 10.3 min |
| shard 14 | 2026-12-21T08:21:52.166Z | 10.8 min |
| shard 15 | 2026-12-21T08:21:20.959Z | 10.0 min |
| shard 16 | 2026-12-21T08:21:19.171Z | 8.8 min |
| repeat | 2026-12-21T08:21:12.143Z | 12.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 17.2 min | smoke, shard 6, repeat |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 20 | 9.3 min | shard 2, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `import-security.spec.ts` | 36 | 7.3 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 6.5 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 9 |
| `ad-page.spec.ts` | 104 | 6.2 min | webkit, shard 12 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 5 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 5.5 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 13 |
| `choice-lists.spec.ts` | 96 | 5.1 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 16 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 3 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 2 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 4.3 min | smoke, shard 7 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 13 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 2, repeat |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 16 |
| `one-line-slots-admin.spec.ts` | 20 | 2.8 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 15 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 2.7 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 13 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 5 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 6 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 2 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 14 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `press.spec.ts` | 22 | 1.1 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 14 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 3 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 15 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `settings.spec.ts` | 16 | 0.6 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 2 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 14 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 12 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 13 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 14 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 83.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.1 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 63.4 s |
