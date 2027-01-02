# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53282753957 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53282753957
- Commit: `cf75152d5dcd14223a84172bbdbf99bbd064450a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-837743162b16… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 680 s, largest 832 s (lane 15, +22 %); within the 25 % limit
- Written (UTC): 2027-01-02T10:31:01.217Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

83 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 10, shard 11, shard 15 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 10, shard 11, shard 16 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 10 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 6 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 6 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 5 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 5 |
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
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 10 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 10, shard 11, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · CT-41 the admin's own client cannot write the eight door tables; the doors still ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 10, shard 11, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-90 /why-refused as member: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LT-16 the row's actions: Edit, a red Delete and the menu's verbs open the editor ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · PW-58 a commission outside 0.01–100 % is refused in words, and a valid one advan ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-02T10:14:50.253Z | 6.2 min |
| email | 2027-01-02T10:15:23.241Z | 0.5 min |
| webkit | 2027-01-02T10:14:45.370Z | 11.8 min |
| shard 1 | 2027-01-02T10:15:45.878Z | 13.1 min |
| shard 2 | 2027-01-02T10:17:24.269Z | 12.9 min |
| shard 3 | 2027-01-02T10:16:32.698Z | 10.5 min |
| shard 4 | 2027-01-02T10:15:34.261Z | 13.3 min |
| shard 5 | 2027-01-02T10:14:47.089Z | 9.6 min |
| shard 6 | 2027-01-02T10:14:21.134Z | 10.0 min |
| shard 7 | 2027-01-02T10:15:28.143Z | 11.5 min |
| shard 8 | 2027-01-02T10:14:47.874Z | 10.7 min |
| shard 9 | 2027-01-02T10:16:12.840Z | 10.3 min |
| shard 10 | 2027-01-02T10:15:28.153Z | 11.9 min |
| shard 11 | 2027-01-02T10:14:18.692Z | 9.4 min |
| shard 12 | 2027-01-02T10:14:15.177Z | 10.6 min |
| shard 13 | 2027-01-02T10:15:27.756Z | 11.6 min |
| shard 14 | 2027-01-02T10:14:52.480Z | 10.7 min |
| shard 15 | 2027-01-02T10:15:31.167Z | 13.9 min |
| shard 16 | 2027-01-02T10:17:39.849Z | 11.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.6 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.0 min | shard 2 |
| `shell.spec.ts` | 234 | 11.0 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.3 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 50 | 7.2 min | smoke, shard 9 |
| `admin-screening.spec.ts` | 64 | 7.1 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 7.1 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 7.0 min | shard 7 |
| `admin-services.spec.ts` | 48 | 6.9 min | smoke, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 15 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 13 |
| `admin-categories-console.spec.ts` | 36 | 6.7 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 6 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.6 min | shard 6 |
| `post-wizard-where.spec.ts` | 32 | 5.4 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 38 | 5.3 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 8 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 5 |
| `failure-crawl-public.spec.ts` | 38 | 5.0 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 5.0 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 6 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 4 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 2 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.6 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 5 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 7 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 4.2 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 3 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 16 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.5 min | shard 12 |
| `legal-certify.spec.ts` | 50 | 3.5 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.5 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 26 | 3.3 min | shard 9 |
| `admin-guides.spec.ts` | 28 | 3.3 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 1 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 12 |
| `search-rules.spec.ts` | 14 | 3.0 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 10 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 1 |
| `admin-attributes-import.spec.ts` | 44 | 2.7 min | shard 2 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 8 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 15 |
| `saved-searches.spec.ts` | 32 | 1.9 min | shard 9 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 15 |
| `phone-frame.spec.ts` | 30 | 1.7 min | shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 7 |
| `posting-routes-catalog.spec.ts` | 32 | 1.5 min | shard 13 |
| `search.spec.ts` | 44 | 1.4 min | webkit, shard 9 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 4 |
| `press.spec.ts` | 22 | 1.2 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 16 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `post-wizard-market.spec.ts` | 4 | 1.1 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 14 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 12 |
| `settings.spec.ts` | 16 | 0.8 min | shard 12 |
| `permissions-move.spec.ts` | 8 | 0.7 min | shard 2 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 1 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 8 |
| `find.spec.ts` | 32 | 0.7 min | shard 3 |
| `messages-safety.spec.ts` | 26 | 0.7 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 15 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 1 |
| `messages-deny.spec.ts` | 26 | 0.6 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 13 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 12 |
| `messages-seller-tools.spec.ts` | 30 | 0.5 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 16 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 7 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 5 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 11 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 10 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 2 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `account-stops.spec.ts` | 8 | 0.2 min | shard 8 |
| `shops.spec.ts` | 6 | 0.2 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `report-endings.spec.ts` | 10 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `account-bans.spec.ts` | 4 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 12 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 13 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 325.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 180.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 103.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 99.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 96.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 86.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 84.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 79.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
