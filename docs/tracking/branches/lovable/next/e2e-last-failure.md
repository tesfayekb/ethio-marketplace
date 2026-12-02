# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46836596989 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46836596989
- Commit: `05d24416f621340b6fd4b3cf1723723cfa1f427f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3e5f86b38f25… (0 read)
- Repeat: 41 of 59 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 938 s
- Measured lane spread (DEC-375 b): mean 487 s, largest 584 s (lane 15, +20 %); within the 25 % limit
- Written (UTC): 2026-12-02T08:17:25.594Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `webkit-1280` · source `webkit` · sage-tiers.spec.ts › Sage tiers at 1440, light › STG-1 each tier's card reads its tokens, flag and ribbon (1440, light) — Error: page.goto: WebKit encountered an internal error

## Flaky bodies (DEC-078)

### sage-tiers.spec.ts › Sage tiers at 1440, light › STG-1 each tier's card reads its tokens, flag and ribbon (1440, light)

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: page.goto: WebKit encountered an internal error
Call log:
  - navigating to "http://127.0.0.1:4173/c/e2e-post-local-webkit-0-mupxyq", waiting until "load"

--- further error 1 ---
Error: page.goto: WebKit encountered an internal error
Call log:
  - navigating to "http://127.0.0.1:4173/c/e2e-post-local-webkit-0-mupxyq", waiting until "load"


   at helpers/ui.ts:310

  308 |
  309 | export async function gotoReady(page: Page, path: string) {
> 310 |   await page.goto(path);
      |              ^
  311 |   await assertSsrHealthy(page);
  312 |   await waitForHydration(page);
  313 |   await assertNoStringifiedLeak(page, `gotoReady(${path})`);
    at gotoReady (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:310:14)
    at openTiers (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-tiers.spec.ts:416:15)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-tiers.spec.ts:428:28
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: [client-error] app worker failed to load: Importing a module script failed.
[client-error] console.error: [client-error] reader-failure failed to load: Importing a module script failed.
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] request failed: GET /api/categories/tree (Load request cancelled)
[client-error] request failed: GET /assets/app-version-CR_rhTE-.js (Load request cancelled)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (Load request cancelled)
[client-error] request failed: GET /assets/sw-register-C70Hd7BH.js (Load request cancelled)
[client-error] request failed: GET /c/e2e-post-local-webkit-0-mupxyq (WebKit encountered an internal error)
```

Context:

```text
          - listitem [ref=e417]:
            - generic [ref=e418]: About
          - listitem [ref=e419]:
            - generic [ref=e420]: Contact
      - navigation "Help" [ref=e421]:
        - heading "Help" [level=2] [ref=e422]
        - list [ref=e423]:
          - listitem [ref=e424]:
            - generic [ref=e425]: Safety
      - navigation "Legal" [ref=e426]:
        - heading "Legal" [level=2] [ref=e427]
        - list [ref=e428]:
          - listitem [ref=e429]:
            - link "Terms" [ref=e430]:
              - /url: /terms
          - listitem [ref=e431]:
            - link "Privacy" [ref=e432]:
              - /url: /privacy
    - paragraph [ref=e434]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 8 | shard 16, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 16, repeat |
| `categories badHeader` (quiet) | 4 | shard 6, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 16 |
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

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-02T07:59:03.435Z | 5.4 min |
| email | 2026-12-02T07:59:37.149Z | 0.3 min |
| webkit | 2026-12-02T08:01:35.208Z | 14.5 min |
| shard 1 | 2026-12-02T07:59:46.402Z | 8.2 min |
| shard 2 | 2026-12-02T08:00:58.494Z | 7.6 min |
| shard 3 | 2026-12-02T07:58:25.544Z | 8.6 min |
| shard 4 | 2026-12-02T07:59:56.112Z | 8.4 min |
| shard 5 | 2026-12-02T07:59:21.578Z | 8.3 min |
| shard 6 | 2026-12-02T08:03:03.862Z | 7.3 min |
| shard 7 | 2026-12-02T08:03:37.773Z | 7.4 min |
| shard 8 | 2026-12-02T07:59:34.065Z | 9.2 min |
| shard 9 | 2026-12-02T07:58:34.812Z | 7.1 min |
| shard 10 | 2026-12-02T07:58:29.455Z | 8.3 min |
| shard 11 | 2026-12-02T07:59:15.878Z | 9.4 min |
| shard 12 | 2026-12-02T07:58:22.481Z | 7.8 min |
| shard 13 | 2026-12-02T07:58:44.036Z | 8.1 min |
| shard 14 | 2026-12-02T07:58:27.719Z | 7.6 min |
| shard 15 | 2026-12-02T08:00:46.069Z | 9.7 min |
| shard 16 | 2026-12-02T07:58:26.521Z | 6.8 min |
| repeat | 2026-12-02T07:58:31.003Z | 12.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 108 | 10.1 min | shard 9, repeat |
| `admin-attributes-library.spec.ts` | 54 | 9.5 min | shard 7, repeat |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `admin-translations-console.spec.ts` | 48 | 7.8 min | smoke, shard 8 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.1 min | shard 4 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 6.7 min | webkit, shard 10 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 6 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 5.9 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 12 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 4.5 min | webkit, shard 8 |
| `post-wizard-place.spec.ts` | 40 | 4.4 min | shard 12 |
| `admin-attributes-import.spec.ts` | 120 | 4.2 min | shard 16, repeat |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.1 min | shard 13 |
| `admin-translations-governance.spec.ts` | 24 | 4.1 min | smoke, shard 4 |
| `import-security.spec.ts` | 36 | 4.1 min | shard 16 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.0 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 4 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 14 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 2.9 min | shard 2 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 14 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 2.5 min | webkit, shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 6 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.3 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 12 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 10 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 8 |
| `phone-frame.spec.ts` | 18 | 1.2 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 10 | 1.2 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 5 |
| `press.spec.ts` | 22 | 1.0 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 1 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 15 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `settings.spec.ts` | 16 | 0.7 min | shard 13 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.6 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 13 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 1 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 9 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 9 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 11 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 276.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 100.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.9 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 62.5 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 61.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.9 s |
