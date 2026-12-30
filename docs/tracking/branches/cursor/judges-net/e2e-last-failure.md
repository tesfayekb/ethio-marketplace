# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52789726431 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52789726431
- Commit: `8b4ab40339a6ff214a1df2e615bdbe6a35c7d23b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c533d389daa5… (0 read)
- Repeat: 56 of 56 tests repeated — specs directly changed 4/4, importers of a changed helper 0/0; budget 1272 s
- Measured lane spread (DEC-375 b): mean 639 s, largest 768 s (lane 10, +20 %); within the 25 % limit
- Written (UTC): 2026-12-30T16:40:06.195Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 1` · posting-routes-catalog.spec.ts › POSTING ROUTES — catalogue changes › CMS-6 the examples route answers a market's lines from each leading question — Error: expect(received).toEqual(expected) // deep equality
- FLAKY (passed on retry) · `desktop-1280` · source `shard 10` · phone-frame.spec.ts › width walk (C2g.4) › admin categories at every width — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### posting-routes-catalog.spec.ts › POSTING ROUTES — catalogue changes › CMS-6 the examples route answers a market's lines from each leading question

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: expect(received).toEqual(expected) // deep equality

Expected: ["a1 label", "a3 label"]
Received: undefined
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

Expected: ["a1 label", "a3 label"]
Received: undefined

  1052 |     };
  1053 |     const labels = (id: string) => lines[id]?.map((entry) => entry.label_en);
> 1054 |     expect(labels(first.id)).toEqual(["a1 label", "a3 label"]);
       |                              ^
  1055 |     expect(labels(led.id)).toEqual(["c1 label", "c2 label"]);
  1056 |     expect(labels(rest.id)).toBeUndefined();
  1057 |     expect(labels(lone.id)).toBeUndefined();
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes-catalog.spec.ts:1054:30
```

Context: context file not found for `posting-routes-catalog-POSTING-ROUTES-catalogue-changes-CMS-6-the-examples-route-answers-a-market-s-lines-from-each-leading-question-desktop-1280` — Playwright's name `posting-routes-catalog-POS-4f5df--from-each-leading-question-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### phone-frame.spec.ts › width walk (C2g.4) › admin categories at every width

- Source: `shard 10`
- Project: `desktop-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: 600px: menu opens

expect(locator).toBeVisible() failed

Locator:  getByTestId('rail-menu')
Expected: visible
Received: undefined

Call log:
  - 600px: menu opens with timeout 10000ms
  - waiting for getByTestId('rail-menu')


  161 |     expect.soft(short, `${at}: controls under 44px`).toEqual([]);
  162 |     await menuButton.click();
> 163 |     await expect(page.getByTestId("rail-menu"), `${at}: menu opens`).toBeVisible();
      |                                                                      ^
  164 |     await page.keyboard.press("Escape");
  165 |     await expect(page.getByTestId("rail-menu"), `${at}: menu closes`).toBeHidden();
  166 |   }
```

Context: context file not found for `phone-frame-width-walk-C2g-4-admin-categories-at-every-width-desktop-1280` — Playwright's name `phone-frame-width-walk-C2g-4-admin-categories-at-every-width-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 7 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 2, shard 7, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 14 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 2 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 2, shard 7, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AP-27 Report by public id: a buyer reports once with a reason and a note; the ow ×1 · AT-21 a changed link commits and the batch undoes ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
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
| smoke | 2026-12-30T16:21:34.887Z | 5.7 min |
| email | 2026-12-30T16:21:39.398Z | 0.3 min |
| webkit | 2026-12-30T16:22:37.793Z | 14.2 min |
| shard 1 | 2026-12-30T16:22:21.148Z | 11.3 min |
| shard 2 | 2026-12-30T16:21:31.860Z | 10.4 min |
| shard 3 | 2026-12-30T16:22:34.049Z | 12.3 min |
| shard 4 | 2026-12-30T16:21:29.900Z | 10.0 min |
| shard 5 | 2026-12-30T16:21:41.989Z | 9.4 min |
| shard 6 | 2026-12-30T16:21:57.411Z | 10.2 min |
| shard 7 | 2026-12-30T16:22:32.951Z | 11.3 min |
| shard 8 | 2026-12-30T16:25:19.550Z | 10.0 min |
| shard 9 | 2026-12-30T16:22:45.715Z | 11.4 min |
| shard 10 | 2026-12-30T16:22:35.341Z | 12.8 min |
| shard 11 | 2026-12-30T16:21:43.708Z | 9.1 min |
| shard 12 | 2026-12-30T16:22:49.114Z | 9.7 min |
| shard 13 | 2026-12-30T16:22:25.606Z | 10.5 min |
| shard 14 | 2026-12-30T16:24:21.664Z | 10.5 min |
| shard 15 | 2026-12-30T16:27:03.728Z | 12.0 min |
| shard 16 | 2026-12-30T16:22:03.577Z | 9.5 min |
| repeat | 2026-12-30T16:23:14.331Z | 12.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-categories-console.spec.ts` | 108 | 15.5 min | shard 14, repeat |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.6 min | shard 3 |
| `shell.spec.ts` | 234 | 10.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.3 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 30 | 9.9 min | shard 4 |
| `admin-services.spec.ts` | 48 | 7.7 min | smoke, shard 7 |
| `admin-screening.spec.ts` | 64 | 7.2 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 7.0 min | webkit, shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 6.7 min | shard 10 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 6.5 min | shard 9 |
| `admin-translations-console.spec.ts` | 50 | 6.4 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.1 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.8 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.6 min | shard 3 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 9 |
| `post-wizard-where.spec.ts` | 32 | 5.4 min | shard 10 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 16 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 5 |
| `failure-crawl-public.spec.ts` | 38 | 4.6 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 38 | 4.6 min | shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 1 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 6 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 8 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 26 | 4.0 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.0 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.9 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 3.6 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 8 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 16 |
| `phone-frame.spec.ts` | 30 | 3.4 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 3.4 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 4 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 2 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 12 |
| `screening-pipeline.spec.ts` | 138 | 3.1 min | smoke, shard 11, repeat |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 15 |
| `search-rules.spec.ts` | 14 | 2.9 min | shard 3 |
| `admin-guides.spec.ts` | 28 | 2.8 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 16 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 3 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 7 |
| `admin-attributes-import.spec.ts` | 44 | 2.3 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 1 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 11 |
| `saved-searches.spec.ts` | 32 | 1.8 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 16 |
| `search.spec.ts` | 44 | 1.7 min | webkit, shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 13 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 6 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 1 |
| `screening-readings.spec.ts` | 54 | 1.1 min | shard 8, repeat |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 1 |
| `press.spec.ts` | 22 | 1.0 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 12 |
| `post-wizard-market.spec.ts` | 4 | 0.9 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 15 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 15 |
| `find.spec.ts` | 32 | 0.6 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 9 |
| `settings.spec.ts` | 16 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 8 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 3 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 7 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `admin-ai-providers.spec.ts` | 36 | 0.4 min | shard 13, repeat |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 16 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 2 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 13 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 7 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `overlays.spec.ts` | 8 | 0.2 min | shard 3 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 16 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 3 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 11 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 6 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `seller-profile.spec.ts` | 6 | 0.2 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `shops.spec.ts` | 6 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 13 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 307.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 118.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.4 s |
| `phone-frame.spec.ts` › admin categories at every width | desktop-1280 | 95.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 77.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.8 s |
