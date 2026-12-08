# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48054355534 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48054355534
- Commit: `bd5a4687fc85dab0aaf348ae5fbdb740531e8400`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-37c896618e66… (0 read)
- Repeat: 118 of 1622 tests repeated — specs directly changed 2/2, importers of a changed helper 9/135; budget 972 s
- Measured lane spread (DEC-375 b): mean 506 s, largest 628 s (lane 6, +24 %); within the 25 % limit
- Written (UTC): 2026-12-08T12:15:55.959Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 10` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 10`
- Project: `desktop-1280`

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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-DQ71dkEg.js
[client-error] request failed: GET /assets/sw-register-DQ71dkEg.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-CKjS0k9m.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e216]: Contact
      - navigation "Help" [ref=e217]:
        - heading "Help" [level=2] [ref=e218]
        - list [ref=e219]:
          - listitem [ref=e220]:
            - generic [ref=e221]: Safety
          - listitem [ref=e222]:
            - link "Why ads are refused" [ref=e223] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e224]:
        - heading "Legal" [level=2] [ref=e225]
        - list [ref=e226]:
          - listitem [ref=e227]:
            - link "Terms" [ref=e228] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e229]:
            - link "Privacy" [ref=e230] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e232]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 14 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4 · CL-E10 the account menu's parts equal the other lists' (360, dark) ×2 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×2

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 154 of 154

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-08T11:59:21.704Z | 7.0 min |
| email | 2026-12-08T11:58:38.330Z | 0.3 min |
| webkit | 2026-12-08T11:58:44.482Z | 10.5 min |
| shard 1 | 2026-12-08T11:58:51.972Z | 8.8 min |
| shard 2 | 2026-12-08T11:59:11.184Z | 9.0 min |
| shard 3 | 2026-12-08T11:59:15.225Z | 8.3 min |
| shard 4 | 2026-12-08T11:59:20.994Z | 8.3 min |
| shard 5 | 2026-12-08T11:59:00.916Z | 8.6 min |
| shard 6 | 2026-12-08T11:59:30.069Z | 10.5 min |
| shard 7 | 2026-12-08T11:59:18.675Z | 8.4 min |
| shard 8 | 2026-12-08T11:59:18.284Z | 8.1 min |
| shard 9 | 2026-12-08T12:00:24.193Z | 7.8 min |
| shard 10 | 2026-12-08T11:59:07.855Z | 9.0 min |
| shard 11 | 2026-12-08T11:59:10.783Z | 7.6 min |
| shard 12 | 2026-12-08T11:58:34.118Z | 8.5 min |
| shard 13 | 2026-12-08T12:02:15.904Z | 7.6 min |
| shard 14 | 2026-12-08T12:01:48.260Z | 8.3 min |
| shard 15 | 2026-12-08T11:58:40.535Z | 7.7 min |
| shard 16 | 2026-12-08T11:58:37.146Z | 8.5 min |
| repeat | 2026-12-08T11:59:11.426Z | 15.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 12.3 min | webkit, shard 12, repeat |
| `shell.spec.ts` | 234 | 9.3 min | shard 2 |
| `failure-crawl-admin-system.spec.ts` | 22 | 8.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.2 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 10 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 7 |
| `admin-listings.spec.ts` | 82 | 5.6 min | webkit, shard 8 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 7 |
| `legal-certify.spec.ts` | 150 | 5.4 min | shard 10, repeat |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 6 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 16 |
| `admin-translations-governance.spec.ts` | 32 | 4.5 min | smoke, shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 16 |
| `admin-services.spec.ts` | 38 | 4.4 min | smoke, shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 7 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.1 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 11 |
| `sage-bands.spec.ts` | 76 | 3.8 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 16 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 9 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 3 |
| `screening-pipeline.spec.ts` | 138 | 2.9 min | smoke, shard 15, repeat |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 14 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.7 min | shard 13 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 5 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 10 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 2.2 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 4 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 8 |
| `admin-guides.spec.ts` | 14 | 1.9 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 10 | 1.7 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 11 |
| `ad-page-doors.spec.ts` | 90 | 1.3 min | shard 15, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 5 |
| `press.spec.ts` | 22 | 1.0 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 13 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 12 |
| `settings.spec.ts` | 16 | 0.9 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 7 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 16 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 1 |
| `admin-errors.spec.ts` | 12 | 0.8 min | shard 7, repeat |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `screening-judge.spec.ts` | 20 | 0.5 min | shard 14 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 2 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 2, repeat |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 1 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 14 |
| `my-listings-screening.spec.ts` | 10 | 0.4 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `admin-ai-calls.spec.ts` | 6 | 0.3 min | shard 4, repeat |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 6 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 3, repeat |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `offline.spec.ts` | 2 | 0.2 min | shard 10 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `error-reports.spec.ts` | 12 | 0.2 min | shard 5, repeat |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 7, repeat |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 16 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 8, repeat |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 70.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.6 s |
