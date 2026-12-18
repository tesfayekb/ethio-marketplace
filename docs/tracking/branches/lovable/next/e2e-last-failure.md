# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50379165550 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50379165550
- Commit: `247ff0145d2efacdcda7ded50b02fb7f7be2c24e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f2575f771df2… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 568 s, largest 747 s (lane 13, +31 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-18T20:30:21.124Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 14` · admin-categories-console.spec.ts › C2 categories console › CT-8 every verb is reachable from the editor with no horizontal scroll — Error: expect(locator).toBeVisible() failed

## Flaky bodies (DEC-078)

### admin-categories-console.spec.ts › C2 categories console › CT-8 every verb is reachable from the editor with no horizontal scroll

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByRole('table')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByRole('table')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByRole('table')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 20000ms
  - waiting for getByRole('table')


  579 |     await page.setViewportSize({ width: 1440, height: 900 });
  580 |     await gotoReady(page, "/admin/categories");
> 581 |     await expect(page.getByRole("table")).toBeVisible({ timeout: 20000 });
      |                                           ^
  582 |     await expect(page.getByTestId("data-table-col-order")).toBeVisible();
  583 |     await expectNoHorizontalOverflow(page);
  584 |     const geometry = await page
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-categories-console.spec.ts:581:43
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e260]: Contact
      - navigation "Help" [ref=e261]:
        - heading "Help" [level=2] [ref=e262]
        - list [ref=e263]:
          - listitem [ref=e264]:
            - generic [ref=e265]: Safety
          - listitem [ref=e266]:
            - link "Why ads are refused" [ref=e267] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e268]:
        - heading "Legal" [level=2] [ref=e269]
        - list [ref=e270]:
          - listitem [ref=e271]:
            - link "Terms" [ref=e272] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e273]:
            - link "Privacy" [ref=e274] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e276]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 4 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 2, shard 4 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 16 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 2 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 2 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 2, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-18T20:15:46.969Z | 5.2 min |
| email | 2026-12-18T20:19:32.572Z | 0.3 min |
| webkit | 2026-12-18T20:16:27.900Z | 12.1 min |
| shard 1 | 2026-12-18T20:16:13.508Z | 10.8 min |
| shard 2 | 2026-12-18T20:15:57.531Z | 8.4 min |
| shard 3 | 2026-12-18T20:17:02.810Z | 10.0 min |
| shard 4 | 2026-12-18T20:16:49.332Z | 10.7 min |
| shard 5 | 2026-12-18T20:17:01.380Z | 10.8 min |
| shard 6 | 2026-12-18T20:18:57.386Z | 7.6 min |
| shard 7 | 2026-12-18T20:16:21.441Z | 8.1 min |
| shard 8 | 2026-12-18T20:16:18.797Z | 9.3 min |
| shard 9 | 2026-12-18T20:16:20.698Z | 8.7 min |
| shard 10 | 2026-12-18T20:18:17.940Z | 11.1 min |
| shard 11 | 2026-12-18T20:17:15.292Z | 9.2 min |
| shard 12 | 2026-12-18T20:16:25.218Z | 8.7 min |
| shard 13 | 2026-12-18T20:16:50.062Z | 12.4 min |
| shard 14 | 2026-12-18T20:16:33.185Z | 8.0 min |
| shard 15 | 2026-12-18T20:20:51.779Z | 8.1 min |
| shard 16 | 2026-12-18T20:16:42.144Z | 9.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.0 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.2 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.4 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.3 min | shard 2 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 5 |
| `admin-screening.spec.ts` | 64 | 7.3 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 7 |
| `ad-page.spec.ts` | 104 | 6.1 min | webkit, shard 13 |
| `admin-services.spec.ts` | 48 | 6.0 min | smoke, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 6.0 min | shard 10 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 10 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 2 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 4 |
| `failure-crawl-public.spec.ts` | 30 | 4.1 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 3 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 9 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 1 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 14 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.5 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 20 | 3.2 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.2 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 3.1 min | smoke, shard 9 |
| `admin-guides.spec.ts` | 24 | 3.0 min | shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 15 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 15 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.4 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 6 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 16 |
| `phone-frame.spec.ts` | 28 | 1.8 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 8 |
| `press.spec.ts` | 22 | 1.3 min | shard 8 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 10 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 16 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 2 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 0.9 min | smoke, shard 6 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 4 |
| `settings.spec.ts` | 16 | 0.8 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 10 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 5 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 3 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 9 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 13 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 12 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 1 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 14 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 290.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 126.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 88.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 86.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 63.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 62.7 s |
