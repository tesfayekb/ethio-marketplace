# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52546907082
- Commit: `cf5dcb8acedaf15b608a41f73bff463826ec8b88`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-670cc21ccbdf… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 651 s, largest 770 s (lane 1, +18 %); within the 25 % limit
- Written (UTC): 2026-12-29T15:21:36.923Z
- Passed: 3429 · Skipped: 478 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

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

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · shell.spec.ts › HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level — Error: expect(received).toBeGreaterThan(expected)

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

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

77 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 13, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 8 |
| `definitions wrongFile` (quiet) | 4 | shard 8 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 9, shard 13 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 13, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 9, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · TR-35 machine translation keeps the {country} token ×1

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
| smoke | 2026-12-29T15:03:50.908Z | 7.0 min |
| email | 2026-12-29T15:03:38.281Z | 0.4 min |
| webkit | 2026-12-29T15:04:04.038Z | 15.0 min |
| shard 1 | 2026-12-29T15:04:10.342Z | 12.8 min |
| shard 2 | 2026-12-29T15:08:23.910Z | 12.2 min |
| shard 3 | 2026-12-29T15:03:34.271Z | 10.9 min |
| shard 4 | 2026-12-29T15:03:51.545Z | 12.4 min |
| shard 5 | 2026-12-29T15:02:33.755Z | 9.5 min |
| shard 6 | 2026-12-29T15:04:05.442Z | 11.1 min |
| shard 7 | 2026-12-29T15:03:59.139Z | 12.0 min |
| shard 8 | 2026-12-29T15:06:11.453Z | 11.1 min |
| shard 9 | 2026-12-29T15:02:55.320Z | 9.7 min |
| shard 10 | 2026-12-29T15:05:21.487Z | 12.0 min |
| shard 11 | 2026-12-29T15:03:00.194Z | 10.2 min |
| shard 12 | 2026-12-29T15:03:15.832Z | 8.8 min |
| shard 13 | 2026-12-29T15:02:51.446Z | 8.9 min |
| shard 14 | 2026-12-29T15:04:44.648Z | 12.7 min |
| shard 15 | 2026-12-29T15:03:32.597Z | 10.1 min |
| shard 16 | 2026-12-29T15:03:21.791Z | 9.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.4 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.8 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.3 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.7 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 7.8 min | shard 7 |
| `admin-services.spec.ts` | 48 | 7.7 min | smoke, shard 10 |
| `dialogs.spec.ts` | 36 | 7.1 min | webkit, shard 10 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 6 |
| `admin-translations-console.spec.ts` | 50 | 6.7 min | smoke, shard 9 |
| `ad-page.spec.ts` | 104 | 6.6 min | webkit, shard 4 |
| `import-security.spec.ts` | 36 | 6.1 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 5 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 12 |
| `failure-crawl-public.spec.ts` | 38 | 5.8 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 13 |
| `admin-categories-console.spec.ts` | 36 | 5.2 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.8 min | smoke, shard 4 |
| `admin-attributes-editor.spec.ts` | 38 | 4.8 min | shard 2 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.7 min | shard 7 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 15 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 26 | 4.4 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 1 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.2 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.2 min | webkit, shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `admin-guides.spec.ts` | 28 | 3.9 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 3.3 min | smoke, shard 1 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 11 |
| `admin-attributes-import.spec.ts` | 44 | 2.9 min | shard 8 |
| `exchange-rates.spec.ts` | 10 | 2.8 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 13 |
| `search-rules.spec.ts` | 14 | 2.8 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 9 |
| `admin-shell.spec.ts` | 12 | 2.7 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 13 |
| `phone-frame.spec.ts` | 30 | 2.1 min | shard 6 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 16 |
| `press.spec.ts` | 22 | 1.8 min | shard 7 |
| `find-bar.spec.ts` | 14 | 1.7 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 32 | 1.5 min | shard 1 |
| `search.spec.ts` | 42 | 1.5 min | webkit, shard 4 |
| `saved-searches.spec.ts` | 30 | 1.4 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 2 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 12 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 15 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 16 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 10 |
| `find.spec.ts` | 26 | 0.7 min | shard 1 |
| `settings.spec.ts` | 16 | 0.7 min | shard 5 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 14 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 3 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 15 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 8 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 2 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 1 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 1 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `shops-deny.spec.ts` | 8 | 0.4 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 10 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 7 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 16 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 7 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 13 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `shops.spec.ts` | 6 | 0.2 min | shard 6 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 14 |
| `admin-ai-providers.spec.ts` | 10 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 6 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 308.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 87.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 85.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 79.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 77.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.3 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52546907082-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52546907082-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52546907082-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 52546907082-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 42 (pool 4, fresh 38)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 52546907082-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 3, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 52546907082-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 52546907082-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 4 (pool 2, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52546907082-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 3, fresh 59)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 52546907082-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 79 user(s) owned by process 52546907082-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 67 (pool 3, fresh 64)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 81 user(s) owned by process 52546907082-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 82 (pool 4, fresh 78)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 52546907082-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 52546907082-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 52546907082-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 52546907082-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 52546907082-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 55 (pool 4, fresh 51)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 65 user(s) owned by process 52546907082-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52546907082-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 74 (pool 3, fresh 71)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 81 user(s) owned by process 52546907082-local-16
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).
