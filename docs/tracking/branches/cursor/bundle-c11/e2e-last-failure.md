# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46815419191 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46815419191
- Commit: `44260a37eeef1db4ad70a2e4b6dc658816425011`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a28358c083ac… (0 read)
- Repeat: 19 of 114 tests repeated — specs directly changed 3/3, importers of a changed helper 0/9; budget 950 s
- Measured lane spread (DEC-375 b): mean 502 s, largest 663 s (lane 12, +32 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-02T05:35:14.242Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 12` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 12`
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
| `categories badHeader` (quiet) | 4 | shard 3, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 16 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-02T05:18:42.922Z | 4.8 min |
| email | 2026-12-02T05:16:57.133Z | 0.4 min |
| webkit | 2026-12-02T05:16:22.553Z | 11.4 min |
| shard 1 | 2026-12-02T05:16:50.978Z | 9.8 min |
| shard 2 | 2026-12-02T05:16:57.792Z | 8.2 min |
| shard 3 | 2026-12-02T05:16:13.746Z | 7.9 min |
| shard 4 | 2026-12-02T05:16:18.119Z | 7.5 min |
| shard 5 | 2026-12-02T05:16:48.203Z | 8.8 min |
| shard 6 | 2026-12-02T05:16:39.733Z | 8.7 min |
| shard 7 | 2026-12-02T05:16:26.930Z | 8.1 min |
| shard 8 | 2026-12-02T05:16:24.742Z | 7.2 min |
| shard 9 | 2026-12-02T05:16:45.985Z | 8.2 min |
| shard 10 | 2026-12-02T05:17:22.790Z | 7.5 min |
| shard 11 | 2026-12-02T05:26:15.240Z | 7.8 min |
| shard 12 | 2026-12-02T05:17:24.177Z | 11.1 min |
| shard 13 | 2026-12-02T05:16:16.496Z | 7.4 min |
| shard 14 | 2026-12-02T05:23:34.886Z | 7.3 min |
| shard 15 | 2026-12-02T05:17:23.445Z | 9.8 min |
| shard 16 | 2026-12-02T05:16:40.383Z | 8.5 min |
| repeat | 2026-12-02T05:17:12.367Z | 15.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-roles.spec.ts` | 96 | 17.7 min | shard 7, repeat |
| `shell.spec.ts` | 234 | 10.6 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 7.8 min | webkit, shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.3 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.0 min | shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 6.6 min | smoke, shard 2, repeat |
| `photo-pipeline.spec.ts` | 74 | 6.3 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 34 | 6.2 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 13 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 7 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.4 min | smoke, shard 1 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.2 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 10 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 3 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.6 min | shard 8 |
| `legal-admin.spec.ts` | 52 | 3.4 min | shard 14, repeat |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 15 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 2.9 min | shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.8 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 16 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 9 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.4 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 5 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 16 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 11 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 1.3 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 13 |
| `phone-frame.spec.ts` | 18 | 1.2 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 1 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 13 |
| `press.spec.ts` | 22 | 1.0 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 7 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 2 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 12 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 11 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 12 |
| `settings.spec.ts` | 16 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 6 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 9 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 12 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 277.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 81.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 69.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 60.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 59.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 57.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 53.2 s |
