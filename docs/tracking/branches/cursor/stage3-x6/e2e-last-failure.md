# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52563864507 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52563864507
- Commit: `2b50b52f6317f0df1d153e09089670a289a3cb0c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-670cc21ccbdf… (2 read: 52556192123 not green, 52546907082 not green)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 663 s, largest 838 s (lane 15, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-29T16:49:26.935Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · shell.spec.ts › HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level — Error: expect(received).toBeGreaterThan(expected)
- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · shell.spec.ts › HM-3 the strip mirrors the menu's level; its back item returns it one level up — Error: expect(received).toBeGreaterThan(expected)

## Flaky bodies (DEC-078)

### shell.spec.ts › HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   256
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   256

  4261 |     await expect(home).toBeVisible();
  4262 |     const { menu: menuBox } = await layoutBoxes({ home, menu });
> 4263 |     if (dir === "rtl") expect(menuBox.x + menuBox.width).toBeGreaterThan(300);
       |                                                          ^
  4264 |     else expect(menuBox.x).toBeLessThanOrEqual(1);
  4265 |     await home.click();
  4266 |     await expect(page).toHaveURL(/\/$/);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:4263:58
```

Context:

```text
            - heading "All listings" [level=1] [ref=e354]:
      - main [ref=e351]:
        - generic [ref=e352]:
          - generic [ref=e353]:
              - generic [ref=e356]: All listings
            - generic [ref=e357]:
              - button "Make favourite" [ref=e358] [cursor=pointer]:
                - img
              - generic [ref=e359]: Make Phones & Tablets your favourite
            - button "Guide" [ref=e360] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e363]:
            - button "Filters" [ref=e364] [cursor=pointer]:
              - img
              - generic [ref=e365]: Filters
            - 'button "Sort: Recommended" [ref=e366] [cursor=pointer]':
              - img
              - generic [ref=e367]: "Sort: Recommended"
          - list [ref=e370]:
```

### shell.spec.ts › HM-3 the strip mirrors the menu's level; its back item returns it one level up

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0

  4291 |     const { back: backBox, strip: stripBox } = await layoutBoxes({ back, strip });
  4292 |     expect(backBox.y - stripBox.y).toBeLessThanOrEqual(1);
> 4293 |     if (dir === "rtl") expect(stripBox.x).toBeGreaterThan(300);
       |                                           ^
  4294 |     else expect(stripBox.x).toBeLessThanOrEqual(1);
  4295 |     // The menu shows the same level.
  4296 |     let menu = await openRailScope(page);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:4293:43
```

Context:

```text
            - heading "All listings" [level=1] [ref=e147]:
      - main [ref=e144]:
        - generic [ref=e145]:
          - generic [ref=e146]:
              - generic [ref=e149]: All listings
            - generic [ref=e150]:
              - button "Make favourite" [ref=e151] [cursor=pointer]:
                - img
              - generic [ref=e152]: Make Phones & Tablets your favourite
            - button "Guide" [ref=e153] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e156]:
            - button "Filters" [ref=e157] [cursor=pointer]:
              - img
              - generic [ref=e158]: Filters
            - 'button "Sort: Recommended" [ref=e159] [cursor=pointer]':
              - img
              - generic [ref=e160]: "Sort: Recommended"
          - list [ref=e163]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 9, shard 13, shard 14 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 9 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 8 |
