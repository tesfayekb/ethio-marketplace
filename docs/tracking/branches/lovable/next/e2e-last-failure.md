# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53182539744 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53182539744
- Commit: `dfc0c6af2bd3ca146e52f9d2486b04df75d99f03`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-27868b118a2f… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 643 s, largest 782 s (lane 1, +22 %); within the 25 % limit
- Written (UTC): 2027-01-01T19:04:57.937Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 7` · legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9

- Source: `shard 7`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: page.waitForResponse: Test timeout of 60000ms exceeded.

  1414 |     await seedDocument(s, kind, null, "Terms to accept");
  1415 |     await page.evaluate((owed) => Object.assign(window, { __ethioLegalKinds: [owed] }), kind);
> 1416 |     const answered = page.waitForResponse((r) => r.url().includes("/rpc/reveal_listing_contact"));
       |                           ^
  1417 |     await page.getByTestId("listing-contact-show").click();
  1418 |     expect(await (await answered).text()).toContain("acceptanceRequired");
  1419 |     await page.waitForURL((url) => url.pathname === "/legal/accept", { timeout: 15_000 });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:1416:27
--- further error 2 ---
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for getByTestId('listing-contact-show')
    - locator resolved to <button type="button" data-pressable="" data-testid="listing-contact-show" class="data-[pressed]:shadow-row-on data-[pressed]:transition-none data-[released]:transition-[background-color,box-shadow,color] data-[released]:duration-120 data-[released]:ease-out motion-reduce:transition-none inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-…>Show contact</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is not stable
  - retrying click action
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying


  1415 |     await page.evaluate((owed) => Object.assign(window, { __ethioLegalKinds: [owed] }), kind);
  1416 |     const answered = page.waitForResponse((r) => r.url().includes("/rpc/reveal_listing_contact"));
> 1417 |     await page.getByTestId("listing-contact-show").click();
       |                                                    ^
  1418 |     expect(await (await answered).text()).toContain("acceptanceRequired");
  1419 |     await page.waitForURL((url) => url.pathname === "/legal/accept", { timeout: 15_000 });
  1420 |     expect(new URL(page.url()).searchParams.get("next")).toBe(ad);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:1417:52
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: the server responded with a status of 401 ()
[client-error] console.error: [save-error] saved_state permission denied for function saved_state
[client-error] HTTP 401 POST /rest/v1/rpc/saved_state ({"code":"42501","details":null,"hint":null,"message":"permission denied for function saved_state"})
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
```

Context:

