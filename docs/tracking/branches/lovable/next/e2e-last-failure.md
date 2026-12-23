# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51423567977 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51423567977
- Commit: `6bde2c1deb978479937dc4f419b1e8696c39c2b9`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0993fb18b1b4… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 595 s, largest 741 s (lane 16, +25 %); within the 25 % limit
- Written (UTC): 2026-12-23T20:11:03.982Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 12` · admin-monetisation.spec.ts › P-1b Admin › Monetisation › MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### admin-monetisation.spec.ts › P-1b Admin › Monetisation › MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow

- Source: `shard 12`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('monetisation-price-edit-to-day-2026-12-24')


  140 |     await calendar.getByRole("button", { name: en["prim.date.next"] }).click();
  141 |   }
> 142 |   await page.getByTestId(`${testid}-day-${day}`).click();
      |                                                  ^
  143 |   await expect(calendar).toHaveCount(0);
  144 | }
  145 |
    at pickDay (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-monetisation.spec.ts:142:50)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-monetisation.spec.ts:1096:5
```

Context:

```text
                          - button "Thursday, 25 February 2027" [ref=e137] [cursor=pointer]: "25"
                        - gridcell "Friday, 26 February 2027" [ref=e138]:
                          - button "Friday, 26 February 2027" [ref=e139] [cursor=pointer]: "26"
                        - gridcell "Saturday, 27 February 2027" [ref=e140]:
                          - button "Saturday, 27 February 2027" [ref=e141] [cursor=pointer]: "27"
                      - row "Sunday, 28 February 2027" [ref=e142]:
                        - gridcell "Sunday, 28 February 2027" [ref=e143]:
                          - button "Sunday, 28 February 2027" [ref=e144] [cursor=pointer]: "28"
            - paragraph [ref=e146]: Leave blank for no end.
          - paragraph [ref=e147]: "Scratch e2e_mon_edit_local12_0_m, Every market · Every category: 8 USD from 20 Dec 2026."
      - generic:
        - img
        - generic: More below
    - generic [ref=e148]:
      - button "Cancel" [ref=e149] [cursor=pointer]
      - button "Save" [ref=e150] [cursor=pointer]
    - button "Close" [ref=e151] [cursor=pointer]:
      - img [ref=e152]
      - generic [ref=e155]: Close
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

82 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 3, shard 9 |
| `screening-start screening job [account id] second refused transport` | 7 | shard 5, shard 6, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 1, shard 3 |
| `categories wrongFile` (quiet) | 4 | shard 1, shard 3 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 15 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 9, shard 16 |
| `categories file too large` (quiet) | 2 | shard 3 |
| `categories nulByte` (quiet) | 2 | shard 3 |
| `categories unknownColumn` (quiet) | 2 | shard 3 |
| `countries badHeader` (quiet) | 2 | shard 3 |
| `countries nulByte` (quiet) | 2 | shard 3 |
| `countries tooManyRows` (quiet) | 2 | shard 3 |
| `countries unknownColumn` (quiet) | 2 | shard 3 |
| `countries wrongFile` (quiet) | 2 | shard 3 |
| `definitions nulByte` (quiet) | 2 | shard 3 |
| `definitions tooManyRows` (quiet) | 2 | shard 3 |
| `definitions unknownColumn` (quiet) | 2 | shard 3 |
| `links unknownColumn` (quiet) | 2 | shard 3 |
| `locations badHeader` (quiet) | 2 | shard 3 |
| `locations file too large` (quiet) | 2 | shard 3 |
| `locations nulByte` (quiet) | 2 | shard 3 |
| `locations unknownColumn` (quiet) | 2 | shard 3 |
| `locations wrongFile` (quiet) | 2 | shard 3 |
| `strings badHeader` (quiet) | 2 | shard 3 |
| `strings emptyFile` (quiet) | 2 | shard 3 |
| `strings nulByte` (quiet) | 2 | shard 3 |
| `strings tooManyRows` (quiet) | 2 | shard 3 |
| `strings unknownColumn` (quiet) | 2 | shard 3 |
| `strings wrongFile` (quiet) | 2 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 3, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PW-155 {country} reads the country in Amharic ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 7 · Sources: shard 5, shard 6, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FCR-65 /admin/audit as staff: loads clean and says every failed read ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 9, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · L10 the primitive scroller engages and reaches the last cell ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-23T19:56:00.360Z | 6.6 min |
| email | 2026-12-23T19:56:25.151Z | 0.4 min |
| webkit | 2026-12-23T19:55:16.780Z | 11.6 min |
| shard 1 | 2026-12-23T19:56:48.486Z | 10.4 min |
| shard 2 | 2026-12-23T19:59:55.226Z | 9.4 min |
| shard 3 | 2026-12-23T19:55:25.628Z | 7.9 min |
| shard 4 | 2026-12-23T19:56:56.157Z | 10.0 min |
| shard 5 | 2026-12-23T19:55:45.814Z | 10.4 min |
| shard 6 | 2026-12-23T19:54:58.566Z | 8.2 min |
| shard 7 | 2026-12-23T19:58:05.682Z | 8.9 min |
| shard 8 | 2026-12-23T19:55:49.191Z | 11.3 min |
| shard 9 | 2026-12-23T19:56:04.687Z | 10.8 min |
| shard 10 | 2026-12-23T19:55:43.571Z | 9.1 min |
| shard 11 | 2026-12-23T20:00:11.230Z | 9.7 min |
| shard 12 | 2026-12-23T20:00:51.578Z | 9.2 min |
| shard 13 | 2026-12-23T19:55:50.263Z | 11.1 min |
| shard 14 | 2026-12-23T19:55:14.491Z | 9.3 min |
| shard 15 | 2026-12-23T19:55:52.123Z | 10.6 min |
| shard 16 | 2026-12-23T19:57:09.427Z | 12.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.2 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 9.0 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.7 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.6 min | webkit, shard 8 |
| `admin-services.spec.ts` | 48 | 7.8 min | smoke, shard 13 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 5 |
| `admin-screening.spec.ts` | 64 | 7.4 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 6.6 min | shard 9 |
| `admin-categories-console.spec.ts` | 34 | 6.2 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 11 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 12 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 13 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 3 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 15 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 3 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 4.9 min | smoke, shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 4.9 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.9 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 4.8 min | webkit, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 2 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 15 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 9 |
| `posting-routes.spec.ts` | 80 | 4.2 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 1 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 2 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 20 | 2.7 min | shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 2.7 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.6 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 3 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 12 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 15 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 15 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 6 |
| `press.spec.ts` | 22 | 1.3 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 2 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 16 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 1 |
| `settings.spec.ts` | 16 | 0.8 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 12 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 16 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 12 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 11 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 6 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 13 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 12 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `messages-seller-tools.spec.ts` | 18 | 0.3 min | shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 11 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 65.2 s |
| `admin-monetisation.spec.ts` › MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow | mobile-360 | 64.1 s |
