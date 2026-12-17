# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50018532853 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50018532853
- Commit: `07a35719387161585fe3fe02a90259a0f5ab8f0c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-37799ca66198… (1 read: 50017783612 not green)
- Repeat: 28 of 102 tests repeated — specs directly changed 0/0, importers of a changed helper 2/12; budget 1043 s
- Measured lane spread (DEC-375 b): mean 562 s, largest 684 s (lane 13, +22 %); within the 25 % limit
- Written (UTC): 2026-12-17T09:38:44.961Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 3` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 3`
- Project: `mobile-360`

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
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-VwoUo5Ig.js
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-iaXqGHJs.js
[client-error] request failed: GET /assets/dist-BCgDtyiB.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-VwoUo5Ig.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-CsAInr6_.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-look-C1wIGy60.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-BCgDtyiB.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-iaXqGHJs.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-Comgnj8Q.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e166]: Contact
      - navigation "Help" [ref=e167]:
        - heading "Help" [level=2] [ref=e168]
        - list [ref=e169]:
          - listitem [ref=e170]:
            - generic [ref=e171]: Safety
          - listitem [ref=e172]:
            - link "Why ads are refused" [ref=e173] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e174]:
        - heading "Legal" [level=2] [ref=e175]
        - list [ref=e176]:
          - listitem [ref=e177]:
            - link "Terms" [ref=e178] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e179]:
            - link "Privacy" [ref=e180] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e182]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 8, shard 9 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 8 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 8 |
| `categories file too large` (quiet) | 2 | shard 15 |
| `categories nulByte` (quiet) | 2 | shard 15 |
| `categories unknownColumn` (quiet) | 2 | shard 15 |
| `countries badHeader` (quiet) | 2 | shard 15 |
| `countries nulByte` (quiet) | 2 | shard 15 |
| `countries tooManyRows` (quiet) | 2 | shard 15 |
| `countries unknownColumn` (quiet) | 2 | shard 15 |
| `countries wrongFile` (quiet) | 2 | shard 15 |
| `definitions nulByte` (quiet) | 2 | shard 15 |
| `definitions tooManyRows` (quiet) | 2 | shard 15 |
| `definitions unknownColumn` (quiet) | 2 | shard 15 |
| `links unknownColumn` (quiet) | 2 | shard 15 |
| `locations badHeader` (quiet) | 2 | shard 15 |
| `locations file too large` (quiet) | 2 | shard 15 |
| `locations nulByte` (quiet) | 2 | shard 15 |
| `locations unknownColumn` (quiet) | 2 | shard 15 |
| `locations wrongFile` (quiet) | 2 | shard 15 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 8, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1 · PR-4 identity: the alias is saved, and a second seller cannot take it ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign- ×1 · LAC-2 only a terms document: the Terms-only tick ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · ACS-E4: a password change sends the password-changed notice to the account's add ×1 · LAC-3 the exempt pages stay; other pages redirect; Decline, sign out records not ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-6 Renew an expired ad; a draft continues; an ad in review waits; another sel ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-7 Delete asks first; the deleted ad leaves My listings for good (call F) ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 178 of 178

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-17T09:20:48.248Z | 5.7 min |
| email | 2026-12-17T09:20:41.040Z | 0.3 min |
| webkit | 2026-12-17T09:21:42.233Z | 15.5 min |
| shard 1 | 2026-12-17T09:21:15.066Z | 10.3 min |
| shard 2 | 2026-12-17T09:21:45.089Z | 9.6 min |
| shard 3 | 2026-12-17T09:20:53.011Z | 8.2 min |
| shard 4 | 2026-12-17T09:21:25.266Z | 10.8 min |
| shard 5 | 2026-12-17T09:20:40.816Z | 8.9 min |
| shard 6 | 2026-12-17T09:20:32.729Z | 8.2 min |
| shard 7 | 2026-12-17T09:21:17.086Z | 7.3 min |
| shard 8 | 2026-12-17T09:21:23.602Z | 10.6 min |
| shard 9 | 2026-12-17T09:21:33.431Z | 10.6 min |
| shard 10 | 2026-12-17T09:24:47.160Z | 8.2 min |
| shard 11 | 2026-12-17T09:22:45.329Z | 8.9 min |
| shard 12 | 2026-12-17T09:21:09.667Z | 8.3 min |
| shard 13 | 2026-12-17T09:21:46.760Z | 11.4 min |
| shard 14 | 2026-12-17T09:20:37.160Z | 8.1 min |
| shard 15 | 2026-12-17T09:21:30.642Z | 9.6 min |
| shard 16 | 2026-12-17T09:24:48.673Z | 10.9 min |
| repeat | 2026-12-17T09:21:33.866Z | 16.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 16.6 min | smoke, shard 15, repeat |
| `shell.spec.ts` | 234 | 10.0 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 24 | 8.7 min | shard 10, repeat |
| `admin-listings.spec.ts` | 82 | 8.2 min | webkit, shard 16 |
| `failure-crawl-member-listings.spec.ts` | 12 | 8.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.8 min | shard 2 |
| `dialogs.spec.ts` | 36 | 7.1 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.5 min | shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 13 |
| `ad-page.spec.ts` | 104 | 5.5 min | webkit, shard 6 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 10 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 4.6 min | shard 4 |
| `failure-crawl-public.spec.ts` | 30 | 4.5 min | shard 4 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 4.4 min | smoke, shard 1 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 4.3 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 2 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 3 |
| `posting-routes.spec.ts` | 80 | 4.1 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 12 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 14 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 3.5 min | smoke, shard 12 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 5 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 3 |
| `one-line-slots-admin.spec.ts` | 20 | 2.4 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 9 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 11 |
| `phone-frame.spec.ts` | 28 | 2.0 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 1 |
| `admin-guides.spec.ts` | 24 | 2.0 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 6 |
| `press.spec.ts` | 22 | 1.8 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 16 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 14 |
| `settings.spec.ts` | 16 | 1.0 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 7 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 11 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 9 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 10 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 4 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 6 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 5 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 16 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 4 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 16 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 13 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 11 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 14 |
| `offline.spec.ts` | 2 | 0.2 min | shard 3 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 4 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 1 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 87.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 62.6 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 62.4 s |
