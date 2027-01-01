# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53071781906
- Commit: `afb41d0115d8fb060a3a0cc61e727d158c9ad185`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b74b310bd82… (0 read)
- Repeat: 30 of 30 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1252 s
- Measured lane spread (DEC-375 b): mean 644 s, largest 757 s (lane 15, +18 %); within the 25 % limit
- Written (UTC): 2027-01-01T02:12:01.736Z
- Passed: 3816 · Skipped: 478 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### screening-pipeline.spec.ts › SCREENING PIPELINE — the base (stage 2, part 1) › SCD-10 a seller with an ad held in a market that decides posts nothing at any posting door, writing nothing; with the switch off or the hold released each door acts as before

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: [e2e:door] publish: the call failed: postingHeld
--- further error 1 ---
Error: [e2e:door] publish: the call failed: postingHeld

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-pipeline.spec.ts:1451:7
```

Context: context file not found for `screening-pipeline-SCREENING-PIPELINE-the-base-stage-2-part-1-SCD-10-a-seller-with-an-ad-held-in-a-market-that-decides-posts-nothing-at-any-posting-door-writing-nothing-with-the-switch-off-or-the-hold-released-each-door-acts-as-before-mobile-360` — Playwright's name `screening-pipeline-SCREENI-abf2b-ed-each-door-acts-as-before-mobile-360`; this run carried 1 context file(s); of the same spec: none

### screening-pipeline.spec.ts › SCREENING PIPELINE — the base (stage 2, part 1) › SCD-10 a seller with an ad held in a market that decides posts nothing at any posting door, writing nothing; with the switch off or the hold released each door acts as before

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: [e2e:door] publish: the call failed: postingHeld
--- further error 1 ---
Error: [e2e:door] publish: the call failed: postingHeld

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-pipeline.spec.ts:1451:7
```

Context: context file not found for `screening-pipeline-SCREENING-PIPELINE-the-base-stage-2-part-1-SCD-10-a-seller-with-an-ad-held-in-a-market-that-decides-posts-nothing-at-any-posting-door-writing-nothing-with-the-switch-off-or-the-hold-released-each-door-acts-as-before-desktop-1280` — Playwright's name `screening-pipeline-SCREENI-abf2b-ed-each-door-acts-as-before-desktop-1280`; this run carried 1 context file(s); of the same spec: none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 8` · legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9

