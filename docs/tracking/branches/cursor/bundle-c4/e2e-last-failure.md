# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46422573149
- Commit: `5d9e627684b03974f2bb477b2d77d489d52a9ffa`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ccbfee7efa1e… (0 read)
- Repeat: 33 of 33 tests repeated — specs directly changed 5/5, importers of a changed helper 0/0; budget 960 s
- Measured lane spread (DEC-375 b): mean 533 s, largest 713 s (lane 1, +34 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-30T13:11:43.983Z
- Passed: 2880 · Skipped: 432 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor

- Source: `repeat`
- Project: `webkit-1280`

```text
Error: expect(locator).toHaveValue(expected) failed

Locator:  locator('#auth-email')
Expected: "[e-mail]"
Received: "[e-mail]"
Timeout:  10000ms

Call log:
  - Expect "toHaveValue" with timeout 10000ms
  - waiting for locator('#auth-email')
    14 × locator resolved to <input required="" type="email" autofocus="" name="email" id="auth-email" inputmode="email" aria-required="true" autocomplete="email" placeholder="[e-mail]" value="[e-mail]" class="min-h-11 w-full rounded-md border bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border-input"/>
       - unexpected value "[e-mail]"

--- further error 1 ---
Error: expect(locator).toHaveValue(expected) failed

Locator:  locator('#auth-email')
Expected: "[e-mail]"
Received: "[e-mail]"
Timeout:  10000ms

Call log:
  - Expect "toHaveValue" with timeout 10000ms
  - waiting for locator('#auth-email')
    14 × locator resolved to <input required="" type="email" autofocus="" name="email" id="auth-email" inputmode="email" aria-required="true" autocomplete="email" placeholder="[e-mail]" value="[e-mail]" class="min-h-11 w-full rounded-md border bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border-input"/>
       - unexpected value "[e-mail]"


   at helpers/ui.ts:598

  596 |   await fillUntilStable(passwordInput, password, "password");
  597 |
> 598 |   await expect(emailInput).toHaveValue(email);
      |                            ^
```

Context:

```text
          - listitem [ref=e281]:
            - generic [ref=e282]: About
          - listitem [ref=e283]:
            - generic [ref=e284]: Contact
      - navigation "Help" [ref=e285]:
        - heading "Help" [level=2] [ref=e286]
        - list [ref=e287]:
          - listitem [ref=e288]:
            - generic [ref=e289]: Safety
      - navigation "Legal" [ref=e290]:
        - heading "Legal" [level=2] [ref=e291]
        - list [ref=e292]:
          - listitem [ref=e293]:
            - link "Terms" [ref=e294]:
              - /url: /terms
          - listitem [ref=e295]:
            - link "Privacy" [ref=e296]:
              - /url: /privacy
    - paragraph [ref=e298]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 15 |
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
| smoke | 2026-11-30T12:55:28.562Z | 5.3 min |
| email | 2026-11-30T12:55:02.065Z | 0.3 min |
| webkit | 2026-11-30T12:55:59.841Z | 14.4 min |
| shard 1 | 2026-11-30T12:55:43.207Z | 11.9 min |
| shard 2 | 2026-11-30T12:55:18.943Z | 9.1 min |
| shard 3 | 2026-11-30T12:59:47.172Z | 8.7 min |
| shard 4 | 2026-11-30T12:55:51.066Z | 8.0 min |
| shard 5 | 2026-11-30T12:56:05.226Z | 10.0 min |
| shard 6 | 2026-11-30T12:55:46.742Z | 8.3 min |
| shard 7 | 2026-11-30T12:56:05.101Z | 9.5 min |
| shard 8 | 2026-11-30T12:59:41.105Z | 8.4 min |
| shard 9 | 2026-11-30T12:55:24.035Z | 7.8 min |
| shard 10 | 2026-11-30T12:55:29.764Z | 6.6 min |
| shard 11 | 2026-11-30T12:58:29.737Z | 8.8 min |
| shard 12 | 2026-11-30T12:55:38.854Z | 10.3 min |
| shard 13 | 2026-11-30T12:55:09.460Z | 7.8 min |
| shard 14 | 2026-11-30T12:55:46.630Z | 10.1 min |
| shard 15 | 2026-11-30T12:57:42.791Z | 7.4 min |
| shard 16 | 2026-11-30T12:55:48.662Z | 9.6 min |
| repeat | 2026-11-30T12:57:08.497Z | 12.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 11.6 min | shard 1 |
| `mfa-stepup.spec.ts` | 84 | 10.2 min | webkit, shard 13, repeat |
| `shell.spec.ts` | 234 | 9.6 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.7 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 7.4 min | webkit, shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.0 min | shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 8 |
| `ad-page.spec.ts` | 104 | 6.7 min | webkit, shard 14 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 15 |
| `photo-pipeline.spec.ts` | 74 | 6.4 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 6.3 min | shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 9 |
| `admin-roles.spec.ts` | 30 | 6.2 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 5.8 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 13 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.4 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 36 | 4.2 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 4.0 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 6 |
| `admin-translations-governance.spec.ts` | 24 | 3.8 min | smoke, shard 12 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 3.2 min | webkit, shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 16 |
| `failure-crawl-public.spec.ts` | 26 | 3.0 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 11 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 36 | 2.3 min | shard 13, repeat |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 4 |
| `legal-certify.spec.ts` | 48 | 2.2 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 9 |
| `admin-guides.spec.ts` | 14 | 2.0 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 1 |
| `admin-services.spec.ts` | 36 | 1.9 min | shard 10, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.9 min | smoke, webkit, shard 5 |
| `i18n-bundle.spec.ts` | 18 | 1.7 min | smoke, shard 6, repeat |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 8 |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 1 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 6 |
| `phone-frame.spec.ts` | 18 | 1.3 min | shard 5 |
| `one-line-slots.spec.ts` | 30 | 1.2 min | shard 4, repeat |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 4 |
| `press.spec.ts` | 22 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 15 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 6 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 15 |
| `layout.spec.ts` | 18 | 0.8 min | webkit, shard 7 |
| `settings.spec.ts` | 16 | 0.7 min | shard 2 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 9 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 292.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 79.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.1 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46422573149-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46422573149-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 46422573149-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46422573149-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 2, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 3, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46422573149-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46422573149-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46422573149-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46422573149-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 46422573149-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 35 (pool 3, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 46422573149-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46422573149-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 3, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46422573149-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46422573149-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 65 (pool 1, fresh 64)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 98 user(s) owned by process 46422573149-local-repeat
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 46422573149-local-repeat
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
