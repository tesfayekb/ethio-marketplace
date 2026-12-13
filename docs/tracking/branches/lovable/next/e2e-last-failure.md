# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49078349325 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49078349325
- Commit: `d164a638376afd9f2b7e722ad54b6ede0c29a000`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b2034e7e887… (0 read)
- Repeat: 34 of 34 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1033 s
- Measured lane spread (DEC-375 b): mean 541 s, largest 828 s (lane 16, +53 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-13T07:11:11.259Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 3
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `smoke` · admin-translations-governance.spec.ts › U4g bulk approval, order and orphans › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state — Test timeout of 300000ms exceeded.
- FLAKY (passed on retry) · `mobile-360` · source `shard 5` · screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SST-5 the screen route answers at once; with the two screening switches shut (a backend without the lane seed) the ad's job stays queued and unclaimed after the answer — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
- FLAKY (passed on retry) · `mobile-360` · source `shard 13` · legal-certify.spec.ts › Legal certification › LG-18 edit_my_listing and renew_listing refuse without the certification and record it with it — Error: {"data":null,"error":"deadlock detected"}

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
    496 × waiting for element to be visible, enabled and stable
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

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SST-5 the screen route answers at once; with the two screening switches shut (a backend without the lane seed) the ad's job stays queued and unclaimed after the answer

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
--- further error 1 ---
Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

   at helpers/posting.ts:234

  232 |  */
  233 | export function reapStep(label: string, error: { message: string } | null): void {
> 234 |   if (error) throw new Error(`[e2e:reap] ${label} failed: ${error.message}`);
      |                    ^
  235 | }
  236 |
  237 | export async function destroyPostableCategory(slug: string): Promise<void> {
    at reapStep (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:234:20)
    at destroyListingsOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:318:3)
    at reapScreening (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/screening-paths.ts:236:50)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:49:5
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-with-the-two-screening-switches-shut-a-backend-without-the-lane-seed-the-ad-s-job-stays-queued-and-unclaimed-after-the-answer-mobile-360` — Playwright's name `screening-judge-SCREENING--21f71--unclaimed-after-the-answer-mobile-360`; this run carried 2 context file(s); of the same spec: none

### legal-certify.spec.ts › Legal certification › LG-18 edit_my_listing and renew_listing refuse without the certification and record it with it

- Source: `shard 13`
- Project: `mobile-360`

```text
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"

  536 |       p_language: "en",
  537 |     });
> 538 |     expect(edited.error, JSON.stringify(edited)).toBeNull();
      |                                                  ^
  539 |     expect((edited.data as Row)["ok"]).toBe(true);
  540 |     expect((await certificationsOf(live)).map((row) => row["action"])).toEqual(["edit"]);
  541 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:538:50
```

Context:

```text
            - generic [ref=e231]: Contact
      - navigation "Help" [ref=e232]:
        - heading "Help" [level=2] [ref=e233]
        - list [ref=e234]:
          - listitem [ref=e235]:
            - generic [ref=e236]: Safety
          - listitem [ref=e237]:
            - link "Why ads are refused" [ref=e238] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

106 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] second refused transport` | 26 | shard 13, repeat |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 5, shard 13 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 13, repeat |
| `categories badHeader` (quiet) | 4 | shard 15, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 15, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 16 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | repeat |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] second refused transport

- Count: 26 · Sources: shard 13, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×11 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×11 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×11 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×11 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×3 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×3

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 5, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · AT-8 assign from the library: the link lands and Used by updates ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 13, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×3 · LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · AU-2 search and status filter ×1 · AU-4 roles: assign and remove, super_admin/user never offered ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-13T06:51:25.076Z | 11.3 min |
| email | 2026-12-13T06:51:50.029Z | 0.4 min |
| webkit | 2026-12-13T06:51:50.373Z | 13.0 min |
| shard 1 | 2026-12-13T06:51:24.445Z | 9.0 min |
| shard 2 | 2026-12-13T06:51:23.315Z | 8.3 min |
| shard 3 | 2026-12-13T06:51:39.087Z | 8.4 min |
| shard 4 | 2026-12-13T06:53:26.046Z | 8.6 min |
| shard 5 | 2026-12-13T06:51:44.892Z | 8.4 min |
| shard 6 | 2026-12-13T06:51:57.223Z | 9.3 min |
| shard 7 | 2026-12-13T06:52:17.807Z | 10.4 min |
| shard 8 | 2026-12-13T06:51:22.701Z | 7.6 min |
| shard 9 | 2026-12-13T06:51:04.823Z | 8.1 min |
| shard 10 | 2026-12-13T06:55:28.246Z | 7.0 min |
| shard 11 | 2026-12-13T06:51:38.696Z | 8.9 min |
| shard 12 | 2026-12-13T06:52:20.280Z | 8.7 min |
| shard 13 | 2026-12-13T06:52:59.687Z | 10.2 min |
| shard 14 | 2026-12-13T06:52:24.297Z | 9.8 min |
| shard 15 | 2026-12-13T06:51:16.228Z | 7.8 min |
| shard 16 | 2026-12-13T06:56:38.322Z | 13.8 min |
| repeat | 2026-12-13T06:54:59.251Z | 13.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `legal-certify.spec.ts` | 350 | 13.3 min | shard 13, repeat |
| `failure-crawl-admin-system.spec.ts` | 30 | 11.1 min | shard 16 |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `admin-translations-governance.spec.ts` | 32 | 9.0 min | smoke, shard 15 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.4 min | smoke, shard 7 |
| `admin-listings.spec.ts` | 82 | 6.9 min | webkit, shard 6 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 10 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 5.7 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 8 |
| `admin-services.spec.ts` | 48 | 5.5 min | smoke, shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 5.3 min | shard 14 |
| `admin-users.spec.ts` | 28 | 5.2 min | shard 13 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 12 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 15 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 12 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.1 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 1 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 3.8 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 14 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.8 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 15 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 9 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 12 |
| `legal-pages.spec.ts` | 98 | 2.3 min | shard 8, repeat |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 10 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 11 |
| `admin-guides.spec.ts` | 24 | 1.9 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 1.9 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 16 |
| `phone-frame.spec.ts` | 28 | 1.8 min | shard 7 |
| `page-head.spec.ts` | 28 | 1.7 min | shard 10, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 6 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 7 |
| `screening-words.spec.ts` | 8 | 1.4 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `press.spec.ts` | 22 | 1.2 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 10 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 7 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 5 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 4 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 12 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.7 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 5 |
| `settings.spec.ts` | 16 | 0.7 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 14 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 6 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 12 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 16 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 12 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 10 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 348.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.4 s |
| `screening-test-sets.spec.ts` › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item | desktop-1280 | 101.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `screening-words.spec.ts` › SWL-1 the word list's table and doors refuse a visitor, a member and staff without screening:dials; a refused call writes and meters nothing; a holder with no second factor is refused both doors, and with it reads and types | desktop-1280 | 73.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.2 s |
