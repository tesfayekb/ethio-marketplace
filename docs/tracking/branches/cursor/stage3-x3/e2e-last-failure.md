# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52027489836 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52027489836
- Commit: `8c097e6a2afd9149f801c64780151d80e53f719f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-255e0d533fed… (0 read)
- Repeat: 30 of 30 tests repeated — specs directly changed 7/7, importers of a changed helper 0/0; budget 1125 s
- Measured lane spread (DEC-375 b): mean 619 s, largest 719 s (lane 3, +16 %); within the 25 % limit
- Written (UTC): 2026-12-27T00:16:59.920Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

78 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 6 | shard 7, shard 12 |
| `screening-start screening job [account id] rules refused transport` | 5 | shard 11, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 11 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 2, shard 7 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 2, shard 7 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 7, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGA-12 Download saves the shown language with the frozen facts; Print is offered ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 5 · Sources: shard 11, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · AT-30 an unlinked delete undoes and a linked delete names its categories ×1 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 2, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 2, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGA-14 a draft's text is filled from a file ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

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
| smoke | 2026-12-26T23:55:24.693Z | 6.2 min |
| email | 2026-12-26T23:55:35.812Z | 0.3 min |
| webkit | 2026-12-27T00:01:02.221Z | 15.0 min |
| shard 1 | 2026-12-26T23:55:17.401Z | 9.6 min |
| shard 2 | 2026-12-26T23:56:11.129Z | 9.8 min |
| shard 3 | 2026-12-26T23:58:05.107Z | 12.0 min |
| shard 4 | 2026-12-27T00:00:48.669Z | 9.1 min |
| shard 5 | 2026-12-26T23:56:25.008Z | 11.5 min |
| shard 6 | 2026-12-26T23:55:54.169Z | 10.9 min |
| shard 7 | 2026-12-26T23:55:22.547Z | 8.9 min |
| shard 8 | 2026-12-26T23:56:10.549Z | 11.1 min |
| shard 9 | 2026-12-26T23:58:10.108Z | 9.7 min |
| shard 10 | 2026-12-26T23:57:25.744Z | 11.7 min |
| shard 11 | 2026-12-26T23:57:18.012Z | 10.2 min |
| shard 12 | 2026-12-26T23:55:52.817Z | 10.0 min |
| shard 13 | 2026-12-26T23:55:37.275Z | 8.5 min |
| shard 14 | 2026-12-26T23:56:17.764Z | 11.7 min |
| shard 15 | 2026-12-26T23:55:52.372Z | 10.1 min |
| shard 16 | 2026-12-26T23:57:24.579Z | 10.2 min |
| repeat | 2026-12-26T23:56:50.837Z | 6.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 10.0 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.4 min | shard 2 |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.0 min | shard 4 |
| `admin-services.spec.ts` | 48 | 8.2 min | smoke, shard 14 |
| `admin-listings.spec.ts` | 82 | 8.1 min | webkit, shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.3 min | smoke, shard 8 |
| `dialogs.spec.ts` | 36 | 7.2 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 9 |
| `ad-page.spec.ts` | 104 | 6.3 min | webkit, shard 3 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 5.5 min | webkit, shard 8 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 11 |
| `failure-crawl-public.spec.ts` | 34 | 5.3 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 5.0 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 5 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.8 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.8 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.4 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.2 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 22 | 3.2 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 7 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.1 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 3 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 16 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 10 |
| `admin-guides.spec.ts` | 26 | 2.4 min | shard 13 |
| `messages-seller-tools.spec.ts` | 182 | 2.3 min | shard 5, repeat |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 9 |
| `exchange-rates.spec.ts` | 8 | 2.1 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 9 |
| `find-bar.spec.ts` | 14 | 2.1 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 14 |
| `staff-inbox.spec.ts` | 84 | 1.6 min | shard 10, repeat |
| `screening-words.spec.ts` | 8 | 1.5 min | shard 7 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 15 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 1.3 min | shard 12 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 11 |
| `help-page.spec.ts` | 56 | 1.2 min | shard 4, repeat |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 8 |
| `press.spec.ts` | 22 | 1.0 min | shard 1 |
| `search.spec.ts` | 30 | 0.9 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 11 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 7 |
| `settings.spec.ts` | 16 | 0.8 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 13 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 1 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 1 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 16 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 15 |
| `site-channels.spec.ts` | 28 | 0.5 min | shard 13, repeat |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 14 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 12 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 12 |
| `find.spec.ts` | 24 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `records-hold.spec.ts` | 14 | 0.4 min | shard 2, repeat |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `search-rules.spec.ts` | 4 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 1 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 14 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 15 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `shops.spec.ts` | 6 | 0.1 min | shard 16 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 3 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `telegram-deny.spec.ts` | 28 | 0.1 min | shard 3, repeat |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `telegram-link.spec.ts` | 28 | 0.1 min | shard 12, repeat |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 303.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 90.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.2 s |
| `screening-words.spec.ts` › SWL-1 the word list's table and doors refuse a visitor, a member and staff without screening:dials; a refused call writes and meters nothing; a holder with no second factor is refused both doors, and with it reads and types | mobile-360 | 81.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `posting-routes-identity.spec.ts` › PR-26 the imitation check is rate-gated before the model is asked | mobile-360 | 70.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 69.4 s |
