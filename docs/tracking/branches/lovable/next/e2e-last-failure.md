# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50748863999 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50748863999
- Commit: `95160c92e243b2e1771755919a276efb9abe343b`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-bc518877247f… (0 read)
- Repeat: 26 of 105 tests repeated — specs directly changed 0/0, importers of a changed helper 3/12; budget 1170 s
- Measured lane spread (DEC-375 b): mean 581 s, largest 740 s (lane 1, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-21T07:28:28.527Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 8` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 8`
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

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 6 | shard 11, shard 13, shard 16 |
| `screening-start screening job [account id] rules refused transport` | 6 | shard 4, shard 11 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 5 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 5 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 13 |
| `categories file too large` (quiet) | 2 | shard 5 |
| `categories nulByte` (quiet) | 2 | shard 5 |
| `categories unknownColumn` (quiet) | 2 | shard 5 |
| `countries badHeader` (quiet) | 2 | shard 5 |
| `countries nulByte` (quiet) | 2 | shard 5 |
| `countries tooManyRows` (quiet) | 2 | shard 5 |
| `countries unknownColumn` (quiet) | 2 | shard 5 |
| `countries wrongFile` (quiet) | 2 | shard 5 |
| `definitions nulByte` (quiet) | 2 | shard 5 |
| `definitions tooManyRows` (quiet) | 2 | shard 5 |
| `definitions unknownColumn` (quiet) | 2 | shard 5 |
| `links unknownColumn` (quiet) | 2 | shard 5 |
| `locations badHeader` (quiet) | 2 | shard 5 |
| `locations file too large` (quiet) | 2 | shard 5 |
| `locations nulByte` (quiet) | 2 | shard 5 |
| `locations unknownColumn` (quiet) | 2 | shard 5 |
| `locations wrongFile` (quiet) | 2 | shard 5 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 11, shard 13, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 6 · Sources: shard 4, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · MLP-3 My Listings opens its own page; signed out, the page asks to sign in ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · TR-23 machine translation keeps placeholders, and the editor repairs a mangled o ×1 · TR-35 machine translation keeps the {country} token ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-scope AI: a translator outside the language gets the structured refusal ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 180 of 180

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-21T07:14:52.164Z | 6.2 min |
| email | 2026-12-21T07:24:45.131Z | 0.3 min |
| webkit | 2026-12-21T07:14:25.085Z | 11.0 min |
| shard 1 | 2026-12-21T07:14:57.364Z | 12.3 min |
| shard 2 | 2026-12-21T07:13:41.763Z | 9.0 min |
| shard 3 | 2026-12-21T07:13:52.264Z | 8.6 min |
| shard 4 | 2026-12-21T07:14:50.188Z | 10.7 min |
| shard 5 | 2026-12-21T07:14:48.575Z | 7.4 min |
| shard 6 | 2026-12-21T07:13:52.216Z | 8.4 min |
| shard 7 | 2026-12-21T07:14:44.849Z | 9.3 min |
| shard 8 | 2026-12-21T07:14:08.803Z | 9.3 min |
| shard 9 | 2026-12-21T07:14:09.064Z | 9.8 min |
| shard 10 | 2026-12-21T07:14:12.544Z | 8.3 min |
| shard 11 | 2026-12-21T07:14:53.334Z | 10.6 min |
| shard 12 | 2026-12-21T07:16:57.572Z | 8.3 min |
| shard 13 | 2026-12-21T07:16:43.701Z | 10.5 min |
| shard 14 | 2026-12-21T07:14:48.532Z | 11.4 min |
| shard 15 | 2026-12-21T07:14:27.814Z | 10.0 min |
| shard 16 | 2026-12-21T07:14:49.034Z | 11.0 min |
| repeat | 2026-12-21T07:15:52.226Z | 11.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 16.6 min | smoke, shard 10, repeat |
| `shell.spec.ts` | 234 | 11.0 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 20 | 9.0 min | shard 2, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.7 min | webkit, shard 7 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 13 |
| `admin-locations.spec.ts` | 46 | 6.4 min | shard 14 |
| `admin-screening.spec.ts` | 64 | 6.3 min | webkit, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 6 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 9 |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 12 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 5 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 9 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.8 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.7 min | shard 1 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.7 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 4 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 6 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 16 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 10 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 11 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 12 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.3 min | shard 11 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 10 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.0 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.0 min | shard 3, repeat |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 9 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 20 | 2.5 min | shard 6 |
| `admin-guides.spec.ts` | 24 | 2.4 min | shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 2.3 min | shard 1 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 7 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 4 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 16 |
| `my-listings-levels.spec.ts` | 28 | 1.1 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 3 |
| `press.spec.ts` | 22 | 1.1 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 16 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 2 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 7 |
| `settings.spec.ts` | 16 | 0.7 min | shard 15 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 12 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 4 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 16 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 8 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 6 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 9 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 5 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 13 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 4 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 15 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 10 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 7 |
| `messages-safety.spec.ts` | 16 | 0.2 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 9 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 10 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 139.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 121.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 78.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 66.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.2 s |
