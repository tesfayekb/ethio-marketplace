# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49967837861 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49967837861
- Commit: `2d0d03c425fa4e8fa9852a1499304503078d2498`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f23e6bd5f798… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 566 s, largest 727 s (lane 1, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-17T03:47:32.216Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 9` · admin-users.spec.ts › U1 admin users › AU-5 seam: a deactivated account cannot write a listing — Test timeout of 60000ms exceeded.
- FLAKY (passed on retry) · `desktop-1280` · source `shard 16` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### admin-users.spec.ts › U1 admin users › AU-5 seam: a deactivated account cannot write a listing

- Source: `shard 9`
- Project: `desktop-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: [e2e:browser-client] the page's database client never arrived: the app hands it over after mount (DEC-261) and none was there within 15000 ms (page.waitForFunction: Target page, context or browser has been closed)

   at helpers/browser-client.ts:89

  87 |     await page.waitForFunction(() => Boolean(window.__ethioSupabase), undefined, { timeout });
  88 |   } catch (error) {
> 89 |     throw new Error(clientNeverArrived(timeout, error));
     |           ^
  90 |   }
  91 | }
  92 |
    at awaitBrowserClient (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/browser-client.ts:89:11)
    at inBrowserClient (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/browser-client.ts:112:3)
    at expectAal2 (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:1375:13)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-users.spec.ts:350:5
```

Context: context file not found for `admin-users-U1-admin-users-AU-5-seam-a-deactivated-account-cannot-write-a-listing-desktop-1280` — Playwright's name `admin-users-U1-admin-users-a89ff-ount-cannot-write-a-listing-desktop-1280`; this run carried 1 context file(s); of the same spec: none

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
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
            - generic [ref=e246]: Contact
      - navigation "Help" [ref=e247]:
        - heading "Help" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - generic [ref=e251]: Safety
          - listitem [ref=e252]:
            - link "Why ads are refused" [ref=e253] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e254]:
        - heading "Legal" [level=2] [ref=e255]
        - list [ref=e256]:
          - listitem [ref=e257]:
            - link "Terms" [ref=e258] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e259]:
            - link "Privacy" [ref=e260] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e262]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

83 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 4, shard 16 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 5, shard 8, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 12 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 5, shard 8 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 5 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 4, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 5, shard 8, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FCR-10 /auth/reset as visitor: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 5, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FCR-8 /auth as visitor: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PW-5 the specification form is generated, its options load on the first tap, and ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 166 of 166

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-17T03:31:56.189Z | 5.6 min |
| email | 2026-12-17T03:32:11.656Z | 0.4 min |
| webkit | 2026-12-17T03:33:10.971Z | 13.3 min |
| shard 1 | 2026-12-17T03:32:36.864Z | 12.1 min |
| shard 2 | 2026-12-17T03:31:45.905Z | 8.5 min |
| shard 3 | 2026-12-17T03:33:08.252Z | 10.3 min |
| shard 4 | 2026-12-17T03:32:25.877Z | 9.0 min |
| shard 5 | 2026-12-17T03:32:12.849Z | 9.4 min |
| shard 6 | 2026-12-17T03:32:02.584Z | 8.6 min |
| shard 7 | 2026-12-17T03:32:43.630Z | 10.2 min |
| shard 8 | 2026-12-17T03:32:55.513Z | 11.2 min |
| shard 9 | 2026-12-17T03:32:53.906Z | 8.5 min |
| shard 10 | 2026-12-17T03:32:11.999Z | 9.4 min |
| shard 11 | 2026-12-17T03:32:09.956Z | 8.1 min |
| shard 12 | 2026-12-17T03:35:00.639Z | 9.2 min |
| shard 13 | 2026-12-17T03:33:00.239Z | 8.4 min |
| shard 14 | 2026-12-17T03:32:43.164Z | 8.7 min |
| shard 15 | 2026-12-17T03:32:27.953Z | 9.4 min |
| shard 16 | 2026-12-17T03:35:05.293Z | 10.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.5 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.3 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.2 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 6 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 4 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 5 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 6.0 min | shard 8 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 10 |
| `ad-page.spec.ts` | 104 | 5.8 min | webkit, shard 3 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 16 |
| `admin-services.spec.ts` | 48 | 5.4 min | smoke, shard 11 |
| `admin-categories-console.spec.ts` | 34 | 5.2 min | shard 12 |
| `admin-users.spec.ts` | 28 | 5.2 min | shard 9 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.6 min | shard 1 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.5 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.5 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 4.4 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 4.4 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 13 |
| `failure-crawl-public.spec.ts` | 30 | 4.2 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.9 min | webkit, shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 8 |
| `post-wizard-category.spec.ts` | 54 | 3.8 min | webkit, shard 4 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 7 |
| `posting-routes.spec.ts` | 80 | 2.9 min | shard 16 |
| `admin-guides.spec.ts` | 24 | 2.9 min | shard 16 |
| `one-line-slots-admin.spec.ts` | 18 | 2.8 min | shard 7 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 2.7 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 2.5 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 2.3 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 10 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 1 |
| `phone-frame.spec.ts` | 28 | 1.5 min | shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 5 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 3 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 12 |
| `press.spec.ts` | 22 | 1.0 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 9 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 15 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 14 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `settings.spec.ts` | 16 | 0.7 min | shard 6 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 4 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 14 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 13 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.3 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 13 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 3 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 9 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 306.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 83.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.6 s |
| `admin-users.spec.ts` › AU-5 seam: a deactivated account cannot write a listing | desktop-1280 | 78.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.9 s |
