# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49459000756 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49459000756
- Commit: `102b9e3a0c07c8c1d921b6483628aaedfc73ab9c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-95403c2647eb… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 541 s, largest 670 s (lane 4, +24 %); within the 25 % limit
- Written (UTC): 2026-12-15T04:17:12.742Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `webkit-1280` · source `webkit` · mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor

- Source: `webkit`
- Project: `webkit-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://127.0.0.1:4173/settings", waiting until "load"


   at helpers/ui.ts:311

  309 |
  310 | export async function gotoReady(page: Page, path: string) {
> 311 |   await page.goto(path);
      |              ^
  312 |   await assertSsrHealthy(page);
  313 |   await waitForHydration(page);
  314 |   await assertNoStringifiedLeak(page, `gotoReady(${path})`);
    at gotoReady (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:311:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:95:13
--- client errors of this attempt (DEC-177) ---
[client-error] request failed: GET /assets/useMutation-B58f2Pty.js (Load request cancelled)
[client-error] request failed: POST /rest/v1/rpc/user_set_preferred_language (Load request cancelled)
[client-error] request failed: GET /assets/impersonation-banner-DUvJv7RJ.js (Load request cancelled)
[client-error] request failed: GET /assets/impersonation-end-refusals-Dtl4T4ls.js (Load request cancelled)
[client-error] request failed: GET /assets/use-impersonation-DU9xswdo.js (Load request cancelled)
[client-error] request failed: GET /assets/impersonation-service-Bal--kh3.js (Load request cancelled)
[client-error] request failed: POST /rest/v1/rpc/my_notices_unseen (Load request cancelled)
```

Context:

```text
              - generic [ref=e323]: Contact
        - navigation "Help" [ref=e324]:
          - heading "Help" [level=2] [ref=e325]
          - list [ref=e326]:
            - listitem [ref=e327]:
              - generic [ref=e328]: Safety
            - listitem [ref=e329]:
              - link "Why ads are refused" [ref=e330]:
                - /url: /why-refused
        - navigation "Legal" [ref=e331]:
          - heading "Legal" [level=2] [ref=e332]
          - list [ref=e333]:
            - listitem [ref=e334]:
              - link "Terms" [ref=e335]:
                - /url: /terms
            - listitem [ref=e336]:
              - link "Privacy" [ref=e337]:
                - /url: /privacy
      - paragraph [ref=e339]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 4, shard 12 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 1, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 15, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 15, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 16 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 1 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 1, shard 2 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 4, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 1, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · IMP-7 View as seller on a listing's page opens the seller's read-only view; on a ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 1
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LS-7 a region code alone selects the region ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 1, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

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
| smoke | 2026-12-15T04:06:31.638Z | 6.0 min |
| email | 2026-12-15T04:02:26.996Z | 0.3 min |
| webkit | 2026-12-15T04:00:52.587Z | 15.4 min |
| shard 1 | 2026-12-15T04:00:02.808Z | 9.0 min |
| shard 2 | 2026-12-15T04:01:02.449Z | 8.1 min |
| shard 3 | 2026-12-15T04:00:01.219Z | 8.5 min |
| shard 4 | 2026-12-15T04:03:45.938Z | 11.2 min |
| shard 5 | 2026-12-15T04:01:16.444Z | 8.7 min |
| shard 6 | 2026-12-15T04:01:04.432Z | 10.3 min |
| shard 7 | 2026-12-15T04:01:50.234Z | 8.0 min |
| shard 8 | 2026-12-15T04:00:07.787Z | 8.7 min |
| shard 9 | 2026-12-15T04:00:16.391Z | 8.0 min |
| shard 10 | 2026-12-15T04:00:00.456Z | 8.4 min |
| shard 11 | 2026-12-15T04:00:58.315Z | 10.2 min |
| shard 12 | 2026-12-15T04:01:23.811Z | 9.9 min |
| shard 13 | 2026-12-15T04:00:26.615Z | 9.5 min |
| shard 14 | 2026-12-15T04:00:31.432Z | 8.8 min |
| shard 15 | 2026-12-15T04:00:17.834Z | 8.3 min |
| shard 16 | 2026-12-15T04:00:12.223Z | 8.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.3 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.9 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 3 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 8 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 6 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 3 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 11 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 14 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 13 |
| `admin-services.spec.ts` | 48 | 5.5 min | smoke, shard 7 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.0 min | shard 9 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.8 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 15 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 11 |
| `import-security.spec.ts` | 36 | 4.5 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 15 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 7 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 5 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 3 |
| `admin-translations-governance.spec.ts` | 32 | 3.8 min | smoke, shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.4 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 9 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 15 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 14 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 1 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 4 |
| `admin-guides.spec.ts` | 24 | 2.0 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 2 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 6 |
| `press.spec.ts` | 22 | 1.2 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 1 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 7 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 3 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 10 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 10 |
| `settings.spec.ts` | 16 | 0.6 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 4 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 6 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 3 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 11 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `rbac.spec.ts` | 6 | 0.2 min | shard 9 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 14 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `offline.spec.ts` | 2 | 0.1 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 127.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 86.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.1 s |
| `mfa-stepup.spec.ts` › MF-1 enroll: QR + secret shown, a generated code activates the factor | webkit-1280 | 68.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 63.7 s |
