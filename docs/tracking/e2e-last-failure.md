# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46586069434 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46586069434
- Commit: `044774adde7ca1338d01a6390e31801cf211a7b6`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b48fb6f8ef5… (0 read)
- Repeat: 46 of 163 tests repeated — specs directly changed 2/3, importers of a changed helper 0/0; budget 896 s
- Measured lane spread (DEC-375 b): mean 488 s, largest 620 s (lane 6, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T06:11:35.749Z
- Post-test warnings: 61
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 7` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 7`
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
| `categories badHeader` (quiet) | 4 | shard 7, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 15 |
| `categories file too large` (quiet) | 2 | shard 15 |
| `categories nulByte` (quiet) | 2 | shard 15 |
| `categories unknownColumn` (quiet) | 2 | shard 15 |
| `countries badHeader` (quiet) | 2 | shard 15 |
| `countries nulByte` (quiet) | 2 | shard 15 |
| `countries tooManyRows` (quiet) | 2 | shard 15 |
| `countries unknownColumn` (quiet) | 2 | shard 15 |
| `countries wrongFile` (quiet) | 2 | shard 15 |
| `definitions nulByte` (quiet) | 2 | shard 15 |
| `definitions tooManyRows` (quiet) | 2 | shard 15 |
| `definitions unknownColumn` (quiet) | 2 | shard 15 |
| `links unknownColumn` (quiet) | 2 | shard 15 |
| `locations badHeader` (quiet) | 2 | shard 15 |
| `locations file too large` (quiet) | 2 | shard 15 |
| `locations nulByte` (quiet) | 2 | shard 15 |
| `locations unknownColumn` (quiet) | 2 | shard 15 |
| `locations wrongFile` (quiet) | 2 | shard 15 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T06:02:20.437Z | 5.6 min |
| email | 2026-12-01T05:55:40.683Z | 0.3 min |
| webkit | 2026-12-01T05:55:55.894Z | 14.9 min |
| shard 1 | 2026-12-01T05:55:36.912Z | 7.6 min |
| shard 2 | 2026-12-01T05:55:15.303Z | 7.7 min |
| shard 3 | 2026-12-01T05:57:24.104Z | 7.8 min |
| shard 4 | 2026-12-01T05:55:48.722Z | 7.9 min |
| shard 5 | 2026-12-01T05:56:07.167Z | 8.8 min |
| shard 6 | 2026-12-01T06:00:00.837Z | 10.3 min |
| shard 7 | 2026-12-01T05:58:55.840Z | 8.0 min |
| shard 8 | 2026-12-01T05:55:56.376Z | 7.2 min |
| shard 9 | 2026-12-01T05:55:50.225Z | 8.1 min |
| shard 10 | 2026-12-01T05:58:44.004Z | 8.7 min |
| shard 11 | 2026-12-01T05:55:56.209Z | 6.7 min |
| shard 12 | 2026-12-01T05:55:47.645Z | 9.2 min |
| shard 13 | 2026-12-01T05:55:34.421Z | 7.2 min |
| shard 14 | 2026-12-01T05:55:27.632Z | 8.3 min |
| shard 15 | 2026-12-01T05:55:45.400Z | 8.1 min |
| shard 16 | 2026-12-01T05:55:16.188Z | 8.5 min |
| repeat | 2026-12-01T05:56:03.419Z | 12.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `sage-bands.spec.ts` | 380 | 14.0 min | shard 10, repeat |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 6 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.3 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.2 min | shard 2 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 8 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 7 |
| `import-security.spec.ts` | 36 | 5.8 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 12 |
| `admin-roles.spec.ts` | 30 | 5.6 min | shard 9 |
| `ad-page.spec.ts` | 104 | 5.5 min | webkit, shard 12 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.7 min | shard 6 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 4.4 min | smoke, shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.0 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 5 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 13 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 9 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.9 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 7 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 15 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 7 |
| `failure-crawl-public.spec.ts` | 28 | 2.8 min | shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 2 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 1 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 3 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 15 |
| `phone-frame.spec.ts` | 18 | 1.6 min | shard 6 |
| `shell-bands.spec.ts` | 80 | 1.6 min | smoke, shard 2, repeat |
| `one-line-slots-admin.spec.ts` | 10 | 1.5 min | shard 5 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 1 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 4 |
| `press.spec.ts` | 22 | 1.1 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 13 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 12 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 6 |
| `settings.spec.ts` | 16 | 0.6 min | shard 15 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 14 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 13 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 16 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 9 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.0 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 284.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 107.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 85.8 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 69.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 68.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 58.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 58.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.2 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 54.0 s |
