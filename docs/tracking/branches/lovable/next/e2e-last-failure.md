# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50753573693 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50753573693
- Commit: `95918e65e7059a933dc7d514ee02ab793d3802db`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-bc518877247f… (1 read: 50748863999 not green)
- Repeat: 34 of 105 tests repeated — specs directly changed 0/0, importers of a changed helper 2/12; budget 1078 s
- Measured lane spread (DEC-375 b): mean 573 s, largest 737 s (lane 15, +29 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-21T08:03:27.170Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 15` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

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
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e429]: Contact
      - navigation "Help" [ref=e430]:
        - heading "Help" [level=2] [ref=e431]
        - list [ref=e432]:
          - listitem [ref=e433]:
            - generic [ref=e434]: Safety
          - listitem [ref=e435]:
            - link "Why ads are refused" [ref=e436] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e437]:
        - heading "Legal" [level=2] [ref=e438]
        - list [ref=e439]:
          - listitem [ref=e440]:
            - link "Terms" [ref=e441] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e442]:
            - link "Privacy" [ref=e443] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e445]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 3, shard 13 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 2, shard 5, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 13, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 7, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 7, shard 16 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 2 |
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

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 3, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 2, shard 5, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · AL-14 Send back to review: Other needs a note, and the note reaches the audit an ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 196 of 196

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-21T07:47:00.237Z | 5.6 min |
| email | 2026-12-21T07:46:40.223Z | 0.3 min |
| webkit | 2026-12-21T07:47:03.060Z | 10.8 min |
| shard 1 | 2026-12-21T07:47:31.457Z | 10.6 min |
| shard 2 | 2026-12-21T07:50:33.703Z | 8.4 min |
| shard 3 | 2026-12-21T07:46:56.219Z | 8.6 min |
| shard 4 | 2026-12-21T07:47:28.138Z | 10.6 min |
| shard 5 | 2026-12-21T07:46:49.258Z | 8.7 min |
| shard 6 | 2026-12-21T07:49:03.728Z | 10.1 min |
| shard 7 | 2026-12-21T07:47:41.616Z | 9.0 min |
| shard 8 | 2026-12-21T07:47:22.821Z | 10.1 min |
| shard 9 | 2026-12-21T07:47:49.787Z | 10.4 min |
| shard 10 | 2026-12-21T07:47:25.492Z | 9.0 min |
| shard 11 | 2026-12-21T07:46:53.582Z | 8.8 min |
| shard 12 | 2026-12-21T07:47:20.659Z | 9.5 min |
| shard 13 | 2026-12-21T07:48:27.848Z | 9.4 min |
| shard 14 | 2026-12-21T07:47:37.843Z | 9.3 min |
| shard 15 | 2026-12-21T07:47:55.990Z | 12.3 min |
| shard 16 | 2026-12-21T07:49:53.332Z | 8.0 min |
| repeat | 2026-12-21T07:46:40.819Z | 16.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 18.2 min | smoke, shard 15, repeat |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.5 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.9 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 60 | 7.6 min | shard 8, repeat |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 6.5 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 5 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 12 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 5.7 min | webkit, shard 6 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 5.3 min | shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 13 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 11 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 15 |
| `import-security.spec.ts` | 36 | 4.4 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 7 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 4.1 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 4 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 16 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 2 |
| `post-wizard-where.spec.ts` | 32 | 3.6 min | shard 3 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 5 |
| `choice-lists.spec.ts` | 96 | 3.4 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 3.3 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 3.2 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.2 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 1 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 3 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 14 |
| `one-line-slots-admin.spec.ts` | 20 | 2.5 min | shard 9 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 12 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 12 |
| `legal-certify.spec.ts` | 50 | 1.8 min | shard 2 |
| `phone-frame.spec.ts` | 28 | 1.7 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 4 |
| `screening-words.spec.ts` | 8 | 1.3 min | shard 15 |
| `press.spec.ts` | 22 | 1.3 min | shard 4 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 13 |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 6 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 15 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 14 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 11 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 10 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 1 |
| `settings.spec.ts` | 16 | 0.8 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 1 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 16 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 5 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 5 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 3 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 10 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 15 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 3 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 7 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 11 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 5 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 11 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 14 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 6 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 6 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 12 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 10 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 16 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `messages-seller-tools.spec.ts` | 12 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 13 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 80.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `screening-words.spec.ts` › SWL-1 the word list's table and doors refuse a visitor, a member and staff without screening:dials; a refused call writes and meters nothing; a holder with no second factor is refused both doors, and with it reads and types | desktop-1280 | 68.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 61.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 60.4 s |
