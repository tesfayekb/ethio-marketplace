# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49247432107 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49247432107
- Commit: `b325ab4b0aff51cf7b85cc6a78878a6a9e41f0c0`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ff9850f805ce… (0 read)
- Repeat: 18 of 57 tests repeated — specs directly changed 2/3, importers of a changed helper 0/0; budget 1015 s
- Measured lane spread (DEC-375 b): mean 557 s, largest 682 s (lane 14, +22 %); within the 25 % limit
- Written (UTC): 2026-12-14T09:06:08.481Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 13` · screening-test-sets.spec.ts › SCREENING PIPELINE — the test sets and the test queue (stage 2, B7) › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item — Test timeout of 120000ms exceeded.

## Flaky bodies (DEC-078)

### screening-test-sets.spec.ts › SCREENING PIPELINE — the test sets and the test queue (stage 2, B7) › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item

- Source: `shard 13`
- Project: `desktop-1280`

```text
Test timeout of 120000ms exceeded.
```

Context: context file not found for `screening-test-sets-SCREENING-PIPELINE-the-test-sets-and-the-test-queue-stage-2-B7-SPT-4-the-four-staff-doors-of-the-test-sets-refuse-a-visitor-a-member-other-staff-and-a-session-with-no-fresh-second-factor-each-refusal-of-the-writers-follows-every-earlier-one-answers-its-code-counts-once-on-the-dial-and-writes-no-set-item-photo-run-or-audit-row-the-reader-answers-counts-and-never-an-item-desktop-1280` — Playwright's name `screening-test-sets-SCREEN-629d3-rs-counts-and-never-an-item-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 2, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 2, shard 10 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 1, shard 10 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 10 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 2, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 2, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 1, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CL-E1 the language list (1440, dark) ×1 · CL-E7 the currency list stays in sight, near the bottom (1440, light) ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CL-E10 the account menu's parts equal the other lists' (1440, light) ×1 · CL-E9 the facade menus stay in sight (1440, light) ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-14T08:51:32.502Z | 7.3 min |
| email | 2026-12-14T08:51:30.882Z | 0.4 min |
| webkit | 2026-12-14T08:50:47.286Z | 10.4 min |
| shard 1 | 2026-12-14T08:54:19.854Z | 10.0 min |
| shard 2 | 2026-12-14T08:55:49.939Z | 8.2 min |
| shard 3 | 2026-12-14T08:56:03.478Z | 9.2 min |
| shard 4 | 2026-12-14T08:51:35.374Z | 8.1 min |
| shard 5 | 2026-12-14T08:54:01.749Z | 8.2 min |
| shard 6 | 2026-12-14T08:51:39.236Z | 9.4 min |
| shard 7 | 2026-12-14T08:51:22.981Z | 9.2 min |
| shard 8 | 2026-12-14T08:51:40.645Z | 9.7 min |
| shard 9 | 2026-12-14T08:51:16.066Z | 8.4 min |
| shard 10 | 2026-12-14T08:50:47.313Z | 8.1 min |
| shard 11 | 2026-12-14T08:50:43.314Z | 8.8 min |
| shard 12 | 2026-12-14T08:51:35.937Z | 9.9 min |
| shard 13 | 2026-12-14T08:51:01.787Z | 9.1 min |
| shard 14 | 2026-12-14T08:51:33.619Z | 11.4 min |
| shard 15 | 2026-12-14T08:51:56.914Z | 10.3 min |
| shard 16 | 2026-12-14T08:51:13.760Z | 10.9 min |
| repeat | 2026-12-14T08:52:29.459Z | 9.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-categories-console.spec.ts` | 102 | 13.4 min | shard 10, repeat |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.3 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 7 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 15 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 4 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 16 |
| `admin-services.spec.ts` | 52 | 6.8 min | smoke, shard 16, repeat |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 9 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 9 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 4.8 min | smoke, shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.8 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 4 |
| `photo-pipeline.spec.ts` | 74 | 4.4 min | webkit, shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 10 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 7 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 13 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 4.2 min | webkit, shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 13 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.5 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 7 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.0 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 3 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 5 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 9 |
| `screening-test-sets.spec.ts` | 6 | 2.2 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 6 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 7 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 9 |
| `press.spec.ts` | 22 | 1.3 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 1.1 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 3 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 6 |
| `user-guides.spec.ts` | 20 | 0.8 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.8 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 14 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 10 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 15 |
| `settings.spec.ts` | 16 | 0.6 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 1 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 7 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 16 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 10 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 14 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 301.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.5 s |
| `screening-test-sets.spec.ts` › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item | desktop-1280 | 123.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 71.3 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 71.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.3 s |
