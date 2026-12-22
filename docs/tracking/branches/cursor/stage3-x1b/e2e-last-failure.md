# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51051207766 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51051207766
- Commit: `963c400d21e7450d0a2c295da80b750d9f1bd02b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-ec10c247f1e2… (0 read)
- Repeat: 37 of 37 tests repeated — specs directly changed 3/3, importers of a changed helper 1/1; budget 1071 s
- Measured lane spread (DEC-375 b): mean 581 s, largest 712 s (lane 11, +23 %); within the 25 % limit
- Written (UTC): 2026-12-22T12:19:14.096Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 5` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 5`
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
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-BRP3_72n.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] request failed: GET /assets/sw-register-BRP3_72n.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-BBGCCV2m.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e223]: Contact
      - navigation "Help" [ref=e224]:
        - heading "Help" [level=2] [ref=e225]
        - list [ref=e226]:
          - listitem [ref=e227]:
            - generic [ref=e228]: Safety
          - listitem [ref=e229]:
            - link "Why ads are refused" [ref=e230] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e231]:
        - heading "Legal" [level=2] [ref=e232]
        - list [ref=e233]:
          - listitem [ref=e234]:
            - link "Terms" [ref=e235] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e236]:
            - link "Privacy" [ref=e237] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e239]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 2, shard 15 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 2, shard 11 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 11, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 13, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 2, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · FCR-52 /admin/images as staff: loads clean and says every failed read ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 2, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-52 /admin/images as staff: loads clean and says every failed read ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PW-45 a declared swatch renders one ink, a two-tone and a pattern tile ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-22T12:00:51.254Z | 6.3 min |
| email | 2026-12-22T12:00:44.861Z | 0.3 min |
| webkit | 2026-12-22T12:01:07.375Z | 11.2 min |
| shard 1 | 2026-12-22T12:00:55.663Z | 9.4 min |
| shard 2 | 2026-12-22T12:01:31.721Z | 10.0 min |
| shard 3 | 2026-12-22T12:01:54.960Z | 11.2 min |
| shard 4 | 2026-12-22T12:05:04.788Z | 8.9 min |
| shard 5 | 2026-12-22T12:00:56.848Z | 8.3 min |
| shard 6 | 2026-12-22T12:02:30.424Z | 8.7 min |
| shard 7 | 2026-12-22T12:04:18.248Z | 10.8 min |
| shard 8 | 2026-12-22T12:01:23.678Z | 9.8 min |
| shard 9 | 2026-12-22T12:01:06.941Z | 9.6 min |
| shard 10 | 2026-12-22T12:00:56.092Z | 7.7 min |
| shard 11 | 2026-12-22T12:01:28.982Z | 11.9 min |
| shard 12 | 2026-12-22T12:01:49.738Z | 11.0 min |
| shard 13 | 2026-12-22T12:00:40.152Z | 8.8 min |
| shard 14 | 2026-12-22T12:02:24.634Z | 9.8 min |
| shard 15 | 2026-12-22T12:01:50.496Z | 10.3 min |
| shard 16 | 2026-12-22T12:01:35.988Z | 8.8 min |
| repeat | 2026-12-22T12:00:38.746Z | 6.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.3 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 16 | 9.0 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 4 |
| `post-wizard-specs.spec.ts` | 82 | 7.0 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.8 min | shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 12 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 13 |
| `photo-pipeline.spec.ts` | 74 | 6.2 min | webkit, shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 5 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 2 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 9 |
| `admin-services.spec.ts` | 48 | 5.8 min | smoke, shard 6 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 9 |
| `admin-categories-console.spec.ts` | 34 | 5.0 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 4.6 min | smoke, shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.6 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.4 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 3 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 5 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 4 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 7 |
| `sage-bands.spec.ts` | 76 | 3.8 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 2 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 3.2 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 20 | 3.1 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 10 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 9 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.7 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 15 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 1 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 3 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 2.2 min | shard 8 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 2 |
| `messages-deny.spec.ts` | 154 | 2.0 min | shard 8, repeat |
| `messages-safety.spec.ts` | 140 | 2.0 min | shard 15, repeat |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.7 min | webkit, shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 4 |
| `notice-control.spec.ts` | 98 | 1.6 min | shard 8, repeat |
| `messages-seller-tools.spec.ts` | 126 | 1.5 min | shard 9, repeat |
| `press.spec.ts` | 22 | 1.4 min | shard 12 |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 11 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 5 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 9 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 13 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.9 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 4 |
| `settings.spec.ts` | 16 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 2 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 11 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 16 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 2 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 5 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `offline.spec.ts` | 2 | 0.3 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `ad-translation-jobs.spec.ts` | 16 | 0.3 min | smoke, shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 2 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 305.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 85.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 69.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 68.9 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 67.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 65.3 s |
