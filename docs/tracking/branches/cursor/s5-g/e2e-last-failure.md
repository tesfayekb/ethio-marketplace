# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52897964069 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52897964069
- Commit: `db2a351738de27dc387d1e43e7f1ba94cb988b61`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b07e5c0fc9f9… (1 read: 52895266489 not green)
- Repeat: 4 of 4 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1176 s
- Measured lane spread (DEC-375 b): mean 644 s, largest 790 s (lane 3, +23 %); within the 25 % limit
- Written (UTC): 2026-12-31T04:22:32.998Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 16` · legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9

- Source: `shard 16`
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
            - heading "Before you continue" [level=1] [ref=e195]
      - main [ref=e191]:
        - main [ref=e192]:
          - generic [ref=e194]:
            - paragraph [ref=e196]: We have Terms of Service and a Privacy Policy. Please read them and accept to continue.
            - paragraph [ref=e197]: The Terms limit our liability, set a time limit for claims, and make you responsible for your ads and deals, including claims they cause against us. The main points are at the top of the Terms.
            - list [ref=e198]:
              - listitem [ref=e199]:
                - generic [ref=e200]:
                  - generic [ref=e201]:
                    - paragraph [ref=e202]: e2e-acc-[masked hex]
                    - paragraph [ref=e203]: Version 1 · e2e a0l88u
                  - button "Read" [ref=e204] [cursor=pointer]
            - generic [ref=e206]:
              - checkbox "I am 18 or older. I have read and agree to the documents above. Required" [ref=e207] [cursor=pointer]
              - generic [ref=e208]:
                - text: I am 18 or older. I have read and agree to the documents above.
                - generic [ref=e209]:
                  - text: "*"
                  - generic [ref=e210]: Required
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 7, shard 10 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 9, shard 10, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 12 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 16 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 7, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · PR-3 a complete draft publishes to screening and never to active ×1 · PR-4 identity: the alias is saved, and a second seller cannot take it ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 9, shard 10, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LVP-2 a level set meanwhile: the sheet's choice is refused by name — sameLevel w ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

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
| smoke | 2026-12-31T04:06:35.301Z | 6.9 min |
| email | 2026-12-31T04:05:47.621Z | 0.4 min |
| webkit | 2026-12-31T04:07:08.317Z | 13.4 min |
| shard 1 | 2026-12-31T04:05:44.509Z | 11.2 min |
| shard 2 | 2026-12-31T04:05:10.074Z | 10.9 min |
| shard 3 | 2026-12-31T04:06:22.474Z | 13.2 min |
| shard 4 | 2026-12-31T04:06:24.168Z | 10.6 min |
| shard 5 | 2026-12-31T04:05:54.111Z | 11.0 min |
| shard 6 | 2026-12-31T04:05:50.373Z | 10.7 min |
| shard 7 | 2026-12-31T04:06:43.081Z | 10.4 min |
| shard 8 | 2026-12-31T04:05:12.994Z | 10.0 min |
| shard 9 | 2026-12-31T04:05:50.770Z | 9.8 min |
| shard 10 | 2026-12-31T04:05:17.705Z | 9.4 min |
| shard 11 | 2026-12-31T04:05:44.291Z | 10.6 min |
| shard 12 | 2026-12-31T04:04:55.431Z | 9.5 min |
| shard 13 | 2026-12-31T04:08:55.174Z | 12.5 min |
| shard 14 | 2026-12-31T04:06:25.606Z | 12.9 min |
| shard 15 | 2026-12-31T04:06:19.964Z | 9.5 min |
| shard 16 | 2026-12-31T04:07:40.302Z | 9.7 min |
| repeat | 2026-12-31T04:10:49.996Z | 3.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.8 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.5 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.1 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.0 min | shard 1 |
| `admin-services.spec.ts` | 48 | 8.6 min | smoke, shard 14 |
| `admin-listings.spec.ts` | 82 | 7.9 min | webkit, shard 7 |
| `admin-translations-console.spec.ts` | 50 | 7.2 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.1 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 36 | 6.9 min | shard 13 |
| `dialogs.spec.ts` | 36 | 6.7 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 11 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 38 | 5.4 min | shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.4 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 5.2 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 8 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 8 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 10 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 15 |
| `failure-crawl-public.spec.ts` | 38 | 5.0 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 16 |
| `admin-translations-governance.spec.ts` | 36 | 4.7 min | smoke, shard 2 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.5 min | shard 14 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 4.4 min | shard 4 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 12 |
| `permissions-move.spec.ts` | 56 | 4.3 min | shard 13, repeat |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 5 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 4 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 26 | 3.7 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 11 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.5 min | shard 2 |
| `admin-guides.spec.ts` | 28 | 3.4 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.3 min | shard 11 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.1 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 3.0 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 1 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 8 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 10 |
| `search-rules.spec.ts` | 14 | 2.6 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 2.2 min | shard 13 |
| `admin-attributes-import.spec.ts` | 44 | 2.0 min | shard 1 |
| `exchange-rates.spec.ts` | 10 | 2.0 min | shard 7 |
| `press.spec.ts` | 22 | 1.9 min | shard 13 |
| `find-bar.spec.ts` | 14 | 1.9 min | shard 12 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 11 |
| `search.spec.ts` | 44 | 1.4 min | webkit, shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 9 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 12 |
| `saved-searches.spec.ts` | 32 | 1.3 min | shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 10 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 15 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 8 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 3 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 14 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `find.spec.ts` | 32 | 0.7 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 3 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 1 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 1 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 9 |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 14 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 12 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 16 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 7 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.4 min | smoke |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 5 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 13 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 11 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 14 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 4 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 11 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 3 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 2 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 16 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 4 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 14 |
| `shops.spec.ts` | 6 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 4 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 13 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 88.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 79.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 78.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 71.2 s |
