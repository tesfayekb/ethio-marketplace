# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53290589337 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53290589337
- Commit: `5c030cb979d2bd9d1e9a84a396062d68b5942365`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-89f243d5a6b0… (0 read)
- Repeat: 48 of 48 tests repeated — specs directly changed 4/4, importers of a changed helper 1/1; budget 1252 s
- Measured lane spread (DEC-375 b): mean 680 s, largest 834 s (lane 1, +23 %); within the 25 % limit
- Written (UTC): 2027-01-02T11:52:21.775Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `webkit-1280` · source `webkit` · sage-tiers.spec.ts › Sage tiers at 1440, light › STG-1 each tier's card reads its tokens, flag and ribbon (1440, light) — Test timeout of 60000ms exceeded.
- FLAKY (passed on retry) · `mobile-360` · source `shard 6` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### sage-tiers.spec.ts › Sage tiers at 1440, light › STG-1 each tier's card reads its tokens, flag and ribbon (1440, light)

- Source: `webkit`
- Project: `webkit-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://127.0.0.1:4173/c/e2e-post-local-webkit-0-92yl2g", waiting until "load"


   at helpers/ui.ts:311

  309 |
  310 | export async function gotoReady(page: Page, path: string) {
> 311 |   await page.goto(path);
      |              ^
  312 |   await assertSsrHealthy(page);
  313 |   await waitForHydration(page);
  314 |   await assertNoStringifiedLeak(page, `gotoReady(${path})`);
    at gotoReady (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:311:14)
    at openTiers (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-tiers.spec.ts:416:15)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/sage-tiers.spec.ts:428:28
--- client errors of this attempt (DEC-177) ---
[client-error] request failed: GET /assets/ad-page-refusals-CEn4uSL5.js (Load request cancelled)
[client-error] request failed: GET /assets/save-BDvSr6Ys.js (Load request cancelled)
[client-error] request failed: GET /api/categories/tree (Load request cancelled)
[client-error] request failed: GET /assets/heart-act-DKQhr5iF.js (Load request cancelled)
```

Context:

```text
            - heading "All listings" [level=1] [ref=e272]:
                    - heading "E2E ad page local-webkit ckfbjmvd" [level=3] [ref=e303]:
                    - heading "E2E ad page local-webkit yfvfasrq" [level=3] [ref=e340]:
                    - heading "E2E ad page local-webkit jdtiojhr" [level=3] [ref=e375]:
      - main [ref=e269]:
        - generic [ref=e270]:
          - generic [ref=e271]:
              - generic [ref=e274]: All listings
            - button "Guide" [ref=e275] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e278]:
            - button "Filters" [ref=e279] [cursor=pointer]:
              - img
              - generic [ref=e280]: Filters
            - 'button "Sort: Recommended" [ref=e281] [cursor=pointer]':
              - img
              - generic [ref=e282]: "Sort: Recommended"
          - list [ref=e285]:
            - listitem [ref=e286]:
```

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 6`
- Project: `mobile-360`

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
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
        - alert [ref=e481]:
          - generic [ref=e482]: We couldn't check your two-factor authentication. Refresh the page to try again.
          - paragraph [ref=e483]: We couldn't connect. Check your connection and try again.
          - button "Retry" [ref=e484] [cursor=pointer]
      - main [ref=e479]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

85 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 1, shard 12, shard 13 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 1, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 12, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 12, shard 13 |
| `screening-start screening job [account id] apply refused transport` | 3 | shard 6, shard 8, shard 13 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 8 |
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

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 1, shard 12, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 1, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · AL-29 Neither door moves a posted ad to another category; nothing is written (D1 ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 3 · Sources: shard 6, shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-34 a scratch market holding a scratch document with one published version is  ×2 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×2 · AL-26 Undo this edit: the newest edit's before-values come back as a new edit wi ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-02T11:29:50.860Z | 5.6 min |
| email | 2027-01-02T11:30:11.616Z | 0.4 min |
| webkit | 2027-01-02T11:29:42.590Z | 12.2 min |
| shard 1 | 2027-01-02T11:33:30.576Z | 13.9 min |
| shard 2 | 2027-01-02T11:29:50.519Z | 11.2 min |
| shard 3 | 2027-01-02T11:31:46.895Z | 13.4 min |
| shard 4 | 2027-01-02T11:30:27.213Z | 12.8 min |
| shard 5 | 2027-01-02T11:34:54.095Z | 10.5 min |
| shard 6 | 2027-01-02T11:29:09.170Z | 9.2 min |
| shard 7 | 2027-01-02T11:30:26.169Z | 12.5 min |
| shard 8 | 2027-01-02T11:29:54.142Z | 10.9 min |
| shard 9 | 2027-01-02T11:31:46.839Z | 11.9 min |
| shard 10 | 2027-01-02T11:29:58.139Z | 10.1 min |
| shard 11 | 2027-01-02T11:29:56.568Z | 10.0 min |
| shard 12 | 2027-01-02T11:30:28.253Z | 12.7 min |
| shard 13 | 2027-01-02T11:29:01.445Z | 9.4 min |
| shard 14 | 2027-01-02T11:30:37.825Z | 11.9 min |
| shard 15 | 2027-01-02T11:30:39.129Z | 11.6 min |
| shard 16 | 2027-01-02T11:29:28.148Z | 9.4 min |
| repeat | 2027-01-02T11:33:59.398Z | 17.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 13.7 min | shard 1 |
| `shell.spec.ts` | 234 | 11.0 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.9 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.9 min | shard 2 |
| `exchange-rates.spec.ts` | 50 | 10.8 min | shard 9, repeat |
| `admin-listings.spec.ts` | 82 | 7.4 min | webkit, shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 7.3 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 7.2 min | webkit, shard 12 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.7 min | shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 5 |
| `admin-locations.spec.ts` | 46 | 6.5 min | shard 14 |
| `admin-services.spec.ts` | 48 | 6.5 min | smoke, shard 13 |
| `admin-translations-console.spec.ts` | 50 | 6.3 min | smoke, shard 6 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 4 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 10 |
| `admin-categories-console.spec.ts` | 36 | 5.8 min | shard 11 |
| `failure-crawl-public.spec.ts` | 38 | 5.8 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 5.7 min | webkit, shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 5.7 min | shard 14 |
| `search.spec.ts` | 220 | 5.6 min | webkit, shard 10, repeat |
| `ad-page.spec.ts` | 104 | 5.6 min | webkit, shard 7 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 9 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 5.2 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 38 | 5.1 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.5 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 3 |
| `legal-admin.spec.ts` | 48 | 4.4 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 16 |
| `admin-translations-governance.spec.ts` | 36 | 4.2 min | smoke, shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 2 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.1 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 4.0 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.0 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 10 |
| `one-line-slots-admin.spec.ts` | 26 | 3.7 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 13 |
| `find.spec.ts` | 160 | 3.5 min | shard 2, repeat |
| `admin-attributes-import.spec.ts` | 44 | 3.4 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 3.3 min | webkit, shard 3 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 5 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.9 min | shard 8 |
| `admin-guides.spec.ts` | 28 | 2.9 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 3 |
| `search-rules.spec.ts` | 14 | 2.3 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 14 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 2 |
| `saved-searches.spec.ts` | 32 | 1.6 min | shard 2 |
| `press.spec.ts` | 22 | 1.6 min | shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 7 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 9 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 32 | 1.4 min | shard 15 |
| `security-headers.spec.ts` | 30 | 1.4 min | shard 11, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 2 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 12 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 11 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `post-wizard-market.spec.ts` | 4 | 1.0 min | shard 6 |
| `settings.spec.ts` | 16 | 0.9 min | shard 12 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 5 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 8 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `messages-safety.spec.ts` | 26 | 0.7 min | shard 15 |
| `messages-seller-tools.spec.ts` | 30 | 0.7 min | shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 10 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 16 |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 4 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 9 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 3 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 14 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 6 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 13 |
| `shops-deny.spec.ts` | 10 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 10 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 6 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 4 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 14 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 13 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 3 |
| `shops.spec.ts` | 6 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 14 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 10 |
| `report-endings.spec.ts` | 10 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 5 |
| `account-stops.spec.ts` | 8 | 0.1 min | shard 16 |
| `account-bans.spec.ts` | 4 | 0.1 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 9 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 13 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `robot-check.spec.ts` | 30 | 0.1 min | shard 13, repeat |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 4 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 334.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 188.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 117.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 108.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 99.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 97.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 96.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 95.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 90.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 83.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 77.1 s |
