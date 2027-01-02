# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53239179225 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53239179225
- Commit: `050d380aa759f14213e761a1f81139fcbde481cc`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-78c0144e000d… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 627 s, largest 864 s (lane 4, +38 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2027-01-02T03:24:55.774Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

82 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 1, shard 4 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 1, shard 8, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 8 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 1, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 1, shard 8, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2027-01-02T03:05:59.087Z | 6.9 min |
| email | 2027-01-02T03:05:17.948Z | 0.3 min |
| webkit | 2027-01-02T03:06:08.698Z | 15.0 min |
| shard 1 | 2027-01-02T03:05:29.382Z | 12.4 min |
| shard 2 | 2027-01-02T03:06:46.138Z | 11.1 min |
| shard 3 | 2027-01-02T03:05:29.606Z | 11.0 min |
| shard 4 | 2027-01-02T03:09:39.153Z | 14.4 min |
| shard 5 | 2027-01-02T03:04:56.738Z | 8.3 min |
| shard 6 | 2027-01-02T03:05:22.273Z | 10.0 min |
| shard 7 | 2027-01-02T03:05:17.719Z | 9.1 min |
| shard 8 | 2027-01-02T03:06:23.010Z | 8.7 min |
| shard 9 | 2027-01-02T03:04:59.505Z | 9.4 min |
| shard 10 | 2027-01-02T03:05:25.072Z | 9.6 min |
| shard 11 | 2027-01-02T03:05:22.490Z | 9.5 min |
| shard 12 | 2027-01-02T03:06:35.353Z | 12.4 min |
| shard 13 | 2027-01-02T03:05:46.310Z | 12.1 min |
| shard 14 | 2027-01-02T03:09:42.075Z | 10.0 min |
| shard 15 | 2027-01-02T03:05:18.248Z | 10.4 min |
| shard 16 | 2027-01-02T03:05:22.461Z | 8.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 12.1 min | shard 1 |
| `shell.spec.ts` | 234 | 11.3 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.8 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.4 min | shard 2 |
| `import-security.spec.ts` | 36 | 7.8 min | shard 12 |
| `admin-listings.spec.ts` | 82 | 7.3 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 3 |
| `admin-translations-console.spec.ts` | 50 | 6.8 min | smoke, shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.6 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 5 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 7 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 11 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 10 |
| `admin-categories-console.spec.ts` | 36 | 5.1 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.8 min | shard 4 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 5 |
| `failure-crawl-public.spec.ts` | 38 | 4.7 min | shard 7 |
| `admin-translations-governance.spec.ts` | 36 | 4.7 min | smoke, shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.3 min | shard 11 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 4 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 38 | 4.0 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 2 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 6 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 8 |
| `admin-guides.spec.ts` | 28 | 3.8 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 3 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 2 |
| `one-line-slots-admin.spec.ts` | 26 | 3.1 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 10 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 13 |
| `search-rules.spec.ts` | 14 | 3.0 min | shard 12 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 1 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 1 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 5 |
| `admin-attributes-import.spec.ts` | 44 | 2.0 min | shard 9 |
| `exchange-rates.spec.ts` | 10 | 2.0 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 8 |
| `find-bar.spec.ts` | 14 | 1.7 min | shard 2 |
| `press.spec.ts` | 22 | 1.5 min | shard 4 |
| `saved-searches.spec.ts` | 32 | 1.4 min | shard 1 |
| `house-style.spec.ts` | 18 | 1.4 min | shard 12 |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 7 |
| `search.spec.ts` | 44 | 1.3 min | webkit, shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 13 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 11 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 4 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 32 | 0.9 min | shard 9 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 13 |
| `post-wizard-market.spec.ts` | 4 | 0.9 min | shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 7 |
| `find.spec.ts` | 32 | 0.7 min | shard 11 |
| `permissions-move.spec.ts` | 8 | 0.7 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 6 |
| `settings.spec.ts` | 16 | 0.7 min | shard 1 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `messages-safety.spec.ts` | 26 | 0.6 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 13 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 6 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 14 |
| `messages-seller-tools.spec.ts` | 30 | 0.5 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 8 |
| `screening-readings.spec.ts` | 18 | 0.3 min | shard 9 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 5 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 2 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 15 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 12 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 7 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 15 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 3 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `shops.spec.ts` | 6 | 0.1 min | shard 16 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 15 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 4 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 330.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 184.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 138.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 99.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 91.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 91.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 90.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 86.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 85.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 79.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
