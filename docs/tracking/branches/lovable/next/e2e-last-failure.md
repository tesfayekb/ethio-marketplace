# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49119515173
- Commit: `6a76a762d41f697394e147c039c4b5d73e33ef23`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-38d797868785… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 551 s, largest 704 s (lane 1, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-13T14:31:42.780Z
- Passed: 3026 · Skipped: 449 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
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
    507 × waiting for element to be visible, enabled and stable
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

### failure-crawl-admin-system-records.spec.ts › FAILURE CRAWL — the safety console's records: overview, log, readings, languages, quality and notices (DEC-459 c) › FCR-83 /admin/safety as staff: loads clean and says every failed read

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: /admin/safety rpc admin_screening_tests (network): the read failed and the screen said nothing (no failure notice)
/admin/safety rpc admin_screening_tests (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/safety rpc admin_screening_tests (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/safety rpc admin_screening_tests (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /admin/safety rpc admin_screening_tests (network): the read failed and the screen said nothing (no failure notice)
/admin/safety rpc admin_screening_tests (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/admin/safety rpc admin_screening_tests (network): the read failed and the screen said nothing (no failure notice)",
+   "/admin/safety rpc admin_screening_tests (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e427]: Contact
      - navigation "Help" [ref=e428]:
        - heading "Help" [level=2] [ref=e429]
        - list [ref=e430]:
          - listitem [ref=e431]:
            - generic [ref=e432]: Safety
          - listitem [ref=e433]:
            - link "Why ads are refused" [ref=e434] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e435]:
        - heading "Legal" [level=2] [ref=e436]
        - list [ref=e437]:
          - listitem [ref=e438]:
            - link "Terms" [ref=e439] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e440]:
            - link "Privacy" [ref=e441] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e443]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 1, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 12 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 12, shard 16 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 1, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 12, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · MLA-18 the Edit reads its assist tries before any click; the click's own answer  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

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
| smoke | 2026-12-13T14:15:22.206Z | 15.4 min |
| email | 2026-12-13T14:12:22.666Z | 0.3 min |
| webkit | 2026-12-13T14:12:18.334Z | 11.2 min |
| shard 1 | 2026-12-13T14:13:06.301Z | 11.7 min |
| shard 2 | 2026-12-13T14:12:46.435Z | 8.3 min |
| shard 3 | 2026-12-13T14:12:14.750Z | 9.0 min |
| shard 4 | 2026-12-13T14:13:08.357Z | 10.5 min |
| shard 5 | 2026-12-13T14:12:56.827Z | 9.6 min |
| shard 6 | 2026-12-13T14:12:23.994Z | 8.3 min |
| shard 7 | 2026-12-13T14:12:38.795Z | 8.6 min |
| shard 8 | 2026-12-13T14:14:46.728Z | 9.0 min |
| shard 9 | 2026-12-13T14:12:49.840Z | 8.8 min |
| shard 10 | 2026-12-13T14:12:53.425Z | 9.9 min |
| shard 11 | 2026-12-13T14:13:09.067Z | 7.9 min |
| shard 12 | 2026-12-13T14:12:22.953Z | 8.7 min |
| shard 13 | 2026-12-13T14:13:27.828Z | 9.1 min |
| shard 14 | 2026-12-13T14:12:20.019Z | 9.4 min |
| shard 15 | 2026-12-13T14:15:31.386Z | 7.4 min |
| shard 16 | 2026-12-13T14:12:57.816Z | 10.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-governance.spec.ts` | 32 | 13.2 min | smoke, shard 8 |
| `shell.spec.ts` | 234 | 11.1 min | shard 1 |
| `admin-listings.spec.ts` | 82 | 9.4 min | webkit, shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.2 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.9 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 3 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 6 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 8 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 11 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 9 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 16 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 6 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 10 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 5.2 min | shard 3 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.5 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 4 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 12 |
| `ad-page.spec.ts` | 104 | 4.2 min | webkit, shard 2 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 11 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 3.4 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.3 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 1 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 3.0 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 12 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 5 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 15 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 5 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.5 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 15 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 14 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 3 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 4 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 18 | 2.0 min | shard 2 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.6 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 15 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 1 |
| `press.spec.ts` | 22 | 1.3 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 1.2 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 4 |
| `phone-frame.spec.ts` | 28 | 1.1 min | shard 11 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 6 |
| `settings.spec.ts` | 16 | 0.9 min | shard 16 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 12 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 2 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 13 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 11 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 15 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 10 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 6 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.2 min | shard 12 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `offline.spec.ts` | 2 | 0.1 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 602.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.1 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-83 /admin/safety as staff: loads clean and says every failed read | mobile-360 | 128.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.4 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 49119515173-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49119515173-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 49119515173-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 123 (pool 4, fresh 119)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 121 user(s) owned by process 49119515173-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49119515173-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 3, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49119515173-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49119515173-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49119515173-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49119515173-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 49119515173-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49119515173-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49119515173-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 49119515173-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49119515173-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 3, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49119515173-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49119515173-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 49119515173-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49119515173-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 49119515173-local-16
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_screening_overview ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_screening_overview ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_screening_overview ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED ×4
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_screening_tests ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_screening_tests ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_screening_tests ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/admin_screening_tests ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] request failed: GET /assets/app-version-iLI3kCVb.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-jSoh_tXX.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/admin_screening_overview (net::ERR_INTERNET_DISCONNECTED) ×4
[client-error] request failed: POST /rest/v1/rpc/admin_screening_tests (net::ERR_INTERNET_DISCONNECTED) ×4
```
