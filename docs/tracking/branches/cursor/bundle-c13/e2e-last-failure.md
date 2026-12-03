# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47091367753 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47091367753
- Commit: `70c27d5ec6587e2b5238828a8c483342c95a49b5`
- Attempt: 2
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-64fd5fa68d57… (0 read)
- Repeat: 0 of 117 tests repeated — specs directly changed 0/1, importers of a changed helper 0/0; budget 912 s
- Measured lane spread (DEC-375 b): mean 506 s, largest 582 s (lane 2, +15 %); within the 25 % limit
- Written (UTC): 2026-12-03T11:32:59.558Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 13` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 13`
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
          - listitem [ref=e283]:
            - generic [ref=e284]: About
          - listitem [ref=e285]:
            - generic [ref=e286]: Contact
      - navigation "Help" [ref=e287]:
        - heading "Help" [level=2] [ref=e288]
        - list [ref=e289]:
          - listitem [ref=e290]:
            - generic [ref=e291]: Safety
      - navigation "Legal" [ref=e292]:
        - heading "Legal" [level=2] [ref=e293]
        - list [ref=e294]:
          - listitem [ref=e295]:
            - link "Terms" [ref=e296] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e297]:
            - link "Privacy" [ref=e298] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e300]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 9, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 10 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

134 page×project check(s): serious=17 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0 · FCR-50 mobile serious=1 critical=0 · FCR-50 desktop serious=1 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-51 desktop serious=1 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-65 mobile serious=1 critical=0 · FCR-65 desktop serious=1 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=2 critical=0 · FCR-22 desktop serious=2 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=2 critical=0 · FCR-3 desktop serious=2 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-11 mobile serious=2 critical=0 · FCR-11 desktop serious=2 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-03T11:03:01.354Z | 5.0 min |
| email | 2026-12-03T11:04:11.155Z | 0.3 min |
| webkit | 2026-12-03T11:02:53.072Z | 14.8 min |
| shard 1 | 2026-12-03T11:02:57.014Z | 8.7 min |
| shard 2 | 2026-12-03T11:05:04.657Z | 9.7 min |
| shard 3 | 2026-12-03T11:03:01.786Z | 9.3 min |
| shard 4 | 2026-12-03T11:02:06.196Z | 8.6 min |
| shard 5 | 2026-12-03T11:03:05.358Z | 8.9 min |
| shard 6 | 2026-12-03T11:02:42.336Z | 8.7 min |
| shard 7 | 2026-12-03T11:23:23.316Z | 8.6 min |
| shard 8 | 2026-12-03T11:03:40.894Z | 8.3 min |
| shard 9 | 2026-12-03T11:02:26.602Z | 7.0 min |
| shard 10 | 2026-12-03T11:03:19.816Z | 8.8 min |
| shard 11 | 2026-12-03T11:02:02.203Z | 8.6 min |
| shard 12 | 2026-12-03T11:02:18.142Z | 7.5 min |
| shard 13 | 2026-12-03T11:02:09.402Z | 7.9 min |
| shard 14 | 2026-12-03T11:02:27.192Z | 8.1 min |
| shard 15 | 2026-12-03T11:03:33.286Z | 8.7 min |
| shard 16 | 2026-12-03T11:02:23.543Z | 7.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.3 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 6 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 5 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 14 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 8 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 12 |
| `ad-page.spec.ts` | 104 | 5.5 min | webkit, shard 7 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.8 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.7 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 13 |
| `import-security.spec.ts` | 36 | 4.2 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 4.0 min | shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 14 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 8 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.9 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 3 |
| `failure-crawl-public.spec.ts` | 28 | 3.8 min | shard 10 |
| `admin-translations-governance.spec.ts` | 24 | 3.7 min | smoke, shard 4 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 3.3 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 11 |
| `posting-routes.spec.ts` | 80 | 3.2 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 1 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 13 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 9 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.5 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.4 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 7 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 3 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 15 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 9 |
| `press.spec.ts` | 22 | 1.4 min | shard 5 |
| `phone-frame.spec.ts` | 18 | 1.4 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 11 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 11 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 16 |
| `admin-services.spec.ts` | 12 | 0.9 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 10 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 8 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 15 |
| `settings.spec.ts` | 16 | 0.6 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 13 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 12 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 5 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 285.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 136.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 85.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 76.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.0 s |
