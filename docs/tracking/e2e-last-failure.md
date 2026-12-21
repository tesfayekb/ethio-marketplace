# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50734684306 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50734684306
- Commit: `71d6b30ca6c2e16971db1deb10aebedabea08224`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-cea65051c036… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 624 s, largest 795 s (lane 16, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-21T05:42:39.165Z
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

81 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 9, shard 11, shard 14 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 5 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 16 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 5, shard 11, shard 14 |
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

- Count: 10 · Sources: shard 9, shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · LT-6 step-up: an unproven factor cannot move a row; once proven the move carries ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · AL-11 All listings page with listings:view and no other listing right: the publi ×1 · AL-14 Send back to review: Other needs a note, and the note reaches the audit an ×1 · AL-17 The listing's page: opened from All listings, Remove with a reason, the hi ×1 · AL-4 Edit: the change, one revision, one audit row and one notice; a live listin ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 5, shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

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
| smoke | 2026-12-21T05:26:08.999Z | 5.6 min |
| email | 2026-12-21T05:26:39.354Z | 0.4 min |
| webkit | 2026-12-21T05:26:43.410Z | 11.1 min |
| shard 1 | 2026-12-21T05:26:49.818Z | 11.5 min |
| shard 2 | 2026-12-21T05:26:55.845Z | 9.7 min |
| shard 3 | 2026-12-21T05:26:49.563Z | 9.8 min |
| shard 4 | 2026-12-21T05:27:04.606Z | 10.7 min |
| shard 5 | 2026-12-21T05:27:11.328Z | 10.9 min |
| shard 6 | 2026-12-21T05:27:06.341Z | 12.3 min |
| shard 7 | 2026-12-21T05:30:01.175Z | 8.8 min |
| shard 8 | 2026-12-21T05:26:16.962Z | 7.7 min |
| shard 9 | 2026-12-21T05:27:18.569Z | 10.7 min |
| shard 10 | 2026-12-21T05:27:55.102Z | 11.8 min |
| shard 11 | 2026-12-21T05:26:25.564Z | 8.2 min |
| shard 12 | 2026-12-21T05:26:24.306Z | 8.3 min |
| shard 13 | 2026-12-21T05:31:16.563Z | 10.4 min |
| shard 14 | 2026-12-21T05:28:49.372Z | 11.3 min |
| shard 15 | 2026-12-21T05:26:49.772Z | 11.0 min |
| shard 16 | 2026-12-21T05:26:57.159Z | 13.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.1 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.9 min | shard 2 |
| `admin-listings.spec.ts` | 82 | 8.7 min | webkit, shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.6 min | shard 6 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.5 min | shard 3 |
| `auth-signout.spec.ts` | 48 | 8.4 min | webkit, shard 10 |
| `import-security.spec.ts` | 36 | 8.2 min | shard 16 |
| `admin-services.spec.ts` | 48 | 7.4 min | smoke, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 7.3 min | shard 4 |
| `admin-screening.spec.ts` | 64 | 7.1 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.0 min | shard 15 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 6 |
| `photo-pipeline.spec.ts` | 74 | 6.3 min | webkit, shard 14 |
| `ad-page.spec.ts` | 104 | 6.2 min | webkit, shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 7 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 8 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 5.4 min | shard 14 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 5.2 min | shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 5.1 min | shard 5 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 15 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 3 |
| `choice-lists.spec.ts` | 96 | 4.5 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 2 |
| `failure-crawl-public.spec.ts` | 30 | 4.4 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 4.3 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 14 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 4 |
| `post-wizard-category.spec.ts` | 54 | 3.7 min | webkit, shard 1 |
| `admin-translations-governance.spec.ts` | 32 | 3.5 min | smoke, shard 7 |
| `legal-certify.spec.ts` | 50 | 3.5 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 2 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 8 |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 20 | 3.0 min | shard 6 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 10 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.7 min | shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 11 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 6 |
| `admin-shell.spec.ts` | 12 | 2.4 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 11 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 8 |
| `phone-frame.spec.ts` | 28 | 2.0 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 13 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 5 |
| `press.spec.ts` | 22 | 1.5 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.5 min | smoke, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 6 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 14 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 3 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 13 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 9 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 15 |
| `settings.spec.ts` | 16 | 1.0 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 11 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 3 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.7 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 11 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 15 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 6 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 8 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 9 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 16 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 14 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 5 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 10 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 2 |
| `menu-rows.spec.ts` | 6 | 0.4 min | smoke, shard 16 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 3 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 15 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 5 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 12 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 115.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 98.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 83.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 79.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 77.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 61.2 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-83 /admin/safety as staff: loads clean and says every failed read | mobile-360 | 61.0 s |
