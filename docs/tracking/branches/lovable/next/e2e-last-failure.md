# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47009892199 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47009892199
- Commit: `305f50abbedc44fc8bb49826ca46e87b7f1afe75`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3936b1a30563… (0 read)
- Repeat: 20 of 20 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 902 s
- Measured lane spread (DEC-375 b): mean 504 s, largest 714 s (lane 12, +42 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-03T01:45:19.536Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 9` · failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-35 /legal/accept as member: loads clean and says every failed read — Error: /legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)
- FLAKY (passed on retry) · `mobile-360` · source `shard 12` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-35 /legal/accept as member: loads clean and says every failed read

- Source: `shard 9`
- Project: `mobile-360`

```text
Error: /legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
  45 |     },
  46 |   };
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [feed] first page failed ReaderError: network at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-CzJhglIi.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-JFLGcGEn.js:2550:49) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-BMWfDozb.js:79:54)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/feed ({"error":"upstream unavailable"})
[client-error] console.error: [feed] first page failed ReaderError: upstream unavailable at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-CzJhglIi.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-JFLGcGEn.js:2556:14) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-BMWfDozb.js:79:54)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [feed] first page failed Error: malformed feed page at readPage (http://127.0.0.1:4173/assets/feed-fallback-BMWfDozb.js:81:27)
[client-error] request failed: GET /assets/dist-LFmpXPYT.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/negotiable-badge-B_qY7Dh5.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-Cy4j6QBH.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/page-card-BXsA6tpE.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/invite-card-DL-yKPtB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/address-DtqWMM8r.js (net::ERR_ABORTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /api/media/photo-links (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /api/media/photo-links (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /api/media/photo-links (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
          - listitem [ref=e240]:
            - generic [ref=e241]: About
          - listitem [ref=e242]:
            - generic [ref=e243]: Contact
      - navigation "Help" [ref=e244]:
        - heading "Help" [level=2] [ref=e245]
        - list [ref=e246]:
          - listitem [ref=e247]:
            - generic [ref=e248]: Safety
      - navigation "Legal" [ref=e249]:
        - heading "Legal" [level=2] [ref=e250]
        - list [ref=e251]:
          - listitem [ref=e252]:
            - link "Terms" [ref=e253] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e254]:
            - link "Privacy" [ref=e255] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e257]: © 2026 ethio.com — All rights reserved.
```
```

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 12`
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

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 8, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 12 |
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

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-03T01:25:21.807Z | 5.4 min |
| email | 2026-12-03T01:31:42.648Z | 0.4 min |
| webkit | 2026-12-03T01:24:26.434Z | 11.1 min |
| shard 1 | 2026-12-03T01:26:35.552Z | 8.0 min |
| shard 2 | 2026-12-03T01:27:10.930Z | 9.0 min |
| shard 3 | 2026-12-03T01:26:26.761Z | 8.0 min |
| shard 4 | 2026-12-03T01:26:44.733Z | 7.8 min |
| shard 5 | 2026-12-03T01:26:10.935Z | 8.8 min |
| shard 6 | 2026-12-03T01:27:25.545Z | 8.3 min |
| shard 7 | 2026-12-03T01:27:59.989Z | 7.7 min |
| shard 8 | 2026-12-03T01:24:12.001Z | 7.8 min |
| shard 9 | 2026-12-03T01:25:07.742Z | 8.2 min |
| shard 10 | 2026-12-03T01:25:13.998Z | 10.4 min |
| shard 11 | 2026-12-03T01:27:37.496Z | 7.1 min |
| shard 12 | 2026-12-03T01:32:16.002Z | 11.9 min |
| shard 13 | 2026-12-03T01:34:28.204Z | 7.9 min |
| shard 14 | 2026-12-03T01:24:21.971Z | 6.9 min |
| shard 15 | 2026-12-03T01:25:08.442Z | 8.9 min |
| shard 16 | 2026-12-03T01:25:03.814Z | 7.7 min |
| repeat | 2026-12-03T01:24:43.802Z | 12.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `post-wizard-place.spec.ts` | 160 | 17.7 min | shard 15, repeat |
| `shell.spec.ts` | 234 | 9.2 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 10 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.2 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 2 |
| `admin-locations.spec.ts` | 46 | 6.5 min | shard 12 |
| `import-security.spec.ts` | 36 | 6.2 min | shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 8 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 7 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 4.9 min | shard 10 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 13 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 13 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.2 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `admin-translations-governance.spec.ts` | 24 | 4.0 min | smoke, shard 4 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 1 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 11 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.8 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 5 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.3 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.3 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 2.2 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 7 |
| `admin-guides.spec.ts` | 14 | 1.8 min | shard 15 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 6 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 10 |
| `press.spec.ts` | 22 | 1.5 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 16 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 3 |
| `user-guides.spec.ts` | 18 | 1.4 min | shard 10 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 13 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 11 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 2 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 2 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `settings.spec.ts` | 16 | 0.7 min | shard 6 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 0.6 min | shard 3 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 2 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 9 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 5 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `one-line-slots.spec.ts` | 10 | 0.3 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 6 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 3 |
| `page-head.spec.ts` | 4 | 0.2 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `offline.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 275.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 108.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 59.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 56.0 s |
| `failure-crawl-admin-system.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 55.7 s |
