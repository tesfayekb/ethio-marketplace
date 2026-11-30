# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 46375826987 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46375826987
- Commit: `0ab2fb19c3cd3a7d9e8b5078fd3a3fae651870b6`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-03f699bca471… (0 read)
- Repeat: 29 of 61 tests repeated — specs directly changed 0/0, importers of a changed helper 4/7; budget 934 s
- Measured lane spread (DEC-375 b): mean 542 s, largest 659 s (lane 1, +22 %); within the 25 % limit
- Written (UTC): 2026-11-30T08:07:53.442Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 12` · dialogs.spec.ts › one dialog look (turn S6-1) › DLG-E5 focus goes in on open and back to the trigger on Escape; the page does not move — Error: style-dialog: the trigger did not move

## Flaky bodies (DEC-078)

### dialogs.spec.ts › one dialog look (turn S6-1) › DLG-E5 focus goes in on open and back to the trigger on Escape; the page does not move

- Source: `shard 12`
- Project: `desktop-1280`

```text
Error: style-dialog: the trigger did not move

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
    341.03125,
-   -3259.625,
+   500.375,
  ]
--- further error 1 ---
Error: style-dialog: the trigger did not move

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
    341.03125,
-   -3259.625,
+   500.375,
  ]

  348 |       await expect(page.getByTestId(trigger)).toBeFocused();
  349 |       const { after } = await layoutBoxes({ after: page.getByTestId(trigger) });
> 350 |       expect([after.x, after.y], `${id}: the trigger did not move`).toEqual([at.x, at.y]);
      |                                                                     ^
  351 |     }
  352 |   });
  353 |
```

Context:

```text
          - listitem [ref=e1736]:
            - generic [ref=e1737]: About
          - listitem [ref=e1738]:
            - generic [ref=e1739]: Contact
      - navigation "Help" [ref=e1740]:
        - heading "Help" [level=2] [ref=e1741]
        - list [ref=e1742]:
          - listitem [ref=e1743]:
            - generic [ref=e1744]: Safety
      - navigation "Legal" [ref=e1745]:
        - heading "Legal" [level=2] [ref=e1746]
        - list [ref=e1747]:
          - listitem [ref=e1748]:
            - link "Terms" [ref=e1749] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e1750]:
            - link "Privacy" [ref=e1751] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e1753]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 6, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 13 |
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
| smoke | 2026-11-30T07:46:09.277Z | 4.8 min |
| email | 2026-11-30T07:48:39.754Z | 0.3 min |
| webkit | 2026-11-30T07:48:52.905Z | 10.1 min |
| shard 1 | 2026-11-30T07:46:18.811Z | 11.0 min |
| shard 2 | 2026-11-30T07:46:49.461Z | 9.7 min |
| shard 3 | 2026-11-30T07:47:22.375Z | 8.8 min |
| shard 4 | 2026-11-30T07:46:04.046Z | 8.0 min |
| shard 5 | 2026-11-30T07:47:08.541Z | 10.3 min |
| shard 6 | 2026-11-30T07:46:41.647Z | 8.5 min |
| shard 7 | 2026-11-30T07:46:53.787Z | 8.5 min |
| shard 8 | 2026-11-30T07:46:36.863Z | 8.0 min |
| shard 9 | 2026-11-30T07:46:49.451Z | 10.4 min |
| shard 10 | 2026-11-30T07:49:08.322Z | 10.2 min |
| shard 11 | 2026-11-30T07:46:41.959Z | 7.0 min |
| shard 12 | 2026-11-30T07:46:42.343Z | 8.0 min |
| shard 13 | 2026-11-30T07:46:32.324Z | 8.1 min |
| shard 14 | 2026-11-30T07:46:51.104Z | 8.7 min |
| shard 15 | 2026-11-30T07:47:02.053Z | 9.0 min |
| shard 16 | 2026-11-30T07:46:54.999Z | 10.3 min |
| repeat | 2026-11-30T07:52:42.967Z | 14.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 28 | 11.9 min | shard 1, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 2 |
| `failure-crawl-public.spec.ts` | 78 | 8.2 min | shard 16, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.8 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 6 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.0 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.5 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 42 | 6.1 min | shard 3, repeat |
| `admin-roles.spec.ts` | 30 | 6.0 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 48 | 5.9 min | shard 6, repeat |
| `photo-pipeline.spec.ts` | 74 | 5.6 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 8 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 5.3 min | shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 11 |
| `dialogs.spec.ts` | 36 | 5.2 min | webkit, shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 9 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 12 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 7 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 4.2 min | webkit, shard 10 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 15 |
| `admin-translations-governance.spec.ts` | 24 | 3.6 min | smoke, shard 7 |
| `posting-routes.spec.ts` | 80 | 3.4 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 2.7 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 11 |
| `legal-admin.spec.ts` | 48 | 2.5 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 8 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 16 |
| `legal-certify.spec.ts` | 48 | 2.0 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 14 |
| `admin-guides.spec.ts` | 14 | 1.9 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 13 |
| `phone-frame.spec.ts` | 18 | 1.6 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 10 | 1.5 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 7 |
| `user-guides.spec.ts` | 18 | 1.3 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 8 |
| `press.spec.ts` | 22 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 5 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 9 |
| `settings.spec.ts` | 16 | 0.7 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `layout.spec.ts` | 18 | 0.4 min | webkit, shard 2 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 1 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 5 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 9 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 280.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 84.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 60.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 59.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 58.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 56.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 54.8 s |
