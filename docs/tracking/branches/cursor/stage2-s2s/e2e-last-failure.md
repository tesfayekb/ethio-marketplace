# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49340565220 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49340565220
- Commit: `36f17f2869f65c28c7db6265fb9a95171c583543`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-87438da56cbd… (0 read)
- Repeat: 34 of 34 tests repeated — specs directly changed 0/0, importers of a changed helper 4/4; budget 1104 s
- Measured lane spread (DEC-375 b): mean 560 s, largest 668 s (lane 9, +19 %); within the 25 % limit
- Written (UTC): 2026-12-14T17:20:35.797Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · my-listings-screening.spec.ts › MY LISTINGS — the seller's screening result, the appeal and the reasons page (stage 2, part C) › SSD-5 /why-refused for a visitor draws its title, the rules then the fixes, each answered code with its two lines and no severe code, at 360, 768 and 1280 in English and Amharic — Error: SSD-5 en 360: e2e_fixable_1z6wgm
- FLAKY (passed on retry) · `mobile-360` · source `shard 15` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### my-listings-screening.spec.ts › MY LISTINGS — the seller's screening result, the appeal and the reasons page (stage 2, part C) › SSD-5 /why-refused for a visitor draws its title, the rules then the fixes, each answered code with its two lines and no severe code, at 360, 768 and 1280 in English and Amharic

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: SSD-5 en 360: e2e_fixable_1z6wgm

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('why-refused-fixable').getByTestId('why-refused-reason').filter({ hasText: 'This ad does not meet our posting rules.' })
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - SSD-5 en 360: e2e_fixable_1z6wgm with timeout 10000ms
  - waiting for getByTestId('why-refused-fixable').getByTestId('why-refused-reason').filter({ hasText: 'This ad does not meet our posting rules.' })
    14 × locator resolved to 0 elements
       - unexpected value "0"

--- further error 1 ---
Error: SSD-5 en 360: e2e_fixable_1z6wgm

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('why-refused-fixable').getByTestId('why-refused-reason').filter({ hasText: 'This ad does not meet our posting rules.' })
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - SSD-5 en 360: e2e_fixable_1z6wgm with timeout 10000ms
  - waiting for getByTestId('why-refused-fixable').getByTestId('why-refused-reason').filter({ hasText: 'This ad does not meet our posting rules.' })
    14 × locator resolved to 0 elements
       - unexpected value "0"


  245 |             .getByTestId("why-refused-reason")
  246 |             .filter({ hasText: catalog[reasonKey] });
> 247 |           await expect(drawn, `SSD-5 ${lang} ${width}: ${row.code}`).toHaveCount(alike);
      |                                                                      ^
```

Context: context file not found for `my-listings-screening-MY-LISTINGS-the-seller-s-screening-result-the-appeal-and-the-reasons-page-stage-2-part-C-SSD-5-why-refused-for-a-visitor-draws-its-title-the-rules-then-the-fixes-each-answered-code-with-its-two-lines-and-no-severe-code-at-360-768-and-1280-in-English-and-Amharic-mobile-360` — Playwright's name `my-listings-screening-MY-L-a489d-1280-in-English-and-Amharic-mobile-360`; this run carried 1 context file(s); of the same spec: none

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 15`
- Project: `mobile-360`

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
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e401]: Contact
      - navigation "Help" [ref=e402]:
        - heading "Help" [level=2] [ref=e403]
        - list [ref=e404]:
          - listitem [ref=e405]:
            - generic [ref=e406]: Safety
          - listitem [ref=e407]:
            - link "Why ads are refused" [ref=e408] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e409]:
        - heading "Legal" [level=2] [ref=e410]
        - list [ref=e411]:
          - listitem [ref=e412]:
            - link "Terms" [ref=e413] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e414]:
            - link "Privacy" [ref=e415] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e417]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

78 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 2, shard 5 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 2, shard 4 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 7 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 7 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 4 |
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

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 2, shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · FCR-54 /admin/coverage as staff: loads clean and says every failed read ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 2, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-54 /admin/coverage as staff: loads clean and says every failed read ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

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
| smoke | 2026-12-14T16:57:56.352Z | 5.7 min |
| email | 2026-12-14T17:03:49.665Z | 0.4 min |
| webkit | 2026-12-14T16:58:28.262Z | 13.0 min |
| shard 1 | 2026-12-14T16:57:33.301Z | 9.0 min |
| shard 2 | 2026-12-14T16:57:28.354Z | 8.5 min |
| shard 3 | 2026-12-14T16:58:06.604Z | 9.2 min |
| shard 4 | 2026-12-14T16:58:22.540Z | 10.2 min |
| shard 5 | 2026-12-14T16:57:31.491Z | 8.2 min |
| shard 6 | 2026-12-14T16:57:50.088Z | 9.3 min |
| shard 7 | 2026-12-14T17:07:26.981Z | 8.7 min |
| shard 8 | 2026-12-14T16:59:11.041Z | 9.8 min |
| shard 9 | 2026-12-14T16:58:15.757Z | 11.1 min |
| shard 10 | 2026-12-14T16:58:48.639Z | 9.6 min |
| shard 11 | 2026-12-14T16:58:05.439Z | 8.6 min |
| shard 12 | 2026-12-14T16:57:34.240Z | 8.0 min |
| shard 13 | 2026-12-14T17:09:05.546Z | 9.9 min |
| shard 14 | 2026-12-14T16:58:16.535Z | 11.0 min |
| shard 15 | 2026-12-14T16:57:56.325Z | 8.1 min |
| shard 16 | 2026-12-14T16:57:34.243Z | 10.3 min |
| repeat | 2026-12-14T17:08:08.914Z | 11.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.6 min | shard 4 |
| `screening-pipeline.spec.ts` | 322 | 8.3 min | smoke, shard 10, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.2 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.2 min | shard 3 |
| `auth-signout.spec.ts` | 48 | 6.9 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 10 |
| `admin-listings.spec.ts` | 82 | 6.6 min | webkit, shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 5 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 1 |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 9 |
| `admin-services.spec.ts` | 48 | 5.6 min | smoke, shard 11 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 5.6 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.4 min | webkit, shard 3 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.8 min | shard 14 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 8 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 7 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 15 |
| `sage-bands.spec.ts` | 76 | 4.0 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 11 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 14 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 3 |
| `legal-certify.spec.ts` | 50 | 3.1 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.0 min | shard 15 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 7 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 8 |
| `one-line-slots-admin.spec.ts` | 18 | 2.4 min | shard 10 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.4 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 9 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 15 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 2 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 4 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 9 |
| `screening-test-sets.spec.ts` | 42 | 1.7 min | shard 5, repeat |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 10 |
| `screening-words.spec.ts` | 56 | 1.4 min | shard 14, repeat |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.3 min | webkit, shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 4 |
| `press.spec.ts` | 22 | 1.1 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 6 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 8 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 3 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 10 |
| `settings.spec.ts` | 16 | 0.8 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 15 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 1 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 5 |
| `screening-photos.spec.ts` | 56 | 0.7 min | shard 16, repeat |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 11 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 16 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 3 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 7 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 13 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 10 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 14 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 7 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 5 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 6 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 13 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 114.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 98.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 90.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 83.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 59.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 59.1 s |
