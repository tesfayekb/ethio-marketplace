# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52408610293
- Commit: `1035763acb0824988c7f429d4536bd1a44149d65`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-2c78d04af29a… (0 read)
- Repeat: 66 of 1884 tests repeated — specs directly changed 4/6, importers of a changed helper 5/163; budget 1191 s
- Measured lane spread (DEC-375 b): mean 639 s, largest 758 s (lane 2, +19 %); within the 25 % limit
- Written (UTC): 2026-12-29T00:03:12.860Z
- Passed: 3594 · Skipped: 457 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: smoke
- Errors outside any test (INC-589): none

## Gating failures

### admin-attributes-links.spec.ts › C3 attributes console › AT-62 an exported link's condition and order re-import as unchanged

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: AT-62 the export did not echo the order (then the empty fact and filter cells)

expect(received).toMatch(expected)

Expected pattern: /,7,,$/
Received string:  "e2e-cat-cond-rm462e,e2e-cat-cond-rm462e,e2e_attr_c1zrnp,false,false,,e2e-cat-cond-rm462e,,,e2e_attr_4xm76w=pickup,7,,,,"
--- further error 1 ---
Error: AT-62 the export did not echo the order (then the empty fact and filter cells)

expect(received).toMatch(expected)

Expected pattern: /,7,,$/
Received string:  "e2e-cat-cond-rm462e,e2e-cat-cond-rm462e,e2e_attr_c1zrnp,false,false,,e2e-cat-cond-rm462e,,,e2e_attr_4xm76w=pickup,7,,,,"

  1143 |       childRow,
  1144 |       `AT-62 the export did not echo the order (then the empty fact and filter cells)`,
> 1145 |     ).toMatch(/,7,,$/);
       |       ^
  1146 |
  1147 |     // AND THE ROUND TRIP IS A NO-OP (IE-2b).
  1148 |     const preview = await importPost(page, token, { mode: "preview", links });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-attributes-links.spec.ts:1145:7
```

Context:

```text
      - main [ref=e479]:
        - status [ref=e480]: Checking your access…
```

### admin-attributes-links.spec.ts › C3 attributes console › AT-62 an exported link's condition and order re-import as unchanged

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: AT-62 the export did not echo the order (then the empty fact and filter cells)

expect(received).toMatch(expected)

Expected pattern: /,7,,$/
Received string:  "e2e-cat-cond-9jimli,e2e-cat-cond-9jimli,e2e_attr_62tlsp,false,false,,e2e-cat-cond-9jimli,,,e2e_attr_8vbin2=pickup,7,,,,"
--- further error 1 ---
Error: AT-62 the export did not echo the order (then the empty fact and filter cells)

expect(received).toMatch(expected)

Expected pattern: /,7,,$/
Received string:  "e2e-cat-cond-9jimli,e2e-cat-cond-9jimli,e2e_attr_62tlsp,false,false,,e2e-cat-cond-9jimli,,,e2e_attr_8vbin2=pickup,7,,,,"

  1143 |       childRow,
  1144 |       `AT-62 the export did not echo the order (then the empty fact and filter cells)`,
> 1145 |     ).toMatch(/,7,,$/);
       |       ^
  1146 |
  1147 |     // AND THE ROUND TRIP IS A NO-OP (IE-2b).
  1148 |     const preview = await importPost(page, token, { mode: "preview", links });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-attributes-links.spec.ts:1145:7
```

Context:

