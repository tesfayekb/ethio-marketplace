# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51118100539 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51118100539
- Commit: `6daf7159a3d556457d6cc37a4e9f58e8eda6e559`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-22fd70fe7079… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 587 s, largest 730 s (lane 1, +24 %); within the 25 % limit
- Written (UTC): 2026-12-22T17:23:41.881Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 13` · admin-categories-console.spec.ts › C2 categories console › CT-8 every verb is reachable from the editor with no horizontal scroll — Error: expect(locator).toBeVisible() failed

## Flaky bodies (DEC-078)

### admin-categories-console.spec.ts › C2 categories console › CT-8 every verb is reachable from the editor with no horizontal scroll

- Source: `shard 13`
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
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e261]: Contact
      - navigation "Help" [ref=e262]:
        - heading "Help" [level=2] [ref=e263]
        - list [ref=e264]:
          - listitem [ref=e265]:
            - generic [ref=e266]: Safety
          - listitem [ref=e267]:
            - link "Why ads are refused" [ref=e268] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e269]:
        - heading "Legal" [level=2] [ref=e270]
        - list [ref=e271]:
          - listitem [ref=e272]:
            - link "Terms" [ref=e273] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e274]:
            - link "Privacy" [ref=e275] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e277]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 12, shard 13 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 10, shard 13, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 8 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 8 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 10 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 12, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · L9 cardUntil=lg keeps cards at 768 until lg ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 10, shard 13, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · AL-31 Reports: the open count on the row and the reasons on the listing's page f ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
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
| smoke | 2026-12-22T17:10:46.271Z | 6.8 min |
| email | 2026-12-22T17:09:38.370Z | 0.3 min |
| webkit | 2026-12-22T17:11:28.733Z | 10.9 min |
| shard 1 | 2026-12-22T17:10:31.638Z | 12.2 min |
| shard 2 | 2026-12-22T17:10:06.525Z | 9.1 min |
| shard 3 | 2026-12-22T17:10:03.325Z | 9.3 min |
| shard 4 | 2026-12-22T17:11:35.734Z | 9.5 min |
| shard 5 | 2026-12-22T17:11:46.855Z | 8.5 min |
| shard 6 | 2026-12-22T17:11:01.848Z | 11.7 min |
| shard 7 | 2026-12-22T17:10:03.387Z | 8.8 min |
| shard 8 | 2026-12-22T17:12:05.038Z | 10.1 min |
| shard 9 | 2026-12-22T17:09:54.649Z | 8.2 min |
| shard 10 | 2026-12-22T17:10:12.298Z | 8.7 min |
| shard 11 | 2026-12-22T17:10:31.260Z | 10.8 min |
| shard 12 | 2026-12-22T17:10:52.916Z | 9.9 min |
| shard 13 | 2026-12-22T17:10:56.434Z | 11.1 min |
| shard 14 | 2026-12-22T17:09:33.993Z | 8.3 min |
| shard 15 | 2026-12-22T17:10:48.895Z | 11.2 min |
| shard 16 | 2026-12-22T17:09:45.336Z | 9.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.1 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.7 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.2 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 11 |
| `import-security.spec.ts` | 36 | 7.0 min | shard 8 |
| `admin-categories-console.spec.ts` | 34 | 6.9 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 15 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 14 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 12 |
| `photo-pipeline.spec.ts` | 74 | 6.0 min | webkit, shard 15 |
| `post-wizard-place.spec.ts` | 40 | 6.0 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 10 |
| `admin-services.spec.ts` | 48 | 5.8 min | smoke, shard 9 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.2 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 8 |
| `ad-page.spec.ts` | 104 | 4.3 min | webkit, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 4.2 min | webkit, shard 1 |
| `posting-routes.spec.ts` | 80 | 4.1 min | shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 4.1 min | smoke, shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 4 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.5 min | shard 6 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 15 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 2.4 min | shard 1 |
| `one-line-slots-admin.spec.ts` | 20 | 2.2 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 3 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 3 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 11 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 5 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 12 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 4 |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 11 |
| `press.spec.ts` | 22 | 1.1 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 14 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 12 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 14 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 13 |
| `settings.spec.ts` | 16 | 0.7 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 15 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 10 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 7 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 16 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 11 |
| `messages-deny.spec.ts` | 22 | 0.4 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 11 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 9 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 12 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 6 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 13 |
| `messages-seller-tools.spec.ts` | 18 | 0.3 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 7 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.8 s |
| `admin-categories-console.spec.ts` › CT-8 every verb is reachable from the editor with no horizontal scroll | desktop-1280 | 70.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.8 s |