- Source: `shard 8`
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
                    - paragraph [ref=e202]: Version 1 · e2e pr56u5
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

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 7, shard 8, shard 11 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 8, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 14 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 8 |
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

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 7, shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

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
| smoke | 2027-01-01T01:56:43.142Z | 7.1 min |
| email | 2027-01-01T01:55:36.066Z | 0.3 min |
| webkit | 2027-01-01T01:58:00.975Z | 10.7 min |
| shard 1 | 2027-01-01T01:56:25.464Z | 12.5 min |
| shard 2 | 2027-01-01T01:55:33.692Z | 10.4 min |
| shard 3 | 2027-01-01T01:56:36.842Z | 12.4 min |
| shard 4 | 2027-01-01T01:55:25.305Z | 10.7 min |
| shard 5 | 2027-01-01T01:55:25.170Z | 10.5 min |
| shard 6 | 2027-01-01T01:55:29.874Z | 9.8 min |
| shard 7 | 2027-01-01T01:56:31.114Z | 12.1 min |
| shard 8 | 2027-01-01T01:55:54.574Z | 10.0 min |
| shard 9 | 2027-01-01T01:56:12.858Z | 10.4 min |
| shard 10 | 2027-01-01T01:57:13.437Z | 10.2 min |
| shard 11 | 2027-01-01T01:55:26.289Z | 9.2 min |
| shard 12 | 2027-01-01T01:55:04.211Z | 10.3 min |
| shard 13 | 2027-01-01T01:56:04.637Z | 10.4 min |
| shard 14 | 2027-01-01T02:00:10.477Z | 11.0 min |
| shard 15 | 2027-01-01T01:56:24.906Z | 12.6 min |
| shard 16 | 2027-01-01T01:55:34.442Z | 9.2 min |
| repeat | 2027-01-01T01:58:26.704Z | 6.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.9 min | shard 1 |
| `shell.spec.ts` | 234 | 11.1 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.6 min | shard 4 |
| `admin-translations-console.spec.ts` | 50 | 7.9 min | smoke, shard 7 |
| `admin-services.spec.ts` | 48 | 7.2 min | smoke, shard 9 |
| `admin-locations.spec.ts` | 46 | 6.8 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 14 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 5 |
| `admin-attributes-links.spec.ts` | 34 | 6.1 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 12 |
| `admin-roles.spec.ts` | 32 | 6.1 min | shard 13 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 8 |
| `admin-categories-console.spec.ts` | 36 | 5.5 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.5 min | shard 16 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 38 | 5.2 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 8 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 13 |
| `admin-translations-governance.spec.ts` | 36 | 4.9 min | smoke, shard 10 |
| `failure-crawl-public.spec.ts` | 38 | 4.7 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 1 |
| `viewing-place.spec.ts` | 22 | 4.5 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 4.4 min | shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 3 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 11 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 3.5 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.5 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.2 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.2 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 12 |
| `search-rules.spec.ts` | 14 | 3.1 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 14 |
| `one-line-slots-admin.spec.ts` | 26 | 3.0 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 6 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 6 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 11 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 7 |
| `messages-seller-tools.spec.ts` | 196 | 2.4 min | shard 2, repeat |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 9 |
| `saved-searches.spec.ts` | 32 | 2.3 min | shard 7 |
| `messages-safety.spec.ts` | 154 | 2.2 min | shard 4, repeat |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 8 |
| `admin-attributes-import.spec.ts` | 44 | 1.9 min | shard 2 |
| `exchange-rates.spec.ts` | 10 | 1.9 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `shops-deny.spec.ts` | 70 | 1.8 min | shard 6, repeat |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 4 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 2 |
| `phone-frame.spec.ts` | 30 | 1.7 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.6 min | smoke, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 3 |
| `press.spec.ts` | 22 | 1.4 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 13 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 4 |
| `post-wizard-market.spec.ts` | 4 | 1.1 min | shard 6 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 12 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 9 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 16 |
| `find.spec.ts` | 32 | 1.0 min | shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 1 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 7 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `settings.spec.ts` | 16 | 0.6 min | shard 2 |
| `permissions-move.spec.ts` | 8 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 3 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.6 min | smoke, shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 3 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 14 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 1 |
| `screening-test-sets.spec.ts` | 6 | 0.4 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.4 min | smoke |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 16 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `rbac.spec.ts` | 6 | 0.2 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 11 |
| `shops.spec.ts` | 6 | 0.2 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 13 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 3 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 2 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 9 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 10 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 11 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 117.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 83.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.0 s |
| `legal-certify.spec.ts` › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 | mobile-360 | 65.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.7 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 53071781906-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 53071781906-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 53071781906-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 136 (pool 3, fresh 133)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 153 user(s) owned by process 53071781906-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 50 (pool 2, fresh 48)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 63 user(s) owned by process 53071781906-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 53071781906-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 61 (pool 3, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 63 user(s) owned by process 53071781906-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 74 (pool 4, fresh 70)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 91 user(s) owned by process 53071781906-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 53071781906-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 38 (pool 4, fresh 34)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 53071781906-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 53071781906-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 53071781906-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 53071781906-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 56 (pool 4, fresh 52)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 63 user(s) owned by process 53071781906-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 53071781906-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 53071781906-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 58 (pool 4, fresh 54)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 53071781906-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 53071781906-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 53071781906-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 733 (pool 0, fresh 733)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 854 user(s) owned by process 53071781906-local-repeat
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).
