# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46230272604
- Commit: `d3d2c0d4547788ba9657e3ade7937f71371e88ac`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d07bbb9107e7… (0 read)
- Repeat: 5 of 5 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 880 s
- Measured lane spread (DEC-375 b): mean 477 s, largest 584 s (lane 1, +22 %); within the 25 % limit
- Written (UTC): 2026-11-29T06:01:04.819Z
- Passed: 2811 · Skipped: 421 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### post-wizard-where.spec.ts › POSTING WIZARD — where the ad is shown (W6b-1) › PW-97 the map credit is visible and uncovered on both plans

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-pin-map')
Expected: "esri"
Received: "osm"
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('post-pin-map')
    14 × locator resolved to <div tabindex="0" data-ready="1" data-zoom="14" data-outline="0" data-provider="osm" data-center-lat="9.03000" data-testid="post-pin-map" data-center-lng="38.74000" class="isolate h-72 w-full overflow-hidden rounded-md border border-border sm:h-80 leaflet-container leaflet-touch leaflet-fade-anim leaflet-grab leaflet-touch-drag leaflet-touch-zoom">…</div>
       - unexpected value "osm"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-pin-map')
Expected: "esri"
Received: "osm"
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('post-pin-map')
    14 × locator resolved to <div tabindex="0" data-ready="1" data-zoom="14" data-outline="0" data-provider="osm" data-center-lat="9.03000" data-testid="post-pin-map" data-center-lng="38.74000" class="isolate h-72 w-full overflow-hidden rounded-md border border-border sm:h-80 leaflet-container leaflet-touch leaflet-fade-anim leaflet-grab leaflet-touch-drag leaflet-touch-zoom">…</div>
       - unexpected value "osm"


  713 |     const map = page.getByTestId("post-pin-map");
  714 |     await expect(map).toHaveAttribute("data-ready", "1", { timeout: 20_000 });
> 715 |     await expect(map).toHaveAttribute("data-provider", "esri");
      |                       ^
  716 |     await expect(await uncovered("Esri")).toContainText("Esri");
  717 |     await page.getByTestId("post-pin-cancel").click();
```

Context: context file not found for `post-wizard-where-POSTING-WIZARD-where-the-ad-is-shown-W6b-1-PW-97-the-map-credit-is-visible-and-uncovered-on-both-plans-mobile-360` — Playwright's name `post-wizard-where-POSTING--b3733-and-uncovered-on-both-plans-mobile-360`; this run carried 1 context file(s); of the same spec: none

### post-wizard-where.spec.ts › POSTING WIZARD — where the ad is shown (W6b-1) › PW-97 the map credit is visible and uncovered on both plans

- Source: `shard 10`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-pin-map')
Expected: "esri"
Received: "osm"
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('post-pin-map')
    14 × locator resolved to <div tabindex="0" data-ready="1" data-zoom="14" data-outline="0" data-provider="osm" data-center-lat="9.03000" data-testid="post-pin-map" data-center-lng="38.74000" class="isolate h-72 w-full overflow-hidden rounded-md border border-border sm:h-80 leaflet-container leaflet-touch leaflet-fade-anim leaflet-grab leaflet-touch-drag leaflet-touch-zoom">…</div>
       - unexpected value "osm"

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('post-pin-map')
Expected: "esri"
Received: "osm"
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('post-pin-map')
    14 × locator resolved to <div tabindex="0" data-ready="1" data-zoom="14" data-outline="0" data-provider="osm" data-center-lat="9.03000" data-testid="post-pin-map" data-center-lng="38.74000" class="isolate h-72 w-full overflow-hidden rounded-md border border-border sm:h-80 leaflet-container leaflet-touch leaflet-fade-anim leaflet-grab leaflet-touch-drag leaflet-touch-zoom">…</div>
       - unexpected value "osm"


  713 |     const map = page.getByTestId("post-pin-map");
  714 |     await expect(map).toHaveAttribute("data-ready", "1", { timeout: 20_000 });
> 715 |     await expect(map).toHaveAttribute("data-provider", "esri");
      |                       ^
  716 |     await expect(await uncovered("Esri")).toContainText("Esri");
  717 |     await page.getByTestId("post-pin-cancel").click();
```

Context: context file not found for `post-wizard-where-POSTING-WIZARD-where-the-ad-is-shown-W6b-1-PW-97-the-map-credit-is-visible-and-uncovered-on-both-plans-desktop-1280` — Playwright's name `post-wizard-where-POSTING--b3733-and-uncovered-on-both-plans-desktop-1280`; this run carried 1 context file(s); of the same spec: none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 4` · user-guides.spec.ts › The Guide on the pages people use (P-1c turn b, D315) › UG-9 every covered member route draws exactly one Guide signed in — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### user-guides.spec.ts › The Guide on the pages people use (P-1c turn b, D315) › UG-9 every covered member route draws exactly one Guide signed in

- Source: `shard 4`
- Project: `desktop-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('post-edit-guide')


  49 |
  50 | async function openGuide(page: Page, anchor: string): Promise<Locator> {
> 51 |   await page.getByTestId(`${anchor}-guide`).click();
     |                                             ^
  52 |   const sheet = page.getByTestId(`${anchor}-guide-sheet`);
  53 |   await expect(sheet).toBeVisible({ timeout: 20000 });
  54 |   await expect(sheet.getByTestId(`${anchor}-guide-body`)).toBeVisible({ timeout: 20000 });
    at openGuide (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/user-guides.spec.ts:51:45)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/user-guides.spec.ts:259:25
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: [posting] schema read failed: TypeError: Failed to fetch
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/get_posting_schema (net::ERR_ABORTED)
[client-error] request failed: GET /api/locations/ET (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_listing_private (net::ERR_FAILED)
```

