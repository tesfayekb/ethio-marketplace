# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47893386564
- Commit: `0becb25537155bac908480ed421a4e131f5ac8f2`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-abc91ff1e40b… (0 read)
- Repeat: 41 of 101 tests repeated — specs directly changed 2/2, importers of a changed helper 4/10; budget 957 s; the time cap left 2 test runs
- Measured lane spread (DEC-375 b): mean 507 s, largest 640 s (lane 3, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-07T19:06:36.730Z
- Passed: 3021 · Skipped: 456 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): repeat (2)

## Gating failures

### shell.spec.ts › app shell › FT-1 the footer brand and three link columns fit every width

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 130
Received:    148
--- further error 1 ---
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 130
Received:    148

  623 |       const footer = await page.locator("footer").boundingBox();
  624 |       if (!footer) throw new Error("FT-1: missing footer");
> 625 |       if (viewport.width === 360) expect(footer.height).toBeLessThanOrEqual(130);
      |                                                         ^
  626 |     }
  627 |     // Bundle 22 turn 5 — the © line's text is centred at every width (the operator 2026-10-19).
  628 |     const copyrightCentre = await page.getByTestId("footer-copyright").evaluate((el) => {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:625:57
```

Context:

```text
            - generic [ref=e222]: Contact
      - navigation "Help" [ref=e223]:
        - heading "Help" [level=2] [ref=e224]
        - list [ref=e225]:
          - listitem [ref=e226]:
            - generic [ref=e227]: Safety
      - navigation "Legal" [ref=e228]:
        - heading "Legal" [level=2] [ref=e229]
        - list [ref=e230]:
          - listitem [ref=e231]:
            - link "Terms" [ref=e232] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e233]:
            - link "Privacy" [ref=e234] [cursor=pointer]:
              - /url: /privacy
          - listitem [ref=e235]:
            - link "Why ads are refused" [ref=e236] [cursor=pointer]:
              - /url: /why-refused
    - paragraph [ref=e238]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `webkit-1280` · source `webkit` · mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor

- Source: `webkit`
- Project: `webkit-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://127.0.0.1:4173/settings", waiting until "load"


   at helpers/ui.ts:310

  308 |
  309 | export async function gotoReady(page: Page, path: string) {
> 310 |   await page.goto(path);
      |              ^
  311 |   await assertSsrHealthy(page);
  312 |   await waitForHydration(page);
  313 |   await assertNoStringifiedLeak(page, `gotoReady(${path})`);
    at gotoReady (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:310:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:95:13
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: [client-error] the impersonation banner failed to load: Importing a module script failed.
[client-error] console.error: [client-error] app worker failed to load: Importing a module script failed.
[client-error] request failed: POST /rest/v1/rpc/user_set_preferred_language (Load request cancelled)
[client-error] request failed: GET /assets/impersonation-banner-CT9qYiXh.js (Load request cancelled)
[client-error] request failed: GET /assets/impersonation-end-refusals-BJOCUPm2.js (Load request cancelled)
[client-error] request failed: GET /assets/impersonation-service-BPzVdWi1.js (Load request cancelled)
[client-error] request failed: GET /assets/useMutation-ZOZnE0Ys.js (Load request cancelled)
[client-error] request failed: GET /assets/reader-failure-CWFFhDwF.js (Load request cancelled)
[client-error] request failed: GET /assets/use-impersonation-BcLQLBX9.js (Load request cancelled)
```

Context:

```text
              - generic [ref=e321]: Contact
        - navigation "Help" [ref=e322]:
          - heading "Help" [level=2] [ref=e323]
          - list [ref=e324]:
            - listitem [ref=e325]:
              - generic [ref=e326]: Safety
        - navigation "Legal" [ref=e327]:
          - heading "Legal" [level=2] [ref=e328]
          - list [ref=e329]:
            - listitem [ref=e330]:
              - link "Terms" [ref=e331]:
                - /url: /terms
            - listitem [ref=e332]:
              - link "Privacy" [ref=e333]:
                - /url: /privacy
            - listitem [ref=e334]:
              - link "Why ads are refused" [ref=e335]:
                - /url: /why-refused
      - paragraph [ref=e337]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 48s for the test suite to run
(no place given)
```

```text
Timed out waiting 48s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 2 |
| `categories badHeader` (quiet) | 4 | shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 12 |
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
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 178 of 178

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-07T18:44:06.398Z | 5.4 min |
| email | 2026-12-07T18:44:03.189Z | 0.4 min |
| webkit | 2026-12-07T18:54:08.175Z | 11.0 min |
| shard 1 | 2026-12-07T18:48:18.648Z | 8.5 min |
| shard 2 | 2026-12-07T18:44:08.927Z | 9.1 min |
| shard 3 | 2026-12-07T18:45:03.417Z | 10.7 min |
| shard 4 | 2026-12-07T18:44:03.468Z | 8.7 min |
| shard 5 | 2026-12-07T18:44:18.288Z | 8.2 min |
| shard 6 | 2026-12-07T18:44:35.805Z | 8.5 min |
| shard 7 | 2026-12-07T18:45:58.219Z | 7.6 min |
| shard 8 | 2026-12-07T18:44:43.731Z | 9.1 min |
| shard 9 | 2026-12-07T18:45:06.182Z | 8.6 min |
| shard 10 | 2026-12-07T18:52:21.000Z | 8.7 min |
| shard 11 | 2026-12-07T18:44:14.807Z | 8.0 min |
| shard 12 | 2026-12-07T18:48:09.840Z | 7.3 min |
| shard 13 | 2026-12-07T18:47:30.676Z | 7.3 min |
| shard 14 | 2026-12-07T18:44:18.159Z | 7.8 min |
| shard 15 | 2026-12-07T18:44:11.984Z | 9.1 min |
| shard 16 | 2026-12-07T18:44:09.942Z | 8.1 min |
| repeat | 2026-12-07T18:45:14.452Z | 17.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 102 | 12.8 min | smoke, shard 3, repeat |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 3 |
| `failure-crawl-admin-system.spec.ts` | 22 | 8.6 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 6 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 9 |
| `failure-crawl-member-account.spec.ts` | 48 | 6.4 min | shard 1, repeat |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 15 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 14 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 7 |
| `failure-crawl-public.spec.ts` | 34 | 5.1 min | shard 2, repeat |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 10 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.6 min | shard 3, repeat |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 4.3 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 2 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 1 |
| `admin-monetisation.spec.ts` | 34 | 3.1 min | smoke, shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 6 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 13 |
| `house-style.spec.ts` | 54 | 2.7 min | shard 6, repeat |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 8 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 14 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 3 |
| `admin-guides.spec.ts` | 14 | 1.8 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 13 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 10 | 1.8 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 3 |
| `phone-frame.spec.ts` | 18 | 1.5 min | shard 8 |
| `my-listings-screening.spec.ts` | 30 | 1.4 min | shard 6, repeat |
| `press.spec.ts` | 22 | 1.3 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 7 |
| `screening-pipeline.spec.ts` | 44 | 0.9 min | smoke, shard 2 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 10 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 9 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.9 min | shard 8 |
| `settings.spec.ts` | 16 | 0.8 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 14 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 3 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `layout.spec.ts` | 18 | 0.4 min | webkit, shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.2 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `screening-judge.spec.ts` | 10 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 81.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `mfa-stepup.spec.ts` › MF-1 enroll: QR + secret shown, a generated code activates the factor | webkit-1280 | 65.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 1, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 47893386564-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47893386564-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47893386564-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47893386564-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 63 user(s) owned by process 47893386564-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47893386564-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 3, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47893386564-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47893386564-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47893386564-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 47893386564-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 47893386564-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 2, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47893386564-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47893386564-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47893386564-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47893386564-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47893386564-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47893386564-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 4, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 47893386564-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47893386564-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 47893386564-local-repeat
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).
