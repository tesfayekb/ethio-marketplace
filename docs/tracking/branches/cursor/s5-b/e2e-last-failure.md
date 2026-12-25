# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51825694115 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51825694115
- Commit: `053c2e95966ffda50aa3b1d8cd046153fa4a42f3`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0490411f34db… (0 read)
- Repeat: 9 of 9 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1137 s
- Measured lane spread (DEC-375 b): mean 576 s, largest 724 s (lane 11, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-25T18:20:34.316Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 2, shard 6 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 6, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 1, shard 5 |
| `categories wrongFile` (quiet) | 4 | shard 1, shard 5 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 15 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 6 |
| `categories file too large` (quiet) | 2 | shard 5 |
| `categories nulByte` (quiet) | 2 | shard 5 |
| `categories unknownColumn` (quiet) | 2 | shard 5 |
| `countries badHeader` (quiet) | 2 | shard 5 |
| `countries nulByte` (quiet) | 2 | shard 5 |
| `countries tooManyRows` (quiet) | 2 | shard 5 |
| `countries unknownColumn` (quiet) | 2 | shard 5 |
| `countries wrongFile` (quiet) | 2 | shard 5 |
| `definitions nulByte` (quiet) | 2 | shard 5 |
| `definitions tooManyRows` (quiet) | 2 | shard 5 |
| `definitions unknownColumn` (quiet) | 2 | shard 5 |
| `links unknownColumn` (quiet) | 2 | shard 5 |
| `locations badHeader` (quiet) | 2 | shard 5 |
| `locations file too large` (quiet) | 2 | shard 5 |
| `locations nulByte` (quiet) | 2 | shard 5 |
| `locations unknownColumn` (quiet) | 2 | shard 5 |
| `locations wrongFile` (quiet) | 2 | shard 5 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 6 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 2, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · AT-79 the library on the agreed blocks: header, toolbar, the row's Edit, red Del ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 6, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · AT-2 definitions: a scratch attribute is created and renamed (DB truth) ×1 · AT-8 assign from the library: the link lands and Used by updates ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-10 Used by names the category the attribute was assigned to (DB truth) ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-25T18:04:32.827Z | 6.6 min |
| email | 2026-12-25T18:04:28.172Z | 0.4 min |
| webkit | 2026-12-25T18:04:10.870Z | 11.1 min |
| shard 1 | 2026-12-25T18:03:38.594Z | 9.3 min |
| shard 2 | 2026-12-25T18:04:14.436Z | 10.6 min |
| shard 3 | 2026-12-25T18:04:15.632Z | 9.0 min |
| shard 4 | 2026-12-25T18:06:38.568Z | 9.0 min |
| shard 5 | 2026-12-25T18:03:57.794Z | 9.2 min |
| shard 6 | 2026-12-25T18:04:17.883Z | 8.9 min |
| shard 7 | 2026-12-25T18:05:06.582Z | 10.8 min |
| shard 8 | 2026-12-25T18:04:49.937Z | 9.4 min |
| shard 9 | 2026-12-25T18:04:08.059Z | 9.0 min |
| shard 10 | 2026-12-25T18:05:01.524Z | 7.5 min |
| shard 11 | 2026-12-25T18:07:39.457Z | 12.1 min |
| shard 12 | 2026-12-25T18:05:05.609Z | 11.9 min |
| shard 13 | 2026-12-25T18:04:47.517Z | 10.2 min |
| shard 14 | 2026-12-25T18:08:42.423Z | 8.6 min |
| shard 15 | 2026-12-25T18:04:08.519Z | 8.6 min |
| shard 16 | 2026-12-25T18:04:05.785Z | 9.6 min |
| repeat | 2026-12-25T18:04:05.728Z | 1.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.2 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.6 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 11 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 12 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 6.3 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.3 min | shard 11 |
| `admin-categories-console.spec.ts` | 34 | 6.2 min | shard 12 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 8 |
| `admin-services.spec.ts` | 48 | 6.1 min | smoke, shard 9 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 2 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 5.9 min | webkit, shard 11 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 4.9 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 5 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 3 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 9 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 9 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 1 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.9 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 10 |
| `one-line-slots-admin.spec.ts` | 20 | 2.7 min | shard 2 |
| `admin-guides.spec.ts` | 24 | 2.6 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 8 |
| `phone-frame.spec.ts` | 28 | 2.3 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 1 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 10 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 7 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 13 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 8 |
| `press.spec.ts` | 22 | 1.0 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 8 |
| `search.spec.ts` | 126 | 0.9 min | shard 16, repeat |
| `settings.spec.ts` | 16 | 0.9 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.7 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 13 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 15 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 10 |
| `find.spec.ts` | 24 | 0.5 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 12 |
| `messages-seller-tools.spec.ts` | 24 | 0.5 min | shard 7 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 9 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 6 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 15 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 3 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 14 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 2 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 10 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 7 |
| `shops.spec.ts` | 6 | 0.2 min | shard 12 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 15 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 2 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 16 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 65.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 60.8 s |