Context:

```text
          - listitem [ref=e227]:
            - generic [ref=e228]: About
          - listitem [ref=e229]:
            - generic [ref=e230]: Contact
      - navigation "Help" [ref=e231]:
        - heading "Help" [level=2] [ref=e232]
        - list [ref=e233]:
          - listitem [ref=e234]:
            - generic [ref=e235]: Safety
      - navigation "Legal" [ref=e236]:
        - heading "Legal" [level=2] [ref=e237]
        - list [ref=e238]:
          - listitem [ref=e239]:
            - link "Terms" [ref=e240] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e241]:
            - link "Privacy" [ref=e242] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e244]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 13, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 13 |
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
| smoke | 2026-11-29T05:46:09.339Z | 5.4 min |
| email | 2026-11-29T05:45:49.974Z | 0.3 min |
| webkit | 2026-11-29T05:46:21.374Z | 13.7 min |
| shard 1 | 2026-11-29T05:45:29.370Z | 9.7 min |
| shard 2 | 2026-11-29T05:45:36.880Z | 8.0 min |
| shard 3 | 2026-11-29T05:45:33.930Z | 7.1 min |
| shard 4 | 2026-11-29T05:45:50.619Z | 8.7 min |
| shard 5 | 2026-11-29T05:47:27.769Z | 6.6 min |
| shard 6 | 2026-11-29T05:46:19.714Z | 9.1 min |
| shard 7 | 2026-11-29T05:45:33.330Z | 7.1 min |
| shard 8 | 2026-11-29T05:45:52.741Z | 7.3 min |
| shard 9 | 2026-11-29T05:45:36.783Z | 8.3 min |
| shard 10 | 2026-11-29T05:45:52.971Z | 8.4 min |
| shard 11 | 2026-11-29T05:46:11.242Z | 8.3 min |
| shard 12 | 2026-11-29T05:45:41.003Z | 7.5 min |
| shard 13 | 2026-11-29T05:45:49.200Z | 7.6 min |
| shard 14 | 2026-11-29T05:46:15.171Z | 8.3 min |
| shard 15 | 2026-11-29T05:48:06.576Z | 8.5 min |
| shard 16 | 2026-11-29T05:52:06.630Z | 6.7 min |
| repeat | 2026-11-29T05:50:20.002Z | 3.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.5 min | shard 1 |
| `shell.spec.ts` | 234 | 9.1 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.8 min | shard 6 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 6.9 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 7 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 12 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 15 |
| `ad-page.spec.ts` | 104 | 5.6 min | webkit, shard 9 |
| `photo-pipeline.spec.ts` | 74 | 5.5 min | webkit, shard 6 |
| `admin-roles.spec.ts` | 30 | 5.5 min | shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.1 min | shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.1 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 9 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.4 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 12 |
| `import-security.spec.ts` | 36 | 4.0 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 14 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 1 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.6 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 3 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 8 |
| `sage-ad-page.spec.ts` | 34 | 3.2 min | webkit, shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 15 |
| `failure-crawl-public.spec.ts` | 26 | 2.8 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 16 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 10 |
| `admin-listings-detail.spec.ts` | 28 | 2.5 min | shard 15, repeat |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 7 |
| `posting-routes.spec.ts` | 80 | 2.2 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.0 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 4 |
| `user-guides.spec.ts` | 18 | 1.9 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 7 |
| `security-headers.spec.ts` | 42 | 1.7 min | shard 11, repeat |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 2 |
| `legal-certify.spec.ts` | 48 | 1.6 min | shard 7 |
| `admin-guides.spec.ts` | 14 | 1.6 min | shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 10 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 14 |
| `press.spec.ts` | 22 | 0.9 min | shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `settings.spec.ts` | 16 | 0.7 min | shard 5 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 6 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 13 |
| `house-style.spec.ts` | 18 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 16 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 15 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.0 min | shard 16 |
| `offline.spec.ts` | 2 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 284.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 123.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 101.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 68.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 68.3 s |
| `user-guides.spec.ts` › UG-9 every covered member route draws exactly one Guide signed in | desktop-1280 | 67.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 60.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 58.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 56.7 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46230272604-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46230272604-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 3, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46230272604-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 46230272604-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46230272604-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46230272604-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46230272604-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46230272604-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46230272604-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46230272604-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46230272604-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 46230272604-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46230272604-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 46230272604-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46230272604-local-repeat
```

## Server errors: shard 10

No `[ssr-error]` lines in the `shard 10` log (or no log was uploaded).

## Client errors: shard 10

```text
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Connecting to 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "connect-src 'self' https://127.0.0.1:31321 wss://127.0.0.1:31321". The action has been blocked.
[client-error] console.error: Fetch API cannot load https://e2e-tiles.invalid/14/9954/7778.png. Refused to connect because it violates the document's Content Security Policy.
[client-error] request failed: GET /14/9954/7778.png (csp)
[client-error] request failed: GET /14/9955/7778.png (csp)
[client-error] request failed: GET /14/9954/7779.png (csp)
[client-error] request failed: GET /14/9955/7779.png (csp)
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Connecting to 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "connect-src 'self' https://127.0.0.1:31321 wss://127.0.0.1:31321". The action has been blocked.
[client-error] console.error: Fetch API cannot load https://e2e-tiles.invalid/14/9954/7778.png. Refused to connect because it violates the document's Content Security Policy.
[client-error] request failed: GET /14/9954/7778.png (csp)
[client-error] request failed: GET /14/9955/7778.png (csp)
[client-error] request failed: GET /14/9954/7779.png (csp)
[client-error] request failed: GET /14/9955/7779.png (csp)
```
