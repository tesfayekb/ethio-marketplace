# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52228301121 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52228301121
- Commit: `cd1e9426c20165dc8bc1f792252593d382bebd23`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f1923ac87ba4… (0 read)
- Repeat: 25 of 25 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1188 s
- Measured lane spread (DEC-375 b): mean 629 s, largest 779 s (lane 9, +24 %); within the 25 % limit
- Written (UTC): 2026-12-28T05:26:55.413Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 4, shard 5 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 9 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 9 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 5, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 15 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 2 | shard 9, shard 14 |
| `categories file too large` (quiet) | 2 | shard 7 |
| `categories nulByte` (quiet) | 2 | shard 7 |
| `categories unknownColumn` (quiet) | 2 | shard 7 |
| `countries badHeader` (quiet) | 2 | shard 7 |
| `countries nulByte` (quiet) | 2 | shard 7 |
| `countries tooManyRows` (quiet) | 2 | shard 7 |
| `countries unknownColumn` (quiet) | 2 | shard 7 |
| `countries wrongFile` (quiet) | 2 | shard 7 |
| `definitions nulByte` (quiet) | 2 | shard 7 |
| `definitions tooManyRows` (quiet) | 2 | shard 7 |
| `definitions unknownColumn` (quiet) | 2 | shard 7 |
| `links unknownColumn` (quiet) | 2 | shard 7 |
| `locations badHeader` (quiet) | 2 | shard 7 |
| `locations file too large` (quiet) | 2 | shard 7 |
| `locations nulByte` (quiet) | 2 | shard 7 |
| `locations unknownColumn` (quiet) | 2 | shard 7 |
| `locations wrongFile` (quiet) | 2 | shard 7 |
| `strings badHeader` (quiet) | 2 | shard 7 |
| `strings emptyFile` (quiet) | 2 | shard 7 |
| `strings nulByte` (quiet) | 2 | shard 7 |
| `strings tooManyRows` (quiet) | 2 | shard 7 |
| `strings unknownColumn` (quiet) | 2 | shard 7 |
| `strings wrongFile` (quiet) | 2 | shard 7 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 4, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PW-139 a category with no unit still asks Volume on the specifications page (bun ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 5, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · FCR-36 /legal/publishing as member: loads clean and says every failed read ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · PW-178 a late read of the place text never replaces a newer save ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 2 · Sources: shard 9, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AP-38 no contact bar: Contact seller lives in the seller card only ×1 · AT-70 a direct rank held twice in the end state is refused as rankClash ×1 · CT-35 an imported category name is in the name table after commit and gone after ×1 · MRD-1 the unread counts of both panels follow what was delivered and not yet see ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 204 of 204

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-28T05:10:27.680Z | 6.7 min |
| email | 2026-12-28T05:06:00.620Z | 0.4 min |
| webkit | 2026-12-28T05:06:27.062Z | 15.2 min |
| shard 1 | 2026-12-28T05:05:41.746Z | 9.9 min |
| shard 2 | 2026-12-28T05:05:23.786Z | 10.1 min |
| shard 3 | 2026-12-28T05:06:05.103Z | 11.0 min |
| shard 4 | 2026-12-28T05:11:01.227Z | 10.3 min |
| shard 5 | 2026-12-28T05:06:11.446Z | 10.0 min |
| shard 6 | 2026-12-28T05:09:13.978Z | 11.2 min |
| shard 7 | 2026-12-28T05:06:11.839Z | 10.2 min |
| shard 8 | 2026-12-28T05:05:37.366Z | 9.8 min |
| shard 9 | 2026-12-28T05:06:35.219Z | 13.0 min |
| shard 10 | 2026-12-28T05:05:53.399Z | 9.4 min |
| shard 11 | 2026-12-28T05:05:38.888Z | 9.0 min |
| shard 12 | 2026-12-28T05:07:20.523Z | 10.8 min |
| shard 13 | 2026-12-28T05:05:25.982Z | 9.8 min |
| shard 14 | 2026-12-28T05:06:12.221Z | 11.6 min |
| shard 15 | 2026-12-28T05:09:56.082Z | 9.9 min |
| shard 16 | 2026-12-28T05:06:19.965Z | 11.8 min |
| repeat | 2026-12-28T05:07:15.062Z | 18.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `find-bar.spec.ts` | 98 | 12.5 min | shard 5, repeat |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.7 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 9.9 min | shard 2 |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.9 min | shard 4 |
| `search.spec.ts` | 266 | 8.6 min | webkit, shard 13, repeat |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 6 |
| `admin-services.spec.ts` | 48 | 8.0 min | smoke, shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 7.4 min | shard 9 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 5 |
| `ad-page.spec.ts` | 104 | 6.8 min | webkit, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 6.5 min | webkit, shard 16 |
| `admin-roles.spec.ts` | 32 | 6.4 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 6.3 min | webkit, shard 12 |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 2 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 10 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 13 |
| `failure-crawl-public.spec.ts` | 34 | 5.1 min | shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.1 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 9 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 11 |
| `admin-translations-governance.spec.ts` | 36 | 4.6 min | smoke, shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.5 min | smoke, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 3.9 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.6 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 26 | 3.4 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 3 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 3.3 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 2 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 12 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.0 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 2.8 min | webkit, shard 6 |
| `admin-shell.spec.ts` | 12 | 2.7 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 1 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 4 |
| `admin-guides.spec.ts` | 28 | 2.4 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 15 |
| `search-rules.spec.ts` | 10 | 2.2 min | shard 12 |
| `exchange-rates.spec.ts` | 8 | 2.1 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 11 |
| `my-listings-page.spec.ts` | 24 | 1.7 min | webkit, shard 14 |
| `phone-frame.spec.ts` | 30 | 1.6 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 9 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 16 |
| `press.spec.ts` | 22 | 1.1 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 9 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 15 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 10 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 3 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 5 |
| `settings.spec.ts` | 16 | 0.7 min | shard 15 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 14 |
| `messages-deny.spec.ts` | 26 | 0.7 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `find.spec.ts` | 26 | 0.6 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 7 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 4 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 9 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 6 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 7 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `shops.spec.ts` | 6 | 0.2 min | shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 10 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 8 |
| `saved-searches.spec.ts` | 10 | 0.2 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 1 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 11 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 6 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `admin-ai-providers.spec.ts` | 10 | 0.2 min | shard 5 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 6 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 81.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 65.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-96 /admin/safety/words as staff: loads clean and says every failed read | mobile-360 | 63.0 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 62.3 s |
