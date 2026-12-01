# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46562595790 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46562595790
- Commit: `dcfa743aafe864df53995f66e3df48f94842c9b5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-43081cc28cc4… (0 read)
- Repeat: 94 of 1544 tests repeated — specs directly changed 5/6, importers of a changed helper 7/125; budget 924 s; the time cap left 101 test runs
- Measured lane spread (DEC-375 b): mean 487 s, largest 633 s (lane 10, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T03:01:24.939Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): repeat (2)

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 2` · one-line-slots-admin.spec.ts › OLS-7 the second admin tables stay one line — Error: the switcher lists the public languages
- FLAKY (passed on retry) · `desktop-1280` · source `shard 15` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### one-line-slots-admin.spec.ts › OLS-7 the second admin tables stay one line

- Source: `shard 2`
- Project: `mobile-360`

```text
Error: the switcher lists the public languages

expect(received).toContain(expected) // indexOf

Expected value: "en"
Received array: []
--- further error 1 ---
Error: the switcher lists the public languages

expect(received).toContain(expected) // indexOf

Expected value: "en"
Received array: []

  38 |   await page.keyboard.press("Escape");
  39 |   await expect(page.getByRole("menu")).toHaveCount(0);
> 40 |   expect(languages, "the switcher lists the public languages").toContain("en");
     |                                                                ^
  41 |   return languages;
  42 | }
  43 |
    at publicLanguages (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/one-line-slots-admin.spec.ts:40:64)
    at walk (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/one-line-slots-admin.spec.ts:63:45)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/one-line-slots-admin.spec.ts:81:3
```

Context:

```text
            - heading [level=2]: Legal
            - list:
              - listitem:
                - link:
                  - /url: /terms
                  - text: Terms
              - listitem:
                - link:
                  - /url: /privacy
                  - text: Privacy
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - menu "Language" [active] [ref=e1]:
    - group [ref=e2]:
      - menuitemradio "English" [checked] [ref=e3]:
        - img [ref=e6]
        - generic [ref=e9]: English
      - menuitemradio "አማርኛ" [ref=e10]:
        - generic [ref=e13]: አማርኛ
```
```

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 15`
- Project: `desktop-1280`

```text
Error: the worker is registered before the page is read again

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0
--- further error 1 ---
Error: the worker is registered before the page is read again

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0

  168 |         await registrationCount(page),
  169 |         "the worker is registered before the page is read again",
> 170 |       ).toBe(1);
      |         ^
  171 |
  172 |       // The page read again downloads the registrar when the browser is idle; the E2E build's
  173 |       // registrar refuses and removes every registration of /sw.js (INC-1415).
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/app-worker.spec.ts:170:9
```

Context:

```text
          - listitem [ref=e273]:
            - generic [ref=e274]: About
          - listitem [ref=e275]:
            - generic [ref=e276]: Contact
      - navigation "Help" [ref=e277]:
        - heading "Help" [level=2] [ref=e278]
        - list [ref=e279]:
          - listitem [ref=e280]:
            - generic [ref=e281]: Safety
      - navigation "Legal" [ref=e282]:
        - heading "Legal" [level=2] [ref=e283]
        - list [ref=e284]:
          - listitem [ref=e285]:
            - link "Terms" [ref=e286] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e287]:
            - link "Privacy" [ref=e288] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e290]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1044s for the test suite to run
(no place given)
```

