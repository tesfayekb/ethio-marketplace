# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50697458360 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50697458360
- Commit: `2d32e544bf8ae2dbc7a8d0dae5dc7c154cf2c895`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c85b1fc4fa20… (0 read)
- Repeat: 109 of 248 tests repeated — specs directly changed 2/2, importers of a changed helper 8/19; budget 1037 s
- Measured lane spread (DEC-375 b): mean 582 s, largest 833 s (lane 1, +43 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-21T00:17:33.149Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 1, shard 9 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 1, shard 6 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 14 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 1, shard 6 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 6 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 1, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · B21SC-1 SC-1 the phone drills down and a leaf folds into the strip ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 1, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · B21SC-1 SC-1 the phone drills down and a leaf folds into the strip ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 1, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · PP-17 Move earlier and Move later put a photo at its place, and the first is the ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · SPD-1 a holder of screening:policy sets a scratch code's meaning in its dialog w ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-21T00:00:32.044Z | 5.2 min |
| email | 2026-12-21T00:00:29.919Z | 0.3 min |
| webkit | 2026-12-21T00:00:43.966Z | 11.3 min |
| shard 1 | 2026-12-21T00:00:49.389Z | 13.9 min |
| shard 2 | 2026-12-21T00:04:36.613Z | 8.7 min |
| shard 3 | 2026-12-21T00:00:47.315Z | 8.7 min |
| shard 4 | 2026-12-21T00:00:56.756Z | 7.8 min |
| shard 5 | 2026-12-21T00:00:36.435Z | 8.1 min |
| shard 6 | 2026-12-21T00:00:50.638Z | 10.3 min |
| shard 7 | 2026-12-21T00:00:39.080Z | 8.5 min |
| shard 8 | 2026-12-21T00:00:49.957Z | 10.4 min |
| shard 9 | 2026-12-21T00:00:47.305Z | 9.6 min |
| shard 10 | 2026-12-21T00:03:50.351Z | 9.8 min |
| shard 11 | 2026-12-21T00:00:48.160Z | 10.9 min |
| shard 12 | 2026-12-21T00:00:56.128Z | 8.4 min |
| shard 13 | 2026-12-21T00:00:47.786Z | 8.7 min |
| shard 14 | 2026-12-21T00:01:30.671Z | 10.9 min |
| shard 15 | 2026-12-21T00:00:44.228Z | 10.5 min |
| shard 16 | 2026-12-21T00:00:46.714Z | 10.0 min |
| repeat | 2026-12-21T00:00:59.969Z | 15.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-screening.spec.ts` | 192 | 17.3 min | webkit, shard 11, repeat |
| `shell.spec.ts` | 234 | 11.2 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.3 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.2 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.5 min | shard 8 |
| `admin-services.spec.ts` | 48 | 7.5 min | smoke, shard 6 |
| `auth-signout.spec.ts` | 48 | 7.1 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 5 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 11 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 16 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.9 min | webkit, shard 1 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 6 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 10 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 8 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.9 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 16 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 4 |
| `screening-pipeline.spec.ts` | 138 | 3.3 min | smoke, shard 14, repeat |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 2.9 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 20 | 2.3 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 9 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 10 |
| `phone-frame.spec.ts` | 28 | 1.8 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 14 |
| `press.spec.ts` | 22 | 1.4 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 1.1 min | shard 1 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 4 |
| `legal-accept.spec.ts` | 12 | 0.8 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 16 |
| `screening-test-sets.spec.ts` | 18 | 0.7 min | shard 16, repeat |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 12 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `feed-index.spec.ts` | 90 | 0.6 min | shard 13, repeat |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 8 |
| `messages-deny.spec.ts` | 48 | 0.6 min | shard 12, repeat |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 11 |
| `settings.spec.ts` | 16 | 0.6 min | shard 7 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 48 | 0.5 min | smoke, shard 13, repeat |
| `ad-translation-counts.spec.ts` | 42 | 0.5 min | smoke, shard 4, repeat |
| `messages-judge.spec.ts` | 36 | 0.5 min | shard 15, repeat |
| `staff-gate.spec.ts` | 6 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 16 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 13 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 14 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 10 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `mail-sender.spec.ts` | 30 | 0.3 min | shard 9, repeat |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 5 |
| `screening-photos.spec.ts` | 24 | 0.2 min | shard 5, repeat |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 16 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 72.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 62.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 61.7 s |
