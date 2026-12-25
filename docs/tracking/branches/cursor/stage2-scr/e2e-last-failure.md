# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51802601570 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51802601570
- Commit: `d2b27cbeb2c3c1b67a73635245aaf8cfd7930456`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-1e803d85c75c… (0 read)
- Repeat: 40 of 57 tests repeated — specs directly changed 4/4, importers of a changed helper 1/1; budget 1058 s
- Measured lane spread (DEC-375 b): mean 609 s, largest 778 s (lane 11, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-25T15:19:01.314Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 6` · ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog

- Source: `shard 6`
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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-HtlMQ98j.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the map failed to load: Unable to preload CSS for http://127.0.0.1:4173/assets/leaflet-vh-t_kPv.css
[client-error] console.error: [client-error] the large map failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/map-large-KiKBoI20.js
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/leaflet-vh-t_kPv.css (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/map-large-KiKBoI20.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/map/tiles (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/listing_questions (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
                      - heading [level=1]: E2E ad page local-x xjroagau
                    - heading [level=3]: Description
                    - heading [level=3]: Location
                    - heading [level=3]: Meet, inspect, then pay — no deposit, no payment link, no code
                            - alert:
                              - generic: Part of this page didn't load. Check your connection, then refresh the page.
                              - button: Refresh page
            - alert:
              - generic: Questions and answers
              - paragraph: We couldn't connect. Check your connection and try again.
              - button: Retry
            - alert:
              - generic: Similar ads
              - paragraph: We couldn't connect. Check your connection and try again.
              - button: Retry
      - alert [ref=e15]:
        - generic [ref=e16]: Part of this page didn't load. Check your connection, then refresh the page.
        - button "Refresh page" [active] [ref=e17] [cursor=pointer]
        - main:
          - main:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 14, shard 15 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 2, shard 6, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 16 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 6 |
| `categories file too large` (quiet) | 2 | shard 16 |
| `categories nulByte` (quiet) | 2 | shard 16 |
| `categories unknownColumn` (quiet) | 2 | shard 16 |
| `countries badHeader` (quiet) | 2 | shard 16 |
| `countries nulByte` (quiet) | 2 | shard 16 |
| `countries tooManyRows` (quiet) | 2 | shard 16 |
| `countries unknownColumn` (quiet) | 2 | shard 16 |
| `countries wrongFile` (quiet) | 2 | shard 16 |
| `definitions nulByte` (quiet) | 2 | shard 16 |
| `definitions tooManyRows` (quiet) | 2 | shard 16 |
| `definitions unknownColumn` (quiet) | 2 | shard 16 |
| `links unknownColumn` (quiet) | 2 | shard 16 |
| `locations badHeader` (quiet) | 2 | shard 16 |
| `locations file too large` (quiet) | 2 | shard 16 |
| `locations nulByte` (quiet) | 2 | shard 16 |
| `locations unknownColumn` (quiet) | 2 | shard 16 |
| `locations wrongFile` (quiet) | 2 | shard 16 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 14, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · CT-7 step-up: the server refuses the write until AAL2 is proven ×1 · CT-8 every verb is reachable from the editor with no horizontal scroll ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 2, shard 6, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · CT-8 every verb is reachable from the editor with no horizontal scroll ×1 · FCR-51 /admin/attributes as staff: loads clean and says every failed read ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · RP-8 Amharic + no horizontal overflow ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T14:56:21.217Z | 6.5 min |
| email | 2026-12-25T14:56:13.794Z | 0.3 min |
| webkit | 2026-12-25T14:56:20.554Z | 11.7 min |
| shard 1 | 2026-12-25T14:59:35.693Z | 12.6 min |
| shard 2 | 2026-12-25T14:59:34.143Z | 10.8 min |
| shard 3 | 2026-12-25T14:56:21.387Z | 8.8 min |
| shard 4 | 2026-12-25T14:56:27.918Z | 10.2 min |
| shard 5 | 2026-12-25T14:57:00.502Z | 8.4 min |
| shard 6 | 2026-12-25T14:57:06.632Z | 9.9 min |
| shard 7 | 2026-12-25T14:56:17.469Z | 9.5 min |
| shard 8 | 2026-12-25T14:59:09.534Z | 11.4 min |
| shard 9 | 2026-12-25T14:59:49.993Z | 8.5 min |
| shard 10 | 2026-12-25T14:55:48.618Z | 7.8 min |
| shard 11 | 2026-12-25T14:57:14.804Z | 13.0 min |
| shard 12 | 2026-12-25T14:56:53.703Z | 11.2 min |
| shard 13 | 2026-12-25T14:56:24.707Z | 9.7 min |
| shard 14 | 2026-12-25T14:56:58.595Z | 12.6 min |
| shard 15 | 2026-12-25T14:56:50.391Z | 9.6 min |
| shard 16 | 2026-12-25T14:56:23.424Z | 8.4 min |
| repeat | 2026-12-25T14:56:22.794Z | 13.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 19.8 min | smoke, shard 8, repeat |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 10.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.6 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.1 min | shard 4 |
| `admin-screening.spec.ts` | 64 | 7.6 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 6.8 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 6.6 min | shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 5 |
| `post-wizard-place.spec.ts` | 40 | 6.4 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.4 min | shard 14 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.7 min | shard 14 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 7 |
| `admin-monetisation.spec.ts` | 34 | 5.6 min | smoke, shard 11 |
| `ad-page.spec.ts` | 104 | 5.5 min | webkit, shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 4.8 min | webkit, shard 16 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 4.7 min | shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.7 min | shard 8 |
| `admin-translations-governance.spec.ts` | 40 | 4.6 min | smoke, shard 16, repeat |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 4.5 min | shard 1 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 4 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 5 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 3.6 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 2 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.3 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 16 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 9 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 13 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 20 | 2.4 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 9 |
| `phone-frame.spec.ts` | 28 | 2.1 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 15 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 15 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 8 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 14 |
| `press.spec.ts` | 22 | 1.2 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 10 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 10 |
| `settings.spec.ts` | 16 | 0.9 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 13 |
| `notice-control.spec.ts` | 42 | 0.8 min | shard 11, repeat |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 11 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 12 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 16 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.7 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 14 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `find.spec.ts` | 24 | 0.4 min | shard 7 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 9 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 6 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 10 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 11 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `seller-profile.spec.ts` | 18 | 0.3 min | shard 2, repeat |
| `rbac.spec.ts` | 6 | 0.3 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 11 |
| `admin-ai-providers.spec.ts` | 30 | 0.2 min | shard 3, repeat |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 7 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 4 |
| `shops.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 13 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `staff-inbox.spec.ts` | 10 | 0.2 min | shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 89.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 87.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 67.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.6 s |
