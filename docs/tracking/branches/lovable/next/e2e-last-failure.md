# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52203316927 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52203316927
- Commit: `261804db55d25e46add9e96fc10881e857ad0d30`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-fd692144fe8b… (0 read)
- Repeat: 25 of 119 tests repeated — specs directly changed 0/0, importers of a changed helper 2/12; budget 1220 s
- Measured lane spread (DEC-375 b): mean 637 s, largest 868 s (lane 1, +36 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-28T01:59:06.849Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 7 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 7, shard 8, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 1, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 1, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 14 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 6, shard 8 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 8 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · ATJ-6 anon and a signed-in member execute neither door nor their helpers and rea ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 7, shard 8, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 6, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 206 of 206

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-28T01:40:21.418Z | 5.9 min |
| email | 2026-12-28T01:41:56.606Z | 0.3 min |
| webkit | 2026-12-28T01:40:11.084Z | 11.6 min |
| shard 1 | 2026-12-28T01:40:52.153Z | 14.5 min |
| shard 2 | 2026-12-28T01:40:30.530Z | 10.6 min |
| shard 3 | 2026-12-28T01:40:39.254Z | 11.9 min |
| shard 4 | 2026-12-28T01:41:07.673Z | 11.2 min |
| shard 5 | 2026-12-28T01:40:10.413Z | 8.4 min |
| shard 6 | 2026-12-28T01:40:15.549Z | 9.3 min |
| shard 7 | 2026-12-28T01:41:21.005Z | 11.6 min |
| shard 8 | 2026-12-28T01:39:42.597Z | 8.9 min |
| shard 9 | 2026-12-28T01:40:08.367Z | 8.3 min |
| shard 10 | 2026-12-28T01:40:39.624Z | 11.5 min |
| shard 11 | 2026-12-28T01:41:08.354Z | 11.7 min |
| shard 12 | 2026-12-28T01:40:47.137Z | 12.0 min |
| shard 13 | 2026-12-28T01:40:13.253Z | 8.7 min |
| shard 14 | 2026-12-28T01:41:56.059Z | 8.6 min |
| shard 15 | 2026-12-28T01:40:12.990Z | 11.1 min |
| shard 16 | 2026-12-28T01:46:37.797Z | 11.5 min |
| repeat | 2026-12-28T01:44:11.894Z | 14.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 19.1 min | smoke, shard 5, repeat |
| `shell.spec.ts` | 234 | 11.1 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 34 | 11.0 min | shard 2, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.4 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.6 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.1 min | webkit, shard 12 |
| `admin-translations-console.spec.ts` | 48 | 7.9 min | smoke, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 10 |
| `import-security.spec.ts` | 36 | 6.6 min | shard 12 |
| `admin-locations.spec.ts` | 46 | 6.6 min | shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 11 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 5.9 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 3 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.6 min | shard 1 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 14 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 10 |
| `admin-users.spec.ts` | 28 | 5.2 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 3 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.8 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 13 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 9 |
| `post-wizard-category.spec.ts` | 54 | 4.5 min | webkit, shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 5 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 4 |
| `failure-crawl-public.spec.ts` | 34 | 4.3 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 4.1 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 2 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 14 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.9 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 3.7 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 6 |
| `admin-guides.spec.ts` | 28 | 3.4 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 26 | 3.4 min | shard 2 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.2 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 2 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 1 |
| `phone-frame.spec.ts` | 30 | 2.2 min | shard 12 |
| `search-rules.spec.ts` | 10 | 1.9 min | shard 6 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 14 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 13 |
| `exchange-rates.spec.ts` | 8 | 1.8 min | shard 12 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 4 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 11 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 10 |
| `press.spec.ts` | 22 | 1.2 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 1 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 9 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 4 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 14 |
| `my-listings-doors.spec.ts` | 36 | 0.9 min | shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 12 |
| `search.spec.ts` | 34 | 0.8 min | shard 8 |
| `settings.spec.ts` | 16 | 0.8 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 12 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 10 |
| `find.spec.ts` | 26 | 0.7 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.6 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 16 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 14 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 5 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 7 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 13 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `shops-deny.spec.ts` | 8 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 3 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 14 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 12 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 10 |
| `shops.spec.ts` | 6 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `saved-searches.spec.ts` | 10 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 5 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `seller-profile.spec.ts` | 6 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 1 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 306.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 79.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 67.2 s |