```text
      - main [ref=e242]:
        - status [ref=e243]: Checking your access…
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

90 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 8 | shard 2, shard 13, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 2, shard 13, repeat |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 2, shard 5 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 9, shard 12 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 5, shard 9, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 2, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 13 |
| `categories file too large` (quiet) | 2 | shard 13 |
| `categories nulByte` (quiet) | 2 | shard 13 |
| `categories unknownColumn` (quiet) | 2 | shard 13 |
| `countries badHeader` (quiet) | 2 | shard 13 |
| `countries nulByte` (quiet) | 2 | shard 13 |
| `countries tooManyRows` (quiet) | 2 | shard 13 |
| `countries unknownColumn` (quiet) | 2 | shard 13 |
| `countries wrongFile` (quiet) | 2 | shard 13 |
| `definitions nulByte` (quiet) | 2 | shard 13 |
| `definitions tooManyRows` (quiet) | 2 | shard 13 |
| `definitions unknownColumn` (quiet) | 2 | shard 13 |
| `links unknownColumn` (quiet) | 2 | shard 13 |
| `locations badHeader` (quiet) | 2 | shard 13 |
| `locations file too large` (quiet) | 2 | shard 13 |
| `locations nulByte` (quiet) | 2 | shard 13 |
| `locations unknownColumn` (quiet) | 2 | shard 13 |
| `locations wrongFile` (quiet) | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 2 |

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 2, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · AT-36 a secondary parent confers nothing, a primary parent confers ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 9, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · FCR-91 /admin/safety/readings as staff: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 5, shard 9, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · PW-191 D193: Next is closed while a required detail is empty; a tap marks it and ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-35 an imported category name is in the name table after commit and gone after ×1 · LDR-1 while the paid switch is off the seller's level is set free: the level, it ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

## Accessibility (DEC-084)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 198 of 198

## Timing (DEC-087, non-gating)

Results read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| email | 2026-12-28T23:39:48.055Z | 0.5 min |
| webkit | 2026-12-28T23:39:23.067Z | 13.5 min |
| shard 1 | 2026-12-28T23:38:46.716Z | 10.1 min |
| shard 2 | 2026-12-28T23:39:23.154Z | 12.6 min |
| shard 3 | 2026-12-28T23:39:25.557Z | 11.5 min |
| shard 4 | 2026-12-28T23:44:32.701Z | 10.3 min |
| shard 5 | 2026-12-28T23:39:08.641Z | 9.2 min |
| shard 6 | 2026-12-28T23:38:41.004Z | 9.0 min |
| shard 7 | 2026-12-28T23:39:14.873Z | 9.8 min |
| shard 8 | 2026-12-28T23:38:32.998Z | 9.3 min |
| shard 9 | 2026-12-28T23:39:02.024Z | 8.6 min |
| shard 10 | 2026-12-28T23:39:42.054Z | 12.4 min |
| shard 11 | 2026-12-28T23:40:15.697Z | 10.8 min |
| shard 12 | 2026-12-28T23:39:11.447Z | 10.4 min |
| shard 13 | 2026-12-28T23:38:26.694Z | 11.4 min |
| shard 14 | 2026-12-28T23:39:32.417Z | 11.9 min |
| shard 15 | 2026-12-28T23:39:36.362Z | 10.8 min |
| shard 16 | 2026-12-28T23:39:42.450Z | 12.1 min |
| repeat | 2026-12-28T23:44:24.906Z | 17.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 114 | 14.2 min | shard 10, repeat |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.1 min | shard 3 |
| `shell.spec.ts` | 234 | 10.7 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 9.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.8 min | shard 4 |
| `admin-attributes-import.spec.ts` | 132 | 8.1 min | shard 2, repeat |
| `admin-categories-console.spec.ts` | 44 | 7.3 min | shard 11, repeat |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 6 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 46 | 6.8 min | shard 7 |
| `ad-page.spec.ts` | 104 | 6.4 min | webkit, shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 10 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 7 |
| `admin-services.spec.ts` | 44 | 6.2 min | shard 12 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 8 |
| `import-security.spec.ts` | 36 | 6.0 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.1 min | shard 2 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 3 |
| `failure-crawl-public.spec.ts` | 36 | 4.8 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.3 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 8 |
| `admin-monetisation.spec.ts` | 30 | 3.8 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.8 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 15 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 3 |
| `one-line-slots-admin.spec.ts` | 26 | 3.5 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 6 |
| `posting-routes.spec.ts` | 80 | 3.2 min | shard 5 |
| `admin-guides.spec.ts` | 28 | 3.1 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 1 |
| `admin-translations-governance.spec.ts` | 20 | 2.8 min | shard 16 |
| `exchange-rates.spec.ts` | 10 | 2.7 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 13 |
| `admin-countries.spec.ts` | 18 | 2.2 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 9 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 40 | 1.9 min | shard 10, repeat |
| `search-rules.spec.ts` | 12 | 1.7 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.7 min | webkit, shard 11 |
| `ad-page-doors.spec.ts` | 90 | 1.6 min | shard 3, repeat |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 15 |
| `screening-pipeline.spec.ts` | 44 | 1.4 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 14 |
| `admin-categories-images.spec.ts` | 4 | 1.3 min | webkit, shard 9 |
| `search.spec.ts` | 42 | 1.2 min | webkit, shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 14 |
| `press.spec.ts` | 22 | 1.1 min | shard 9 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 2 |
| `name-check-queue.spec.ts` | 6 | 0.9 min | shard 1 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.8 min | shard 12 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 5 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 14 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 11 |
| `legal-doors.spec.ts` | 32 | 0.6 min | shard 1 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 13, repeat |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 16 |
| `find.spec.ts` | 26 | 0.6 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 2 |
| `admin-ai-calls.spec.ts` | 6 | 0.5 min | shard 3, repeat |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 7 |
| `shell-bands.spec.ts` | 14 | 0.4 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 7 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 6 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 15 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 10 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 10 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 2 | 0.3 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 14 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 15 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 4 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 10, repeat |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 13 |
| `shops.spec.ts` | 6 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 4 |
| `saved-searches.spec.ts` | 10 | 0.2 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 12 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 6 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 7 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 12, repeat |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-translation-jobs.spec.ts` | 4 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 2 |
| `ad-translation-counts.spec.ts` | 4 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 6 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `i18n-bundle.spec.ts` | 2 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 5 |
| `submenu-look.spec.ts` | 2 | 0.0 min | shard 13 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 87.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 61.3 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52408610293-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52408610293-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 2, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 52408610293-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 4, fresh 23)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 52408610293-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 63 (pool 3, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 65 user(s) owned by process 52408610293-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 86 (pool 4, fresh 82)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 99 user(s) owned by process 52408610293-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 52408610293-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 83 (pool 4, fresh 79)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 97 user(s) owned by process 52408610293-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 59 (pool 3, fresh 56)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 77 user(s) owned by process 52408610293-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 52 (pool 4, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 63 user(s) owned by process 52408610293-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 52408610293-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 52408610293-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 42 (pool 4, fresh 38)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 52408610293-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 52 (pool 4, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 53 user(s) owned by process 52408610293-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 67 (pool 4, fresh 63)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 67 user(s) owned by process 52408610293-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 52408610293-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 29 (pool 3, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 52408610293-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52408610293-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 2, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 18 user(s) owned by process 52408610293-local-repeat
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## Server errors: shard 11

No `[ssr-error]` lines in the `shard 11` log (or no log was uploaded).

## Client errors: shard 11

No `[client-error]` lines in the `shard 11` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

```text
(no log tail was uploaded for this source)
```
