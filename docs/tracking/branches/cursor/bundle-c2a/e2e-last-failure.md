# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46267383259 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46267383259
- Commit: `6dc69904f30e398968df31ed6f2a2257f5f5da18`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b9ce2fc848e0… (0 read)
- Repeat: 15 of 15 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 915 s
- Measured lane spread (DEC-375 b): mean 496 s, largest 604 s (lane 6, +22 %); within the 25 % limit
- Written (UTC): 2026-11-29T13:44:06.984Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 13` · dialogs.spec.ts › one dialog look (turn S6-1) › DLG-E5 focus goes in on open and back to the trigger on Escape; the page does not move — Error: style-dialog: the page did not scroll

## Flaky bodies (DEC-078)

### dialogs.spec.ts › one dialog look (turn S6-1) › DLG-E5 focus goes in on open and back to the trigger on Escape; the page does not move

- Source: `shard 13`
- Project: `mobile-360`

```text
Error: style-dialog: the page did not scroll

expect(received).toBe(expected) // Object.is equality

Expected: 12468
Received: 8222
--- further error 1 ---
Error: style-dialog: the page did not scroll

expect(received).toBe(expected) // Object.is equality

Expected: 12468
Received: 8222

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
[client-error] request failed: GET /assets/users-Mu0FU51E.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/tslib.es6-B1NP4NDs.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/shield-check-CTTDWIKg.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/door-open-Bc-JcHd-.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/category-glyphs-DkrBBLjm.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-CP8Qbop9.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/package-C7SbKK7W.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/client-CsEjYdLr.js (net::ERR_ABORTED)
[client-error] request failed: GET /rest/v1/languages (net::ERR_ABORTED)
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

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 6, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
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
| smoke | 2026-11-29T13:32:16.742Z | 5.7 min |
| email | 2026-11-29T13:29:12.250Z | 0.3 min |
| webkit | 2026-11-29T13:30:57.414Z | 10.0 min |
| shard 1 | 2026-11-29T13:28:55.540Z | 8.9 min |
| shard 2 | 2026-11-29T13:29:05.117Z | 9.8 min |
| shard 3 | 2026-11-29T13:29:22.700Z | 7.9 min |
| shard 4 | 2026-11-29T13:29:51.903Z | 8.4 min |
| shard 5 | 2026-11-29T13:28:52.387Z | 7.7 min |
| shard 6 | 2026-11-29T13:29:57.376Z | 10.1 min |
| shard 7 | 2026-11-29T13:29:04.253Z | 6.5 min |
| shard 8 | 2026-11-29T13:28:53.903Z | 7.4 min |
| shard 9 | 2026-11-29T13:31:46.605Z | 8.2 min |
| shard 10 | 2026-11-29T13:29:42.708Z | 7.3 min |
| shard 11 | 2026-11-29T13:29:30.667Z | 7.5 min |
| shard 12 | 2026-11-29T13:29:32.664Z | 8.3 min |
| shard 13 | 2026-11-29T13:33:22.442Z | 9.6 min |
| shard 14 | 2026-11-29T13:29:40.083Z | 8.6 min |
| shard 15 | 2026-11-29T13:29:16.793Z | 8.0 min |
| shard 16 | 2026-11-29T13:29:07.747Z | 7.9 min |
| repeat | 2026-11-29T13:30:34.243Z | 2.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.7 min | shard 2 |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.3 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.2 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 11 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 13 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 10 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 13 |
| `admin-roles.spec.ts` | 30 | 5.5 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 1 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 8 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 4.2 min | webkit, shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.1 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 15 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 3 |
| `admin-users.spec.ts` | 28 | 3.8 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 3.5 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.1 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 16 |
| `ad-page-doors.spec.ts` | 210 | 2.8 min | shard 12, repeat |
| `failure-crawl-public.spec.ts` | 26 | 2.8 min | shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 2.1 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.9 min | shard 8 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 10 | 1.8 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 11 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 11 |
| `admin-guides.spec.ts` | 14 | 1.3 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 5 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 14 |
| `press.spec.ts` | 22 | 1.0 min | shard 10 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 1 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 2 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 7 |
| `settings.spec.ts` | 16 | 0.6 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 14 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 1 |
| `layout.spec.ts` | 18 | 0.4 min | webkit, shard 7 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.3 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 14 |
| `offline.spec.ts` | 2 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 281.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 108.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 82.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 67.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 66.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 59.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 56.9 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 53.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 53.5 s |
