# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52733503707 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52733503707
- Commit: `af6c59eabffa68734ef02fa7fec528abc2aa41a5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-302532ca8c1b… (0 read)
- Repeat: 32 of 32 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1175 s
- Measured lane spread (DEC-375 b): mean 638 s, largest 761 s (lane 3, +19 %); within the 25 % limit
- Written (UTC): 2026-12-30T11:11:47.916Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 1, shard 4 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 15, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 15, shard 16 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 3, shard 4 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 3, shard 4 |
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

- Count: 9 · Sources: shard 1, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 3, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 3, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · IMK-7 a console save after a new name keeps each answer's facts, swatch and mark ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LS-10 a saved area beats the deepest guess ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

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
| smoke | 2026-12-30T10:51:46.952Z | 7.2 min |
| email | 2026-12-30T10:50:01.475Z | 0.4 min |
| webkit | 2026-12-30T10:50:38.567Z | 12.9 min |
| shard 1 | 2026-12-30T10:50:33.549Z | 11.9 min |
| shard 2 | 2026-12-30T10:49:47.419Z | 10.5 min |
| shard 3 | 2026-12-30T10:50:17.255Z | 12.7 min |
| shard 4 | 2026-12-30T10:50:16.141Z | 10.8 min |
| shard 5 | 2026-12-30T10:49:43.466Z | 8.1 min |
| shard 6 | 2026-12-30T10:50:24.606Z | 9.9 min |
| shard 7 | 2026-12-30T10:50:29.083Z | 10.9 min |
| shard 8 | 2026-12-30T10:49:24.566Z | 9.9 min |
| shard 9 | 2026-12-30T10:50:16.696Z | 10.8 min |
| shard 10 | 2026-12-30T10:50:31.506Z | 11.9 min |
| shard 11 | 2026-12-30T10:52:13.372Z | 10.0 min |
| shard 12 | 2026-12-30T10:55:39.269Z | 11.4 min |
| shard 13 | 2026-12-30T10:49:01.355Z | 11.1 min |
| shard 14 | 2026-12-30T10:49:13.540Z | 9.3 min |
| shard 15 | 2026-12-30T10:52:31.879Z | 10.8 min |
| shard 16 | 2026-12-30T10:52:35.267Z | 10.0 min |
| repeat | 2026-12-30T10:56:26.561Z | 14.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.7 min | shard 1 |
| `saved-searches.spec.ts` | 224 | 11.4 min | shard 9, repeat |
| `shell.spec.ts` | 234 | 10.4 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.7 min | shard 4 |
| `admin-translations-console.spec.ts` | 50 | 7.5 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 6 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 7 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 5 |
| `admin-categories-console.spec.ts` | 36 | 6.6 min | shard 7 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 8 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 15 |
| `failure-crawl-public.spec.ts` | 38 | 5.7 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.7 min | webkit, shard 12 |
| `find.spec.ts` | 224 | 5.6 min | shard 9, repeat |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 14 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 7 |
| `admin-translations-governance.spec.ts` | 36 | 4.9 min | smoke, shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.8 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 38 | 4.7 min | shard 3 |
| `import-security.spec.ts` | 36 | 4.5 min | shard 16 |
| `ad-page.spec.ts` | 104 | 4.5 min | webkit, shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.3 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 4.2 min | webkit, shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.0 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.0 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 26 | 4.0 min | shard 1 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 16 |
| `choice-lists.spec.ts` | 96 | 3.6 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 1 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 6 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 14 |
| `search-rules.spec.ts` | 14 | 2.7 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 2.7 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 1 |
| `admin-attributes-import.spec.ts` | 44 | 2.5 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 5 |
| `exchange-rates.spec.ts` | 10 | 2.2 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 11 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 9 |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 3 |
| `press.spec.ts` | 22 | 1.3 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 10 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 10 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 14 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 8 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 3 |
| `post-wizard-market.spec.ts` | 4 | 1.0 min | shard 8 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 32 | 1.0 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 12 |
| `settings.spec.ts` | 16 | 0.8 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 11 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 1 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 13 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 9 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 6 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.4 min | smoke |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 9 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 12 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `shops.spec.ts` | 6 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 16 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 11 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 15 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 16 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.3 s |
| `screening-test-sets.spec.ts` › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item | desktop-1280 | 149.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 115.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 84.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 83.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 81.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 66.1 s |
