# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53022290703 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53022290703
- Commit: `af343ca9952b685e2279e268347450da7e745d64`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-471858731711… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 667 s, largest 793 s (lane 10, +19 %); within the 25 % limit
- Written (UTC): 2026-12-31T19:26:30.953Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 2` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  32 |     await expect(line).toHaveCount(0);
  33 |     await expect(page.getByTestId("saved-empty")).toBeVisible();
> 34 |     await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
     |                                                        ^
  35 |   });
  36 | });
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-Cp5Q2qgx.js
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - heading "Saved" [level=1] [ref=e206]
      - main [ref=e202]:
        - main [ref=e203]:
          - generic [ref=e204]:
            - button "Guide" [ref=e208] [cursor=pointer]:
              - img
              - text: Guide
          - paragraph [ref=e209]: You have not saved any ads yet. Tap the heart on an ad to keep it here.
          - list
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] second refused transport` | 7 | shard 5, shard 11, shard 15 |
| `screening-start screening job [account id] rules refused transport` | 6 | shard 7, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 16 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 5, shard 12 |
| `categories file too large` (quiet) | 2 | shard 7 |
| `categories nulByte` (quiet) | 2 | shard 7 |
| `categories unknownColumn` (quiet) | 2 | shard 7 |
| `countries badHeader` (quiet) | 2 | shard 7 |
| `countries nulByte` (quiet) | 2 | shard 7 |
| `countries tooManyRows` (quiet) | 2 | shard 7 |
| `countries unknownColumn` (quiet) | 2 | shard 7 |
| `countries wrongFile` (quiet) | 2 | shard 7 |
| `definitions nulByte` (quiet) | 2 | shard 7 |
| `definitions tooManyRows` (quiet) | 2 | shard 7 |
| `definitions unknownColumn` (quiet) | 2 | shard 7 |
| `links unknownColumn` (quiet) | 2 | shard 7 |
| `locations badHeader` (quiet) | 2 | shard 7 |
| `locations file too large` (quiet) | 2 | shard 7 |
| `locations nulByte` (quiet) | 2 | shard 7 |
| `locations unknownColumn` (quiet) | 2 | shard 7 |
| `locations wrongFile` (quiet) | 2 | shard 7 |
| `strings badHeader` (quiet) | 2 | shard 7 |
| `strings emptyFile` (quiet) | 2 | shard 7 |
| `strings nulByte` (quiet) | 2 | shard 7 |
| `strings tooManyRows` (quiet) | 2 | shard 7 |
| `strings unknownColumn` (quiet) | 2 | shard 7 |
| `strings wrongFile` (quiet) | 2 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] second refused transport

- Count: 7 · Sources: shard 5, shard 11, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · AT-10 Used by names the category the attribute was assigned to (DB truth) ×1 · AT-3 link manager: an attribute is linked to a scratch category and unlinked ×1 · AT-4 card picker: two ranked attributes clear the amber flag ×1 · AT-79 the library on the agreed blocks: header, toolbar, the row's Edit, red Del ×1 · FCR-9 /auth/callback as visitor: loads clean and says every failed read ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 6 · Sources: shard 7, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 5, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · AT-13 a scratch attribute appears in the Data scope roster as pending ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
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
| smoke | 2026-12-31T19:10:25.097Z | 6.2 min |
| email | 2026-12-31T19:10:31.240Z | 0.4 min |
| webkit | 2026-12-31T19:10:05.538Z | 11.8 min |
| shard 1 | 2026-12-31T19:10:58.176Z | 10.8 min |
| shard 2 | 2026-12-31T19:10:35.942Z | 11.2 min |
| shard 3 | 2026-12-31T19:09:52.818Z | 11.0 min |
| shard 4 | 2026-12-31T19:10:20.817Z | 10.6 min |
| shard 5 | 2026-12-31T19:11:09.640Z | 12.0 min |
| shard 6 | 2026-12-31T19:10:53.250Z | 11.1 min |
| shard 7 | 2026-12-31T19:11:11.501Z | 9.8 min |
| shard 8 | 2026-12-31T19:10:52.811Z | 12.3 min |
| shard 9 | 2026-12-31T19:10:17.085Z | 9.7 min |
| shard 10 | 2026-12-31T19:12:23.718Z | 13.2 min |
| shard 11 | 2026-12-31T19:10:20.261Z | 9.5 min |
| shard 12 | 2026-12-31T19:10:44.941Z | 11.7 min |
| shard 13 | 2026-12-31T19:10:51.420Z | 12.0 min |
| shard 14 | 2026-12-31T19:13:25.958Z | 11.9 min |
| shard 15 | 2026-12-31T19:10:16.744Z | 9.8 min |
| shard 16 | 2026-12-31T19:13:21.458Z | 11.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.8 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.4 min | shard 1 |
| `shell.spec.ts` | 234 | 9.6 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.2 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.5 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 8.5 min | shard 5 |
| `admin-services.spec.ts` | 48 | 7.8 min | smoke, shard 12 |
| `admin-translations-console.spec.ts` | 50 | 7.8 min | smoke, shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.3 min | shard 10 |
| `post-wizard-specs.spec.ts` | 82 | 7.0 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 16 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 36 | 6.8 min | shard 14 |
| `admin-roles.spec.ts` | 32 | 6.4 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 6.3 min | webkit, shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 6.0 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.9 min | shard 16 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 4 |
| `feed-screens.spec.ts` | 42 | 5.5 min | webkit, shard 12 |
| `admin-monetisation.spec.ts` | 34 | 5.3 min | smoke, shard 6 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 7 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 9 |
| `failure-crawl-public.spec.ts` | 38 | 4.8 min | shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.7 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.6 min | shard 8 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.5 min | shard 15 |
| `mfa-stepup.spec.ts` | 28 | 4.3 min | webkit, shard 6 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.1 min | shard 14 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 38 | 4.0 min | shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 2 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 26 | 3.8 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 3.6 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.3 min | webkit, shard 1 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.2 min | shard 15 |
| `search-rules.spec.ts` | 14 | 3.1 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 10 |
| `admin-attributes-import.spec.ts` | 44 | 3.0 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 2 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 11 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 3 |
| `saved-searches.spec.ts` | 32 | 2.3 min | shard 5 |
| `find-bar.spec.ts` | 14 | 2.2 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 14 |
| `exchange-rates.spec.ts` | 10 | 2.2 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 32 | 1.7 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 10 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 11 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 5 |
| `press.spec.ts` | 22 | 1.2 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 16 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 5 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 16 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 1 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 10 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 8 |
| `find.spec.ts` | 32 | 0.7 min | shard 2 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 2 |
| `permissions-move.spec.ts` | 8 | 0.7 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `settings.spec.ts` | 16 | 0.6 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 12 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 16 |
| `screening-readings.spec.ts` | 18 | 0.6 min | shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 8 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.5 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 4 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 5 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 9 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 10 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 13 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 3 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 7 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 3 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 2 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 5 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 12 |
| `offline.spec.ts` | 2 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 16 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 11 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `admin-ai-providers.spec.ts` | 12 | 0.2 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 13 |
| `shops.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 12 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 3 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 14 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 15 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 6 |
| `rail-first-paint.spec.ts` | 4 | 0.1 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 3 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 88.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-81 /admin/operations as staff: loads clean and says every failed read | mobile-360 | 64.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 63.1 s |
