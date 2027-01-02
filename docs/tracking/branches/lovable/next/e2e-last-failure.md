# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53272132541 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53272132541
- Commit: `01e915470d8ad545814c33def465eb9622e54195`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-56f930795bfb… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 660 s, largest 819 s (lane 2, +24 %); within the 25 % limit
- Written (UTC): 2027-01-02T08:47:20.701Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 11` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 11`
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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-D8-FKORi.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] request failed: GET /assets/sw-register-D8-FKORi.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-DJ_JdO1L.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - heading "Saved" [level=1] [ref=e154]
      - main [ref=e150]:
        - main [ref=e151]:
          - generic [ref=e152]:
            - button "Guide" [ref=e156] [cursor=pointer]:
              - img
              - text: Guide
          - paragraph [ref=e157]: You have not saved any ads yet. Tap the heart on an ad to keep it here.
          - list
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 9, shard 12, shard 15 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 10, shard 15 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 3, shard 9, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 12 |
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
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 9, shard 12, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · CL-E5 the currency picker (1440, dark) ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · CL-E2 the location list (360, dark) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 10, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · CL-E2 the location list (360, dark) ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 3, shard 9, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PP-5 the policy pass refuses the cover and stores nothing ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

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
| smoke | 2027-01-02T08:30:59.739Z | 6.5 min |
| email | 2027-01-02T08:33:04.480Z | 0.3 min |
| webkit | 2027-01-02T08:31:30.442Z | 10.8 min |
| shard 1 | 2027-01-02T08:32:06.495Z | 11.3 min |
| shard 2 | 2027-01-02T08:32:32.786Z | 13.7 min |
| shard 3 | 2027-01-02T08:31:26.182Z | 11.0 min |
| shard 4 | 2027-01-02T08:34:47.761Z | 11.6 min |
| shard 5 | 2027-01-02T08:31:18.493Z | 8.9 min |
| shard 6 | 2027-01-02T08:31:21.582Z | 9.3 min |
| shard 7 | 2027-01-02T08:32:21.955Z | 10.5 min |
| shard 8 | 2027-01-02T08:31:41.308Z | 11.7 min |
| shard 9 | 2027-01-02T08:31:10.812Z | 10.5 min |
| shard 10 | 2027-01-02T08:31:10.071Z | 10.3 min |
| shard 11 | 2027-01-02T08:32:38.376Z | 11.4 min |
| shard 12 | 2027-01-02T08:32:25.368Z | 10.4 min |
| shard 13 | 2027-01-02T08:31:06.911Z | 9.7 min |
| shard 14 | 2027-01-02T08:31:18.984Z | 9.9 min |
| shard 15 | 2027-01-02T08:32:28.646Z | 13.2 min |
| shard 16 | 2027-01-02T08:32:30.569Z | 12.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 13.2 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.9 min | shard 3 |
| `shell.spec.ts` | 234 | 10.0 min | shard 4 |
| `admin-translations-console.spec.ts` | 50 | 7.4 min | smoke, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 36 | 6.7 min | shard 16 |
| `admin-roles.spec.ts` | 32 | 6.7 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.4 min | shard 6 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 5 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 6.0 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 10 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 5.5 min | shard 14 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 38 | 5.2 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 5.2 min | shard 15 |
| `admin-users.spec.ts` | 28 | 5.1 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `failure-crawl-public.spec.ts` | 38 | 5.0 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 9 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 7 |
| `posting-routes.spec.ts` | 80 | 4.6 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 3 |
| `admin-monetisation.spec.ts` | 34 | 4.4 min | smoke, shard 9 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 13 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.2 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 11 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.9 min | shard 2 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.8 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.8 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 3.8 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 16 |
| `admin-guides.spec.ts` | 28 | 3.2 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 3 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 8 |
| `admin-attributes-import.spec.ts` | 44 | 2.9 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 5 |
| `search-rules.spec.ts` | 14 | 2.7 min | shard 4 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 14 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 6 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 5 |
| `phone-frame.spec.ts` | 30 | 1.6 min | shard 12 |
| `saved-searches.spec.ts` | 32 | 1.6 min | shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 32 | 1.4 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 1 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 11 |
| `search.spec.ts` | 44 | 1.2 min | webkit, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 13 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `post-wizard-market.spec.ts` | 4 | 1.1 min | shard 9 |
| `press.spec.ts` | 22 | 1.0 min | shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 10 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 8 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 7 |
| `settings.spec.ts` | 16 | 0.7 min | shard 4 |
| `find.spec.ts` | 32 | 0.7 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `permissions-move.spec.ts` | 8 | 0.7 min | shard 5 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 11 |
| `messages-safety.spec.ts` | 26 | 0.6 min | shard 4 |
| `messages-seller-tools.spec.ts` | 30 | 0.5 min | shard 1 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 7 |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 13 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `shops-deny.spec.ts` | 10 | 0.4 min | shard 15 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 12 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `offline.spec.ts` | 2 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 2 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 13 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `shops.spec.ts` | 6 | 0.1 min | shard 5 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 8 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 16 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 331.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 189.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 99.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 98.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 89.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 89.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 87.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 87.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 86.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 83.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
