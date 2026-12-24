# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51676942720 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51676942720
- Commit: `8158ab57492bf4a4f6692b7e461a9676e0a5d9e8`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-48922b46a1ff… (0 read)
- Repeat: 68 of 1783 tests repeated — specs directly changed 11/23, importers of a changed helper 0/134; budget 1084 s
- Measured lane spread (DEC-375 b): mean 578 s, largest 754 s (lane 1, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-24T22:41:31.963Z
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
| `screening-start screening job [account id] rules refused transport` | 9 | shard 3, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 15 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 1, shard 3, shard 16 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 1 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 1 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 3, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 1, shard 3, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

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
| smoke | 2026-12-24T22:22:53.702Z | 5.6 min |
| email | 2026-12-24T22:23:23.738Z | 0.4 min |
| webkit | 2026-12-24T22:23:02.013Z | 14.7 min |
| shard 1 | 2026-12-24T22:22:58.556Z | 12.6 min |
| shard 2 | 2026-12-24T22:22:16.670Z | 9.6 min |
| shard 3 | 2026-12-24T22:24:31.924Z | 9.9 min |
| shard 4 | 2026-12-24T22:23:38.479Z | 8.6 min |
| shard 5 | 2026-12-24T22:28:11.223Z | 9.2 min |
| shard 6 | 2026-12-24T22:28:05.337Z | 8.6 min |
| shard 7 | 2026-12-24T22:25:06.751Z | 8.6 min |
| shard 8 | 2026-12-24T22:21:42.459Z | 8.5 min |
| shard 9 | 2026-12-24T22:22:12.579Z | 8.6 min |
| shard 10 | 2026-12-24T22:22:07.167Z | 8.9 min |
| shard 11 | 2026-12-24T22:22:54.607Z | 10.2 min |
| shard 12 | 2026-12-24T22:22:27.220Z | 9.9 min |
| shard 13 | 2026-12-24T22:22:35.538Z | 11.1 min |
| shard 14 | 2026-12-24T22:21:38.817Z | 9.2 min |
| shard 15 | 2026-12-24T22:22:56.272Z | 11.5 min |
| shard 16 | 2026-12-24T22:22:11.772Z | 9.1 min |
| repeat | 2026-12-24T22:22:54.512Z | 17.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 108 | 11.2 min | shard 9, repeat |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.4 min | shard 3 |
| `admin-services.spec.ts` | 56 | 8.7 min | smoke, shard 6, repeat |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.4 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `import-security.spec.ts` | 36 | 7.3 min | shard 15 |
| `dialogs.spec.ts` | 36 | 7.1 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.3 min | shard 11 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 13 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 14 |
| `admin-categories-home.spec.ts` | 30 | 5.6 min | shard 16, repeat |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 7 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.7 min | shard 1 |
| `choice-lists.spec.ts` | 96 | 4.5 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.5 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 16 |
| `failure-crawl-public.spec.ts` | 30 | 4.1 min | shard 3 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 4 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 7 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 9 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.1 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 2.9 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 2 |
| `one-line-slots-admin.spec.ts` | 20 | 2.3 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 13 |
| `legal-accept.spec.ts` | 36 | 1.6 min | shard 11, repeat |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 6 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 15 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 6 |
| `messages-deny.spec.ts` | 78 | 1.1 min | shard 14, repeat |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `press.spec.ts` | 22 | 1.1 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 7 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 15 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 1 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 13 |
| `legal-history.spec.ts` | 18 | 0.7 min | shard 2, repeat |
| `settings.spec.ts` | 16 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 10 |
| `ad-translation-jobs.spec.ts` | 48 | 0.6 min | smoke, shard 2, repeat |
| `messages-seller-tools.spec.ts` | 44 | 0.6 min | shard 8, repeat |
| `messages-judge.spec.ts` | 36 | 0.6 min | shard 1, repeat |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 2 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 10 |
| `find.spec.ts` | 24 | 0.4 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 5 |
| `messages-safety.spec.ts` | 24 | 0.3 min | shard 9, repeat |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shops.spec.ts` | 10 | 0.3 min | shard 12, repeat |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 12 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 6 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 5 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 7 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.2 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-83 /admin/safety as staff: loads clean and says every failed read | mobile-360 | 62.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 62.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 62.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.9 s |
