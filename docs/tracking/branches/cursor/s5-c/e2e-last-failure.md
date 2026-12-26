# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51962790651 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51962790651
- Commit: `15800ec7b9bd5223f142c2fa737238217b76ba14`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c8241a926a96… (0 read)
- Repeat: 2 of 2 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1156 s
- Measured lane spread (DEC-375 b): mean 595 s, largest 753 s (lane 13, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-26T15:04:04.246Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

78 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 4, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 4, shard 7 |
| `categories badHeader` (quiet) | 4 | shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 15 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 7, shard 14 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 4, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 4, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 7, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FCR-78 /admin/translations/$lang as staff: loads clean and says every failed rea ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-26T14:48:07.843Z | 6.6 min |
| email | 2026-12-26T14:46:14.679Z | 0.3 min |
| webkit | 2026-12-26T14:46:30.338Z | 10.7 min |
| shard 1 | 2026-12-26T14:46:44.246Z | 9.0 min |
| shard 2 | 2026-12-26T14:48:44.389Z | 11.0 min |
| shard 3 | 2026-12-26T14:46:57.803Z | 9.8 min |
| shard 4 | 2026-12-26T14:46:54.509Z | 10.6 min |
| shard 5 | 2026-12-26T14:47:02.886Z | 9.3 min |
| shard 6 | 2026-12-26T14:47:01.924Z | 9.2 min |
| shard 7 | 2026-12-26T14:46:38.863Z | 8.1 min |
| shard 8 | 2026-12-26T14:50:17.817Z | 9.7 min |
| shard 9 | 2026-12-26T14:46:17.762Z | 8.8 min |
| shard 10 | 2026-12-26T14:47:21.518Z | 10.1 min |
| shard 11 | 2026-12-26T14:46:48.672Z | 9.8 min |
| shard 12 | 2026-12-26T14:52:54.830Z | 10.2 min |
| shard 13 | 2026-12-26T14:47:48.368Z | 12.6 min |
| shard 14 | 2026-12-26T14:46:11.703Z | 8.8 min |
| shard 15 | 2026-12-26T14:46:52.374Z | 10.0 min |
| shard 16 | 2026-12-26T14:47:04.684Z | 11.4 min |
| repeat | 2026-12-26T14:47:25.442Z | 1.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.0 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.5 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 1 |
| `admin-services.spec.ts` | 48 | 7.5 min | smoke, shard 5 |
| `admin-locations.spec.ts` | 46 | 7.2 min | shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 8 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 6 |
| `auth-signout.spec.ts` | 48 | 6.5 min | webkit, shard 16 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 5.8 min | shard 13 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 16 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 16 |
| `choice-lists.spec.ts` | 96 | 4.9 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 14 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 11 |
| `failure-crawl-public.spec.ts` | 34 | 4.4 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.4 min | smoke, shard 2 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 10 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 1 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.6 min | shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 9 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.3 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 3 |
| `one-line-slots-admin.spec.ts` | 22 | 3.2 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 7 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 4 |
| `admin-guides.spec.ts` | 26 | 3.0 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 9 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 6 |
| `find-bar.spec.ts` | 14 | 2.2 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 10 |
| `phone-frame.spec.ts` | 30 | 2.1 min | shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 3 |
| `screening-pipeline.spec.ts` | 46 | 1.7 min | smoke, shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 11 |
| `search-rules.spec.ts` | 28 | 1.7 min | shard 9, repeat |
| `exchange-rates.spec.ts` | 8 | 1.6 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 5 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 6 |
| `press.spec.ts` | 22 | 1.2 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 9 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 1 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.8 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 16 |
| `settings.spec.ts` | 16 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 5 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 10 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 12 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 2 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 1 |
| `find.spec.ts` | 24 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 16 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 13 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 6 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 3 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 10 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `search.spec.ts` | 20 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 15 |
| `shops.spec.ts` | 6 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 16 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 60.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.1 s |
