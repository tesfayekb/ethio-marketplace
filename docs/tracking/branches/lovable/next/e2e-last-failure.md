# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47756664449 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47756664449
- Commit: `225bb800b6a8a104f0265c7b9ed1d64c0ad38112`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c72edf21cd06… (0 read)
- Repeat: 25 of 91 tests repeated — specs directly changed 2/2, importers of a changed helper 1/9; budget 964 s
- Measured lane spread (DEC-375 b): mean 509 s, largest 628 s (lane 13, +23 %); within the 25 % limit
- Written (UTC): 2026-12-07T05:49:25.572Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 5` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  32 |     await expect(line).toHaveCount(0);
  33 |     await expect(page.getByTestId("saved-empty")).toBeVisible();
> 34 |     await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
     |                                                        ^
  35 |   });
  36 | });
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-BgvsCTBH.js
[client-error] request failed: GET /assets/sw-register-BgvsCTBH.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-CyO4hspZ.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
          - listitem [ref=e163]:
            - generic [ref=e164]: About
          - listitem [ref=e165]:
            - generic [ref=e166]: Contact
      - navigation "Help" [ref=e167]:
        - heading "Help" [level=2] [ref=e168]
        - list [ref=e169]:
          - listitem [ref=e170]:
            - generic [ref=e171]: Safety
      - navigation "Legal" [ref=e172]:
        - heading "Legal" [level=2] [ref=e173]
        - list [ref=e174]:
          - listitem [ref=e175]:
            - link "Terms" [ref=e176] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e177]:
            - link "Privacy" [ref=e178] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e180]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 5 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 15 |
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

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 150 of 150

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-07T05:33:50.219Z | 6.7 min |
| email | 2026-12-07T05:32:49.851Z | 0.3 min |
| webkit | 2026-12-07T05:34:03.103Z | 14.4 min |
| shard 1 | 2026-12-07T05:33:34.538Z | 9.1 min |
| shard 2 | 2026-12-07T05:32:57.944Z | 8.0 min |
| shard 3 | 2026-12-07T05:35:33.658Z | 7.7 min |
| shard 4 | 2026-12-07T05:33:37.928Z | 8.3 min |
| shard 5 | 2026-12-07T05:33:40.067Z | 9.3 min |
| shard 6 | 2026-12-07T05:33:57.361Z | 9.4 min |
| shard 7 | 2026-12-07T05:33:59.692Z | 9.1 min |
| shard 8 | 2026-12-07T05:33:06.185Z | 7.4 min |
| shard 9 | 2026-12-07T05:34:17.751Z | 8.3 min |
| shard 10 | 2026-12-07T05:34:28.111Z | 7.5 min |
| shard 11 | 2026-12-07T05:33:11.140Z | 7.8 min |
| shard 12 | 2026-12-07T05:36:09.751Z | 7.2 min |
| shard 13 | 2026-12-07T05:36:00.968Z | 10.5 min |
| shard 14 | 2026-12-07T05:33:37.203Z | 8.0 min |
| shard 15 | 2026-12-07T05:33:04.482Z | 9.3 min |
| shard 16 | 2026-12-07T05:33:33.261Z | 8.8 min |
| repeat | 2026-12-07T05:34:51.323Z | 13.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 102 | 11.7 min | smoke, shard 15, repeat |
| `failure-crawl-admin-system.spec.ts` | 30 | 11.2 min | shard 5, repeat |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.5 min | shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `dialogs.spec.ts` | 36 | 7.0 min | webkit, shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.9 min | shard 13 |
| `admin-roles.spec.ts` | 32 | 6.4 min | shard 7 |
| `admin-translations-console.spec.ts` | 48 | 5.9 min | smoke, shard 11 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 8 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 10 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 12 |
| `admin-shell.spec.ts` | 36 | 4.7 min | shard 4, repeat |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.7 min | shard 13 |
| `ad-page.spec.ts` | 104 | 4.6 min | webkit, shard 12 |
| `posting-routes.spec.ts` | 80 | 4.5 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 5 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 5 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 9 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.8 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 12 |
| `failure-crawl-public.spec.ts` | 28 | 3.2 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 3.1 min | webkit, shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 1 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 3 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 15 |
| `admin-attributes-import.spec.ts` | 40 | 2.7 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 12 |
| `admin-guides.spec.ts` | 14 | 2.0 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 1 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 10 | 1.8 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 8 |
| `press.spec.ts` | 22 | 1.6 min | shard 6 |
| `phone-frame.spec.ts` | 18 | 1.4 min | shard 7 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 11 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 10 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 2 |
| `screening-pipeline.spec.ts` | 44 | 0.9 min | smoke, shard 4 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 10 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 14 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 6 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 6 |
| `settings.spec.ts` | 16 | 0.6 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 13 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 3 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 11 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `rbac.spec.ts` | 6 | 0.3 min | shard 6 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `offline.spec.ts` | 2 | 0.2 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `screening-judge.spec.ts` | 10 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 277.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 138.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 64.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.4 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 61.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.6 s |
