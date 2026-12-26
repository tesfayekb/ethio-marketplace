# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51971669384 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51971669384
- Commit: `1cff439757388f7f5803a1cae7f045f406ff3c79`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-dccfc6fca11c… (1 read: 51970813217 not green)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 621 s, largest 740 s (lane 1, +19 %); within the 25 % limit
- Written (UTC): 2026-12-26T16:18:25.332Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 8` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 8`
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
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-kuGyTTSf.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] request failed: GET /assets/sw-register-kuGyTTSf.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-BUMo8xUB.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - heading "Saved" [level=1] [ref=e138]
      - main [ref=e134]:
        - main [ref=e135]:
          - generic [ref=e136]:
            - button "Guide" [ref=e140] [cursor=pointer]:
              - img
              - text: Guide
          - paragraph [ref=e141]: You have not saved any ads yet. Tap the heart on an ad to keep it here.
          - list
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 8, shard 9 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 8, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 13, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 8 |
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
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 8, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · MF-2 gate: wrong code refused, correct code lets the action through @private-ide ×1 · PR-4 identity: the alias is saved, and a second seller cannot take it ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 8, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-11 /dev/primitives as visitor: loads clean and says every failed read ×1 · FCR-9 /auth/callback as visitor: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-26T16:04:34.369Z | 6.6 min |
| email | 2026-12-26T16:04:14.976Z | 0.3 min |
| webkit | 2026-12-26T16:04:52.974Z | 12.5 min |
| shard 1 | 2026-12-26T16:05:00.906Z | 12.3 min |
| shard 2 | 2026-12-26T16:07:38.367Z | 9.1 min |
| shard 3 | 2026-12-26T16:04:18.267Z | 10.5 min |
| shard 4 | 2026-12-26T16:05:00.809Z | 11.1 min |
| shard 5 | 2026-12-26T16:03:52.285Z | 8.4 min |
| shard 6 | 2026-12-26T16:04:28.021Z | 10.0 min |
| shard 7 | 2026-12-26T16:04:59.282Z | 10.9 min |
| shard 8 | 2026-12-26T16:03:43.540Z | 9.4 min |
| shard 9 | 2026-12-26T16:04:22.079Z | 11.2 min |
| shard 10 | 2026-12-26T16:05:06.263Z | 11.7 min |
| shard 11 | 2026-12-26T16:03:53.701Z | 9.4 min |
| shard 12 | 2026-12-26T16:05:01.828Z | 10.4 min |
| shard 13 | 2026-12-26T16:05:00.585Z | 9.5 min |
| shard 14 | 2026-12-26T16:06:44.717Z | 10.8 min |
| shard 15 | 2026-12-26T16:05:26.634Z | 11.1 min |
| shard 16 | 2026-12-26T16:03:52.855Z | 9.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.0 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 10.0 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.0 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.8 min | shard 3 |
| `admin-services.spec.ts` | 48 | 8.0 min | smoke, shard 7 |
| `auth-signout.spec.ts` | 48 | 7.3 min | webkit, shard 10 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 9 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 15 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 6 |
| `admin-roles.spec.ts` | 32 | 6.4 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 14 |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 3 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 5.7 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 5.6 min | smoke, shard 10 |
| `admin-categories-console.spec.ts` | 34 | 5.6 min | shard 12 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 5 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.0 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.9 min | shard 4 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 4.7 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 7 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 11 |
| `failure-crawl-public.spec.ts` | 34 | 4.4 min | shard 8 |
| `legal-admin.spec.ts` | 48 | 4.4 min | shard 1 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 14 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 16 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.1 min | webkit, shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.1 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 1 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 11 |
| `admin-guides.spec.ts` | 26 | 3.4 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.4 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 22 | 3.2 min | shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 3.2 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.0 min | shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 3.0 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 3.0 min | shard 8 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 2 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 9 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 8 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 7 |
| `exchange-rates.spec.ts` | 8 | 1.9 min | shard 6 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 10 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 11 |
| `press.spec.ts` | 22 | 1.3 min | shard 8 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 14 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 13 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 6 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 3 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 7 |
| `settings.spec.ts` | 16 | 0.8 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 6 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 11 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 2 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 9 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 4 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 1 |
| `find.spec.ts` | 24 | 0.5 min | shard 12 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 11 |
| `messages-seller-tools.spec.ts` | 24 | 0.4 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 9 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 13 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 16 |
| `search-rules.spec.ts` | 4 | 0.3 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 14 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 16 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `offline.spec.ts` | 2 | 0.2 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `search.spec.ts` | 20 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 8 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `shops.spec.ts` | 6 | 0.1 min | shard 3 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 85.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 67.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-58 /admin/monetisation as staff: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.3 s |
