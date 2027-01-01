# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53174948871 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53174948871
- Commit: `8ffb520d5ac2be2cdbd23d6bd82f96e1988b3533`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-119a4d510c01… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 640 s, largest 813 s (lane 16, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2027-01-01T18:03:06.865Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 8` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 8`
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
[client-error] console.error: [client-error] the overlay primitives failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/overlays-impl-CQY8Pkai.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-BnAFXB3b.js
[client-error] request failed: GET /assets/overlays-impl-CQY8Pkai.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-BwOLd84O.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dist-CcU6S-9g.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/sw-register-BnAFXB3b.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-FhAzzHe1.js (net::ERR_INTERNET_DISCONNECTED)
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

85 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 12 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 12, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 16 |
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
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 15 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · @private-identity IG-3 translations: a changed file cannot be committed and prev ×1 · IG-4 translations: XLIFF enters the same door and is judged by the same law ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 12, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · @private-identity IG-3 translations: a changed file cannot be committed and prev ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MON-5 a reach row is created without perks, shown in the Reach block, and refuse ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AP-25 no client reads or writes saved_listings; the save dial counts every signe ×1 · AT-37 a delete after the file's own unlink is accepted and undone ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2027-01-01T17:47:28.546Z | 6.9 min |
| email | 2027-01-01T17:48:41.567Z | 0.4 min |
| webkit | 2027-01-01T17:47:37.738Z | 14.2 min |
| shard 1 | 2027-01-01T17:46:03.640Z | 10.9 min |
| shard 2 | 2027-01-01T17:47:08.006Z | 11.9 min |
| shard 3 | 2027-01-01T17:46:49.187Z | 11.2 min |
| shard 4 | 2027-01-01T17:47:20.833Z | 9.6 min |
| shard 5 | 2027-01-01T17:49:41.559Z | 10.0 min |
| shard 6 | 2027-01-01T17:46:16.457Z | 9.5 min |
| shard 7 | 2027-01-01T17:45:54.716Z | 9.5 min |
| shard 8 | 2027-01-01T17:46:48.549Z | 10.9 min |
| shard 9 | 2027-01-01T17:46:15.617Z | 9.9 min |
| shard 10 | 2027-01-01T17:46:42.008Z | 11.1 min |
| shard 11 | 2027-01-01T17:46:50.560Z | 12.7 min |
| shard 12 | 2027-01-01T17:47:10.620Z | 10.6 min |
| shard 13 | 2027-01-01T17:50:29.745Z | 11.6 min |
| shard 14 | 2027-01-01T17:47:54.050Z | 9.2 min |
| shard 15 | 2027-01-01T17:46:17.168Z | 8.6 min |
| shard 16 | 2027-01-01T17:47:44.978Z | 13.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.0 min | shard 3 |
| `shell.spec.ts` | 234 | 10.9 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.2 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.4 min | shard 4 |
| `import-security.spec.ts` | 36 | 8.6 min | shard 16 |
| `admin-services.spec.ts` | 48 | 8.5 min | smoke, shard 11 |
| `dialogs.spec.ts` | 36 | 7.1 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.0 min | shard 16 |
| `admin-translations-console.spec.ts` | 50 | 6.9 min | smoke, shard 12 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 8 |
| `admin-categories-console.spec.ts` | 36 | 6.3 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 6.1 min | webkit, shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.9 min | shard 13 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 5.8 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 5.7 min | webkit, shard 7 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 15 |
| `ad-page.spec.ts` | 104 | 4.7 min | webkit, shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 11 |
| `admin-translations-governance.spec.ts` | 36 | 4.6 min | smoke, shard 8 |
| `failure-crawl-public.spec.ts` | 38 | 4.6 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 3 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.4 min | smoke, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 14 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.1 min | shard 2 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 6 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 38 | 4.0 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.0 min | webkit, shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 1 |
| `sage-bands.spec.ts` | 76 | 3.8 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.7 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 26 | 3.6 min | shard 3 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 15 |
| `sage-ad-page.spec.ts` | 34 | 3.2 min | webkit, shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 9 |
| `search-rules.spec.ts` | 14 | 3.1 min | shard 5 |
| `admin-attributes-import.spec.ts` | 44 | 3.0 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 16 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 7 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 6 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.6 min | webkit, shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 1 |
| `exchange-rates.spec.ts` | 10 | 2.1 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 2 |
| `find-bar.spec.ts` | 14 | 2.0 min | shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 13 |
| `saved-searches.spec.ts` | 32 | 1.4 min | shard 14 |
| `search.spec.ts` | 44 | 1.4 min | webkit, shard 8 |
| `posting-routes-catalog.spec.ts` | 32 | 1.3 min | shard 2 |
| `phone-frame.spec.ts` | 30 | 1.3 min | shard 14 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 15 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 10 |
| `press.spec.ts` | 22 | 1.1 min | shard 15 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 11 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 9 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 1 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 1 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 16 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 3 |
| `post-wizard-market.spec.ts` | 4 | 0.8 min | shard 6 |
| `find.spec.ts` | 32 | 0.8 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 12 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 11 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `messages-safety.spec.ts` | 26 | 0.6 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 2 |
| `messages-seller-tools.spec.ts` | 30 | 0.5 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 9 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 12 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 1 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 4 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 4 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 9 |
| `screening-readings.spec.ts` | 18 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 13 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 3 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 11 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 1 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `offline.spec.ts` | 2 | 0.3 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.3 min | shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 8 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 15 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 13 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 11 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 14 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `shops.spec.ts` | 6 | 0.2 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 16 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 4 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 10 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 2 |
| `records-hold.spec.ts` | 2 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 16 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 5 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 296.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 82.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 63.4 s |