```text
Timed out waiting 1044s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 13, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 14 |
| `categories file too large` (quiet) | 2 | shard 13 |
| `categories nulByte` (quiet) | 2 | shard 13 |
| `categories unknownColumn` (quiet) | 2 | shard 13 |
| `countries badHeader` (quiet) | 2 | shard 13 |
| `countries nulByte` (quiet) | 2 | shard 13 |
| `countries tooManyRows` (quiet) | 2 | shard 13 |
| `countries unknownColumn` (quiet) | 2 | shard 13 |
| `countries wrongFile` (quiet) | 2 | shard 13 |
| `definitions nulByte` (quiet) | 2 | shard 13 |
| `definitions tooManyRows` (quiet) | 2 | shard 13 |
| `definitions unknownColumn` (quiet) | 2 | shard 13 |
| `links unknownColumn` (quiet) | 2 | shard 13 |
| `locations badHeader` (quiet) | 2 | shard 13 |
| `locations file too large` (quiet) | 2 | shard 13 |
| `locations nulByte` (quiet) | 2 | shard 13 |
| `locations unknownColumn` (quiet) | 2 | shard 13 |
| `locations wrongFile` (quiet) | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T02:42:39.686Z | 5.1 min |
| email | 2026-12-01T02:42:13.897Z | 0.3 min |
| webkit | 2026-12-01T02:42:42.139Z | 14.5 min |
| shard 1 | 2026-12-01T02:43:25.583Z | 3.2 min |
| shard 2 | 2026-12-01T02:42:36.435Z | 9.1 min |
| shard 3 | 2026-12-01T02:42:45.756Z | 8.4 min |
| shard 4 | 2026-12-01T02:42:18.319Z | 9.1 min |
| shard 5 | 2026-12-01T02:42:32.901Z | 9.0 min |
| shard 6 | 2026-12-01T02:45:42.657Z | 8.8 min |
| shard 7 | 2026-12-01T02:42:09.076Z | 8.9 min |
| shard 8 | 2026-12-01T02:41:53.692Z | 7.7 min |
| shard 9 | 2026-12-01T02:41:55.944Z | 7.4 min |
| shard 10 | 2026-12-01T02:44:57.188Z | 10.6 min |
| shard 11 | 2026-12-01T02:42:16.759Z | 7.9 min |
| shard 12 | 2026-12-01T02:43:05.029Z | 7.2 min |
| shard 13 | 2026-12-01T02:42:27.394Z | 8.9 min |
| shard 14 | 2026-12-01T02:42:26.569Z | 7.6 min |
| shard 15 | 2026-12-01T02:44:33.799Z | 8.1 min |
| shard 16 | 2026-12-01T02:42:29.064Z | 8.1 min |
| repeat | 2026-12-01T02:42:59.189Z | 17.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-legal.spec.ts` | 18 | 11.1 min | shard 6, repeat |
| `shell.spec.ts` | 234 | 9.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 5 |
| `failure-crawl-admin-system.spec.ts` | 30 | 7.6 min | shard 7, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 4 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 10 |
| `choice-lists.spec.ts` | 288 | 6.1 min | shard 11, repeat |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 9 |
| `admin-translations-console.spec.ts` | 48 | 5.9 min | smoke, shard 6 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 12 |
| `import-security.spec.ts` | 36 | 5.8 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 16 |
| `admin-roles.spec.ts` | 30 | 5.5 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 11 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 8 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 15 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.2 min | webkit, shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 15 |
| `admin-translations-governance.spec.ts` | 24 | 4.1 min | smoke, shard 6 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 5 |
| `admin-guides.spec.ts` | 42 | 3.6 min | shard 10, repeat |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 3.1 min | smoke, shard 12 |
| `failure-crawl-public.spec.ts` | 28 | 3.1 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 14 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 13 |
| `legal-certify.spec.ts` | 48 | 2.7 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 16 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 4 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 1.5 min | shard 1 |
| `press.spec.ts` | 22 | 1.3 min | shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 16 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 5 |
| `ad-page-doors.spec.ts` | 90 | 1.1 min | shard 5, repeat |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 12 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 3 |
| `app-worker.spec.ts` | 48 | 0.8 min | webkit, shard 15, repeat |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 2 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `sage-shell.spec.ts` | 80 | 0.6 min | shard 11 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `settings.spec.ts` | 16 | 0.6 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 9 |
| `admin-errors.spec.ts` | 12 | 0.5 min | shard 12, repeat |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `account-saved.spec.ts` | 12 | 0.4 min | shard 1, repeat |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 12 |
| `admin-ai-calls.spec.ts` | 6 | 0.3 min | shard 10, repeat |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 9 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 5, repeat |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `ad-page-layout.spec.ts` | 6 | 0.1 min | shard 13, repeat |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 16, repeat |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 290.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 83.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 67.5 s |
