# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50724212814 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50724212814
- Commit: `79db97d5bbdde12c4c3ce68a2cb30d0181dcd5fc`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-5efe83442770… (1 read: 50721290575 not green)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 582 s, largest 709 s (lane 15, +22 %); within the 25 % limit
- Written (UTC): 2026-12-21T04:15:44.950Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 10` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 10`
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

85 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 3, shard 16 |
| `screening-start screening job [account id] second refused transport` | 7 | shard 3, shard 6 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 3, shard 6, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 14 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 6 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 3, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 7 · Sources: shard 3, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×3 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×2 · ASF-1 Overview opens from the admin menu and draws its staff caller's door answe ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 3, shard 6, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-21T03:59:35.862Z | 6.3 min |
| email | 2026-12-21T03:59:15.455Z | 0.3 min |
| webkit | 2026-12-21T04:00:03.530Z | 14.8 min |
| shard 1 | 2026-12-21T04:00:46.846Z | 10.2 min |
| shard 2 | 2026-12-21T04:00:12.270Z | 8.5 min |
| shard 3 | 2026-12-21T04:02:55.250Z | 10.0 min |
| shard 4 | 2026-12-21T03:59:34.998Z | 8.9 min |
| shard 5 | 2026-12-21T04:00:11.909Z | 10.6 min |
| shard 6 | 2026-12-21T04:03:51.608Z | 10.3 min |
| shard 7 | 2026-12-21T04:00:22.502Z | 10.3 min |
| shard 8 | 2026-12-21T04:01:03.274Z | 8.4 min |
| shard 9 | 2026-12-21T04:00:28.871Z | 10.1 min |
| shard 10 | 2026-12-21T03:59:35.577Z | 8.5 min |
| shard 11 | 2026-12-21T04:01:03.817Z | 9.6 min |
| shard 12 | 2026-12-21T04:01:47.351Z | 10.3 min |
| shard 13 | 2026-12-21T04:01:14.061Z | 8.6 min |
| shard 14 | 2026-12-21T03:59:17.758Z | 9.2 min |
| shard 15 | 2026-12-21T04:01:34.807Z | 11.8 min |
| shard 16 | 2026-12-21T04:01:22.825Z | 9.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.0 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 14 | 9.2 min | shard 3 |
| `admin-listings.spec.ts` | 82 | 8.2 min | webkit, shard 15 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 5 |
| `dialogs.spec.ts` | 36 | 7.5 min | webkit, shard 9 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 9 |
| `admin-services.spec.ts` | 48 | 7.0 min | smoke, shard 6 |
| `admin-roles.spec.ts` | 32 | 6.7 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 7 |
| `photo-pipeline.spec.ts` | 74 | 6.2 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.9 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 10 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.6 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.1 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 12 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 4.9 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 4.5 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.3 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 4.1 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.1 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 6 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 13 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 4.0 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 4.0 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 10 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.8 min | shard 11 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 4 |
| `admin-translations-governance.spec.ts` | 32 | 3.7 min | smoke, shard 8 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 3.3 min | webkit, shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 20 | 3.0 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 4 |
| `legal-certify.spec.ts` | 50 | 2.9 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.7 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.7 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 2 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 10 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 13 |
| `admin-attributes-import.spec.ts` | 40 | 2.4 min | shard 3 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 3 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 11 |
| `phone-frame.spec.ts` | 28 | 2.0 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 4 |
| `press.spec.ts` | 22 | 1.5 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 1.4 min | shard 15 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 13 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 14 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 16 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 3 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.9 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 1 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 9 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 4 |
| `settings.spec.ts` | 16 | 0.6 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 6 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 1 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 16 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 3 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 11 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 15 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 307.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.6 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 68.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.9 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 62.8 s |
