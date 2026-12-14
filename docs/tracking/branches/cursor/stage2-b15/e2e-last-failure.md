# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49193582568
- Commit: `d4a11169524e43744195f6e64120e47e64dc3aab`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-993b102703d4… (0 read)
- Repeat: 23 of 23 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1019 s
- Measured lane spread (DEC-375 b): mean 535 s, largest 693 s (lane 15, +29 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-14T02:06:50.345Z
- Passed: 3295 · Skipped: 455 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 2
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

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
    509 × waiting for element to be visible, enabled and stable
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

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `webkit-1280` · source `webkit` · dialogs.spec.ts › the full-screen surfaces on the one primitive (turn S6-4) › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected — Error: Timeout 30000ms exceeded while waiting on the predicate
- FLAKY (passed on retry) · `desktop-1280` · source `shard 14` · screening-test-sets.spec.ts › SCREENING PIPELINE — the test sets and the test queue (stage 2, B7) › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item — Test timeout of 120000ms exceeded.

## Flaky bodies (DEC-078)

### dialogs.spec.ts › the full-screen surfaces on the one primitive (turn S6-4) › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected

- Source: `webkit`
- Project: `webkit-1280`

```text
Error: Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: Timeout 30000ms exceeded while waiting on the predicate

   at helpers/ui.ts:93

  91 | ) {
  92 |   let last = "";
> 93 |   await expect
     |   ^
  94 |     .poll(
  95 |       async () => {
  96 |         const now = JSON.stringify(
    at stillPage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:93:3)
    at opens (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/dialogs.spec.ts:472:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/dialogs.spec.ts:595:11
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] console.error: Failed to load resource: WebKit encountered an internal error
[client-error] pageerror: Error: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environment for full errors and additional helpful warnings. at reportError (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:4236:284) at defaultOnRecoverableError (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:4156:20) at flushSpawnedWork (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:7063:25) at commitRoot (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:6962:20) at commitRootWhenReady (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:6581:13) at performWorkOnRoot (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:6550:25) at performSyncWorkOnRoot (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:7293:20) at flushSyncWorkAcrossRoots_impl (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:7216:410) at flushPassiveEffects (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:7105:33) at unknown (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:6942:24) at performWorkUntilDeadline (http://127.0.0.1:4173/assets/index-BoIr4Rq-.js:130:45)
[client-error] console.error: TypeError: Importing a module script failed.
[client-error] console.error: TypeError: Importing a module script failed.
[client-error] console.error: TypeError: Importing a module script failed.
[client-error] request failed: GET /api/categories/tree (WebKit encountered an internal error)
[client-error] request failed: GET /api/i18n/en (WebKit encountered an internal error)
[client-error] request failed: GET /assets/notice-outlet-DP_T2p9a.js (WebKit encountered an internal error)
[client-error] request failed: GET /assets/use-photo-links-niD6s66e.js (WebKit encountered an internal error)
```

Context: context file not found for `dialogs-the-full-screen-surfaces-on-the-one-primitive-turn-S6-4-DLG-E8-the-photo-viewer-the-preview-and-the-pin-map-Escape-closes-the-top-layer-only-the-focus-returns-to-the-opener-the-page-does-not-move-reduced-motion-is-respected-webkit-1280` — Playwright's name `dialogs-the-full-screen-su-e8f79-reduced-motion-is-respected-webkit-1280`; this run carried 2 context file(s); of the same spec: none

### screening-test-sets.spec.ts › SCREENING PIPELINE — the test sets and the test queue (stage 2, B7) › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item

- Source: `shard 14`
- Project: `desktop-1280`

```text
Test timeout of 120000ms exceeded.
```

Context: context file not found for `screening-test-sets-SCREENING-PIPELINE-the-test-sets-and-the-test-queue-stage-2-B7-SPT-4-the-four-staff-doors-of-the-test-sets-refuse-a-visitor-a-member-other-staff-and-a-session-with-no-fresh-second-factor-each-refusal-of-the-writers-follows-every-earlier-one-answers-its-code-counts-once-on-the-dial-and-writes-no-set-item-photo-run-or-audit-row-the-reader-answers-counts-and-never-an-item-desktop-1280` — Playwright's name `screening-test-sets-SCREEN-629d3-rs-counts-and-never-an-item-desktop-1280`; this run carried 2 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 3, shard 6 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 6, shard 13, shard 16 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 6, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 9, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 9, shard 13 |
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

- Count: 9 · Sources: shard 3, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · AT-31 a dependent definition cascades in the editor ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 6, shard 13, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · AT-31 a dependent definition cascades in the editor ×1 · PM-1 a services:view holder sees no Operations entry and is turned away; an oper ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 6, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · ASF-6 Exceptions and the decision log open from the admin menu at 360, 768 and 1 ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-14T01:50:44.302Z | 15.2 min |
| email | 2026-12-14T01:47:40.069Z | 0.3 min |
| webkit | 2026-12-14T01:47:44.199Z | 12.4 min |
| shard 1 | 2026-12-14T01:47:41.968Z | 9.0 min |
| shard 2 | 2026-12-14T01:48:33.549Z | 8.6 min |
| shard 3 | 2026-12-14T01:47:47.486Z | 8.4 min |
| shard 4 | 2026-12-14T01:48:09.375Z | 8.7 min |
| shard 5 | 2026-12-14T01:49:42.390Z | 8.8 min |
| shard 6 | 2026-12-14T01:48:06.570Z | 5.4 min |
| shard 7 | 2026-12-14T01:48:17.119Z | 9.0 min |
| shard 8 | 2026-12-14T01:50:31.417Z | 10.4 min |
| shard 9 | 2026-12-14T01:48:08.837Z | 9.2 min |
| shard 10 | 2026-12-14T01:48:21.726Z | 8.1 min |
| shard 11 | 2026-12-14T01:48:11.193Z | 7.7 min |
| shard 12 | 2026-12-14T01:48:40.858Z | 9.0 min |
| shard 13 | 2026-12-14T01:51:45.937Z | 9.4 min |
| shard 14 | 2026-12-14T01:48:57.657Z | 11.3 min |
| shard 15 | 2026-12-14T01:48:36.464Z | 11.5 min |
| shard 16 | 2026-12-14T01:47:35.570Z | 8.3 min |
| repeat | 2026-12-14T01:48:09.433Z | 7.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-governance.spec.ts` | 32 | 13.1 min | smoke, shard 1 |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 4 |
| `screening-pipeline.spec.ts` | 322 | 7.2 min | smoke, shard 4, repeat |
| `admin-screening.spec.ts` | 64 | 7.0 min | webkit, shard 15 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 15 |
| `dialogs.spec.ts` | 36 | 6.5 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.3 min | webkit, shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 5 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 6.2 min | shard 8 |
| `admin-services.spec.ts` | 48 | 5.6 min | smoke, shard 16 |
| `admin-listings.spec.ts` | 82 | 5.5 min | webkit, shard 10 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 2 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.7 min | shard 11 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 5 |
| `post-wizard-category.spec.ts` | 54 | 4.5 min | webkit, shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.3 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 13 |
| `failure-crawl-public.spec.ts` | 30 | 3.7 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 6 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 3 |
| `admin-monetisation.spec.ts` | 34 | 3.4 min | smoke, shard 4 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.1 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 1 |
| `screening-test-sets.spec.ts` | 6 | 2.5 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.5 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 10 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 12 |
| `one-line-slots-admin.spec.ts` | 18 | 2.3 min | shard 5 |
| `admin-guides.spec.ts` | 24 | 2.0 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 12 |
| `legal-certify.spec.ts` | 50 | 1.8 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 6 |
| `phone-frame.spec.ts` | 28 | 1.6 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 13 |
| `press.spec.ts` | 22 | 1.3 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 8 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 5 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 9 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 13 |
| `settings.spec.ts` | 16 | 0.6 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 12 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 7 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 14 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 8 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 13 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 16 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 12 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 602.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 292.2 s |
| `screening-test-sets.spec.ts` › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item | desktop-1280 | 140.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.7 s |
| `dialogs.spec.ts` › DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected | webkit-1280 | 65.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 49193582568-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49193582568-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 49193582568-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49193582568-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49193582568-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49193582568-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 58 (pool 4, fresh 54)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 49193582568-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49193582568-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49193582568-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 49193582568-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 49193582568-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49193582568-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49193582568-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 3, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 49193582568-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 4, fresh 15)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 49193582568-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 49193582568-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 3, fresh 59)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 49193582568-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49193582568-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 49193582568-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 315 (pool 2, fresh 313)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 314 user(s) owned by process 49193582568-local-repeat
[e2e:teardown] accounts signed in this run: 14 (pool 1, fresh 13)
[e2e:teardown] deleted 14 user(s) owned by process 49193582568-local-repeat
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).
