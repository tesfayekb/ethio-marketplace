# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47235259839 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47235259839
- Commit: `2ab2bb3e0fef975521a26813e71738cc86775f4b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e8faa1bf21f4… (0 read)
- Repeat: 65 of 112 tests repeated — specs directly changed 3/6, importers of a changed helper 0/0; budget 905 s
- Measured lane spread (DEC-375 b): mean 488 s, largest 564 s (lane 7, +16 %); within the 25 % limit
- Written (UTC): 2026-12-04T00:52:26.884Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 9` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again
- FLAKY (passed on retry) · `desktop-1280` · source `shard 9` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 9`
- Project: `mobile-360`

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
          - listitem [ref=e219]:
            - generic [ref=e220]: About
          - listitem [ref=e221]:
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
    - paragraph [ref=e236]: © 2026 ethio.com — All rights reserved.
```
```

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 9`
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

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 12, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 12 |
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

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

134 page×project check(s): serious=13 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-50 mobile serious=1 critical=0 · FCR-50 desktop serious=1 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=1 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=2 critical=0 · FCR-3 desktop serious=2 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-65 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-65 desktop serious=0 critical=0 · FCR-11 mobile serious=1 critical=0 · FCR-11 desktop serious=1 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=2 critical=0 · FCR-22 desktop serious=2 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-04T00:26:17.529Z | 5.5 min |
| email | 2026-12-04T00:26:00.818Z | 0.4 min |
| webkit | 2026-12-04T00:28:39.268Z | 13.0 min |
| shard 1 | 2026-12-04T00:26:25.111Z | 8.4 min |
| shard 2 | 2026-12-04T00:32:39.320Z | 8.5 min |
| shard 3 | 2026-12-04T00:25:50.516Z | 8.0 min |
| shard 4 | 2026-12-04T00:25:52.544Z | 9.2 min |
| shard 5 | 2026-12-04T00:26:01.677Z | 7.3 min |
| shard 6 | 2026-12-04T00:26:25.152Z | 7.8 min |
| shard 7 | 2026-12-04T00:29:56.612Z | 9.4 min |
| shard 8 | 2026-12-04T00:25:27.183Z | 7.0 min |
| shard 9 | 2026-12-04T00:30:02.255Z | 7.6 min |
| shard 10 | 2026-12-04T00:26:45.899Z | 7.4 min |
| shard 11 | 2026-12-04T00:26:58.332Z | 8.6 min |
| shard 12 | 2026-12-04T00:25:54.235Z | 9.2 min |
| shard 13 | 2026-12-04T00:34:33.677Z | 7.6 min |
| shard 14 | 2026-12-04T00:25:59.166Z | 7.6 min |
| shard 15 | 2026-12-04T00:28:05.138Z | 8.0 min |
| shard 16 | 2026-12-04T00:25:57.229Z | 8.7 min |
| repeat | 2026-12-04T00:30:34.137Z | 14.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 13.3 min | webkit, shard 16, repeat |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 54 | 8.1 min | shard 13, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 6 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 9 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 8 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 5.4 min | webkit, shard 7 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 5.3 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 15 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.9 min | shard 10 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.3 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 11 |
| `admin-translations-governance.spec.ts` | 24 | 4.0 min | smoke, shard 2 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.9 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 5 |
| `failure-crawl-public.spec.ts` | 28 | 3.4 min | shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 14 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 15 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 15 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 16 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 8 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 8 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 6 |
| `admin-guides.spec.ts` | 14 | 1.7 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 7 |
| `ad-page-doors.spec.ts` | 90 | 1.3 min | shard 2, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 3 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 15 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 10 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 11 |
| `press.spec.ts` | 22 | 1.0 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 10 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 2 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 7 |
| `settings.spec.ts` | 16 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 5 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 9 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 16 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 14 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.2 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 10 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 9 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 277.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.6 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 58.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 57.3 s |
