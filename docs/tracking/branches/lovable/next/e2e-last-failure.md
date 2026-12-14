# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49202269725
- Commit: `a4ed37095f30bab85f8310d71d6c4e9802741083`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-30c38e68fd99… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 531 s, largest 718 s (lane 1, +35 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-14T03:19:10.750Z
- Passed: 3026 · Skipped: 449 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### admin-services.spec.ts › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer

- Source: `shard 15`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('safety-dials-pagination-range')
Expected: "1–18 of 18"
Received: "1–24 of 24"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('safety-dials-pagination-range')
    14 × locator resolved to <span data-testid="safety-dials-pagination-range" class="text-sm tabular-nums text-muted-foreground">1–24 of 24</span>
       - unexpected value "1–24 of 24"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('safety-dials-pagination-range')
Expected: "1–18 of 18"
Received: "1–24 of 24"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('safety-dials-pagination-range')
    14 × locator resolved to <span data-testid="safety-dials-pagination-range" class="text-sm tabular-nums text-muted-foreground">1–24 of 24</span>
       - unexpected value "1–24 of 24"


  1340 |     const markets = overview.switches.markets.map((market) => market.country);
  1341 |     const expected = expectedDialRows(dials, markets);
> 1342 |     await expect(page.getByTestId("safety-dials-pagination-range")).toHaveText(
       |                                                                     ^
  1343 |       `${expected.length === 0 ? 0 : 1}–${expected.length} ${en["prim.table.of"]} ${expected.length}`,
  1344 |     );
```

Context:

```text
            - generic [ref=e620]: Contact
      - navigation "Help" [ref=e621]:
        - heading "Help" [level=2] [ref=e622]
        - list [ref=e623]:
          - listitem [ref=e624]:
            - generic [ref=e625]: Safety
          - listitem [ref=e626]:
            - link "Why ads are refused" [ref=e627] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e628]:
        - heading "Legal" [level=2] [ref=e629]
        - list [ref=e630]:
          - listitem [ref=e631]:
            - link "Terms" [ref=e632] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e633]:
            - link "Privacy" [ref=e634] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e636]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `smoke` · admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state — Test timeout of 300000ms exceeded.

## Flaky bodies (DEC-078)

### admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state

- Source: `smoke`
- Project: `desktop-1280`

```text
Test timeout of 300000ms exceeded.
--- further error 1 ---
Error: locator.click: Test timeout of 300000ms exceeded.
Call log:
  - waiting for getByRole('table').getByTestId('lang-row-zxa').getByTestId('lang-public-zxa')
    - locator resolved to <button disabled value="on" type="button" role="switch" data-disabled="" aria-checked="false" id="lang-public-zxa" data-state="unchecked" data-testid="lang-public-zxa" aria-label="Published to visitors" class="peer relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not…>…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    466 × waiting for element to be visible, enabled and stable
        - element is not enabled
      - retrying click action
        - waiting 500ms


  2267 |       await expect(publish).toBeVisible({ timeout: 20000 });
```

Context:

```text
            - generic [ref=e794]: Contact
      - navigation "Help" [ref=e795]:
        - heading "Help" [level=2] [ref=e796]
        - list [ref=e797]:
          - listitem [ref=e798]:
            - generic [ref=e799]: Safety
          - listitem [ref=e800]:
            - link "Why ads are refused" [ref=e801] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e802]:
        - heading "Legal" [level=2] [ref=e803]
        - list [ref=e804]:
          - listitem [ref=e805]:
            - link "Terms" [ref=e806] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e807]:
            - link "Privacy" [ref=e808] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e810]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 6, shard 15, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 6, shard 8, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 8, shard 15 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 8, shard 10 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 6, shard 15, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · FS-19 a sign-in ended in another tab lands the listings page on Home with the no ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 6, shard 8, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · FCR-92 /admin/safety/languages as staff: loads clean and says every failed read ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 8, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 8, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-14T03:04:49.970Z | 12.3 min |
| email | 2026-12-14T03:04:30.515Z | 0.3 min |
| webkit | 2026-12-14T03:04:25.904Z | 10.3 min |
| shard 1 | 2026-12-14T03:04:58.208Z | 12.0 min |
| shard 2 | 2026-12-14T03:04:36.291Z | 8.5 min |
| shard 3 | 2026-12-14T03:04:12.819Z | 8.3 min |
| shard 4 | 2026-12-14T03:04:17.781Z | 8.2 min |
| shard 5 | 2026-12-14T03:04:36.250Z | 7.8 min |
| shard 6 | 2026-12-14T03:06:20.761Z | 10.5 min |
| shard 7 | 2026-12-14T03:04:08.753Z | 8.6 min |
| shard 8 | 2026-12-14T03:04:16.799Z | 8.9 min |
| shard 9 | 2026-12-14T03:04:44.087Z | 7.5 min |
| shard 10 | 2026-12-14T03:04:39.563Z | 8.6 min |
| shard 11 | 2026-12-14T03:04:34.351Z | 8.0 min |
| shard 12 | 2026-12-14T03:04:33.106Z | 8.6 min |
| shard 13 | 2026-12-14T03:06:59.286Z | 8.9 min |
| shard 14 | 2026-12-14T03:07:16.373Z | 8.3 min |
| shard 15 | 2026-12-14T03:08:17.789Z | 9.9 min |
| shard 16 | 2026-12-14T03:06:52.792Z | 8.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.6 min | shard 1 |
| `admin-translations-governance.spec.ts` | 32 | 9.3 min | smoke, shard 14 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.0 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.3 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 8 |
| `admin-services.spec.ts` | 48 | 6.3 min | smoke, shard 15 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 7 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 15 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 5 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 4 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 14 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.4 min | webkit, shard 5 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.3 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 1 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 14 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 7 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 3 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 15 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 9 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 5 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 2 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 6 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 18 | 2.0 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 8 |
| `phone-frame.spec.ts` | 28 | 2.0 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 1 |
| `press.spec.ts` | 22 | 1.3 min | shard 10 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 8 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 11 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 12 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 9 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 15 |
| `settings.spec.ts` | 16 | 0.6 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 7 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 1 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 2 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 2 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 16 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 10 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `offline.spec.ts` | 2 | 0.0 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 365.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 301.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 68.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.0 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 49202269725-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49202269725-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 49202269725-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 60 (pool 4, fresh 56)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 49202269725-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 49202269725-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49202269725-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 21 (pool 3, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 49202269725-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 49202269725-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49202269725-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 49202269725-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 74 (pool 4, fresh 70)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 89 user(s) owned by process 49202269725-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 49202269725-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 49202269725-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 4 (pool 2, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49202269725-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49202269725-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 49202269725-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49202269725-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 49202269725-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 49202269725-local-16
```

## Server errors: shard 15

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×4
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Client errors: shard 15

No `[client-error]` lines in the `shard 15` log (or no log was uploaded).
