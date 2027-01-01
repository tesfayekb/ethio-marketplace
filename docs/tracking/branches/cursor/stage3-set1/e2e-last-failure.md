# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53131600675 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53131600675
- Commit: `54f12bc2fde14956c8e28efa115b1655236a0c27`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-71fd81664cd1… (0 read)
- Repeat: 67 of 67 tests repeated — specs directly changed 2/2, importers of a changed helper 11/11; budget 1162 s
- Measured lane spread (DEC-375 b): mean 625 s, largest 733 s (lane 12, +17 %); within the 25 % limit
- Written (UTC): 2027-01-01T11:53:30.927Z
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
| `screening-start screening job [account id] rules refused transport` | 8 | shard 9, shard 13 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 8, shard 9 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 8, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 7 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 7 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 16 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 6, shard 8 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 9, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PW-131 an imitating name is refused when the step is saved ×2 · ASF-7 a staff member without screening:view is refused at Exceptions and the dec ×1 · ASF-8 a decider releases one held ad and refuses another through the second fact ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 8, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · AT-12 an approved am attribute label renders in am and falls back to EN ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LGH-2 one version: frozen facts, the site's language, Back; a version not his is ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · AT-10 Used by names the category the attribute was assigned to (DB truth) ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 6, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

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
| smoke | 2027-01-01T11:29:17.333Z | 5.9 min |
| email | 2027-01-01T11:29:37.739Z | 0.3 min |
| webkit | 2027-01-01T11:31:13.189Z | 15.5 min |
| shard 1 | 2027-01-01T11:30:32.996Z | 12.0 min |
| shard 2 | 2027-01-01T11:29:17.280Z | 11.7 min |
| shard 3 | 2027-01-01T11:29:55.627Z | 10.5 min |
| shard 4 | 2027-01-01T11:29:38.057Z | 11.4 min |
| shard 5 | 2027-01-01T11:29:38.105Z | 7.8 min |
| shard 6 | 2027-01-01T11:29:41.130Z | 9.4 min |
| shard 7 | 2027-01-01T11:30:39.300Z | 12.2 min |
| shard 8 | 2027-01-01T11:29:44.065Z | 10.7 min |
| shard 9 | 2027-01-01T11:34:08.313Z | 9.8 min |
| shard 10 | 2027-01-01T11:29:21.390Z | 9.5 min |
| shard 11 | 2027-01-01T11:30:10.328Z | 9.7 min |
| shard 12 | 2027-01-01T11:30:31.207Z | 12.2 min |
| shard 13 | 2027-01-01T11:31:56.887Z | 9.7 min |
| shard 14 | 2027-01-01T11:30:21.685Z | 9.8 min |
| shard 15 | 2027-01-01T11:29:37.206Z | 9.4 min |
| shard 16 | 2027-01-01T11:30:17.217Z | 10.8 min |
| repeat | 2027-01-01T11:33:16.111Z | 19.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.6 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.0 min | shard 3 |
| `shell.spec.ts` | 234 | 9.8 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.7 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 50 | 7.5 min | smoke, shard 7 |
| `dialogs.spec.ts` | 36 | 7.3 min | webkit, shard 16 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 6.6 min | shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 8 |
| `ad-page.spec.ts` | 104 | 6.5 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 10 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.8 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 15 |
| `failure-crawl-public.spec.ts` | 38 | 5.7 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 9 |
| `admin-categories-console.spec.ts` | 36 | 5.5 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 5.4 min | webkit, shard 3 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 14 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 7 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 13 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 4.1 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 38 | 4.1 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.1 min | shard 1 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 11 |
| `messages-safety.spec.ts` | 182 | 3.6 min | shard 4, repeat |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 8 |
| `messages-seller-tools.spec.ts` | 210 | 3.4 min | shard 9, repeat |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 3.2 min | webkit, shard 7 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 26 | 3.1 min | shard 15 |
| `admin-attributes-import.spec.ts` | 44 | 3.0 min | shard 16 |
| `admin-guides.spec.ts` | 28 | 2.8 min | shard 5 |
| `search-rules.spec.ts` | 14 | 2.8 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 13 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 14 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 11 |
| `shops-deny.spec.ts` | 70 | 2.2 min | shard 14, repeat |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 7 |
| `staff-inbox.spec.ts` | 84 | 2.0 min | shard 3, repeat |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 12 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 1 |
| `help-page.spec.ts` | 56 | 1.6 min | shard 12, repeat |
| `saved-searches.spec.ts` | 32 | 1.5 min | shard 5 |
| `user-guides.spec.ts` | 20 | 1.5 min | shard 12 |
| `staff-read-conversations.spec.ts` | 56 | 1.5 min | shard 16, repeat |
| `posting-routes-catalog.spec.ts` | 32 | 1.5 min | shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 16 |
| `messages-judge.spec.ts` | 84 | 1.3 min | shard 10, repeat |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 10 |
| `search.spec.ts` | 44 | 1.3 min | webkit, shard 9 |
| `press.spec.ts` | 22 | 1.3 min | shard 8 |
| `shops.spec.ts` | 42 | 1.2 min | shard 1, repeat |
| `desk-writer.spec.ts` | 56 | 1.1 min | shard 7, repeat |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 11 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 6 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 13 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 3 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 12 |
| `find.spec.ts` | 32 | 0.9 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 11 |
| `settings.spec.ts` | 16 | 0.7 min | shard 5 |
| `post-wizard-market.spec.ts` | 4 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 1 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 16 |
| `site-channels.spec.ts` | 28 | 0.6 min | shard 14, repeat |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 8 |
| `records-hold.spec.ts` | 14 | 0.5 min | shard 2, repeat |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 15 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 13 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 13 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 10 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `telegram-deny.spec.ts` | 28 | 0.2 min | shard 13, repeat |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `telegram-link.spec.ts` | 28 | 0.2 min | shard 5, repeat |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 303.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 126.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 87.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 69.7 s |
