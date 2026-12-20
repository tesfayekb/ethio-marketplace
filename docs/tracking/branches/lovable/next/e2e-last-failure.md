# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50656317847 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50656317847
- Commit: `23232727ad394f68dc5ac004ccd1217f461d6e25`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-fea119194554… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 557 s, largest 626 s (lane 6, +12 %); within the 25 % limit
- Written (UTC): 2026-12-20T17:43:10.282Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 12` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 12`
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
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e261]: Contact
      - navigation "Help" [ref=e262]:
        - heading "Help" [level=2] [ref=e263]
        - list [ref=e264]:
          - listitem [ref=e265]:
            - generic [ref=e266]: Safety
          - listitem [ref=e267]:
            - link "Why ads are refused" [ref=e268] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e269]:
        - heading "Legal" [level=2] [ref=e270]
        - list [ref=e271]:
          - listitem [ref=e272]:
            - link "Terms" [ref=e273] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e274]:
            - link "Privacy" [ref=e275] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e277]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 12, shard 14 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 1, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 2, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 8, shard 14 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 12, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 1, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FCR-1 / as visitor: loads clean and says every failed read ×1 · FCR-2 /$name as visitor: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 8, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-20T17:27:45.288Z | 5.6 min |
| email | 2026-12-20T17:28:38.179Z | 0.4 min |
| webkit | 2026-12-20T17:28:36.403Z | 13.0 min |
| shard 1 | 2026-12-20T17:28:10.334Z | 9.9 min |
| shard 2 | 2026-12-20T17:28:16.350Z | 9.3 min |
| shard 3 | 2026-12-20T17:28:17.519Z | 9.4 min |
| shard 4 | 2026-12-20T17:28:58.472Z | 10.0 min |
| shard 5 | 2026-12-20T17:28:47.960Z | 10.4 min |
| shard 6 | 2026-12-20T17:28:19.976Z | 10.4 min |
| shard 7 | 2026-12-20T17:28:57.625Z | 8.4 min |
| shard 8 | 2026-12-20T17:28:05.255Z | 8.6 min |
| shard 9 | 2026-12-20T17:28:07.433Z | 9.3 min |
| shard 10 | 2026-12-20T17:28:14.690Z | 9.8 min |
| shard 11 | 2026-12-20T17:27:55.577Z | 8.1 min |
| shard 12 | 2026-12-20T17:28:04.127Z | 9.1 min |
| shard 13 | 2026-12-20T17:31:56.678Z | 10.2 min |
| shard 14 | 2026-12-20T17:29:21.667Z | 8.8 min |
| shard 15 | 2026-12-20T17:29:45.884Z | 8.6 min |
| shard 16 | 2026-12-20T17:28:00.618Z | 8.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.8 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.9 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.2 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 7.4 min | webkit, shard 10 |
| `admin-roles.spec.ts` | 32 | 6.7 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 6 |
| `dialogs.spec.ts` | 36 | 6.5 min | webkit, shard 5 |
| `admin-screening.spec.ts` | 64 | 6.4 min | webkit, shard 12 |
| `admin-services.spec.ts` | 48 | 6.2 min | smoke, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 7 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 9 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 5.3 min | webkit, shard 4 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 14 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 10 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.4 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 4.3 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 3 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 13 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.7 min | webkit, shard 4 |
| `admin-translations-governance.spec.ts` | 32 | 3.7 min | smoke, shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.2 min | shard 1 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 6 |
| `admin-guides.spec.ts` | 24 | 2.9 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.7 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 2.6 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 20 | 2.3 min | shard 14 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 5 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 2 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 1.9 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 16 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 15 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 7 |
| `press.spec.ts` | 22 | 1.2 min | shard 16 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 6 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 0.9 min | smoke, shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 7 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 16 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 12 |
| `settings.spec.ts` | 16 | 0.7 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 14 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 5 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 5 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 8 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 7 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 3 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 13 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 7 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 2 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `messages-judge.spec.ts` | 6 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.5 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 62.0 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 61.8 s |
