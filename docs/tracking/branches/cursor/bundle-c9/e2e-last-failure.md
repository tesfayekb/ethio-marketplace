# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46603831207 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46603831207
- Commit: `58c7c541962cac61424918b9a8673abe37f699cc`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-99d1b11d9aa9… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 482 s, largest 612 s (lane 16, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T08:29:41.619Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 14` · app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build — Error: the worker is registered before the page is read again

## Flaky bodies (DEC-078)

### app-worker.spec.ts › THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) › AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build

- Source: `shard 14`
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

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 11, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 11 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T08:09:43.039Z | 5.0 min |
| email | 2026-12-01T08:09:56.791Z | 0.3 min |
| webkit | 2026-12-01T08:12:34.789Z | 15.9 min |
| shard 1 | 2026-12-01T08:09:48.386Z | 8.6 min |
| shard 2 | 2026-12-01T08:10:02.786Z | 8.1 min |
| shard 3 | 2026-12-01T08:09:39.716Z | 7.6 min |
| shard 4 | 2026-12-01T08:10:02.172Z | 7.8 min |
| shard 5 | 2026-12-01T08:09:47.377Z | 8.5 min |
| shard 6 | 2026-12-01T08:09:58.354Z | 7.5 min |
| shard 7 | 2026-12-01T08:10:03.815Z | 7.2 min |
| shard 8 | 2026-12-01T08:13:02.450Z | 7.0 min |
| shard 9 | 2026-12-01T08:10:05.579Z | 7.8 min |
| shard 10 | 2026-12-01T08:09:43.127Z | 8.2 min |
| shard 11 | 2026-12-01T08:10:11.547Z | 7.9 min |
| shard 12 | 2026-12-01T08:09:43.495Z | 7.2 min |
| shard 13 | 2026-12-01T08:10:02.589Z | 6.5 min |
| shard 14 | 2026-12-01T08:10:19.744Z | 9.9 min |
| shard 15 | 2026-12-01T08:12:12.393Z | 8.6 min |
| shard 16 | 2026-12-01T08:10:16.509Z | 10.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 7.7 min | webkit, shard 14 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.6 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.1 min | shard 4 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 13 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 6 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 7 |
| `admin-roles.spec.ts` | 30 | 5.4 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 16 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 15 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 12 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.0 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 7 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.9 min | shard 6 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 5 |
| `admin-translations-governance.spec.ts` | 24 | 3.8 min | smoke, shard 2 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 7 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 4 |
| `failure-crawl-public.spec.ts` | 28 | 3.0 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 2.7 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 4 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 7 |
| `legal-certify.spec.ts` | 48 | 2.1 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 14 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 1.5 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 7 |
| `phone-frame.spec.ts` | 18 | 1.2 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 13 |
| `press.spec.ts` | 22 | 1.0 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 12 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 14 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `settings.spec.ts` | 16 | 0.7 min | shard 13 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 283.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 123.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 110.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 72.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 61.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 58.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 53.0 s |
