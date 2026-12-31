# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52952605013 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52952605013
- Commit: `869ebefe65bb58d9778c9a1daa5d1244a6116147`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8c26184e249d… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 648 s, largest 849 s (lane 7, +31 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-31T11:25:19.598Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 4` · shell.spec.ts › top band law (bundle 21 turn 2) › TB-1 the corner and the band line up — Error: expect(received).toBeLessThanOrEqual(expected)

## Flaky bodies (DEC-078)

### shell.spec.ts › top band law (bundle 21 turn 2) › TB-1 the corner and the band line up

- Source: `shard 4`
- Project: `desktop-1280`

```text
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 2
Received:    166
--- further error 1 ---
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 2
Received:    166

  3555 |               centre(await bounds(row.locator("svg").nth(0))),
  3556 |           ),
> 3557 |         ).toBeLessThanOrEqual(2);
       |           ^
  3558 |         if (!folded) {
  3559 |           // G38 (D256, R1d-c; was the mark level with the row's name): the logo sits one bar
  3560 |           // gap after the toggle, never touching its hover (BAR_GAP, 8 px).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:3557:11
```

Context:

```text
            - heading "All listings" [level=1] [ref=e229]:
      - main [ref=e226]:
        - generic [ref=e227]:
          - generic [ref=e228]:
              - generic [ref=e231]: All listings
            - button "Guide" [ref=e232] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e235]:
            - button "Filters" [ref=e236] [cursor=pointer]:
              - img
              - generic [ref=e237]: Filters
            - 'button "Sort: Recommended" [ref=e238] [cursor=pointer]':
              - img
              - generic [ref=e239]: "Sort: Recommended"
          - list [ref=e242]:
            - listitem [ref=e243]:
              - generic [ref=e245]:
                - img [ref=e247]
                - paragraph [ref=e249]: Be the first to advertise.
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

81 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 11 | shard 1, shard 7, shard 13 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 1, shard 2 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 10 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 2 |
| `categories file too large` (quiet) | 2 | shard 10 |
| `categories nulByte` (quiet) | 2 | shard 10 |
| `categories unknownColumn` (quiet) | 2 | shard 10 |
| `countries badHeader` (quiet) | 2 | shard 10 |
| `countries nulByte` (quiet) | 2 | shard 10 |
| `countries tooManyRows` (quiet) | 2 | shard 10 |
| `countries unknownColumn` (quiet) | 2 | shard 10 |
| `countries wrongFile` (quiet) | 2 | shard 10 |
| `definitions nulByte` (quiet) | 2 | shard 10 |
| `definitions tooManyRows` (quiet) | 2 | shard 10 |
| `definitions unknownColumn` (quiet) | 2 | shard 10 |
| `links unknownColumn` (quiet) | 2 | shard 10 |
| `locations badHeader` (quiet) | 2 | shard 10 |
| `locations file too large` (quiet) | 2 | shard 10 |
| `locations nulByte` (quiet) | 2 | shard 10 |
| `locations unknownColumn` (quiet) | 2 | shard 10 |
| `locations wrongFile` (quiet) | 2 | shard 10 |
| `strings badHeader` (quiet) | 2 | shard 10 |
| `strings emptyFile` (quiet) | 2 | shard 10 |
| `strings nulByte` (quiet) | 2 | shard 10 |
| `strings tooManyRows` (quiet) | 2 | shard 10 |
| `strings unknownColumn` (quiet) | 2 | shard 10 |
| `strings wrongFile` (quiet) | 2 | shard 10 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 11 · Sources: shard 1, shard 7, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 1, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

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
| smoke | 2026-12-31T11:06:26.096Z | 7.0 min |
| email | 2026-12-31T11:05:57.147Z | 0.3 min |
| webkit | 2026-12-31T11:08:59.477Z | 15.3 min |
| shard 1 | 2026-12-31T11:05:18.004Z | 10.3 min |
| shard 2 | 2026-12-31T11:06:10.994Z | 10.3 min |
| shard 3 | 2026-12-31T11:06:07.942Z | 10.5 min |
| shard 4 | 2026-12-31T11:09:11.304Z | 12.6 min |
| shard 5 | 2026-12-31T11:06:18.179Z | 9.9 min |
| shard 6 | 2026-12-31T11:06:18.775Z | 10.7 min |
| shard 7 | 2026-12-31T11:07:03.564Z | 14.1 min |
| shard 8 | 2026-12-31T11:06:29.415Z | 9.3 min |
| shard 9 | 2026-12-31T11:06:36.539Z | 11.8 min |
| shard 10 | 2026-12-31T11:06:21.529Z | 10.9 min |
| shard 11 | 2026-12-31T11:06:16.366Z | 10.7 min |
| shard 12 | 2026-12-31T11:05:37.777Z | 9.9 min |
| shard 13 | 2026-12-31T11:06:06.242Z | 11.2 min |
| shard 14 | 2026-12-31T11:06:11.941Z | 10.6 min |
| shard 15 | 2026-12-31T11:05:41.954Z | 9.7 min |
| shard 16 | 2026-12-31T11:06:24.146Z | 10.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-listings.spec.ts` | 82 | 10.7 min | webkit, shard 7 |
| `shell.spec.ts` | 234 | 10.2 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.1 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.0 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.9 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.4 min | shard 6 |
| `dialogs.spec.ts` | 36 | 7.1 min | webkit, shard 4 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 9 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 15 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 50 | 6.2 min | smoke, shard 5 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 10 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 14 |
| `admin-categories-console.spec.ts` | 36 | 5.2 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 11 |
| `my-listings-ad.spec.ts` | 38 | 5.1 min | shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 8 |
| `admin-translations-governance.spec.ts` | 36 | 5.0 min | smoke, shard 7 |
| `failure-crawl-public.spec.ts` | 38 | 5.0 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 3 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.8 min | smoke, shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 9 |
| `admin-attributes-import.spec.ts` | 44 | 4.7 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 38 | 4.6 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 6 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 2 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.7 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 9 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 6 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 15 |
| `exchange-rates.spec.ts` | 10 | 2.8 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 12 |
| `admin-guides.spec.ts` | 28 | 2.6 min | shard 16 |
| `search-rules.spec.ts` | 14 | 2.5 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 2 |
| `phone-frame.spec.ts` | 30 | 1.9 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 5 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 9 |
| `saved-searches.spec.ts` | 32 | 1.5 min | shard 3 |
| `user-guides.spec.ts` | 20 | 1.5 min | shard 7 |
| `search.spec.ts` | 44 | 1.3 min | webkit, shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 9 |
| `press.spec.ts` | 22 | 1.3 min | shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 11 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 15 |
| `post-wizard-market.spec.ts` | 4 | 1.1 min | shard 16 |
| `my-listings-doors.spec.ts` | 36 | 1.1 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 12 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 14 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 32 | 1.0 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.9 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 13 |
| `settings.spec.ts` | 16 | 0.8 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `find.spec.ts` | 32 | 0.7 min | shard 12 |
| `locations-tree.spec.ts` | 8 | 0.7 min | shard 2 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 15 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 11 |
| `permissions-move.spec.ts` | 8 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 11 |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 7 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 12 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.3 min | shard 9 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 16 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 16 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 10 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 1 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `shops.spec.ts` | 6 | 0.2 min | shard 3 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 2 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 16 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 11 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 16 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 81.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 59.9 s |
