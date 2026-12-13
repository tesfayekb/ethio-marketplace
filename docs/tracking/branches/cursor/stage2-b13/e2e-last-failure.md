# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49072130290
- Commit: `75b07746cfc1adf1dad9eec600abd37cd158959a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-de53c7ba3508… (0 read)
- Repeat: 58 of 1687 tests repeated — specs directly changed 1/4, importers of a changed helper 6/141; budget 1093 s
- Measured lane spread (DEC-375 b): mean 568 s, largest 703 s (lane 15, +24 %); within the 25 % limit
- Written (UTC): 2026-12-13T05:57:35.502Z
- Passed: 3253 · Skipped: 454 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### posting-routes.spec.ts › POSTING ROUTES › PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117)

- Source: `shard 16`
- Project: `mobile-360`

```text
Error: "deadlock detected"

expect(received).toBeNull()

Received: "deadlock detected"
--- further error 1 ---
Error: "deadlock detected"

expect(received).toBeNull()

Received: "deadlock detected"

  1103 |     const dated = await publishedDraft(page, token, cat.id, city.id, { posterExpiresAt: date });
  1104 |     const activated = await reviewMove(reviewer, dated, "active");
> 1105 |     expect(activated.error, JSON.stringify(activated.error)).toBeNull();
       |                                                              ^
  1106 |     const times = await listingTimes(dated);
  1107 |     expect(
  1108 |       new Date(String(times?.expires_at)).getTime(),
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes.spec.ts:1105:62
```

Context:

```text
            - generic [ref=e231]: Contact
      - navigation "Help" [ref=e232]:
        - heading "Help" [level=2] [ref=e233]
        - list [ref=e234]:
          - listitem [ref=e235]:
            - generic [ref=e236]: Safety
          - listitem [ref=e237]:
            - link "Why ads are refused" [ref=e238] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e239]:
        - heading "Legal" [level=2] [ref=e240]
        - list [ref=e241]:
          - listitem [ref=e242]:
            - link "Terms" [ref=e243] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e244]:
            - link "Privacy" [ref=e245] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e247]: © 2026 ethio.com — All rights reserved.
```
```

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 12` · my-listings-ad.spec.ts › MY LISTINGS — one ad's page (bundle 16 turn 3) › MLA-15 Edit, complete: a second city and a channel apply at once from the Place and Contact steps; typed directions go to review; the pin map opens on the new city (D194, INC-659) — Error: [e2e:mla] listing reap failed: deadlock detected

## Flaky bodies (DEC-078)

### my-listings-ad.spec.ts › MY LISTINGS — one ad's page (bundle 16 turn 3) › MLA-15 Edit, complete: a second city and a channel apply at once from the Place and Contact steps; typed directions go to review; the pin map opens on the new city (D194, INC-659)

- Source: `shard 12`
- Project: `mobile-360`

```text
Error: [e2e:mla] listing reap failed: deadlock detected
--- further error 1 ---
Error: [e2e:mla] listing reap failed: deadlock detected

  162 |     for (const id of owned) {
  163 |       const removed = await supabase.from("listings").delete().eq("id", id);
> 164 |       if (removed.error) throw new Error(`[e2e:mla] listing reap failed: ${removed.error.message}`);
      |                                ^
  165 |     }
  166 |     for (const sellerId of sellers.splice(0)) await destroyListingsOf(sellerId);
  167 |     for (const slug of regions.splice(0)) await destroyLocation(slug);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/my-listings-ad.spec.ts:164:32
--- client errors of this attempt (DEC-177) ---
[client-error] request failed: GET /15/19909/15558.png (net::ERR_ABORTED)
[client-error] request failed: GET /15/19910/15558.png (net::ERR_ABORTED)
[client-error] request failed: GET /15/19909/15559.png (net::ERR_ABORTED)
```

Context:

```text
            - generic [ref=e293]: Contact
      - navigation "Help" [ref=e294]:
        - heading "Help" [level=2] [ref=e295]
        - list [ref=e296]:
          - listitem [ref=e297]:
            - generic [ref=e298]: Safety
          - listitem [ref=e299]:
            - link "Why ads are refused" [ref=e300] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e301]:
        - heading "Legal" [level=2] [ref=e302]
        - list [ref=e303]:
          - listitem [ref=e304]:
            - link "Terms" [ref=e305] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e306]:
            - link "Privacy" [ref=e307] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e309]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 1, shard 13, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 1, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 4, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 4, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 5 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 5 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 1, shard 12, shard 16 |
