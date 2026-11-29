# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46232572480 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46232572480
- Commit: `8afb74f1961495e4fa66a97f18304b206d51af16`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3ca597aff2d2… (0 read)
- Repeat: 21 of 21 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 871 s
- Measured lane spread (DEC-375 b): mean 502 s, largest 623 s (lane 1, +24 %); within the 25 % limit
- Written (UTC): 2026-11-29T06:35:23.929Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 16` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/errors did not draw

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: [e2e:ag] AG-1 /admin/errors did not draw

expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-errors')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - [e2e:ag] AG-1 /admin/errors did not draw with timeout 20000ms
  - waiting for getByTestId('admin-section-errors')

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/errors did not draw

expect(locator).toBeVisible() failed

Locator: getByTestId('admin-section-errors')
Expected: visible
Timeout: 20000ms
Error: element(s) not found

Call log:
  - [e2e:ag] AG-1 /admin/errors did not draw with timeout 20000ms
  - waiting for getByTestId('admin-section-errors')


  132 |         page.getByTestId(sectionFrame(section.id)),
  133 |         `${TAG} AG-1 ${section.path} did not draw`,
> 134 |       ).toBeVisible({ timeout: 20000 });
      |         ^
  135 |       const toolbars = page.getByTestId("data-table-toolbar");
  136 |       const guides = guideControls(page);
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
          - listitem [ref=e277]:
            - generic [ref=e278]: About
          - listitem [ref=e279]:
            - generic [ref=e280]: Contact
      - navigation "Help" [ref=e281]:
        - heading "Help" [level=2] [ref=e282]
        - list [ref=e283]:
          - listitem [ref=e284]:
            - generic [ref=e285]: Safety
      - navigation "Legal" [ref=e286]:
        - heading "Legal" [level=2] [ref=e287]
        - list [ref=e288]:
          - listitem [ref=e289]:
            - link "Terms" [ref=e290] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e291]:
            - link "Privacy" [ref=e292] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e294]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 13, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 15 |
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
| smoke | 2026-11-29T06:19:33.187Z | 5.6 min |
| email | 2026-11-29T06:18:56.207Z | 0.3 min |
| webkit | 2026-11-29T06:18:58.261Z | 10.1 min |
| shard 1 | 2026-11-29T06:18:57.562Z | 10.4 min |
| shard 2 | 2026-11-29T06:19:45.660Z | 10.3 min |
| shard 3 | 2026-11-29T06:19:19.772Z | 7.7 min |
| shard 4 | 2026-11-29T06:19:11.093Z | 8.4 min |
| shard 5 | 2026-11-29T06:18:57.958Z | 8.1 min |
| shard 6 | 2026-11-29T06:19:15.114Z | 7.4 min |
| shard 7 | 2026-11-29T06:21:25.960Z | 9.1 min |
| shard 8 | 2026-11-29T06:19:38.358Z | 7.5 min |
| shard 9 | 2026-11-29T06:19:30.508Z | 8.9 min |
| shard 10 | 2026-11-29T06:19:37.329Z | 8.5 min |
| shard 11 | 2026-11-29T06:19:06.435Z | 8.2 min |
| shard 12 | 2026-11-29T06:19:39.079Z | 9.0 min |
| shard 13 | 2026-11-29T06:19:19.431Z | 8.2 min |
| shard 14 | 2026-11-29T06:22:32.385Z | 7.5 min |
| shard 15 | 2026-11-29T06:19:19.642Z | 6.9 min |
| shard 16 | 2026-11-29T06:20:25.605Z | 7.9 min |
| repeat | 2026-11-29T06:21:20.098Z | 12.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `post-wizard-where.spec.ts` | 128 | 15.1 min | shard 9, repeat |
| `shell.spec.ts` | 234 | 10.5 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 22 | 10.3 min | shard 1 |
| `auth-signout.spec.ts` | 48 | 7.4 min | webkit, shard 9 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.1 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.0 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.0 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 8 |
| `admin-roles.spec.ts` | 30 | 6.1 min | shard 12 |
| `admin-listings.spec.ts` | 82 | 5.7 min | webkit, shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 15 |
| `ad-page.spec.ts` | 104 | 5.5 min | webkit, shard 7 |
| `import-security.spec.ts` | 36 | 5.5 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 13 |
| `dialogs.spec.ts` | 36 | 5.1 min | webkit, shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 8 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 15 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 2 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 4 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 9 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 6 |
| `failure-crawl-public.spec.ts` | 26 | 3.0 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 3 |
| `choice-lists.spec.ts` | 96 | 2.6 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 16 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 3 |
| `admin-guides.spec.ts` | 14 | 1.8 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `legal-certify.spec.ts` | 48 | 1.7 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 1 |
| `press.spec.ts` | 22 | 1.5 min | shard 12 |
| `admin-listings-detail.spec.ts` | 16 | 1.4 min | shard 3, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 1.3 min | shard 4 |
| `one-line-slots-admin.spec.ts` | 10 | 1.2 min | shard 11 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 2 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 6 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 10 |
| `security-headers.spec.ts` | 24 | 1.0 min | shard 13, repeat |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 7 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 2 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 1 |
| `settings.spec.ts` | 16 | 0.6 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 7 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 12 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 5 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `page-head.spec.ts` | 4 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 2 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 11 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 4 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 281.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 107.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 101.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 67.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 65.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 60.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 59.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 56.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 55.7 s |
