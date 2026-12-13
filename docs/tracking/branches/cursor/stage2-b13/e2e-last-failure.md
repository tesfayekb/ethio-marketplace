# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49069632102 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49069632102
- Commit: `50790aa286d3df413c84b0773f98321200a0dddb`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8ef88f886977… (0 read)
- Repeat: 38 of 1687 tests repeated — specs directly changed 3/4, importers of a changed helper 3/141; budget 989 s; the time cap left 37 test runs; the time cap stopped the serial pass
- Measured lane spread (DEC-375 b): mean 580 s, largest 748 s (lane 16, +29 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-13T05:31:39.244Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): repeat (2)

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 13` · legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
- FLAKY (passed on retry) · `desktop-1280` · source `shard 13` · legal-certify.spec.ts › Legal certification › LG-21 the statement is certified once per ad: edits, renewals and photos ask again only for a new version — Error: {"data":null,"error":"deadlock detected"}

## Flaky bodies (DEC-078)

### legal-certify.spec.ts › Legal certification › LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today

- Source: `shard 13`
- Project: `desktop-1280`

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
    at destroy (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:121:35)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:410:5
```

Context:

```text
            - generic [ref=e319]: Contact
      - navigation "Help" [ref=e320]:
        - heading "Help" [level=2] [ref=e321]
        - list [ref=e322]:
          - listitem [ref=e323]:
            - generic [ref=e324]: Safety
          - listitem [ref=e325]:
            - link "Why ads are refused" [ref=e326] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e327]:
        - heading "Legal" [level=2] [ref=e328]
        - list [ref=e329]:
          - listitem [ref=e330]:
            - link "Terms" [ref=e331] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e332]:
            - link "Privacy" [ref=e333] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e335]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LG-21 the statement is certified once per ad: edits, renewals and photos ask again only for a new version

- Source: `shard 13`
- Project: `desktop-1280`

```text
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: {"data":null,"error":"deadlock detected"}

expect(received).toBeNull()

Received: "deadlock detected"

  819 |       p_changes: { title: `e2e once ${rand()}` },
  820 |     });
> 821 |     expect(edited.error, JSON.stringify(edited)).toBeNull();
      |                                                  ^
  822 |     expect((edited.data as Row)["ok"]).toBe(true);
  823 |     expect((await certificationsOf(a)).map((row) => row["action"])).toEqual(["publish"]);
  824 |     await makeState(a, "active");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:821:50
```

Context:

```text
            - generic [ref=e411]: Contact
      - navigation "Help" [ref=e412]:
        - heading "Help" [level=2] [ref=e413]
        - list [ref=e414]:
          - listitem [ref=e415]:
            - generic [ref=e416]: Safety
          - listitem [ref=e417]:
            - link "Why ads are refused" [ref=e418] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e419]:
        - heading "Legal" [level=2] [ref=e420]
        - list [ref=e421]:
          - listitem [ref=e422]:
            - link "Terms" [ref=e423] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e424]:
            - link "Privacy" [ref=e425] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e427]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### repeat: 2 in the results file; the log's summary says 2

```text
Timed out waiting 1109s for the test suite to run
(no place given)
```

```text
Timed out waiting 1109s for the teardown for test suite to run
(no place given)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 12, shard 13 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 12, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 11 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 13 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 12, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 12, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FS-18 with no place chosen the complete list ends with the invitation, naming no ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 184 of 184

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-13T05:08:06.904Z | 6.5 min |
| email | 2026-12-13T05:09:09.786Z | 0.4 min |
| webkit | 2026-12-13T05:08:33.285Z | 13.7 min |
| shard 1 | 2026-12-13T05:11:28.185Z | 10.0 min |
| shard 2 | 2026-12-13T05:11:07.786Z | 8.9 min |
| shard 3 | 2026-12-13T05:12:17.518Z | 8.6 min |
| shard 4 | 2026-12-13T05:11:22.406Z | 7.8 min |
| shard 5 | 2026-12-13T05:14:11.637Z | 11.2 min |
| shard 6 | 2026-12-13T05:08:03.192Z | 9.8 min |
| shard 7 | 2026-12-13T05:09:02.790Z | 9.1 min |
| shard 8 | 2026-12-13T05:08:28.800Z | 9.6 min |
| shard 9 | 2026-12-13T05:08:11.483Z | 7.1 min |
| shard 10 | 2026-12-13T05:08:43.917Z | 10.7 min |
| shard 11 | 2026-12-13T05:09:45.273Z | 11.3 min |
| shard 12 | 2026-12-13T05:11:43.011Z | 8.1 min |
| shard 13 | 2026-12-13T05:13:33.149Z | 8.6 min |
| shard 14 | 2026-12-13T05:13:24.276Z | 11.2 min |
| shard 15 | 2026-12-13T05:13:00.713Z | 10.2 min |
| shard 16 | 2026-12-13T05:13:09.698Z | 12.5 min |
| repeat | 2026-12-13T05:12:18.748Z | 18.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-console.spec.ts` | 140 | 12.8 min | smoke, shard 5, repeat |
| `shell.spec.ts` | 234 | 10.6 min | shard 1 |
| `failure-crawl-admin-system-records.spec.ts` | 36 | 10.3 min | shard 14, repeat |
| `failure-crawl-admin-system-controls.spec.ts` | 24 | 9.6 min | shard 5, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.5 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 3 |
| `import-security.spec.ts` | 36 | 7.8 min | shard 11 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 15 |
| `admin-services.spec.ts` | 48 | 7.0 min | smoke, shard 16 |
| `dialogs.spec.ts` | 36 | 7.0 min | webkit, shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.9 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 7 |
| `photo-pipeline.spec.ts` | 74 | 6.3 min | webkit, shard 10 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 6.2 min | shard 14 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 8 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 6 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 11 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.1 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 9 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 4.7 min | smoke, shard 16 |
| `failure-crawl-public.spec.ts` | 30 | 4.7 min | shard 5 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.7 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 11 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 5 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 4.0 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 1 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 9 |
| `admin-guides.spec.ts` | 24 | 3.1 min | shard 16 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 18 | 2.6 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 14 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.1 min | shard 4 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 13 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 2 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 1 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 10 |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 10 |
| `press.spec.ts` | 22 | 1.1 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 8 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 9 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 13 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `settings.spec.ts` | 16 | 0.7 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 10 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 15 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 7 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 9 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `ad-page-layout.spec.ts` | 6 | 0.1 min | shard 15, repeat |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 2, repeat |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 13 |
| `fonts.spec.ts` | 6 | 0.1 min | shard 10, repeat |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 79.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 62.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.9 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 61.2 s |
