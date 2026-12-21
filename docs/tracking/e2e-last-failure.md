# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50845924759 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50845924759
- Commit: `4d521258a8d8b8ef6639057f12e8859ce9a05fc7`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e9dcbc9423c8… (0 read)
- Repeat: 22 of 22 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1012 s
- Measured lane spread (DEC-375 b): mean 586 s, largest 712 s (lane 1, +21 %); within the 25 % limit
- Written (UTC): 2026-12-21T16:46:30.662Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 4` · admin-monetisation.spec.ts › P-1b Admin › Monetisation › MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### admin-monetisation.spec.ts › P-1b Admin › Monetisation › MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow

- Source: `shard 4`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('monetisation-price-edit-to-day-2026-12-22')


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
          - paragraph [ref=e147]: "Scratch e2e_mon_edit_local4_0_m, Every market · Every category: 8 USD from 18 Dec 2026."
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

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

78 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 3, shard 10 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 1, shard 9 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 16 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 3, shard 9 |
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

- Count: 7 · Sources: shard 3, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · FCR-87 /admin/safety/exceptions as staff: loads clean and says every failed read ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 1, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 3, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-21T16:35:32.063Z | 5.5 min |
| email | 2026-12-21T16:31:42.086Z | 0.4 min |
| webkit | 2026-12-21T16:31:03.256Z | 11.3 min |
| shard 1 | 2026-12-21T16:31:12.203Z | 11.9 min |
| shard 2 | 2026-12-21T16:33:42.249Z | 9.5 min |
| shard 3 | 2026-12-21T16:31:27.929Z | 10.8 min |
| shard 4 | 2026-12-21T16:31:19.717Z | 10.4 min |
| shard 5 | 2026-12-21T16:31:13.368Z | 11.0 min |
| shard 6 | 2026-12-21T16:30:47.836Z | 9.2 min |
| shard 7 | 2026-12-21T16:31:29.979Z | 10.9 min |
| shard 8 | 2026-12-21T16:31:17.565Z | 10.4 min |
| shard 9 | 2026-12-21T16:31:47.630Z | 9.2 min |
| shard 10 | 2026-12-21T16:31:05.811Z | 9.9 min |
| shard 11 | 2026-12-21T16:30:59.881Z | 8.4 min |
| shard 12 | 2026-12-21T16:30:53.977Z | 9.1 min |
| shard 13 | 2026-12-21T16:30:37.917Z | 9.4 min |
| shard 14 | 2026-12-21T16:30:32.085Z | 8.2 min |
| shard 15 | 2026-12-21T16:34:22.036Z | 9.1 min |
| shard 16 | 2026-12-21T16:36:38.160Z | 9.0 min |
| repeat | 2026-12-21T16:31:38.649Z | 4.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.2 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.2 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 16 | 9.0 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 7.9 min | webkit, shard 7 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 6 |
| `admin-services.spec.ts` | 48 | 6.8 min | smoke, shard 10 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 8 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 13 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 14 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 6 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 12 |
| `admin-users.spec.ts` | 28 | 5.2 min | shard 7 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 13 |
| `my-listings-doors.spec.ts` | 252 | 4.8 min | shard 5, repeat |
| `post-wizard-where.spec.ts` | 32 | 4.7 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 4.7 min | smoke, shard 4 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.3 min | shard 15 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 4.2 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 1 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 2 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 13 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.6 min | shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 2 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 2.9 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 20 | 2.7 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 9 |
| `admin-guides.spec.ts` | 24 | 2.6 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 11 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 15 |
| `phone-frame.spec.ts` | 28 | 1.8 min | shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.7 min | smoke, shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 6 |
| `press.spec.ts` | 22 | 1.2 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 5 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 1 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 12 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.8 min | shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 9 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 14 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 13 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 5 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 2 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 10 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 3 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `messages-safety.spec.ts` | 16 | 0.2 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 2 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `public-readers.spec.ts` | 56 | 0.1 min | shard 9, repeat |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 86.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.6 s |
| `admin-monetisation.spec.ts` › MON-9 Edit while unused: the amount, the credit cost and the end change through the door; the start is kept; the row and the audit follow | mobile-360 | 64.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 63.1 s |
