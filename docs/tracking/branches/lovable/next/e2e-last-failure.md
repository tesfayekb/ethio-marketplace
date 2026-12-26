# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51996494612 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51996494612
- Commit: `02d669dd30184f7302a26af016b2582c192b820a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0847e209cae8… (0 read)
- Repeat: 15 of 15 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1159 s
- Measured lane spread (DEC-375 b): mean 584 s, largest 650 s (lane 14, +11 %); within the 25 % limit
- Written (UTC): 2026-12-26T19:40:19.999Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · shell.spec.ts › mobile chrome › RM-1 a tap on the strip opens the menu; the row under the finger opens the category — Error: expect(page).toHaveURL(expected) failed

## Flaky bodies (DEC-078)

### shell.spec.ts › mobile chrome › RM-1 a tap on the strip opens the menu; the row under the finger opens the category

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/c\/electronics$/
Received string:  "http://127.0.0.1:4173/c/vehicles"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    14 × unexpected value "http://127.0.0.1:4173/c/vehicles"

--- further error 1 ---
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/c\/electronics$/
Received string:  "http://127.0.0.1:4173/c/vehicles"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    14 × unexpected value "http://127.0.0.1:4173/c/vehicles"


  1314 |       .toBe("level");
  1315 |     await page.mouse.click(tap.x, tap.y);
> 1316 |     await expect(page).toHaveURL(new RegExp(`/c/${category.slug}$`));
       |                        ^
  1317 |     // G38 (D255, R1d-c; was the strip's Electronics row marked): the strip follows the menu
  1318 |     // to Electronics' level, its back item at the top.
  1319 |     await expect(page.getByTestId("strip-back")).toBeVisible();
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:1316:24
```

Context:

```text
            - heading "All listings" [level=1] [ref=e242]:
      - main [ref=e239]:
        - generic [ref=e240]:
          - generic [ref=e241]:
              - generic [ref=e244]: All listings
            - generic [ref=e245]:
              - button "Make favourite" [ref=e246] [cursor=pointer]:
                - img
              - generic [ref=e247]: Make Vehicles your favourite
            - button "Guide" [ref=e248] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e251]:
            - button "Filters" [ref=e252] [cursor=pointer]:
              - img
              - generic [ref=e253]: Filters
            - 'button "Sort: Recommended" [ref=e254] [cursor=pointer]':
              - img
              - generic [ref=e255]: "Sort: Recommended"
          - list [ref=e258]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 3, shard 6 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 3, shard 4, shard 12 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 12, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 16 |
| `categories file too large` (quiet) | 2 | shard 16 |
| `categories nulByte` (quiet) | 2 | shard 16 |
| `categories unknownColumn` (quiet) | 2 | shard 16 |
| `countries badHeader` (quiet) | 2 | shard 16 |
| `countries nulByte` (quiet) | 2 | shard 16 |
| `countries tooManyRows` (quiet) | 2 | shard 16 |
| `countries unknownColumn` (quiet) | 2 | shard 16 |
| `countries wrongFile` (quiet) | 2 | shard 16 |
| `definitions nulByte` (quiet) | 2 | shard 16 |
| `definitions tooManyRows` (quiet) | 2 | shard 16 |
| `definitions unknownColumn` (quiet) | 2 | shard 16 |
| `links unknownColumn` (quiet) | 2 | shard 16 |
| `locations badHeader` (quiet) | 2 | shard 16 |
| `locations file too large` (quiet) | 2 | shard 16 |
| `locations nulByte` (quiet) | 2 | shard 16 |
| `locations unknownColumn` (quiet) | 2 | shard 16 |
| `locations wrongFile` (quiet) | 2 | shard 16 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 3, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 3, shard 4, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · AU-13 the users list on the agreed blocks: heading, toolbar, pills, Columns, pag ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 12, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-26T19:31:26.897Z | 5.7 min |
| email | 2026-12-26T19:27:26.849Z | 0.4 min |
| webkit | 2026-12-26T19:27:08.774Z | 10.8 min |
| shard 1 | 2026-12-26T19:28:18.274Z | 10.6 min |
| shard 2 | 2026-12-26T19:28:04.018Z | 10.0 min |
| shard 3 | 2026-12-26T19:27:37.128Z | 10.1 min |
| shard 4 | 2026-12-26T19:27:58.755Z | 10.2 min |
| shard 5 | 2026-12-26T19:29:03.336Z | 8.9 min |
| shard 6 | 2026-12-26T19:28:17.029Z | 8.8 min |
| shard 7 | 2026-12-26T19:26:48.527Z | 9.9 min |
| shard 8 | 2026-12-26T19:27:24.606Z | 9.8 min |
| shard 9 | 2026-12-26T19:26:50.692Z | 9.3 min |
| shard 10 | 2026-12-26T19:27:33.526Z | 9.3 min |
| shard 11 | 2026-12-26T19:26:52.931Z | 9.5 min |
| shard 12 | 2026-12-26T19:27:29.052Z | 9.6 min |
| shard 13 | 2026-12-26T19:29:32.389Z | 9.9 min |
| shard 14 | 2026-12-26T19:28:02.253Z | 10.8 min |
| shard 15 | 2026-12-26T19:28:03.123Z | 10.2 min |
| shard 16 | 2026-12-26T19:28:57.286Z | 9.0 min |
| repeat | 2026-12-26T19:27:58.617Z | 4.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.3 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.8 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.8 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.6 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 7.4 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 7 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 6 |
| `admin-categories-console.spec.ts` | 34 | 6.3 min | shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 12 |
| `admin-services.spec.ts` | 48 | 6.2 min | smoke, shard 5 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.7 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.6 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 10 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 8 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 5.0 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 15 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 16 |
| `failure-crawl-public.spec.ts` | 34 | 4.5 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 2 |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 14 |
| `search.spec.ts` | 210 | 4.3 min | shard 5, repeat |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 9 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 6 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 3.9 min | webkit, shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.8 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.7 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 3.5 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.5 min | shard 1 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.1 min | shard 5 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 22 | 2.9 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 15 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 2 |
| `admin-guides.spec.ts` | 26 | 2.7 min | shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 3 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 13 |
| `exchange-rates.spec.ts` | 8 | 1.9 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 16 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 14 |
| `press.spec.ts` | 22 | 1.5 min | shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 13 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 9 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 4 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 16 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 4 |
| `settings.spec.ts` | 16 | 0.8 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 9 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 1 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 16 |
| `find.spec.ts` | 24 | 0.4 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 4 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 15 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 16 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 8 |
| `messages-seller-tools.spec.ts` | 24 | 0.3 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 1 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `search-rules.spec.ts` | 4 | 0.3 min | shard 12 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 9 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 2 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `shops.spec.ts` | 6 | 0.2 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 306.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 84.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 82.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 81.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 63.8 s |
