# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49291257962 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49291257962
- Commit: `1e6b04a277c08a4a38cb18391139a7ed83286fbe`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-26966177283e… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 544 s, largest 655 s (lane 6, +20 %); within the 25 % limit
- Written (UTC): 2026-12-14T13:16:30.961Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 4` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 4`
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
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-BtUZJagd.js
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-Dm5i7PZM.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] request failed: GET /assets/overlays-impl-BtUZJagd.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-3Fo_Mgef.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-look-Cnaw93zI.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-Clex52Uq.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-Dm5i7PZM.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-BRita3eS.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e221]: Contact
      - navigation "Help" [ref=e222]:
        - heading "Help" [level=2] [ref=e223]
        - list [ref=e224]:
          - listitem [ref=e225]:
            - generic [ref=e226]: Safety
          - listitem [ref=e227]:
            - link "Why ads are refused" [ref=e228] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e229]:
        - heading "Legal" [level=2] [ref=e230]
        - list [ref=e231]:
          - listitem [ref=e232]:
            - link "Terms" [ref=e233] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e234]:
            - link "Privacy" [ref=e235] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e237]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 2, shard 6 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 6, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 16 |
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
| `screening-start screening job [account id] second refused transport` | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 2, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FCR-10 /auth/reset as visitor: loads clean and says every failed read ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 6, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 2 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · PW-85 an option label, an alias and an Amharic alias each find the leaf, and the ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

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
| smoke | 2026-12-14T13:02:47.798Z | 5.7 min |
| email | 2026-12-14T13:00:18.716Z | 0.4 min |
| webkit | 2026-12-14T13:01:24.983Z | 13.8 min |
| shard 1 | 2026-12-14T13:00:56.406Z | 9.2 min |
| shard 2 | 2026-12-14T13:01:05.921Z | 10.4 min |
| shard 3 | 2026-12-14T13:01:36.512Z | 9.4 min |
| shard 4 | 2026-12-14T13:00:47.572Z | 8.4 min |
| shard 5 | 2026-12-14T13:00:56.163Z | 9.3 min |
| shard 6 | 2026-12-14T13:01:07.808Z | 10.9 min |
| shard 7 | 2026-12-14T13:00:26.661Z | 8.1 min |
| shard 8 | 2026-12-14T13:00:51.099Z | 8.3 min |
| shard 9 | 2026-12-14T13:00:15.780Z | 8.3 min |
| shard 10 | 2026-12-14T13:01:12.218Z | 9.5 min |
| shard 11 | 2026-12-14T13:01:01.333Z | 9.5 min |
| shard 12 | 2026-12-14T13:01:05.830Z | 9.0 min |
| shard 13 | 2026-12-14T13:04:22.796Z | 8.6 min |
| shard 14 | 2026-12-14T13:00:48.156Z | 9.4 min |
| shard 15 | 2026-12-14T13:01:58.390Z | 8.1 min |
| shard 16 | 2026-12-14T13:00:32.075Z | 8.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.6 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.3 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.3 min | smoke, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 7.3 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 10 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 7 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 4 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 8 |
| `admin-services.spec.ts` | 48 | 5.5 min | smoke, shard 13 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 9 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 12 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 13 |
| `failure-crawl-public.spec.ts` | 30 | 4.7 min | shard 6 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.6 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 2 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.3 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 11 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 4.2 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 9 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 3.5 min | smoke, shard 1 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 3 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.3 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 2 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 16 |
| `admin-guides.spec.ts` | 24 | 2.6 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.5 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 15 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 18 | 1.9 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 5 |
| `press.spec.ts` | 22 | 1.1 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 12 |
| `phone-frame.spec.ts` | 28 | 1.1 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 8 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 5 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 13 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 10 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 6 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 5 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `settings.spec.ts` | 16 | 0.6 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 10 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 16 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 15 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 0.3 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `offline.spec.ts` | 2 | 0.3 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 14 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 16 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 7 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 307.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 98.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 61.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 61.1 s |
