# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53083406079 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53083406079
- Commit: `4826fb91e719c1b59b7c69680160026db862bf57`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f36af9b2748c… (0 read)
- Repeat: 30 of 30 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1252 s
- Measured lane spread (DEC-375 b): mean 644 s, largest 752 s (lane 9, +17 %); within the 25 % limit
- Written (UTC): 2027-01-01T04:10:25.056Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

84 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 8, shard 11 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 7, shard 8, shard 11 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 7, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 14 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 7, shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · A-6 admin fixture: gated section nav, section page + breadcrumb, deep link ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 7, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): A-6 admin fixture: gated section nav, section page + breadcrumb, deep link ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2027-01-01T03:44:47.463Z | 6.6 min |
| email | 2027-01-01T03:44:34.760Z | 0.4 min |
| webkit | 2027-01-01T03:49:37.212Z | 13.1 min |
| shard 1 | 2027-01-01T03:44:30.692Z | 11.0 min |
| shard 2 | 2027-01-01T03:45:54.510Z | 12.0 min |
| shard 3 | 2027-01-01T03:44:33.818Z | 9.9 min |
| shard 4 | 2027-01-01T03:44:55.225Z | 11.1 min |
| shard 5 | 2027-01-01T03:44:27.243Z | 9.9 min |
| shard 6 | 2027-01-01T03:48:40.080Z | 9.9 min |
| shard 7 | 2027-01-01T03:44:45.011Z | 11.4 min |
| shard 8 | 2027-01-01T03:44:02.205Z | 10.0 min |
| shard 9 | 2027-01-01T03:56:39.287Z | 12.5 min |
| shard 10 | 2027-01-01T03:44:02.028Z | 9.6 min |
| shard 11 | 2027-01-01T03:46:25.842Z | 9.0 min |
| shard 12 | 2027-01-01T03:45:55.300Z | 11.8 min |
| shard 13 | 2027-01-01T03:44:40.394Z | 10.9 min |
| shard 14 | 2027-01-01T03:44:07.158Z | 10.7 min |
| shard 15 | 2027-01-01T03:44:17.384Z | 10.0 min |
| shard 16 | 2027-01-01T03:44:56.527Z | 11.9 min |
| repeat | 2027-01-01T03:45:12.215Z | 8.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.7 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.5 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.1 min | shard 4 |
| `shell.spec.ts` | 234 | 9.5 min | shard 3 |
| `admin-services.spec.ts` | 48 | 8.8 min | smoke, shard 9 |
| `admin-translations-console.spec.ts` | 50 | 7.3 min | smoke, shard 7 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 6 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 6.4 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.2 min | shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 5 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.9 min | webkit, shard 16 |
| `import-security.spec.ts` | 36 | 5.7 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 8 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 8 |
| `admin-categories-console.spec.ts` | 36 | 5.4 min | shard 11 |
| `failure-crawl-public.spec.ts` | 38 | 5.3 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 4.6 min | shard 9 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.3 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 13 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 4.1 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 38 | 4.1 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 26 | 4.0 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 12 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.9 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 3 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 10 |
| `admin-attributes-import.spec.ts` | 44 | 3.3 min | shard 2 |
| `messages-seller-tools.spec.ts` | 196 | 3.2 min | shard 2, repeat |
| `failure-crawl-member-account.spec.ts` | 24 | 3.1 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 6 |
| `admin-guides.spec.ts` | 28 | 3.0 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 1 |
| `messages-safety.spec.ts` | 154 | 2.8 min | shard 4, repeat |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 7 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 6 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 11 |
| `search-rules.spec.ts` | 14 | 2.4 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 2 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 3 |
| `exchange-rates.spec.ts` | 10 | 2.2 min | shard 16 |
| `shops-deny.spec.ts` | 70 | 2.1 min | shard 6, repeat |
| `saved-searches.spec.ts` | 32 | 2.0 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 4 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 11 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 13 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 16 |
| `press.spec.ts` | 22 | 1.3 min | shard 14 |
| `search.spec.ts` | 44 | 1.2 min | webkit, shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 1 |
| `posting-routes-catalog.spec.ts` | 32 | 1.2 min | shard 4 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 12 |
| `my-listings-screening.spec.ts` | 14 | 1.1 min | shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 14 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 6 |
| `post-wizard-market.spec.ts` | 4 | 0.9 min | shard 6 |
| `settings.spec.ts` | 16 | 0.9 min | shard 2 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 16 |
| `permissions-move.spec.ts` | 8 | 0.8 min | shard 12 |
| `find.spec.ts` | 32 | 0.8 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `screening-readings.spec.ts` | 18 | 0.6 min | shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 11 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 11 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 13 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 9 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 8 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 1 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 3 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 11 |
| `shops.spec.ts` | 6 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 15 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 10 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 12 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 10 |
| `seller-profile.spec.ts` | 6 | 0.2 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 1 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 15 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 89.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 88.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 83.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 79.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
