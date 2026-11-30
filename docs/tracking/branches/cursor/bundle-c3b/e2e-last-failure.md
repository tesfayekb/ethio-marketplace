# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46378377752 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46378377752
- Commit: `0d96207c7892be5addebe998eda7d5811b34775c`
- Attempt: 2
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d41244cd2f6e… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 476 s, largest 629 s (lane 2, +32 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T08:33:35.237Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 11` · dialogs.spec.ts › one dialog look (turn S6-1) › DLG-E5 focus goes in on open and back to the trigger on Escape; the page does not move — Error: style-dialog: the page did not scroll

## Flaky bodies (DEC-078)

### dialogs.spec.ts › one dialog look (turn S6-1) › DLG-E5 focus goes in on open and back to the trigger on Escape; the page does not move

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: style-dialog: the page did not scroll

expect(received).toBe(expected) // Object.is equality

Expected: 4389
Received: 4025
--- further error 1 ---
Error: style-dialog: the page did not scroll

expect(received).toBe(expected) // Object.is equality

Expected: 4389
Received: 4025

  341 |       if (first === "the field") expect(inside.field).toBe("style-sheet-end-field");
  342 |       else expect(inside.radio, `${id}: the focus is on the chosen choice`).toBe(true);
> 343 |       expect(await page.evaluate(() => window.scrollY), `${id}: the page did not scroll`).toBe(
      |                                                                                           ^
  344 |         before,
  345 |       );
  346 |       await page.keyboard.press("Escape");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/dialogs.spec.ts:343:91
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: [client-error] gate fetch threw
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/users-Mu0FU51E.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-C-5mAU2G.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-6ZQtnR06.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
```

Context:

```text
          - img [ref=e11]
        - generic [ref=e13]: Spam or misleading
      - generic [ref=e15]:
        - radio "Scam or fraud" [ref=e16] [cursor=pointer]
        - generic [ref=e17]: Scam or fraud
      - generic [ref=e19]:
        - radio "Copyright or stolen photos" [ref=e20] [cursor=pointer]
        - generic [ref=e21]: Copyright or stolen photos
    - generic [ref=e22]:
      - generic [ref=e23]:
        - generic [ref=e24]: Anything else we should know?
        - generic [ref=e25]: Optional
      - textbox "Anything else we should know?" [ref=e26]
    - generic [ref=e27]:
      - button "Cancel" [ref=e28] [cursor=pointer]
      - button "Send report" [ref=e29] [cursor=pointer]
    - button "Close" [ref=e30] [cursor=pointer]:
      - img [ref=e31]
      - generic [ref=e34]: Close
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 10, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 11 |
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
| smoke | 2026-11-30T08:17:51.062Z | 4.9 min |
| email | 2026-11-30T08:17:44.883Z | 0.3 min |
| webkit | 2026-11-30T08:18:33.015Z | 14.2 min |
| shard 1 | 2026-11-30T08:17:58.124Z | 10.1 min |
| shard 2 | 2026-11-30T08:18:12.022Z | 10.5 min |
| shard 3 | 2026-11-30T08:17:51.362Z | 7.2 min |
| shard 4 | 2026-11-30T08:18:01.281Z | 7.3 min |
| shard 5 | 2026-11-30T08:17:52.312Z | 7.6 min |
| shard 6 | 2026-11-30T08:17:45.140Z | 7.3 min |
| shard 7 | 2026-11-30T08:19:15.548Z | 8.8 min |
| shard 8 | 2026-11-30T08:17:29.054Z | 7.1 min |
| shard 9 | 2026-11-30T08:18:20.798Z | 7.8 min |
| shard 10 | 2026-11-30T08:21:42.527Z | 7.7 min |
| shard 11 | 2026-11-30T08:17:52.502Z | 8.4 min |
| shard 12 | 2026-11-30T08:17:51.709Z | 7.6 min |
| shard 13 | 2026-11-30T08:20:33.790Z | 7.3 min |
| shard 14 | 2026-11-30T08:17:32.411Z | 7.5 min |
| shard 15 | 2026-11-30T08:17:36.198Z | 6.7 min |
| shard 16 | 2026-11-30T08:17:52.220Z | 8.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.8 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.8 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.1 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.1 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 6.7 min | webkit, shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 9 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 11 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 12 |
| `admin-roles.spec.ts` | 30 | 5.4 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.2 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 6 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 3 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 15 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 16 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 10 |
| `admin-translations-governance.spec.ts` | 24 | 3.7 min | smoke, shard 4 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 1 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 1 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 8 |
| `failure-crawl-public.spec.ts` | 26 | 2.7 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 12 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 13 |
| `legal-certify.spec.ts` | 48 | 2.1 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 9 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 14 | 1.9 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 8 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 6 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 11 |
| `press.spec.ts` | 22 | 1.2 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 14 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 5 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 15 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 4 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 6 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 2 |
| `settings.spec.ts` | 16 | 0.6 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 280.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 60.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 58.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 52.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 51.9 s |
