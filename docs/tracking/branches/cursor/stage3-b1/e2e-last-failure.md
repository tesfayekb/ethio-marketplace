# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50303152457 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50303152457
- Commit: `5b628cb5589ef467517c13fd4cd60e6f0d1dd70b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f12ec0219a43… (0 read)
- Repeat: 89 of 1712 tests repeated — specs directly changed 1/1, importers of a changed helper 10/147; budget 1051 s
- Measured lane spread (DEC-375 b): mean 550 s, largest 647 s (lane 8, +18 %); within the 25 % limit
- Written (UTC): 2026-12-18T13:37:47.921Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 12` · ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog

- Source: `shard 12`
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


  1206 |       await refresh.focus();
  1207 |       await expect(refresh, "the person can reach Refresh inside the dialog").toBeFocused();
> 1208 |       await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
       |                                                          ^
  1209 |     } finally {
  1210 |       await page.context().setOffline(false);
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-BqI5jtrc.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the large map failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/map-large-ngB9LB-H.js
[client-error] console.error: [client-error] the map failed to load: Unable to preload CSS for http://127.0.0.1:4173/assets/leaflet-vh-t_kPv.css
[client-error] request failed: GET /assets/sw-register-BqI5jtrc.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-BKdCeLhv.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/map-large-ngB9LB-H.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/leaflet-vh-t_kPv.css (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/map/tiles (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - dialog "Location" [ref=e2]:
    - generic [ref=e4]:
      - img [ref=e6]
      - heading "Location" [level=2] [ref=e10]
    - generic [ref=e12]:
      - alert [ref=e15]:
        - generic [ref=e16]: Part of this page didn't load. Check your connection, then refresh the page.
        - button "Refresh page" [active] [ref=e17] [cursor=pointer]
      - paragraph [ref=e18]: The ad's area, about 500 metres across.
    - generic [ref=e19]:
      - generic [ref=e20]: Part of this page didn't load. Check your connection, then refresh the page.
      - button "Refresh page" [ref=e21] [cursor=pointer]
      - button "Close" [ref=e22] [cursor=pointer]:
        - img
    - button "Close" [ref=e23] [cursor=pointer]:
      - img [ref=e24]
      - generic [ref=e27]: Close
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 8, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 11 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 8, shard 13 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 8 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 8 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · SO-14 a refresh the server refuses ends the session once: the notice offers sign ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-18T13:22:51.601Z | 6.3 min |
| email | 2026-12-18T13:20:41.138Z | 0.3 min |
| webkit | 2026-12-18T13:21:51.389Z | 14.9 min |
| shard 1 | 2026-12-18T13:21:37.849Z | 8.9 min |
| shard 2 | 2026-12-18T13:23:00.878Z | 9.2 min |
| shard 3 | 2026-12-18T13:21:54.852Z | 10.2 min |
| shard 4 | 2026-12-18T13:21:26.168Z | 8.3 min |
| shard 5 | 2026-12-18T13:21:16.527Z | 7.5 min |
| shard 6 | 2026-12-18T13:21:40.326Z | 9.3 min |
| shard 7 | 2026-12-18T13:22:45.565Z | 10.5 min |
| shard 8 | 2026-12-18T13:22:00.250Z | 10.8 min |
| shard 9 | 2026-12-18T13:21:03.310Z | 8.4 min |
| shard 10 | 2026-12-18T13:21:08.245Z | 8.3 min |
| shard 11 | 2026-12-18T13:21:50.408Z | 9.6 min |
| shard 12 | 2026-12-18T13:24:50.622Z | 8.5 min |
| shard 13 | 2026-12-18T13:23:34.385Z | 8.8 min |
| shard 14 | 2026-12-18T13:21:23.693Z | 10.6 min |
| shard 15 | 2026-12-18T13:20:45.810Z | 9.0 min |
| shard 16 | 2026-12-18T13:21:23.951Z | 9.1 min |
| repeat | 2026-12-18T13:21:25.490Z | 11.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 12.8 min | webkit, shard 12, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 14 | 9.0 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.4 min | webkit, shard 8 |
| `dialogs.spec.ts` | 36 | 7.3 min | webkit, shard 2 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.1 min | shard 14 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 15 |
| `admin-listings.spec.ts` | 82 | 5.7 min | webkit, shard 5 |
| `admin-services.spec.ts` | 48 | 5.7 min | smoke, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.1 min | shard 3 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 11 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 13 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.2 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.9 min | webkit, shard 13 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.8 min | webkit, shard 14 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 3.0 min | webkit, shard 6 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 14 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 8 |
| `admin-guides.spec.ts` | 24 | 2.6 min | shard 11 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.6 min | shard 1 |
| `one-line-slots-admin.spec.ts` | 20 | 2.4 min | shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 14 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 15 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 2 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 11 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 8 |
| `ad-page-doors.spec.ts` | 90 | 1.2 min | shard 4, repeat |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 7 |
| `press.spec.ts` | 22 | 1.1 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 5 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 1 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 2 |
| `settings.spec.ts` | 16 | 1.0 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 14 |
| `admin-errors.spec.ts` | 12 | 0.8 min | shard 9, repeat |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `messages-deny.spec.ts` | 48 | 0.6 min | shard 13, repeat |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 7 |
| `ad-translation-jobs.spec.ts` | 48 | 0.5 min | smoke, shard 5, repeat |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 14, repeat |
| `ad-translation-counts.spec.ts` | 42 | 0.5 min | smoke, shard 6, repeat |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 11 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 16 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 13 |
| `admin-ai-calls.spec.ts` | 6 | 0.3 min | shard 1, repeat |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 9 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 15 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 6 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 9 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 3 |
| `error-reports.spec.ts` | 12 | 0.2 min | shard 10, repeat |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 9, repeat |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 7, repeat |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.2 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | mobile-360 | 65.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.7 s |