| `definitions wrongFile` (quiet) | 4 | shard 8 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 9, shard 13 |
| `categories file too large` (quiet) | 2 | shard 8 |
| `categories nulByte` (quiet) | 2 | shard 8 |
| `categories unknownColumn` (quiet) | 2 | shard 8 |
| `countries badHeader` (quiet) | 2 | shard 8 |
| `countries nulByte` (quiet) | 2 | shard 8 |
| `countries tooManyRows` (quiet) | 2 | shard 8 |
| `countries unknownColumn` (quiet) | 2 | shard 8 |
| `countries wrongFile` (quiet) | 2 | shard 8 |
| `definitions nulByte` (quiet) | 2 | shard 8 |
| `definitions tooManyRows` (quiet) | 2 | shard 8 |
| `definitions unknownColumn` (quiet) | 2 | shard 8 |
| `links unknownColumn` (quiet) | 2 | shard 8 |
| `locations badHeader` (quiet) | 2 | shard 8 |
| `locations file too large` (quiet) | 2 | shard 8 |
| `locations nulByte` (quiet) | 2 | shard 8 |
| `locations unknownColumn` (quiet) | 2 | shard 8 |
| `locations wrongFile` (quiet) | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 9, shard 13, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · AL-31 Reports: the open count on the row and the reasons on the listing's page f ×1 · AU-12 edit: a reserved name needs a reason of ten characters ×1 · CPR-4 a search's tools stand in one row on a phone and on a wide screen, each na ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 9, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · CPR-4 a search's tools stand in one row on a phone and on a wide screen, each na ×1 · HRT-2 signed out, a heart signs the visitor in and the ad is saved on return to  ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · TR-13 the placeholder validator flags a machine write too ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-36 a created leaf gets its secondary parents and the undo removes both pointe ×1 · STG-2 the tier word and every ribbon word meet 4.5 : 1 where they are read (834, ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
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
| smoke | 2026-12-29T16:33:40.329Z | 6.2 min |
| email | 2026-12-29T16:33:04.156Z | 0.3 min |
| webkit | 2026-12-29T16:33:32.070Z | 13.1 min |
| shard 1 | 2026-12-29T16:33:51.550Z | 12.4 min |
| shard 2 | 2026-12-29T16:32:36.338Z | 11.6 min |
| shard 3 | 2026-12-29T16:33:28.391Z | 11.0 min |
| shard 4 | 2026-12-29T16:33:22.549Z | 11.2 min |
| shard 5 | 2026-12-29T16:32:38.707Z | 9.8 min |
| shard 6 | 2026-12-29T16:34:09.246Z | 12.1 min |
| shard 7 | 2026-12-29T16:37:21.294Z | 8.8 min |
| shard 8 | 2026-12-29T16:34:59.319Z | 10.4 min |
| shard 9 | 2026-12-29T16:32:46.653Z | 10.2 min |
| shard 10 | 2026-12-29T16:35:00.554Z | 10.6 min |
| shard 11 | 2026-12-29T16:33:25.488Z | 11.6 min |
| shard 12 | 2026-12-29T16:34:11.802Z | 10.5 min |
| shard 13 | 2026-12-29T16:33:34.600Z | 11.1 min |
| shard 14 | 2026-12-29T16:33:26.453Z | 11.0 min |
| shard 15 | 2026-12-29T16:34:32.699Z | 14.0 min |
| shard 16 | 2026-12-29T16:33:23.759Z | 10.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.1 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.9 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.0 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.0 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.4 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 7.2 min | shard 6 |
| `admin-categories-console.spec.ts` | 36 | 7.0 min | shard 15 |
| `admin-translations-console.spec.ts` | 50 | 6.9 min | smoke, shard 9 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 12 |
| `admin-services.spec.ts` | 48 | 6.5 min | smoke, shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 15 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 10 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.1 min | shard 11 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 5 |
| `import-security.spec.ts` | 36 | 5.8 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 5.5 min | webkit, shard 12 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 4 |
| `failure-crawl-public.spec.ts` | 38 | 5.1 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 5.0 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.0 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 26 | 4.8 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 4.5 min | smoke, shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 11 |
| `posting-routes.spec.ts` | 80 | 4.1 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 3 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 1 |
| `admin-attributes-editor.spec.ts` | 38 | 4.0 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.9 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.7 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 3 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 8 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 9 |
| `admin-attributes-import.spec.ts` | 44 | 2.7 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 2 |
| `exchange-rates.spec.ts` | 10 | 2.6 min | shard 10 |
| `admin-guides.spec.ts` | 28 | 2.5 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 13 |
| `search-rules.spec.ts` | 14 | 2.3 min | shard 14 |
| `phone-frame.spec.ts` | 30 | 2.3 min | shard 6 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 16 |
| `saved-searches.spec.ts` | 30 | 2.0 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 7 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.8 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 13 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 12 |
| `house-style.spec.ts` | 18 | 1.5 min | shard 15 |
| `posting-routes-catalog.spec.ts` | 32 | 1.4 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 6 |
| `search.spec.ts` | 42 | 1.2 min | webkit, shard 4 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 3 |
| `press.spec.ts` | 22 | 1.1 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 2 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 12 |
| `settings.spec.ts` | 16 | 0.8 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 6 |
| `find.spec.ts` | 26 | 0.7 min | shard 1 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 7 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 11 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 12 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 5 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 14 |
| `shops-deny.spec.ts` | 8 | 0.4 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 1 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 1 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 2 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `shops.spec.ts` | 6 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 11 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 7 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 10 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 7 |
| `admin-ai-providers.spec.ts` | 10 | 0.2 min | shard 10 |
| `screening-photos.spec.ts` | 8 | 0.2 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 13 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 16 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 12 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 112.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 89.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 61.4 s |
