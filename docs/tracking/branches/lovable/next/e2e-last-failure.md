# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51834774810 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51834774810
- Commit: `2726ce34a1d86fc6a3525c7126ce9a8506feb7aa`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d5bab2f88cfc… (0 read)
- Repeat: 32 of 121 tests repeated — specs directly changed 1/1, importers of a changed helper 3/12; budget 1078 s
- Measured lane spread (DEC-375 b): mean 598 s, largest 681 s (lane 16, +14 %); within the 25 % limit
- Written (UTC): 2026-12-25T19:37:47.271Z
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
| `screening-start screening job [account id] rules refused transport` | 9 | shard 8, shard 9 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 5 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 15 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 5, shard 8 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 1 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 8, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PW-140 the title page opens with a title written from the answers, and the selle ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 5, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PW-139 a category with no unit still asks Volume on the specifications page (bun ×1 · PW-140 the title page opens with a title written from the answers, and the selle ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SST-5 the screen route answers at once; with the two screening switches shut (a  ×1 · the location row cascades Country -> Region -> City, city selectable ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 200 of 200

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T19:19:37.536Z | 5.8 min |
| email | 2026-12-25T19:19:53.486Z | 0.3 min |
| webkit | 2026-12-25T19:19:57.026Z | 11.0 min |
| shard 1 | 2026-12-25T19:20:04.259Z | 9.7 min |
| shard 2 | 2026-12-25T19:20:30.890Z | 10.2 min |
| shard 3 | 2026-12-25T19:19:45.700Z | 10.7 min |
| shard 4 | 2026-12-25T19:19:53.636Z | 10.5 min |
| shard 5 | 2026-12-25T19:19:55.745Z | 9.5 min |
| shard 6 | 2026-12-25T19:22:13.586Z | 8.2 min |
| shard 7 | 2026-12-25T19:20:15.559Z | 10.2 min |
| shard 8 | 2026-12-25T19:20:06.926Z | 10.5 min |
| shard 9 | 2026-12-25T19:20:10.800Z | 10.2 min |
| shard 10 | 2026-12-25T19:23:55.059Z | 10.1 min |
| shard 11 | 2026-12-25T19:24:35.913Z | 10.2 min |
| shard 12 | 2026-12-25T19:19:22.242Z | 8.6 min |
| shard 13 | 2026-12-25T19:20:56.172Z | 10.3 min |
| shard 14 | 2026-12-25T19:19:48.124Z | 8.8 min |
| shard 15 | 2026-12-25T19:19:54.386Z | 10.2 min |
| shard 16 | 2026-12-25T19:20:17.188Z | 11.3 min |
| repeat | 2026-12-25T19:21:22.040Z | 15.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 17.9 min | smoke, shard 15, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.8 min | shard 2 |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.5 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.8 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.1 min | shard 8 |
| `admin-screening.spec.ts` | 64 | 6.8 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 32 | 6.7 min | shard 11 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 5 |
| `photo-pipeline.spec.ts` | 74 | 6.2 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.8 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 9 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 34 | 5.6 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.5 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 6 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 15 |
| `admin-shell.spec.ts` | 36 | 5.0 min | shard 6, repeat |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 10 |
| `failure-crawl-public.spec.ts` | 34 | 4.4 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 4.3 min | webkit, shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 8 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 3 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 2 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.8 min | webkit, shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 9 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.7 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 22 | 3.6 min | shard 14, repeat |
| `failure-crawl-member-account.spec.ts` | 26 | 3.6 min | shard 7, repeat |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 22 | 2.9 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 5 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 6 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 5 |
| `admin-guides.spec.ts` | 26 | 2.5 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 14 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 1 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 12 |
| `press.spec.ts` | 22 | 1.4 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 12 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 13 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 14 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 6 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 2 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 11 |
| `settings.spec.ts` | 16 | 0.8 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 7 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 7 |
| `find.spec.ts` | 24 | 0.5 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 4 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 8 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 1 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 13 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 15 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `shops.spec.ts` | 6 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 13 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 82.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 63.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 63.2 s |
