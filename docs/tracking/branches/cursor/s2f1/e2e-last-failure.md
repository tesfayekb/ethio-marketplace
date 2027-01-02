# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53268784761 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53268784761
- Commit: `0826e1c797d23c372cfe1edade15d57c5a21b11c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3cf17d60e458… (0 read)
- Repeat: 123 of 1926 tests repeated — specs directly changed 3/3, importers of a changed helper 13/170; budget 1184 s
- Measured lane spread (DEC-375 b): mean 652 s, largest 779 s (lane 11, +19 %); within the 25 % limit
- Written (UTC): 2027-01-02T08:19:03.441Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

90 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 11 | shard 6, shard 10 |
| `definitions badHeader` (quiet) | 8 | shard 3, shard 15, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 3, shard 15, repeat |
| `categories badHeader` (quiet) | 4 | shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 15 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 4, shard 13 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 13 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 11 · Sources: shard 6, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×4 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · PW-39 an approximate pin is stored as approx and drawn as an area, never a point ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 4, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-37 a delete after the file's own unlink is accepted and undone ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-30 an unlinked delete undoes and a linked delete names its categories ×1 · AT-38 an inherited echo does not collide with a direct row ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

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
| smoke | 2027-01-02T07:59:42.411Z | 6.8 min |
| email | 2027-01-02T08:10:13.126Z | 0.3 min |
| webkit | 2027-01-02T07:59:26.016Z | 12.2 min |
| shard 1 | 2027-01-02T07:59:22.631Z | 12.0 min |
| shard 2 | 2027-01-02T07:58:45.573Z | 10.4 min |
| shard 3 | 2027-01-02T07:59:47.116Z | 12.6 min |
| shard 4 | 2027-01-02T08:00:22.318Z | 11.1 min |
| shard 5 | 2027-01-02T07:59:28.279Z | 10.7 min |
| shard 6 | 2027-01-02T07:58:27.827Z | 9.6 min |
| shard 7 | 2027-01-02T08:00:22.788Z | 11.2 min |
| shard 8 | 2027-01-02T08:00:05.771Z | 12.2 min |
| shard 9 | 2027-01-02T07:59:53.655Z | 12.0 min |
| shard 10 | 2027-01-02T07:58:39.129Z | 9.5 min |
| shard 11 | 2027-01-02T07:59:36.353Z | 13.0 min |
| shard 12 | 2027-01-02T07:58:47.415Z | 10.6 min |
| shard 13 | 2027-01-02T08:03:47.144Z | 11.1 min |
| shard 14 | 2027-01-02T08:02:24.068Z | 9.9 min |
| shard 15 | 2027-01-02T07:58:51.172Z | 9.1 min |
| shard 16 | 2027-01-02T07:58:40.291Z | 9.0 min |
| repeat | 2027-01-02T08:00:19.123Z | 17.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 13.3 min | webkit, shard 15, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.5 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.2 min | shard 2 |
| `shell.spec.ts` | 234 | 9.7 min | shard 4 |
| `admin-services.spec.ts` | 48 | 8.3 min | smoke, shard 11 |
| `admin-attributes-import.spec.ts` | 132 | 7.5 min | shard 3, repeat |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 7.3 min | shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 5 |
| `admin-translations-console.spec.ts` | 50 | 7.1 min | smoke, shard 7 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 6 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 13 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 10 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 5.8 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.5 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 36 | 5.2 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 38 | 5.1 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.7 min | shard 3 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 10 |
| `admin-translations-governance.spec.ts` | 36 | 4.6 min | smoke, shard 6 |
| `failure-crawl-public.spec.ts` | 38 | 4.4 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 4.4 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.4 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.0 min | shard 13 |
| `admin-guides.spec.ts` | 28 | 3.8 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.8 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 1 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.2 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 7 |
| `search-rules.spec.ts` | 14 | 2.8 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 26 | 2.8 min | shard 2 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 13 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 12 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 4 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 14 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 16 |
| `exchange-rates.spec.ts` | 10 | 2.1 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.8 min | webkit, shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 2 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `ad-page-doors.spec.ts` | 90 | 1.7 min | shard 3, repeat |
| `saved-searches.spec.ts` | 32 | 1.7 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `search.spec.ts` | 44 | 1.6 min | webkit, shard 8 |
| `press.spec.ts` | 22 | 1.6 min | shard 11 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 12 |
| `post-wizard-market.spec.ts` | 4 | 1.0 min | shard 15 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 15 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 5 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 32 | 0.9 min | shard 1 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 2 |
| `settings.spec.ts` | 16 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 6 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 9 |
| `find.spec.ts` | 32 | 0.7 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 11 |
| `ad-translation-counts.spec.ts` | 42 | 0.7 min | smoke, shard 13, repeat |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 48 | 0.7 min | smoke, shard 10, repeat |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 9, repeat |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 14 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 6 |
| `account-stops.spec.ts` | 24 | 0.5 min | shard 8, repeat |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `messages-seller-tools.spec.ts` | 30 | 0.5 min | shard 15 |
| `shops-deny.spec.ts` | 10 | 0.4 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `messages-safety.spec.ts` | 26 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 12 |
| `dark-cards.spec.ts` | 12 | 0.4 min | shard 3, repeat |
| `report-endings.spec.ts` | 30 | 0.4 min | shard 4, repeat |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 2, repeat |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 13 |
| `admin-ai-providers.spec.ts` | 36 | 0.4 min | shard 14, repeat |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 4 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `account-bans.spec.ts` | 12 | 0.3 min | shard 1, repeat |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 4, repeat |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 13 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 10, repeat |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 9 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 6 |
| `shops.spec.ts` | 6 | 0.1 min | shard 4 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 6 | 0.1 min | shard 16, repeat |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 5, repeat |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 325.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 177.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 127.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 107.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 103.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 101.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 98.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 98.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 85.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 82.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 73.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.8 s |
