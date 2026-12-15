# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49441082127 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49441082127
- Commit: `8ede104b9714b22327c24d887bc34895c768a894`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d689e28225cd… (1 read: 49426633316 not green)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 584 s, largest 741 s (lane 1, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-15T02:05:48.470Z
- Post-test warnings: 57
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

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

83 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 3 |
| `screening-start screening job [account id] first refused transport` | 7 | shard 3, shard 11, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 10 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 10 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 11 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 5, shard 14 |
| `categories file too large` (quiet) | 2 | shard 10 |
| `categories nulByte` (quiet) | 2 | shard 10 |
| `categories unknownColumn` (quiet) | 2 | shard 10 |
| `countries badHeader` (quiet) | 2 | shard 10 |
| `countries nulByte` (quiet) | 2 | shard 10 |
| `countries tooManyRows` (quiet) | 2 | shard 10 |
| `countries unknownColumn` (quiet) | 2 | shard 10 |
| `countries wrongFile` (quiet) | 2 | shard 10 |
| `definitions nulByte` (quiet) | 2 | shard 10 |
| `definitions tooManyRows` (quiet) | 2 | shard 10 |
| `definitions unknownColumn` (quiet) | 2 | shard 10 |
| `links unknownColumn` (quiet) | 2 | shard 10 |
| `locations badHeader` (quiet) | 2 | shard 10 |
| `locations file too large` (quiet) | 2 | shard 10 |
| `locations nulByte` (quiet) | 2 | shard 10 |
| `locations unknownColumn` (quiet) | 2 | shard 10 |
| `locations wrongFile` (quiet) | 2 | shard 10 |
| `screening-start screening job [account id] apply refused transport` | 2 | shard 11, shard 14 |
| `strings badHeader` (quiet) | 2 | shard 10 |
| `strings emptyFile` (quiet) | 2 | shard 10 |
| `strings nulByte` (quiet) | 2 | shard 10 |
| `strings tooManyRows` (quiet) | 2 | shard 10 |
| `strings unknownColumn` (quiet) | 2 | shard 10 |
| `strings wrongFile` (quiet) | 2 | shard 10 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 3, shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 5, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · SAP-1 each tier's ad page reads its tokens (390, dark) @webkit ×1 · SC-23 approving an ad shows its held photos only; a failed photo waits for its o ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-15T01:50:31.895Z | 6.5 min |
| email | 2026-12-15T01:50:21.181Z | 0.3 min |
| webkit | 2026-12-15T01:50:06.787Z | 11.6 min |
| shard 1 | 2026-12-15T01:50:48.746Z | 12.4 min |
| shard 2 | 2026-12-15T01:50:20.844Z | 8.3 min |
| shard 3 | 2026-12-15T01:53:42.861Z | 10.2 min |
| shard 4 | 2026-12-15T01:50:49.013Z | 10.1 min |
| shard 5 | 2026-12-15T01:50:21.971Z | 8.0 min |
| shard 6 | 2026-12-15T01:50:35.590Z | 8.5 min |
| shard 7 | 2026-12-15T01:50:42.914Z | 9.4 min |
| shard 8 | 2026-12-15T01:50:32.918Z | 8.7 min |
| shard 9 | 2026-12-15T01:50:49.365Z | 10.8 min |
| shard 10 | 2026-12-15T01:50:18.663Z | 8.8 min |
| shard 11 | 2026-12-15T01:50:53.955Z | 11.3 min |
| shard 12 | 2026-12-15T01:50:44.452Z | 9.1 min |
| shard 13 | 2026-12-15T01:54:16.795Z | 10.7 min |
| shard 14 | 2026-12-15T01:50:46.409Z | 10.7 min |
| shard 15 | 2026-12-15T01:50:25.210Z | 9.7 min |
| shard 16 | 2026-12-15T01:53:55.887Z | 9.0 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.4 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 2 |
| `admin-services.spec.ts` | 48 | 7.2 min | smoke, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.9 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 5 |
| `admin-categories-console.spec.ts` | 34 | 6.2 min | shard 13 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 8 |
| `ad-page.spec.ts` | 104 | 5.9 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 12 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 6 |
| `admin-listings.spec.ts` | 82 | 5.4 min | webkit, shard 16 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.2 min | shard 9 |
| `import-security.spec.ts` | 36 | 5.2 min | shard 10 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.7 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 1 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 4.4 min | shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 5 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 12 |
| `choice-lists.spec.ts` | 96 | 4.0 min | shard 4 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 8 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.9 min | shard 14 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 15 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 12 |
| `posting-routes.spec.ts` | 80 | 3.5 min | shard 3 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 2 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 8 |
| `legal-certify.spec.ts` | 50 | 2.8 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 15 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 7 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 9 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 5 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 2 |
| `screening-pipeline.spec.ts` | 46 | 2.3 min | smoke, shard 13 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 7 |
| `phone-frame.spec.ts` | 28 | 1.8 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 15 |
| `press.spec.ts` | 22 | 1.5 min | shard 3 |
| `screening-test-sets.spec.ts` | 6 | 1.5 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 15 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 12 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `screening-words.spec.ts` | 8 | 1.1 min | shard 7 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 9 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.8 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.8 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 1 |
| `settings.spec.ts` | 16 | 0.7 min | shard 5 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 9 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 4 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 14 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 3 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 1 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 306.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 113.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 86.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 82.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 79.6 s |
| `screening-test-sets.spec.ts` › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item | desktop-1280 | 79.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 68.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.8 s |