```text
            - heading "Before you continue" [level=1] [ref=e194]
      - main [ref=e190]:
        - main [ref=e191]:
          - generic [ref=e193]:
            - paragraph [ref=e195]: We have Terms of Service and a Privacy Policy. Please read them and accept to continue.
            - paragraph [ref=e196]: The Terms limit our liability, set a time limit for claims, and make you responsible for your ads and deals, including claims they cause against us. The main points are at the top of the Terms.
            - list [ref=e197]:
              - listitem [ref=e198]:
                - generic [ref=e199]:
                  - generic [ref=e200]:
                    - paragraph [ref=e201]: e2e-acc-[masked hex]
                    - paragraph [ref=e202]: Version 1 · e2e my4kpc
                  - button "Read" [ref=e203] [cursor=pointer]
            - generic [ref=e205]:
              - checkbox "I am 18 or older. I have read and agree to the documents above. Required" [ref=e206] [cursor=pointer]
              - generic [ref=e207]:
                - text: I am 18 or older. I have read and agree to the documents above.
                - generic [ref=e208]:
                  - text: "*"
                  - generic [ref=e209]: Required
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 7, shard 14, shard 15 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 7, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 7 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 7 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 5 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 5 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 7, shard 15 |
| `categories file too large` (quiet) | 2 | shard 5 |
| `categories nulByte` (quiet) | 2 | shard 5 |
| `categories unknownColumn` (quiet) | 2 | shard 5 |
| `countries badHeader` (quiet) | 2 | shard 5 |
| `countries nulByte` (quiet) | 2 | shard 5 |
| `countries tooManyRows` (quiet) | 2 | shard 5 |
| `countries unknownColumn` (quiet) | 2 | shard 5 |
| `countries wrongFile` (quiet) | 2 | shard 5 |
| `definitions nulByte` (quiet) | 2 | shard 5 |
| `definitions tooManyRows` (quiet) | 2 | shard 5 |
| `definitions unknownColumn` (quiet) | 2 | shard 5 |
| `links unknownColumn` (quiet) | 2 | shard 5 |
| `locations badHeader` (quiet) | 2 | shard 5 |
| `locations file too large` (quiet) | 2 | shard 5 |
| `locations nulByte` (quiet) | 2 | shard 5 |
| `locations unknownColumn` (quiet) | 2 | shard 5 |
| `locations wrongFile` (quiet) | 2 | shard 5 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 6, shard 7 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 7, shard 14, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PP-28 a refused edit keeps the editor open with its reason and the photo as it w ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 7, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · CT-26 imported Amharic names land pending, and undo removes them ×1 · FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed re ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 7, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): CT-24 a slug rename is refused by name, and a name edit is one change ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MSD-11 the delivery route over HTTP with a body signed by the E2E build's test s ×1 · PP-26 a refused edit leaves the old photo as it was; a photo not on the listing  ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 6, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): account at every width ×1 · FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed re ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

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
| smoke | 2027-01-01T18:49:33.700Z | 7.1 min |
| email | 2027-01-01T18:49:05.232Z | 0.4 min |
| webkit | 2027-01-01T18:49:37.704Z | 14.3 min |
| shard 1 | 2027-01-01T18:49:26.642Z | 13.0 min |
| shard 2 | 2027-01-01T18:49:45.663Z | 10.2 min |
| shard 3 | 2027-01-01T18:48:23.979Z | 11.0 min |
| shard 4 | 2027-01-01T18:48:43.605Z | 9.6 min |
| shard 5 | 2027-01-01T18:48:42.199Z | 8.4 min |
| shard 6 | 2027-01-01T18:49:30.672Z | 11.2 min |
| shard 7 | 2027-01-01T18:49:35.139Z | 12.1 min |
| shard 8 | 2027-01-01T18:49:27.054Z | 12.5 min |
| shard 9 | 2027-01-01T18:49:52.967Z | 10.6 min |
| shard 10 | 2027-01-01T18:49:43.616Z | 11.8 min |
| shard 11 | 2027-01-01T18:48:09.158Z | 9.4 min |
| shard 12 | 2027-01-01T18:50:52.668Z | 9.8 min |
| shard 13 | 2027-01-01T18:48:42.380Z | 10.0 min |
| shard 14 | 2027-01-01T18:50:32.067Z | 10.5 min |
| shard 15 | 2027-01-01T18:48:56.759Z | 9.1 min |
| shard 16 | 2027-01-01T18:49:25.239Z | 12.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.4 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 9.9 min | shard 3 |
| `shell.spec.ts` | 234 | 9.5 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.4 min | shard 4 |
| `admin-services.spec.ts` | 48 | 8.4 min | smoke, shard 6 |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 10 |
| `admin-translations-console.spec.ts` | 50 | 7.4 min | smoke, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 7.0 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 7.0 min | shard 16 |
| `dialogs.spec.ts` | 36 | 6.8 min | webkit, shard 1 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 36 | 5.5 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 16 |
| `failure-crawl-public.spec.ts` | 38 | 5.3 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.1 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 5.0 min | webkit, shard 8 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 14 |
| `admin-translations-governance.spec.ts` | 36 | 4.9 min | smoke, shard 1 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 15 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 26 | 4.4 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 13 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.0 min | shard 6 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 15 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 12 |
| `legal-certify.spec.ts` | 50 | 4.0 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 9 |
| `admin-attributes-editor.spec.ts` | 38 | 3.9 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 3.6 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 14 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 14 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 4 |
| `exchange-rates.spec.ts` | 10 | 2.5 min | shard 16 |
| `admin-guides.spec.ts` | 28 | 2.4 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 11 |
| `search-rules.spec.ts` | 14 | 2.3 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 5 |
| `phone-frame.spec.ts` | 30 | 2.0 min | shard 6 |
| `admin-attributes-import.spec.ts` | 44 | 2.0 min | shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 2 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 5 |
| `user-guides.spec.ts` | 20 | 1.6 min | shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 16 |
| `press.spec.ts` | 22 | 1.5 min | shard 9 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 10 |
| `saved-searches.spec.ts` | 32 | 1.4 min | shard 2 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 11 |
| `posting-routes-catalog.spec.ts` | 32 | 1.2 min | shard 14 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 16 |
| `find.spec.ts` | 32 | 0.9 min | shard 1 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.8 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 15 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 2 |
| `settings.spec.ts` | 16 | 0.6 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 7 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 8 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 15 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 1 |
| `messages-safety.spec.ts` | 26 | 0.4 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `messages-seller-tools.spec.ts` | 30 | 0.4 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 5 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 11 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 9 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 7 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 16 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 7 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `shops.spec.ts` | 6 | 0.2 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 9 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 13 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 14 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 16 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 87.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 81.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 66.3 s |
