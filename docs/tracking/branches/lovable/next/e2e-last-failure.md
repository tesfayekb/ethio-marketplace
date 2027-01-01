# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53108261466 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53108261466
- Commit: `b7e89847e68c8d477983441d6495149432e2c42f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-132bfdc404e9… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 669 s, largest 766 s (lane 14, +15 %); within the 25 % limit
- Written (UTC): 2027-01-01T08:02:39.218Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 6` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 9` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 6`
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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-DTcbR25k.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] request failed: GET /assets/sw-register-DTcbR25k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-HlbhDlro.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - heading "Saved" [level=1] [ref=e206]
      - main [ref=e202]:
        - main [ref=e203]:
          - generic [ref=e204]:
            - button "Guide" [ref=e208] [cursor=pointer]:
              - img
              - text: Guide
          - paragraph [ref=e209]: You have not saved any ads yet. Tap the heart on an ad to keep it here.
          - list
```

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 9`
- Project: `desktop-1280`

```text
Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  158 |           factorFailed,
  159 |           `${TAG} AG-1 ${section.path}: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)`,
> 160 |         ).toHaveCount(0);
      |           ^
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
        - alert [ref=e243]:
          - generic [ref=e244]: We couldn't check your two-factor authentication. Refresh the page to try again.
          - paragraph [ref=e245]: We couldn't connect. Check your connection and try again.
          - button "Retry" [ref=e246] [cursor=pointer]
      - main [ref=e241]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

86 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 12, shard 14 |
| `screening-start screening job [account id] second refused transport` | 8 | shard 8, shard 14 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 12, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 16 |
| `categories file too large` (quiet) | 2 | shard 8 |
| `categories nulByte` (quiet) | 2 | shard 8 |
| `categories unknownColumn` (quiet) | 2 | shard 8 |
| `countries badHeader` (quiet) | 2 | shard 8 |
| `countries nulByte` (quiet) | 2 | shard 8 |
| `countries tooManyRows` (quiet) | 2 | shard 8 |
| `countries unknownColumn` (quiet) | 2 | shard 8 |
| `countries wrongFile` (quiet) | 2 | shard 8 |
| `definitions nulByte` (quiet) | 2 | shard 8 |
| `definitions tooManyRows` (quiet) | 2 | shard 8 |
| `definitions unknownColumn` (quiet) | 2 | shard 8 |
| `links unknownColumn` (quiet) | 2 | shard 8 |
| `locations badHeader` (quiet) | 2 | shard 8 |
| `locations file too large` (quiet) | 2 | shard 8 |
| `locations nulByte` (quiet) | 2 | shard 8 |
| `locations unknownColumn` (quiet) | 2 | shard 8 |
| `locations wrongFile` (quiet) | 2 | shard 8 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 8, shard 14 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 12, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · FCR-11 /dev/primitives as visitor: loads clean and says every failed read ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 8 · Sources: shard 8, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-34 a scratch market holding a scratch document with one published version is  ×2 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · FCR-119 /compare-ads as visitor: loads clean and says every failed read ×1 · FCR-2 /$name as visitor: loads clean and says every failed read ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 12, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 8, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · PW-115 without own_place the last post's pin, directions and details carry over ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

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
| smoke | 2027-01-01T07:46:16.392Z | 6.3 min |
| email | 2027-01-01T07:45:20.142Z | 0.3 min |
| webkit | 2027-01-01T07:46:23.600Z | 14.2 min |
| shard 1 | 2027-01-01T07:46:32.194Z | 10.6 min |
| shard 2 | 2027-01-01T07:49:39.473Z | 10.4 min |
| shard 3 | 2027-01-01T07:48:48.039Z | 11.0 min |
| shard 4 | 2027-01-01T07:46:23.946Z | 12.3 min |
| shard 5 | 2027-01-01T07:45:22.285Z | 9.9 min |
| shard 6 | 2027-01-01T07:46:59.097Z | 11.9 min |
| shard 7 | 2027-01-01T07:46:16.367Z | 11.3 min |
| shard 8 | 2027-01-01T07:49:23.790Z | 12.5 min |
| shard 9 | 2027-01-01T07:46:09.735Z | 10.1 min |
| shard 10 | 2027-01-01T07:46:12.983Z | 10.3 min |
| shard 11 | 2027-01-01T07:46:18.028Z | 10.9 min |
| shard 12 | 2027-01-01T07:45:53.407Z | 9.7 min |
| shard 13 | 2027-01-01T07:47:07.504Z | 12.2 min |
| shard 14 | 2027-01-01T07:47:29.405Z | 12.8 min |
| shard 15 | 2027-01-01T07:46:26.650Z | 12.2 min |
| shard 16 | 2027-01-01T07:45:11.940Z | 10.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.5 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.3 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.3 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 8.4 min | webkit, shard 6 |
| `admin-services.spec.ts` | 48 | 7.4 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 11 |
| `auth-signout.spec.ts` | 48 | 7.3 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 7.0 min | shard 8 |
| `dialogs.spec.ts` | 36 | 7.0 min | webkit, shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.7 min | shard 14 |
| `admin-translations-console.spec.ts` | 50 | 6.6 min | smoke, shard 5 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 6.4 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.3 min | shard 13 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.0 min | shard 15 |
| `failure-crawl-public.spec.ts` | 38 | 5.8 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.6 min | webkit, shard 7 |
| `admin-categories-console.spec.ts` | 36 | 5.2 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.8 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 16 |
| `legal-admin.spec.ts` | 48 | 4.6 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 3 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 4.3 min | webkit, shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 5 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.0 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 38 | 3.9 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 26 | 3.9 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.7 min | shard 11 |
| `admin-guides.spec.ts` | 28 | 3.6 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 3.4 min | webkit, shard 6 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 8 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 4 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 14 |
| `search-rules.spec.ts` | 14 | 3.0 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 2.8 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 5 |
| `exchange-rates.spec.ts` | 10 | 2.1 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 7 |
| `admin-attributes-import.spec.ts` | 44 | 1.9 min | shard 16 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 5 |
| `saved-searches.spec.ts` | 32 | 1.7 min | shard 10 |
| `phone-frame.spec.ts` | 30 | 1.6 min | shard 10 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 6 |
| `search.spec.ts` | 44 | 1.3 min | webkit, shard 9 |
| `press.spec.ts` | 22 | 1.3 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 1 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 4 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 11 |
| `post-wizard-market.spec.ts` | 4 | 1.1 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 15 |
| `settings.spec.ts` | 16 | 1.0 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 16 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 32 | 0.9 min | shard 2 |
| `find.spec.ts` | 32 | 0.9 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 3 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 2 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 6 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `screening-readings.spec.ts` | 18 | 0.6 min | shard 11 |
| `messages-seller-tools.spec.ts` | 28 | 0.6 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 7 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 8 |
| `permissions-move.spec.ts` | 8 | 0.5 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 7 |
| `staff-inbox.spec.ts` | 12 | 0.5 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 11 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `messages-safety.spec.ts` | 22 | 0.4 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 1 |
| `shops-deny.spec.ts` | 10 | 0.4 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 10 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 15 |
| `offline.spec.ts` | 2 | 0.3 min | shard 6 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 2 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 7 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 13 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 16 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 15 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 12 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 5 |
| `shops.spec.ts` | 6 | 0.1 min | shard 12 |
| `messages-judge.spec.ts` | 12 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 10 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 7 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 73.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 65.4 s |
