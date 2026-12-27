# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52036910986 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52036910986
- Commit: `82901083188ade066fde3db2c356999748c4b8c9`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-68bfbe0cf2c4… (1 read: 52036274498 not green)
- Repeat: 17 of 17 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1148 s
- Measured lane spread (DEC-375 b): mean 608 s, largest 815 s (lane 3, +34 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-27T01:48:36.133Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 5` · my-listings-screening.spec.ts › MY LISTINGS — the seller's screening result, the appeal and the reasons page (stage 2, part C) › SSD-5 /why-refused for a visitor draws its title, the rules then the fixes, each answered code with its two lines and no severe code, at 360, 768 and 1280 in English and Amharic — Error: SSD-5 en 360: e2e_rule_fjjr1k

## Flaky bodies (DEC-078)

### my-listings-screening.spec.ts › MY LISTINGS — the seller's screening result, the appeal and the reasons page (stage 2, part C) › SSD-5 /why-refused for a visitor draws its title, the rules then the fixes, each answered code with its two lines and no severe code, at 360, 768 and 1280 in English and Amharic

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: SSD-5 en 360: e2e_rule_fjjr1k

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('why-refused-rules').getByTestId('why-refused-reason').filter({ hasText: 'This ad does not meet our posting rules.' })
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - SSD-5 en 360: e2e_rule_fjjr1k with timeout 10000ms
  - waiting for getByTestId('why-refused-rules').getByTestId('why-refused-reason').filter({ hasText: 'This ad does not meet our posting rules.' })
    14 × locator resolved to 0 elements
       - unexpected value "0"

--- further error 1 ---
Error: SSD-5 en 360: e2e_rule_fjjr1k

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('why-refused-rules').getByTestId('why-refused-reason').filter({ hasText: 'This ad does not meet our posting rules.' })
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - SSD-5 en 360: e2e_rule_fjjr1k with timeout 10000ms
  - waiting for getByTestId('why-refused-rules').getByTestId('why-refused-reason').filter({ hasText: 'This ad does not meet our posting rules.' })
    14 × locator resolved to 0 elements
       - unexpected value "0"


  245 |             .getByTestId("why-refused-reason")
  246 |             .filter({ hasText: catalog[reasonKey] });
> 247 |           await expect(drawn, `SSD-5 ${lang} ${width}: ${row.code}`).toHaveCount(alike);
      |                                                                      ^
```

Context: context file not found for `my-listings-screening-MY-LISTINGS-the-seller-s-screening-result-the-appeal-and-the-reasons-page-stage-2-part-C-SSD-5-why-refused-for-a-visitor-draws-its-title-the-rules-then-the-fixes-each-answered-code-with-its-two-lines-and-no-severe-code-at-360-768-and-1280-in-English-and-Amharic-mobile-360` — Playwright's name `my-listings-screening-MY-L-a489d-1280-in-English-and-Amharic-mobile-360`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

78 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 2, shard 15 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 13, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `screening-start screening job [account id] second refused transport` | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 2, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 13, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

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
| smoke | 2026-12-27T01:23:09.388Z | 5.8 min |
| email | 2026-12-27T01:22:59.798Z | 0.4 min |
| webkit | 2026-12-27T01:22:35.940Z | 10.7 min |
| shard 1 | 2026-12-27T01:22:37.212Z | 9.1 min |
| shard 2 | 2026-12-27T01:24:04.021Z | 10.5 min |
| shard 3 | 2026-12-27T01:23:23.913Z | 13.6 min |
| shard 4 | 2026-12-27T01:26:14.809Z | 11.6 min |
| shard 5 | 2026-12-27T01:22:29.572Z | 8.9 min |
| shard 6 | 2026-12-27T01:22:33.746Z | 8.4 min |
| shard 7 | 2026-12-27T01:27:29.384Z | 10.9 min |
| shard 8 | 2026-12-27T01:22:49.584Z | 9.7 min |
| shard 9 | 2026-12-27T01:22:21.213Z | 8.1 min |
| shard 10 | 2026-12-27T01:23:04.297Z | 8.8 min |
| shard 11 | 2026-12-27T01:22:26.972Z | 9.5 min |
| shard 12 | 2026-12-27T01:23:37.939Z | 12.2 min |
| shard 13 | 2026-12-27T01:22:57.927Z | 9.6 min |
| shard 14 | 2026-12-27T01:26:08.337Z | 10.8 min |
| shard 15 | 2026-12-27T01:23:59.309Z | 10.8 min |
| shard 16 | 2026-12-27T01:22:11.960Z | 9.8 min |
| repeat | 2026-12-27T01:26:25.156Z | 5.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 24 | 10.3 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.6 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 1 |
| `import-security.spec.ts` | 36 | 8.6 min | shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 7 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 5 |
| `admin-roles.spec.ts` | 32 | 6.5 min | shard 8 |
| `admin-screening.spec.ts` | 64 | 6.4 min | webkit, shard 14 |
| `search.spec.ts` | 238 | 6.1 min | shard 8, repeat |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 10 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 6 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 7 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 5.4 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.4 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 11 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 5.0 min | webkit, shard 3 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 4.9 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 10 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 13 |
| `failure-crawl-public.spec.ts` | 34 | 4.7 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.7 min | shard 3 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 14 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 4 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 7 |
| `posting-routes.spec.ts` | 80 | 4.0 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 16 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 12 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.1 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 22 | 2.8 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 22 | 2.7 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 1 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 13 |
| `admin-guides.spec.ts` | 26 | 2.4 min | shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 11 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 12 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 7 |
| `exchange-rates.spec.ts` | 8 | 1.9 min | shard 14 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 10 |
| `find-bar.spec.ts` | 14 | 1.7 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 7 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 1.4 min | shard 15 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `press.spec.ts` | 22 | 1.1 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 10 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 5 |
| `settings.spec.ts` | 16 | 0.9 min | shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 4 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 4 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 16 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 3 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `find.spec.ts` | 24 | 0.6 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 13 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 8 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 11 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 10 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `shops-deny.spec.ts` | 8 | 0.4 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 14 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 2 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 15 |
| `search-rules.spec.ts` | 4 | 0.3 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `messages-seller-tools.spec.ts` | 24 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 1 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 5 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `admin-ai-providers.spec.ts` | 10 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 15 |
| `shops.spec.ts` | 6 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 6 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 115.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 94.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 82.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 80.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 77.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 63.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 62.9 s |
