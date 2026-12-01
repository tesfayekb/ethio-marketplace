# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46759379225 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46759379225
- Commit: `992705582704c65a9ed564f6c5c9c58d814ad3b9`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-7d599822acfa… (0 read)
- Repeat: 39 of 116 tests repeated — specs directly changed 3/6, importers of a changed helper 0/0; budget 920 s
- Measured lane spread (DEC-375 b): mean 519 s, largest 676 s (lane 13, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T22:47:36.096Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 4` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again
- FLAKY (passed on retry) · `desktop-1280` · source `shard 4` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 4`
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
          - listitem [ref=e255]:
            - generic [ref=e256]: About
          - listitem [ref=e257]:
            - generic [ref=e258]: Contact
      - navigation "Help" [ref=e259]:
        - heading "Help" [level=2] [ref=e260]
        - list [ref=e261]:
          - listitem [ref=e262]:
            - generic [ref=e263]: Safety
      - navigation "Legal" [ref=e264]:
        - heading "Legal" [level=2] [ref=e265]
        - list [ref=e266]:
          - listitem [ref=e267]:
            - link "Terms" [ref=e268] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e269]:
            - link "Privacy" [ref=e270] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e272]: © 2026 ethio.com — All rights reserved.
```
```

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 4`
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

70 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 8 | shard 10, shard 12, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 10, shard 12, repeat |
| `categories badHeader` (quiet) | 4 | shard 10, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 12 |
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

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T22:33:51.904Z | 4.6 min |
| email | 2026-12-01T22:28:46.000Z | 0.4 min |
| webkit | 2026-12-01T22:29:04.633Z | 14.5 min |
| shard 1 | 2026-12-01T22:29:09.440Z | 9.0 min |
| shard 2 | 2026-12-01T22:29:08.329Z | 9.3 min |
| shard 3 | 2026-12-01T22:29:05.377Z | 9.4 min |
| shard 4 | 2026-12-01T22:28:38.320Z | 7.7 min |
| shard 5 | 2026-12-01T22:28:27.912Z | 8.2 min |
| shard 6 | 2026-12-01T22:31:45.094Z | 8.1 min |
| shard 7 | 2026-12-01T22:28:28.139Z | 8.4 min |
| shard 8 | 2026-12-01T22:29:07.072Z | 9.1 min |
| shard 9 | 2026-12-01T22:29:46.252Z | 8.1 min |
| shard 10 | 2026-12-01T22:28:42.625Z | 8.0 min |
| shard 11 | 2026-12-01T22:30:02.501Z | 8.3 min |
| shard 12 | 2026-12-01T22:29:49.998Z | 9.1 min |
| shard 13 | 2026-12-01T22:29:02.014Z | 11.3 min |
| shard 14 | 2026-12-01T22:30:26.904Z | 8.1 min |
| shard 15 | 2026-12-01T22:39:25.907Z | 7.3 min |
| shard 16 | 2026-12-01T22:29:09.624Z | 8.9 min |
| repeat | 2026-12-01T22:29:08.990Z | 9.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.8 min | shard 1 |
| `admin-attributes-editor.spec.ts` | 108 | 10.5 min | shard 15, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.8 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.7 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 8 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 9 |
| `admin-attributes-library.spec.ts` | 46 | 6.7 min | shard 7, repeat |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 5 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 13 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 30 | 6.1 min | shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.8 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.6 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 16 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 11 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 12 |
| `admin-attributes-import.spec.ts` | 120 | 4.7 min | shard 12, repeat |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 13 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 7 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.2 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 8 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 2 |
| `admin-translations-governance.spec.ts` | 24 | 3.6 min | smoke, shard 16 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 11 |
| `failure-crawl-public.spec.ts` | 28 | 3.0 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.4 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 2 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 7 |
| `legal-certify.spec.ts` | 48 | 2.2 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 5 |
| `admin-guides.spec.ts` | 14 | 1.9 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 14 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 10 | 1.5 min | shard 6 |
| `press.spec.ts` | 22 | 1.3 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 3 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 13 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 4 |
| `user-guides.spec.ts` | 18 | 1.0 min | shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 10 |
| `admin-services.spec.ts` | 12 | 0.9 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 3 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 2 |
| `settings.spec.ts` | 16 | 0.8 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 16 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 11 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 9 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 14 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 9 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 16 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 9 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 291.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 112.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 79.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 69.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 62.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 56.4 s |
