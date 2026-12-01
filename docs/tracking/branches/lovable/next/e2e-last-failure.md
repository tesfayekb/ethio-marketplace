# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46566850733
- Commit: `6ba7d0a20669b1ecad0ebb36b5062a1a86636c2e`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0a12ce48ce43… (0 read)
- Repeat: 46 of 163 tests repeated — specs directly changed 2/3, importers of a changed helper 0/0; budget 878 s
- Measured lane spread (DEC-375 b): mean 500 s, largest 679 s (lane 13, +36 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-01T03:33:28.878Z
- Passed: 2938 · Skipped: 607 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### shell.spec.ts › L4b location picker › long location names share one band row line

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 1
Received:    4
--- further error 1 ---
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 1
Received:    4

  2744 |     if (!box) throw new Error("Missing location row");
  2745 |     // G38 (D258, R1d-c; was 32 px): the location row is one band row, 40 px.
> 2746 |     expect(Math.abs(box.height - 40)).toBeLessThanOrEqual(1);
       |                                       ^
  2747 |     const tops = await row
  2748 |       .locator("[data-testid^='location-level-']")
  2749 |       .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:2746:39
```

Context:

```text
          - listitem [ref=e276]:
            - generic [ref=e277]: About
          - listitem [ref=e278]:
            - generic [ref=e279]: Contact
      - navigation "Help" [ref=e280]:
        - heading "Help" [level=2] [ref=e281]
        - list [ref=e282]:
          - listitem [ref=e283]:
            - generic [ref=e284]: Safety
      - navigation "Legal" [ref=e285]:
        - heading "Legal" [level=2] [ref=e286]
        - list [ref=e287]:
          - listitem [ref=e288]:
            - link "Terms" [ref=e289] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e290]:
            - link "Privacy" [ref=e291] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e293]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 8` · one-line-slots-admin.spec.ts › OLS-10 the remaining admin tables stay one line — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### one-line-slots-admin.spec.ts › OLS-10 the remaining admin tables stay one line

- Source: `shard 8`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('menu')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByRole('menu')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('menu')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByRole('menu')
    14 × locator resolved to 1 element
       - unexpected value "1"


  37 |     );
  38 |   await page.keyboard.press("Escape");
> 39 |   await expect(page.getByRole("menu")).toHaveCount(0);
     |                                        ^
  40 |   expect(languages, "the switcher lists the public languages").toContain("en");
  41 |   return languages;
--- client errors of this attempt (DEC-177) ---
[client-error] request failed: POST /rest/v1/rpc/user_set_preferred_language (net::ERR_ABORTED)
```

Context:

