# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51631855765 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51631855765
- Commit: `152a042841d38f9a666d28ff6aba66c860986308`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-4df23ed846fe… (0 read)
- Repeat: 83 of 1781 tests repeated — specs directly changed 10/23, importers of a changed helper 0/134; budget 1148 s
- Measured lane spread (DEC-375 b): mean 577 s, largest 685 s (lane 12, +19 %); within the 25 % limit
- Written (UTC): 2026-12-24T17:51:21.303Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 5` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 5`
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
[client-error] request failed: POST /rest/v1/rpc/admin_list_listings (net::ERR_ABORTED)
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
        - alert [ref=e385]:
          - generic [ref=e386]: We couldn't check your two-factor authentication. Refresh the page to try again.
          - paragraph [ref=e387]: We couldn't connect. Check your connection and try again.
          - button "Retry" [ref=e388] [cursor=pointer]
      - main [ref=e383]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 3, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 7, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 7 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 7 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 10 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 10 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 3, shard 10 |
| `strings badHeader` (quiet) | 2 | shard 7 |
| `strings emptyFile` (quiet) | 2 | shard 7 |
| `strings nulByte` (quiet) | 2 | shard 7 |
| `strings tooManyRows` (quiet) | 2 | shard 7 |
| `strings unknownColumn` (quiet) | 2 | shard 7 |
| `strings wrongFile` (quiet) | 2 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 3, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · CT-2 roster: the ratified tree renders, search narrows it, nothing overflows ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FS-16 listing cards lift without a border in both themes ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 3, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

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
| smoke | 2026-12-24T17:31:24.914Z | 6.6 min |
| email | 2026-12-24T17:30:36.582Z | 0.4 min |
| webkit | 2026-12-24T17:30:25.951Z | 11.2 min |
| shard 1 | 2026-12-24T17:29:45.874Z | 10.0 min |
| shard 2 | 2026-12-24T17:34:58.675Z | 9.0 min |
| shard 3 | 2026-12-24T17:30:26.936Z | 9.6 min |
| shard 4 | 2026-12-24T17:32:24.940Z | 10.9 min |
| shard 5 | 2026-12-24T17:29:15.610Z | 9.8 min |
| shard 6 | 2026-12-24T17:29:31.355Z | 9.0 min |
| shard 7 | 2026-12-24T17:40:32.520Z | 9.9 min |
| shard 8 | 2026-12-24T17:27:26.899Z | 8.8 min |
| shard 9 | 2026-12-24T17:30:44.247Z | 9.0 min |
| shard 10 | 2026-12-24T17:27:11.175Z | 8.4 min |
| shard 11 | 2026-12-24T17:39:51.047Z | 9.6 min |
| shard 12 | 2026-12-24T17:34:54.141Z | 11.4 min |
| shard 13 | 2026-12-24T17:33:04.600Z | 9.4 min |
| shard 14 | 2026-12-24T17:31:51.447Z | 10.5 min |
| shard 15 | 2026-12-24T17:28:27.367Z | 9.3 min |
| shard 16 | 2026-12-24T17:32:06.588Z | 9.2 min |
| repeat | 2026-12-24T17:28:46.989Z | 16.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 108 | 11.4 min | shard 7, repeat |
| `shell.spec.ts` | 234 | 10.0 min | shard 1 |
| `admin-services.spec.ts` | 56 | 9.4 min | smoke, shard 12, repeat |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.8 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.8 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.3 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.4 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 11 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.0 min | shard 12 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 6 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 14 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 3 |
| `admin-categories-home.spec.ts` | 30 | 5.6 min | shard 11, repeat |
| `ad-page.spec.ts` | 104 | 5.6 min | webkit, shard 7 |
| `photo-pipeline.spec.ts` | 74 | 5.6 min | webkit, shard 16 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 13 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 14 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 7 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 5.0 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 10 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 4.4 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 4.3 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 4.0 min | smoke, shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.9 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 3.9 min | shard 8 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 3.5 min | webkit, shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 14 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 1 |
| `admin-guides.spec.ts` | 24 | 3.1 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 12 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.6 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 20 | 2.5 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 10 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 1 |
| `phone-frame.spec.ts` | 28 | 1.8 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 13 |
| `press.spec.ts` | 22 | 1.5 min | shard 16 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 5 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 7 |
| `legal-accept.spec.ts` | 36 | 1.3 min | shard 1, repeat |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 4 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 7 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 13 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 2 |
| `messages-deny.spec.ts` | 78 | 1.0 min | shard 8, repeat |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 16 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 1 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 11 |
| `messages-seller-tools.spec.ts` | 72 | 0.9 min | shard 2, repeat |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 10 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 12 |
| `messages-safety.spec.ts` | 60 | 0.8 min | shard 2, repeat |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 3 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `legal-history.spec.ts` | 18 | 0.7 min | shard 14, repeat |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 48 | 0.6 min | smoke, shard 1, repeat |
| `settings.spec.ts` | 16 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 15 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 14 |
| `messages-judge.spec.ts` | 36 | 0.6 min | shard 12, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 16 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 11 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 10 |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 5 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 4 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 15 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `shops.spec.ts` | 6 | 0.2 min | shard 7 |
| `find.spec.ts` | 20 | 0.2 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 12 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 13 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 112.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 98.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 86.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 76.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 64.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 64.1 s |
