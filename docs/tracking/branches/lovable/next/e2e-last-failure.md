# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52908949171 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52908949171
- Commit: `644aac299bc84773c82a8732ed4f42e57cca5a2f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-164d7c987a03… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 678 s, largest 805 s (lane 1, +19 %); within the 25 % limit
- Written (UTC): 2026-12-31T05:56:46.533Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

84 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 11 | shard 2, shard 13, shard 14 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 2, shard 4 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 9 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 9 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 4, shard 16 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 4, shard 13, shard 16 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 11 · Sources: shard 2, shard 13, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 2, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 4, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SST-5 the screen route answers at once; with the two screening switches shut (a  ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · PW-168 a chain: the brand changes, the model it no longer offers is cleared and  ×1 · PW-76 a detail the model pins to one value is filled and hidden, and still revie ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 4, shard 13, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · PW-13 review: the preview shows what was answered, and Publish lands in review — ×1 · PW-14 D20: a signed-out visitor is sent to sign in with a return path, comes bac ×1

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
| smoke | 2026-12-31T05:41:53.064Z | 5.9 min |
| email | 2026-12-31T05:41:04.541Z | 0.4 min |
| webkit | 2026-12-31T05:39:36.026Z | 15.3 min |
| shard 1 | 2026-12-31T05:41:44.782Z | 13.4 min |
| shard 2 | 2026-12-31T05:40:28.089Z | 11.7 min |
| shard 3 | 2026-12-31T05:38:35.369Z | 10.6 min |
| shard 4 | 2026-12-31T05:38:24.201Z | 10.6 min |
| shard 5 | 2026-12-31T05:39:23.576Z | 9.7 min |
| shard 6 | 2026-12-31T05:42:43.248Z | 11.5 min |
| shard 7 | 2026-12-31T05:38:22.257Z | 9.0 min |
| shard 8 | 2026-12-31T05:38:24.659Z | 9.3 min |
| shard 9 | 2026-12-31T05:39:41.214Z | 12.8 min |
| shard 10 | 2026-12-31T05:43:19.326Z | 11.3 min |
| shard 11 | 2026-12-31T05:40:08.246Z | 12.3 min |
| shard 12 | 2026-12-31T05:40:02.600Z | 13.0 min |
| shard 13 | 2026-12-31T05:39:46.122Z | 11.1 min |
| shard 14 | 2026-12-31T05:39:47.904Z | 10.0 min |
| shard 15 | 2026-12-31T05:41:31.952Z | 12.7 min |
| shard 16 | 2026-12-31T05:44:15.143Z | 11.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.5 min | shard 2 |
| `shell.spec.ts` | 234 | 11.4 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.1 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 3 |
| `import-security.spec.ts` | 36 | 8.6 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 7.6 min | webkit, shard 11 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 12 |
| `dialogs.spec.ts` | 36 | 7.2 min | webkit, shard 7 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 10 |
| `ad-page.spec.ts` | 104 | 6.6 min | webkit, shard 1 |
| `admin-translations-console.spec.ts` | 50 | 6.6 min | smoke, shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 6.5 min | shard 11 |
| `admin-services.spec.ts` | 48 | 6.5 min | smoke, shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.5 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.4 min | shard 12 |
| `admin-categories-console.spec.ts` | 36 | 6.2 min | shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 5.8 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 5.7 min | webkit, shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 10 |
| `post-wizard-category.spec.ts` | 54 | 5.0 min | webkit, shard 16 |
| `choice-lists.spec.ts` | 96 | 5.0 min | shard 16 |
| `failure-crawl-public.spec.ts` | 38 | 5.0 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.8 min | smoke, shard 6 |
| `one-line-slots-admin.spec.ts` | 26 | 4.8 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 38 | 4.3 min | shard 14 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 1 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 5 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 7 |
| `admin-guides.spec.ts` | 28 | 4.1 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 2 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 3 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.9 min | webkit, shard 9 |
| `posting-routes.spec.ts` | 80 | 3.8 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.8 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 14 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 3.6 min | shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 14 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 4 |
| `search-rules.spec.ts` | 14 | 2.8 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.8 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 2.7 min | shard 11 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 3 |
| `admin-attributes-import.spec.ts` | 44 | 2.1 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 6 |
| `saved-searches.spec.ts` | 32 | 2.1 min | shard 6 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 7 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 5 |
| `phone-frame.spec.ts` | 30 | 1.8 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 6 |
| `search.spec.ts` | 44 | 1.7 min | webkit, shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 10 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 13 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 8 |
| `press.spec.ts` | 22 | 1.2 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 32 | 1.2 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 1 |
| `find.spec.ts` | 32 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 13 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 15 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 15 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 5 |
| `my-listings-doors.spec.ts` | 36 | 0.9 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 10 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 14 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 9 |
| `post-wizard-market.spec.ts` | 4 | 0.7 min | shard 1 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 14 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 4 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.4 min | shard 16 |
| `shops-deny.spec.ts` | 8 | 0.4 min | shard 9 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 16 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 12 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 4 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 2 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `shops.spec.ts` | 6 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 16 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 5 |
| `seller-profile.spec.ts` | 6 | 0.2 min | shard 11 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 2 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 7 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 137.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 89.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 82.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 79.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 77.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.3 s |
