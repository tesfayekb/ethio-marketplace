# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52700686665 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52700686665
- Commit: `2a6b9ebbd6f9371c2d06743b3340e248757354ea`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-1b0245141ff4… (0 read)
- Repeat: 38 of 101 tests repeated — specs directly changed 4/5, importers of a changed helper 0/0; budget 1157 s
- Measured lane spread (DEC-375 b): mean 638 s, largest 763 s (lane 15, +20 %); within the 25 % limit
- Written (UTC): 2026-12-30T07:36:24.511Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 1, shard 16 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 1, shard 7, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 7 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 1, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 1, shard 7, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · SC-24 Photos to review: a failed photo on a live ad is listed with its reason, a ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · SC-28 a reviewer without profiles:view sees the seller's name and business name, ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-30T07:15:57.200Z | 6.8 min |
| email | 2026-12-30T07:25:14.792Z | 0.4 min |
| webkit | 2026-12-30T07:15:35.184Z | 11.4 min |
| shard 1 | 2026-12-30T07:15:57.667Z | 12.7 min |
| shard 2 | 2026-12-30T07:15:17.877Z | 10.9 min |
| shard 3 | 2026-12-30T07:15:18.442Z | 10.4 min |
| shard 4 | 2026-12-30T07:15:22.823Z | 10.6 min |
| shard 5 | 2026-12-30T07:15:18.615Z | 8.8 min |
| shard 6 | 2026-12-30T07:16:41.493Z | 11.1 min |
| shard 7 | 2026-12-30T07:17:25.612Z | 10.6 min |
| shard 8 | 2026-12-30T07:18:12.618Z | 9.8 min |
| shard 9 | 2026-12-30T07:16:09.873Z | 10.4 min |
| shard 10 | 2026-12-30T07:15:31.302Z | 11.0 min |
| shard 11 | 2026-12-30T07:14:53.248Z | 9.5 min |
| shard 12 | 2026-12-30T07:15:26.256Z | 8.8 min |
| shard 13 | 2026-12-30T07:14:55.934Z | 9.7 min |
| shard 14 | 2026-12-30T07:19:20.379Z | 12.0 min |
| shard 15 | 2026-12-30T07:15:59.911Z | 12.7 min |
| shard 16 | 2026-12-30T07:15:26.718Z | 11.0 min |
| repeat | 2026-12-30T07:15:23.770Z | 20.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-links.spec.ts` | 102 | 14.7 min | shard 7, repeat |
| `admin-attributes-editor.spec.ts` | 114 | 11.9 min | shard 3, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.2 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.5 min | shard 2 |
| `shell.spec.ts` | 234 | 9.5 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 3 |
| `admin-attributes-library.spec.ts` | 46 | 7.9 min | shard 8, repeat |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 10 |
| `admin-translations-console.spec.ts` | 50 | 7.1 min | smoke, shard 6 |
| `admin-categories-console.spec.ts` | 40 | 7.1 min | shard 16, repeat |
| `post-wizard-specs.spec.ts` | 82 | 7.0 min | shard 14 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.5 min | shard 15 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 5 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 11 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 13 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.6 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 9 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 10 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 13 |
| `failure-crawl-public.spec.ts` | 38 | 4.8 min | shard 8 |
| `admin-translations-governance.spec.ts` | 36 | 4.6 min | smoke, shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.5 min | smoke, shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.9 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 3.8 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.7 min | webkit, shard 7 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.5 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 12 |
| `one-line-slots-admin.spec.ts` | 26 | 3.5 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 1 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 6 |
| `admin-guides.spec.ts` | 28 | 3.1 min | shard 16 |
| `admin-attributes-import.spec.ts` | 44 | 3.0 min | shard 1 |
| `search-rules.spec.ts` | 14 | 2.9 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 1 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 16 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `saved-searches.spec.ts` | 30 | 1.9 min | shard 6 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `user-guides.spec.ts` | 20 | 1.5 min | shard 6 |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 2 |
| `search.spec.ts` | 44 | 1.3 min | webkit, shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 15 |
| `press.spec.ts` | 22 | 1.1 min | shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 3 |
| `posting-routes-catalog.spec.ts` | 32 | 1.0 min | shard 12 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 11 |
| `settings.spec.ts` | 16 | 0.9 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 3 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 10 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 8 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 14 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 1 |
| `find.spec.ts` | 30 | 0.6 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 13 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 6 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 12 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `help-page.spec.ts` | 8 | 0.3 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.3 min | shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `shops.spec.ts` | 6 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 6 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 126.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 88.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 79.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
