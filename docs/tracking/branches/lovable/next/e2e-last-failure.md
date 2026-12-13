# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49124212726 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49124212726
- Commit: `43df3cd2c0941d1c56ec94a22f03e46489f8d641`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9298b67137e2… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 552 s, largest 647 s (lane 8, +17 %); within the 25 % limit
- Written (UTC): 2026-12-13T15:11:29.851Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog

- Source: `shard 2`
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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-Ddk3UQma.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the large map failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/map-large-D8A8UWjE.js
[client-error] console.error: [client-error] the map failed to load: Unable to preload CSS for http://127.0.0.1:4173/assets/leaflet-vh-t_kPv.css
[client-error] request failed: GET /assets/sw-register-Ddk3UQma.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-hnwgf_Vf.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/map-large-D8A8UWjE.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/leaflet-vh-t_kPv.css (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/map/tiles (net::ERR_INTERNET_DISCONNECTED)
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

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

81 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 1, shard 16 |
| `screening-start screening job [account id] first refused transport` | 8 | shard 12, shard 13, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `screening-start screening job [account id] second refused transport` | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 1, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 8 · Sources: shard 12, shard 13, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · @private-identity IG-3 attributes: a changed file cannot be committed and previe ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-13T14:57:04.796Z | 5.7 min |
| email | 2026-12-13T14:56:57.037Z | 0.3 min |
| webkit | 2026-12-13T14:57:18.823Z | 11.4 min |
| shard 1 | 2026-12-13T15:00:32.472Z | 10.1 min |
| shard 2 | 2026-12-13T14:58:01.944Z | 10.3 min |
| shard 3 | 2026-12-13T14:57:51.210Z | 9.7 min |
| shard 4 | 2026-12-13T15:00:38.388Z | 7.3 min |
| shard 5 | 2026-12-13T14:57:09.297Z | 8.6 min |
| shard 6 | 2026-12-13T14:57:09.905Z | 8.3 min |
| shard 7 | 2026-12-13T14:57:56.995Z | 10.2 min |
| shard 8 | 2026-12-13T14:58:38.323Z | 10.8 min |
| shard 9 | 2026-12-13T14:57:17.681Z | 7.9 min |
| shard 10 | 2026-12-13T14:58:52.138Z | 8.6 min |
| shard 11 | 2026-12-13T14:58:11.210Z | 10.7 min |
| shard 12 | 2026-12-13T14:57:36.814Z | 8.7 min |
| shard 13 | 2026-12-13T14:57:06.075Z | 8.2 min |
| shard 14 | 2026-12-13T14:57:18.960Z | 9.1 min |
| shard 15 | 2026-12-13T14:58:34.915Z | 8.7 min |
| shard 16 | 2026-12-13T14:57:20.324Z | 10.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.0 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.3 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.3 min | shard 3 |
| `auth-signout.spec.ts` | 48 | 7.8 min | webkit, shard 11 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 4 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 6 |
| `admin-services.spec.ts` | 48 | 5.9 min | smoke, shard 10 |
| `ad-page.spec.ts` | 104 | 5.9 min | webkit, shard 2 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 16 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 6 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.7 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 15 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 3 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.3 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 4.2 min | webkit, shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 4.1 min | smoke, shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 7 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 4 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 15 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.8 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 18 | 2.7 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 5 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 12 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 9 |
| `phone-frame.spec.ts` | 28 | 1.7 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 2 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 1 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 11 |
| `press.spec.ts` | 22 | 1.0 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 1 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 2 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 6 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 12 |
| `settings.spec.ts` | 16 | 0.8 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 10 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 4 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 3 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 15 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 13 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 13 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 3 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 8 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 8 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 303.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 87.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 80.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 60.9 s |
