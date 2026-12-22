# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51176005555 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51176005555
- Commit: `2c553264490603fd3776405e47d1625716b00386`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-096f58773d80… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 593 s, largest 773 s (lane 12, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-22T21:56:53.843Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 16` · post-wizard-specs.spec.ts › POSTING WIZARD › PW-19 the seller's own phrase survives into the suggestion — Error: expect(locator).toBeVisible() failed

## Flaky bodies (DEC-078)

### post-wizard-specs.spec.ts › POSTING WIZARD › PW-19 the seller's own phrase survives into the suggestion

- Source: `shard 16`
- Project: `mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('post-assist-done')
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for getByTestId('post-assist-done')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('post-assist-done')
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for getByTestId('post-assist-done')


  1281 |     await page.getByTestId("post-description").fill(`${phrase} steel door`);
  1282 |     await page.getByTestId("post-assist").click();
> 1283 |     await expect(page.getByTestId("post-assist-done")).toBeVisible({ timeout: 30_000 });
       |                                                        ^
  1284 |     await expect(
  1285 |       page.locator(
  1286 |         '[data-testid="post-assist-suggestion"][data-index="0"] [data-testid="post-assist-suggestion-description"]',
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-specs.spec.ts:1283:56
```

Context: context file not found for `post-wizard-specs-POSTING-WIZARD-PW-19-the-seller-s-own-phrase-survives-into-the-suggestion-mobile-360` — Playwright's name `post-wizard-specs-POSTING--4f5a5-urvives-into-the-suggestion-mobile-360`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 10, shard 12, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 12 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 4, shard 14 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 4 |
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
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `ai writing_helper unusable answer: shape` | 1 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 10, shard 12, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AU-13 the users list on the agreed blocks: heading, toolbar, pills, Columns, pag ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 4, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AU-13 the users list on the agreed blocks: heading, toolbar, pills, Columns, pag ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### ai writing_helper unusable answer: shape

- Count: 1 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PW-38 a place search moves the pin and fills the street line ×1 · PW-39 an approximate pin is stored as approx and drawn as an area, never a point ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/listings/assist ai writing_helper unusable answer: shape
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
| smoke | 2026-12-22T21:40:15.536Z | 5.7 min |
| email | 2026-12-22T21:43:33.451Z | 0.3 min |
| webkit | 2026-12-22T21:40:33.319Z | 10.6 min |
| shard 1 | 2026-12-22T21:39:47.028Z | 10.0 min |
| shard 2 | 2026-12-22T21:40:46.594Z | 9.1 min |
| shard 3 | 2026-12-22T21:40:15.380Z | 9.0 min |
| shard 4 | 2026-12-22T21:40:52.617Z | 10.2 min |
| shard 5 | 2026-12-22T21:39:55.565Z | 8.3 min |
| shard 6 | 2026-12-22T21:43:15.818Z | 10.6 min |
| shard 7 | 2026-12-22T21:40:55.010Z | 10.0 min |
| shard 8 | 2026-12-22T21:40:56.767Z | 7.5 min |
| shard 9 | 2026-12-22T21:41:06.122Z | 10.1 min |
| shard 10 | 2026-12-22T21:42:40.867Z | 8.8 min |
| shard 11 | 2026-12-22T21:40:49.206Z | 10.4 min |
| shard 12 | 2026-12-22T21:42:58.818Z | 12.9 min |
| shard 13 | 2026-12-22T21:40:35.375Z | 10.1 min |
| shard 14 | 2026-12-22T21:40:08.182Z | 8.3 min |
| shard 15 | 2026-12-22T21:40:10.554Z | 10.7 min |
| shard 16 | 2026-12-22T21:40:49.241Z | 12.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.5 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.8 min | shard 2 |
| `import-security.spec.ts` | 36 | 8.8 min | shard 12 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 3 |
| `admin-services.spec.ts` | 48 | 7.2 min | smoke, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 7.1 min | shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 6 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.6 min | shard 12 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 15 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 5 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 10 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.9 min | webkit, shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.9 min | shard 16 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 2 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.5 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 8 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 11 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 11 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 14 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 5 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 10 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 9 |
| `choice-lists.spec.ts` | 96 | 3.8 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 3 |
| `admin-guides.spec.ts` | 24 | 2.8 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 20 | 2.7 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 2.7 min | shard 12 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.7 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 4 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 7 |
| `phone-frame.spec.ts` | 28 | 1.5 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 15 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 13 |
| `press.spec.ts` | 22 | 1.1 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 6 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 14 |
| `settings.spec.ts` | 16 | 0.9 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 1 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 1 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 12 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 16 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 6 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 14 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 5 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 1 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 8 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 12 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `messages-seller-tools.spec.ts` | 18 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 128.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 89.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 82.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 68.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.5 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.4 s |
