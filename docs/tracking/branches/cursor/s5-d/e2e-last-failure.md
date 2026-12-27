# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52172869111 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52172869111
- Commit: `f9b97d93ed71f009593a8ec675fd52be996557dd`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-4ce87c05be36… (0 read)
- Repeat: 108 of 1863 tests repeated — specs directly changed 3/4, importers of a changed helper 12/165; budget 1201 s; the time cap left 11 test runs
- Measured lane spread (DEC-375 b): mean 660 s, largest 790 s (lane 2, +20 %); within the 25 % limit
- Written (UTC): 2026-12-27T21:49:23.010Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): repeat (2)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 23s for the test suite to run
(no place given)
```

```text
Timed out waiting 23s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 9, shard 16 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 11 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 15 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 11, shard 16 |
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

- Count: 8 · Sources: shard 9, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · PW-37 a tap on the map places a pin and the door stores it as exact ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · AL-17 The listing's page: opened from All listings, Remove with a reason, the hi ×1 · AL-21 Edit: a refusal under its field and nothing written; Back returns to the R ×1 · AL-27 Undo refuses: nothing to undo, a stale line, a listing changed since, an u ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 11, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · AL-16 The listing page's door: who reads what, drafts never, a pin and an addres ×1 · AL-26 Undo this edit: the newest edit's before-values come back as a new edit wi ×1 · AL-29 Neither door moves a posted ad to another category; nothing is written (D1 ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 202 of 202

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-27T21:22:42.194Z | 5.9 min |
| email | 2026-12-27T21:22:58.411Z | 0.4 min |
| webkit | 2026-12-27T21:23:16.678Z | 15.3 min |
| shard 1 | 2026-12-27T21:22:22.936Z | 10.1 min |
| shard 2 | 2026-12-27T21:23:07.160Z | 13.2 min |
| shard 3 | 2026-12-27T21:23:18.574Z | 10.5 min |
| shard 4 | 2026-12-27T21:22:32.142Z | 10.0 min |
| shard 5 | 2026-12-27T21:24:12.841Z | 11.8 min |
| shard 6 | 2026-12-27T21:23:16.420Z | 11.0 min |
| shard 7 | 2026-12-27T21:22:28.540Z | 8.6 min |
| shard 8 | 2026-12-27T21:23:09.574Z | 10.6 min |
| shard 9 | 2026-12-27T21:23:13.639Z | 12.2 min |
| shard 10 | 2026-12-27T21:28:08.461Z | 11.7 min |
| shard 11 | 2026-12-27T21:24:57.788Z | 9.4 min |
| shard 12 | 2026-12-27T21:23:08.688Z | 12.0 min |
| shard 13 | 2026-12-27T21:23:11.058Z | 11.6 min |
| shard 14 | 2026-12-27T21:23:20.038Z | 12.4 min |
| shard 15 | 2026-12-27T21:22:02.126Z | 9.1 min |
| shard 16 | 2026-12-27T21:23:58.844Z | 11.7 min |
| repeat | 2026-12-27T21:26:27.251Z | 22.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 18.2 min | webkit, shard 12, repeat |
| `shell.spec.ts` | 234 | 10.8 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 28 | 9.8 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 9.8 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.2 min | shard 3 |
| `admin-services.spec.ts` | 48 | 8.5 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 13 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 12 |
| `admin-listings.spec.ts` | 82 | 7.2 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 10 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 1 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 6.3 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 6.1 min | webkit, shard 16 |
| `admin-categories-home.spec.ts` | 30 | 6.0 min | shard 8, repeat |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 5.3 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 10 |
| `failure-crawl-public.spec.ts` | 34 | 5.2 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.7 min | shard 5 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 2 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 3 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 9 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 4.2 min | webkit, shard 16 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 4.0 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.8 min | shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 14 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.7 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 9 |
| `sage-ad-page.spec.ts` | 34 | 3.2 min | webkit, shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 24 | 2.9 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 11 |
| `admin-guides.spec.ts` | 26 | 2.5 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 2.3 min | shard 3 |
| `app-worker.spec.ts` | 48 | 2.2 min | webkit, shard 2, repeat |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 15 |
| `exchange-rates.spec.ts` | 8 | 2.0 min | shard 12 |
| `press.spec.ts` | 22 | 1.9 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 4 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 6 |
| `search-rules.spec.ts` | 10 | 1.8 min | shard 16 |
| `legal-accept.spec.ts` | 36 | 1.7 min | shard 13, repeat |
| `my-listings-page.spec.ts` | 24 | 1.7 min | webkit, shard 6 |
| `ad-page-doors.spec.ts` | 90 | 1.7 min | shard 11, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 10 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 7 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 2 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 8 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `search.spec.ts` | 34 | 1.0 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 11 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 12 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 3 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 1 |
| `find.spec.ts` | 26 | 0.7 min | shard 12 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 11, repeat |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 13 |
| `settings.spec.ts` | 16 | 0.6 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 6 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 7 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 15 |
| `saved-searches.spec.ts` | 30 | 0.6 min | shard 6, repeat |
| `ad-translation-jobs.spec.ts` | 48 | 0.5 min | smoke, shard 16, repeat |
| `admin-ai-calls.spec.ts` | 6 | 0.5 min | shard 10, repeat |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 2 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 4 |
| `ad-translation-counts.spec.ts` | 42 | 0.4 min | smoke, shard 1, repeat |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 10 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 11 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 6 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `auth-callback.spec.ts` | 12 | 0.4 min | shard 5, repeat |
| `page-head.spec.ts` | 4 | 0.4 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 1 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 12 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 8 |
| `admin-ai-providers.spec.ts` | 30 | 0.3 min | shard 1, repeat |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 8 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 3 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 16 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 12, repeat |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 15 |
| `shops.spec.ts` | 6 | 0.2 min | shard 5 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 2 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 1 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 10, repeat |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 16 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 12 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 4 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `telegram-link.spec.ts` | 12 | 0.1 min | shard 6, repeat |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 13 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 63.9 s |
