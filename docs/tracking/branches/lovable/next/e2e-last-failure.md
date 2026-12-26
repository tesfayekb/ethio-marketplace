# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51911554799 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51911554799
- Commit: `22cf1899d035a2691e2e77a620a8450c6c89b8d8`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e70fd24222ea… (0 read)
- Repeat: 4 of 4 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1106 s
- Measured lane spread (DEC-375 b): mean 579 s, largest 667 s (lane 2, +15 %); within the 25 % limit
- Written (UTC): 2026-12-26T07:10:31.011Z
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
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 3 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 2, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 12 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 13 |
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
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 2, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · CT-32 a reactivate row carries its cell changes through commit and undo, and an  ×1 · FS-9 four listings in the chosen place: no card after them until the list ends,  ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-13 the new facts' refusals: phone, security e-mail and the three periods, eac ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-26T06:55:18.368Z | 6.5 min |
| email | 2026-12-26T06:54:13.671Z | 0.3 min |
| webkit | 2026-12-26T06:54:20.201Z | 11.2 min |
| shard 1 | 2026-12-26T06:53:53.878Z | 8.8 min |
| shard 2 | 2026-12-26T06:55:30.184Z | 11.1 min |
| shard 3 | 2026-12-26T06:55:10.109Z | 11.0 min |
| shard 4 | 2026-12-26T06:54:54.149Z | 9.6 min |
| shard 5 | 2026-12-26T06:54:13.982Z | 8.1 min |
| shard 6 | 2026-12-26T06:55:04.770Z | 7.8 min |
| shard 7 | 2026-12-26T06:54:31.326Z | 9.8 min |
| shard 8 | 2026-12-26T06:54:33.587Z | 8.9 min |
| shard 9 | 2026-12-26T06:54:17.569Z | 8.7 min |
| shard 10 | 2026-12-26T06:55:06.804Z | 11.1 min |
| shard 11 | 2026-12-26T06:54:59.760Z | 10.4 min |
| shard 12 | 2026-12-26T06:54:31.690Z | 8.4 min |
| shard 13 | 2026-12-26T06:56:55.517Z | 10.2 min |
| shard 14 | 2026-12-26T06:58:59.665Z | 10.6 min |
| shard 15 | 2026-12-26T06:54:58.720Z | 10.6 min |
| shard 16 | 2026-12-26T06:54:49.673Z | 9.4 min |
| repeat | 2026-12-26T06:56:31.290Z | 2.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 10.0 min | shard 3 |
| `shell.spec.ts` | 234 | 9.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.2 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 24 | 8.6 min | shard 1 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 10 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 16 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.1 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 15 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 8 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 10 |
| `admin-categories-console.spec.ts` | 34 | 5.6 min | shard 13 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 5.1 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.0 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 7 |
| `failure-crawl-public.spec.ts` | 34 | 4.6 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 3 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 14 |
| `ad-page.spec.ts` | 104 | 4.4 min | webkit, shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 16 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 12 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.6 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 11 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.3 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 12 |
| `one-line-slots-admin.spec.ts` | 22 | 2.9 min | shard 4 |
| `admin-guides.spec.ts` | 26 | 2.7 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 9 |
| `breadcrumbs.spec.ts` | 56 | 2.4 min | shard 1, repeat |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 2.0 min | smoke, shard 1 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 14 |
| `user-guides.spec.ts` | 20 | 1.5 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 7 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 8 |
| `press.spec.ts` | 22 | 1.0 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 13 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 16 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 12 |
| `screening-words.spec.ts` | 8 | 0.8 min | shard 8 |
| `settings.spec.ts` | 16 | 0.8 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 9 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 10 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 13 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `messages-seller-tools.spec.ts` | 24 | 0.5 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 11 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 5 |
| `find.spec.ts` | 24 | 0.4 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 2 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 1 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 7 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 8 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 12 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 1 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 9 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 13 |
| `search.spec.ts` | 18 | 0.2 min | shard 5 |
| `shops.spec.ts` | 6 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 4 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 11 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 69.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `screening-pipeline.spec.ts` › SCD-15 a reviewer who is not a decider cannot overturn a refusal or decide a severe hold, a hold placed by hand stops no posting, and a switch is not sealed by the dials' holder; each refusal writes nothing | desktop-1280 | 66.6 s |
