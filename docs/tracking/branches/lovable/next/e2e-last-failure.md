# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53210875207 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53210875207
- Commit: `b11a569bafcf5011795367989a8700ea1c292f71`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f1bd37282969… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 663 s, largest 847 s (lane 14, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2027-01-01T23:02:36.604Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 8` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 8`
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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-D1Hay6We.js
[client-error] request failed: GET /assets/sw-register-D1Hay6We.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-B8wjS7U5.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - heading "Saved" [level=1] [ref=e207]
      - main [ref=e203]:
        - main [ref=e204]:
          - generic [ref=e205]:
            - button "Guide" [ref=e209] [cursor=pointer]:
              - img
              - text: Guide
          - paragraph [ref=e210]: You have not saved any ads yet. Tap the heart on an ad to keep it here.
          - list
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

83 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 7, shard 14 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 10, shard 14, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 14 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 10, shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 10 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 7, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PW-162 (e) a basis emptied by a specification change after the title step leaves ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 10, shard 14, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · CT-12 lifecycle: a retired category is reactivated through step-up ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 10, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · DLG-E13 the fullest Filters panel: each date box's calendar opens inside the pan ×1 · MLP-3 My Listings opens its own page; signed out, the page asks to sign in ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): DLG-E13 the fullest Filters panel: each date box's calendar opens inside the pan ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-01T22:45:26.826Z | 5.9 min |
| email | 2027-01-01T22:47:07.741Z | 0.4 min |
| webkit | 2027-01-01T22:45:14.636Z | 12.2 min |
| shard 1 | 2027-01-01T22:45:18.429Z | 10.2 min |
| shard 2 | 2027-01-01T22:45:53.708Z | 11.9 min |
| shard 3 | 2027-01-01T22:45:41.440Z | 10.6 min |
| shard 4 | 2027-01-01T22:46:56.051Z | 12.3 min |
| shard 5 | 2027-01-01T22:48:25.567Z | 9.5 min |
| shard 6 | 2027-01-01T22:45:34.427Z | 10.1 min |
| shard 7 | 2027-01-01T22:44:59.255Z | 10.2 min |
| shard 8 | 2027-01-01T22:45:39.763Z | 11.9 min |
| shard 9 | 2027-01-01T22:46:09.992Z | 12.0 min |
| shard 10 | 2027-01-01T22:45:04.116Z | 9.3 min |
| shard 11 | 2027-01-01T22:49:19.917Z | 12.2 min |
| shard 12 | 2027-01-01T22:45:55.821Z | 9.0 min |
| shard 13 | 2027-01-01T22:45:27.019Z | 10.0 min |
| shard 14 | 2027-01-01T22:46:08.208Z | 14.1 min |
| shard 15 | 2027-01-01T22:46:12.574Z | 12.9 min |
| shard 16 | 2027-01-01T22:46:16.887Z | 10.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.7 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.4 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.1 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.5 min | shard 3 |
| `import-security.spec.ts` | 36 | 8.7 min | shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 9 |
| `admin-translations-console.spec.ts` | 50 | 6.9 min | smoke, shard 5 |
| `admin-listings.spec.ts` | 82 | 6.7 min | webkit, shard 6 |
| `admin-services.spec.ts` | 48 | 6.6 min | smoke, shard 13 |
| `admin-categories-console.spec.ts` | 36 | 6.6 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 10 |
| `admin-locations.spec.ts` | 46 | 6.5 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 6.3 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.0 min | shard 16 |
| `failure-crawl-public.spec.ts` | 38 | 6.0 min | shard 11 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 5.7 min | shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 5.5 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 4.9 min | shard 14 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 9 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.8 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 4.8 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 8 |
| `ad-page.spec.ts` | 104 | 4.5 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 13 |
| `admin-attributes-editor.spec.ts` | 38 | 4.4 min | shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 4 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 2 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 16 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.1 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 15 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 8 |
| `admin-guides.spec.ts` | 28 | 3.7 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 26 | 3.5 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 12 |
| `search-rules.spec.ts` | 14 | 3.2 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.1 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 10 |
| `admin-attributes-import.spec.ts` | 44 | 2.3 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 3 |
| `exchange-rates.spec.ts` | 10 | 2.1 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 12 |
| `press.spec.ts` | 22 | 1.8 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 5 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 13 |
| `saved-searches.spec.ts` | 32 | 1.7 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 4 |
| `phone-frame.spec.ts` | 30 | 1.6 min | shard 13 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 1.4 min | shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 3 |
| `posting-routes-catalog.spec.ts` | 32 | 1.2 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 1 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 12 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 15 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 14 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 5 |
| `post-wizard-market.spec.ts` | 4 | 0.9 min | shard 7 |
| `find.spec.ts` | 32 | 0.8 min | shard 16 |
| `permissions-move.spec.ts` | 8 | 0.8 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 7 |
| `messages-safety.spec.ts` | 26 | 0.7 min | shard 11 |
| `settings.spec.ts` | 16 | 0.7 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 11 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 9 |
| `messages-seller-tools.spec.ts` | 30 | 0.6 min | shard 9 |
| `messages-deny.spec.ts` | 26 | 0.6 min | shard 11 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 10 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 15 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 14 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 9 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `offline.spec.ts` | 2 | 0.3 min | shard 8 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 2 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 14 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `shops.spec.ts` | 6 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 12 |
| `seller-profile.spec.ts` | 6 | 0.2 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 7 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.6 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-83 /admin/safety as staff: loads clean and says every failed read | mobile-360 | 65.7 s |