| `categories file too large` (quiet) | 2 | shard 4 |
| `categories nulByte` (quiet) | 2 | shard 4 |
| `categories unknownColumn` (quiet) | 2 | shard 4 |
| `countries badHeader` (quiet) | 2 | shard 4 |
| `countries nulByte` (quiet) | 2 | shard 4 |
| `countries tooManyRows` (quiet) | 2 | shard 4 |
| `countries unknownColumn` (quiet) | 2 | shard 4 |
| `countries wrongFile` (quiet) | 2 | shard 4 |
| `definitions nulByte` (quiet) | 2 | shard 4 |
| `definitions tooManyRows` (quiet) | 2 | shard 4 |
| `definitions unknownColumn` (quiet) | 2 | shard 4 |
| `links unknownColumn` (quiet) | 2 | shard 4 |
| `locations badHeader` (quiet) | 2 | shard 4 |
| `locations file too large` (quiet) | 2 | shard 4 |
| `locations nulByte` (quiet) | 2 | shard 4 |
| `locations unknownColumn` (quiet) | 2 | shard 4 |
| `locations wrongFile` (quiet) | 2 | shard 4 |
| `strings badHeader` (quiet) | 2 | shard 4 |
| `strings emptyFile` (quiet) | 2 | shard 4 |
| `strings nulByte` (quiet) | 2 | shard 4 |
| `strings tooManyRows` (quiet) | 2 | shard 4 |
| `strings unknownColumn` (quiet) | 2 | shard 4 |
| `strings wrongFile` (quiet) | 2 | shard 4 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 1, shard 13, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 1, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · DLG-E2 an alert dialog: the same panel and heading, no close button, a red actio ×1 · FCR-84 /admin/safety/dials as staff: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 1, shard 12, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FCR-84 /admin/safety/dials as staff: loads clean and says every failed read ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLP-4 The Account overview counts the six groups with the page's words and opens ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-13T05:37:14.105Z | 7.2 min |
| email | 2026-12-13T05:36:52.591Z | 0.4 min |
| webkit | 2026-12-13T05:37:13.557Z | 15.3 min |
| shard 1 | 2026-12-13T05:36:33.833Z | 8.8 min |
| shard 2 | 2026-12-13T05:36:41.660Z | 9.2 min |
| shard 3 | 2026-12-13T05:36:07.444Z | 8.3 min |
| shard 4 | 2026-12-13T05:36:45.996Z | 8.7 min |
| shard 5 | 2026-12-13T05:36:17.390Z | 8.7 min |
| shard 6 | 2026-12-13T05:37:02.356Z | 9.5 min |
| shard 7 | 2026-12-13T05:39:48.642Z | 10.0 min |
| shard 8 | 2026-12-13T05:37:02.543Z | 9.2 min |
| shard 9 | 2026-12-13T05:38:36.408Z | 9.7 min |
| shard 10 | 2026-12-13T05:37:00.860Z | 9.4 min |
| shard 11 | 2026-12-13T05:36:51.231Z | 9.8 min |
| shard 12 | 2026-12-13T05:36:52.548Z | 10.4 min |
| shard 13 | 2026-12-13T05:37:22.164Z | 9.9 min |
| shard 14 | 2026-12-13T05:37:49.732Z | 9.3 min |
| shard 15 | 2026-12-13T05:37:16.296Z | 11.7 min |
| shard 16 | 2026-12-13T05:39:11.925Z | 8.8 min |
| repeat | 2026-12-13T05:41:33.944Z | 15.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-console.spec.ts` | 144 | 19.5 min | smoke, shard 9, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.3 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.4 min | shard 7 |
| `dialogs.spec.ts` | 36 | 7.0 min | webkit, shard 1 |
| `admin-services.spec.ts` | 48 | 7.0 min | smoke, shard 10 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 8 |
| `ad-page.spec.ts` | 104 | 6.5 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 11 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.4 min | webkit, shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 4 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.9 min | webkit, shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 4.7 min | smoke, shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.6 min | shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.5 min | shard 9 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 13 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 3.6 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.6 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 2 |
| `admin-attributes-editor.spec.ts` | 36 | 3.4 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 3.0 min | webkit, shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 5 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 2 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.7 min | shard 11 |
| `admin-guides.spec.ts` | 24 | 2.7 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 7 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 16 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 14 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 12 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 1 |
| `one-line-slots-admin.spec.ts` | 18 | 1.9 min | shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 5 |
| `press.spec.ts` | 22 | 1.4 min | shard 6 |
| `ad-page-doors.spec.ts` | 90 | 1.4 min | shard 1, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 10 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 10 |
| `phone-frame.spec.ts` | 28 | 1.1 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `settings.spec.ts` | 16 | 1.0 min | shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 3 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 15 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 8 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 4 |
| `ad-translation-jobs.spec.ts` | 48 | 0.6 min | smoke, shard 9, repeat |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 14 |
| `ad-translation-counts.spec.ts` | 42 | 0.5 min | smoke, shard 3, repeat |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 4 |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 3, repeat |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 2, repeat |
| `staff-gate.spec.ts` | 6 | 0.4 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 10 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 2 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 9 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.3 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `rbac.spec.ts` | 6 | 0.3 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 10 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 13 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 5, repeat |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 118.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 81.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 70.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 62.8 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 49072130290-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49072130290-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 49072130290-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 49072130290-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49072130290-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 49072130290-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 3, fresh 23)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 49072130290-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 2, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 49072130290-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49072130290-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 3, fresh 34)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 49072130290-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49072130290-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 50 (pool 4, fresh 46)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 49072130290-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 4, fresh 60)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 65 user(s) owned by process 49072130290-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49072130290-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 49072130290-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 49072130290-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 49072130290-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 49072130290-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 49072130290-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 2, fresh 17)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 26 user(s) owned by process 49072130290-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 49072130290-local-repeat
```

## Server errors: shard 16

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
```

## Client errors: shard 16

No `[client-error]` lines in the `shard 16` log (or no log was uploaded).