```text
            - heading [level=2]: Legal
            - list:
              - listitem:
                - link:
                  - /url: /terms
                  - text: Terms
              - listitem:
                - link:
                  - /url: /privacy
                  - text: Privacy
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - menu "Language" [active] [ref=e1]:
    - group [ref=e2]:
      - menuitemradio "English" [checked] [ref=e3]:
        - img [ref=e6]
        - generic [ref=e9]: English
      - menuitemradio "አማርኛ" [ref=e10]:
        - generic [ref=e13]: አማርኛ
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 7, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 16 |
| `categories file too large` (quiet) | 2 | shard 7 |
| `categories nulByte` (quiet) | 2 | shard 7 |
| `categories unknownColumn` (quiet) | 2 | shard 7 |
| `countries badHeader` (quiet) | 2 | shard 7 |
| `countries nulByte` (quiet) | 2 | shard 7 |
| `countries tooManyRows` (quiet) | 2 | shard 7 |
| `countries unknownColumn` (quiet) | 2 | shard 7 |
| `countries wrongFile` (quiet) | 2 | shard 7 |
| `definitions nulByte` (quiet) | 2 | shard 7 |
| `definitions tooManyRows` (quiet) | 2 | shard 7 |
| `definitions unknownColumn` (quiet) | 2 | shard 7 |
| `links unknownColumn` (quiet) | 2 | shard 7 |
| `locations badHeader` (quiet) | 2 | shard 7 |
| `locations file too large` (quiet) | 2 | shard 7 |
| `locations nulByte` (quiet) | 2 | shard 7 |
| `locations unknownColumn` (quiet) | 2 | shard 7 |
| `locations wrongFile` (quiet) | 2 | shard 7 |
| `strings badHeader` (quiet) | 2 | shard 7 |
| `strings emptyFile` (quiet) | 2 | shard 7 |
| `strings nulByte` (quiet) | 2 | shard 7 |
| `strings tooManyRows` (quiet) | 2 | shard 7 |
| `strings unknownColumn` (quiet) | 2 | shard 7 |
| `strings wrongFile` (quiet) | 2 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T03:17:02.960Z | 4.8 min |
| email | 2026-12-01T03:16:54.858Z | 0.3 min |
| webkit | 2026-12-01T03:22:10.190Z | 10.5 min |
| shard 1 | 2026-12-01T03:17:01.052Z | 8.4 min |
| shard 2 | 2026-12-01T03:16:41.120Z | 7.7 min |
| shard 3 | 2026-12-01T03:16:49.151Z | 7.5 min |
| shard 4 | 2026-12-01T03:16:18.224Z | 7.3 min |
| shard 5 | 2026-12-01T03:16:41.563Z | 7.7 min |
| shard 6 | 2026-12-01T03:18:26.879Z | 7.4 min |
| shard 7 | 2026-12-01T03:17:25.967Z | 10.1 min |
| shard 8 | 2026-12-01T03:16:53.391Z | 7.9 min |
| shard 9 | 2026-12-01T03:16:26.547Z | 7.0 min |
| shard 10 | 2026-12-01T03:17:32.026Z | 8.4 min |
| shard 11 | 2026-12-01T03:21:16.902Z | 8.4 min |
| shard 12 | 2026-12-01T03:17:28.050Z | 9.8 min |
| shard 13 | 2026-12-01T03:16:34.645Z | 11.3 min |
| shard 14 | 2026-12-01T03:19:15.064Z | 8.7 min |
| shard 15 | 2026-12-01T03:19:52.793Z | 7.2 min |
| shard 16 | 2026-12-01T03:16:22.748Z | 8.3 min |
| repeat | 2026-12-01T03:17:10.688Z | 11.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `sage-bands.spec.ts` | 380 | 12.5 min | shard 9, repeat |
| `failure-crawl-admin-content.spec.ts` | 24 | 10.9 min | shard 13 |
| `shell.spec.ts` | 234 | 10.2 min | shard 1 |
| `import-security.spec.ts` | 36 | 8.6 min | shard 7 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.3 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.3 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.0 min | webkit, shard 11 |
| `admin-locations.spec.ts` | 46 | 6.6 min | shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 6 |
| `admin-roles.spec.ts` | 30 | 6.2 min | shard 10 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 7 |
| `admin-screening.spec.ts` | 64 | 5.3 min | webkit, shard 15 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.8 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 5 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 5 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 10 |
| `admin-translations-governance.spec.ts` | 24 | 3.5 min | smoke, shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 16 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 1 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 12 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.3 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.3 min | shard 14 |
| `legal-certify.spec.ts` | 48 | 2.2 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 15 |
| `admin-guides.spec.ts` | 14 | 2.0 min | shard 14 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 10 | 1.7 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 2 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 5 |
| `shell-bands.spec.ts` | 80 | 1.5 min | smoke, shard 4, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 10 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 11 |
| `press.spec.ts` | 22 | 1.2 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 13 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 12 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 6 |
| `admin-services.spec.ts` | 12 | 0.8 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 1 |
| `settings.spec.ts` | 16 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.6 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 1 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.0 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 281.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 59.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 59.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 58.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.5 s |
| `import-security.spec.ts` › @private-identity IG-3 attributes: a changed file cannot be committed and previews are rate limited | desktop-1280 | 56.8 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46566850733-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46566850733-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46566850733-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46566850733-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46566850733-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 4 (pool 2, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46566850733-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 46566850733-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46566850733-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46566850733-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46566850733-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 3, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 46566850733-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 46566850733-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46566850733-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46566850733-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46566850733-local-repeat
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).
