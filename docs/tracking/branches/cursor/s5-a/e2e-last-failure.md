# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51396803301
- Commit: `06c062ac565a3ce02c56e9d5bd503f1b2ad21616`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d0bb7d164f2c… (0 read)
- Repeat: 25 of 25 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1123 s
- Measured lane spread (DEC-375 b): mean 584 s, largest 727 s (lane 1, +25 %); within the 25 % limit
- Written (UTC): 2026-12-23T18:11:18.708Z
- Passed: 3377 · Skipped: 432 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: webkit (INFRA: install-chromium-s-system-libraries)
- Infrastructure: 1 lane(s) died before any test at install-chromium-s-system-libraries — ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh webkit ran past its 1500s deadline on try 1 of 1
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: webkit

`webkit`: log unavailable.

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 12 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 4, shard 7, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 4 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 4 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 4, shard 7 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · LT-14 market state and whole-country parent follow the selected market ×1 · PP-30 Remove background is on the cover only; the preview lies on the house back ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 4, shard 7, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AT-36 a secondary parent confers nothing, a primary parent confers ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 4, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-5 delete: refused while linked, accepted once unlinked ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: webkit

`webkit`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: webkit

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-23T17:43:50.842Z | 5.8 min |
| email | 2026-12-23T17:43:49.531Z | 0.4 min |
| shard 1 | 2026-12-23T17:44:42.918Z | 12.1 min |
| shard 2 | 2026-12-23T17:43:38.921Z | 8.3 min |
| shard 3 | 2026-12-23T17:44:24.803Z | 9.9 min |
| shard 4 | 2026-12-23T17:44:35.245Z | 9.8 min |
| shard 5 | 2026-12-23T17:46:15.359Z | 8.9 min |
| shard 6 | 2026-12-23T17:44:19.778Z | 10.9 min |
| shard 7 | 2026-12-23T17:44:18.680Z | 9.2 min |
| shard 8 | 2026-12-23T17:44:20.260Z | 11.2 min |
| shard 9 | 2026-12-23T17:47:45.114Z | 8.5 min |
| shard 10 | 2026-12-23T17:44:22.348Z | 9.6 min |
| shard 11 | 2026-12-23T17:45:25.394Z | 11.0 min |
| shard 12 | 2026-12-23T17:46:13.452Z | 9.1 min |
| shard 13 | 2026-12-23T17:43:29.897Z | 8.5 min |
| shard 14 | 2026-12-23T17:44:16.264Z | 10.7 min |
| shard 15 | 2026-12-23T17:47:31.208Z | 9.3 min |
| shard 16 | 2026-12-23T17:43:24.820Z | 8.6 min |
| repeat | 2026-12-23T17:43:56.212Z | 2.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.1 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 9.1 min | shard 3 |
| `import-security.spec.ts` | 36 | 8.2 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 5 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 11 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 80 | 6.3 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 12 |
| `auth-signout.spec.ts` | 46 | 5.3 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 6 |
| `admin-screening.spec.ts` | 60 | 5.0 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 13 |
| `feed-screens.spec.ts` | 38 | 4.9 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 4.8 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 1 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 11 |
| `mfa-stepup.spec.ts` | 26 | 4.4 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 3 |
| `admin-monetisation.spec.ts` | 34 | 4.3 min | smoke, shard 10 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 5 |
| `ad-page.spec.ts` | 82 | 4.0 min | shard 10 |
| `photo-pipeline.spec.ts` | 70 | 4.0 min | shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 2 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 15 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.1 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 16 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 12 |
| `admin-guides.spec.ts` | 24 | 3.0 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 20 | 2.8 min | shard 3 |
| `post-wizard-category.spec.ts` | 50 | 2.8 min | shard 13 |
| `dialogs.spec.ts` | 24 | 2.6 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 7 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 2 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 8 |
| `sage-tiers.spec.ts` | 40 | 1.6 min | shard 8 |
| `feed-index.spec.ts` | 210 | 1.4 min | shard 3, repeat |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 5 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 13 |
| `sage-ad-page.spec.ts` | 20 | 1.1 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 11 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 3 |
| `my-listings-page.spec.ts` | 22 | 1.0 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 5 |
| `find.spec.ts` | 140 | 1.0 min | shard 4, repeat |
| `press.spec.ts` | 22 | 1.0 min | shard 13 |
| `settings.spec.ts` | 16 | 1.0 min | shard 6 |
| `admin-categories-images.spec.ts` | 4 | 0.9 min | smoke, shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 12 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 10 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 2 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 16 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 4 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 14 |
| `sage-cards.spec.ts` | 28 | 0.5 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 6 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 2 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 9 |
| `messages-seller-tools.spec.ts` | 18 | 0.3 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 4 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `layout.spec.ts` | 10 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 11 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `app-worker.spec.ts` | 8 | 0.2 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 11 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 301.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.9 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 61.8 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 51396803301-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51396803301-local-email
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 51396803301-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 40 (pool 2, fresh 38)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 51396803301-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 3, fresh 21)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 51396803301-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 51396803301-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 51396803301-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 51396803301-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51396803301-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 92 (pool 4, fresh 88)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 105 user(s) owned by process 51396803301-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 35 (pool 4, fresh 31)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 39 user(s) owned by process 51396803301-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 51396803301-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 82 (pool 2, fresh 80)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 101 user(s) owned by process 51396803301-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 51396803301-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 53 (pool 4, fresh 49)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 53 user(s) owned by process 51396803301-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 51396803301-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51396803301-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 21 (pool 4, fresh 17)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 51396803301-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 51396803301-local-repeat
```

## Server errors: webkit

No `[ssr-error]` lines in the `webkit` log (or no log was uploaded).

## Client errors: webkit

No `[client-error]` lines in the `webkit` log (or no log was uploaded).

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome failure) — ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh webkit ran past its 1500s deadline on try 1 of 1

```text
Step install-chromium-s-system-libraries: outcome failure
  Get:27 http://azure.archive.ubuntu.com/ubuntu noble-updates/universe amd64 libobjc4 amd64 14.2.0-4ubuntu2~24.04.2 [47.0 kB]
  Get:28 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 lib32gcc-s1 amd64 14.2.0-4ubuntu2~24.04.2 [92.3 kB]
  Get:29 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 lib32stdc++6 amd64 14.2.0-4ubuntu2~24.04.2 [814 kB]
  Get:30 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libgcc-s1 amd64 14.2.0-4ubuntu2~24.04.2 [78.4 kB]
  Get:31 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-system-bus-common all 1.14.10-4ubuntu4.2 [82.4 kB]
  Get:32 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-session-bus-common all 1.14.10-4ubuntu4.2 [81.2 kB]
  Get:33 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-user-session amd64 1.14.10-4ubuntu4.2 [9968 B]
  Get:34 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-daemon amd64 1.14.10-4ubuntu4.2 [118 kB]
  Get:35 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-bin amd64 1.14.10-4ubuntu4.2 [39.3 kB]
  Get:36 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus amd64 1.14.10-4ubuntu4.2 [24.3 kB]
  Get:37 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libdbus-1-3 amd64 1.14.10-4ubuntu4.2 [211 kB]
  Get:38 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libicu-dev amd64 74.2-1ubuntu3.3 [11.9 MB]
  Get:39 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 icu-devtools amd64 74.2-1ubuntu3.3 [212 kB]
  Get:40 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libicu74 amd64 74.2-1ubuntu3.3 [10.9 MB]
  Get:41 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
  Get:42 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-tlwg-loma-otf all 1:0.7.3-1 [107 kB]
  Get:43 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-unifont all 1:15.1.01-1build1 [2993 kB]
  Get:44 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-wqy-zenhei all 0.9.45-8 [7472 kB]
  Terminated
  ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh webkit ran past its 1500s deadline on try 1 of 1
```

```text
(no log tail was uploaded for this source)
```
