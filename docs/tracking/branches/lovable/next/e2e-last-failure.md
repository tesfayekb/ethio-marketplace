# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52133084056 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52133084056
- Commit: `1f021b32e6f526aafa6bd0afdb4d838ef0d5c762`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d0a34c403e32… (0 read)
- Repeat: 36 of 126 tests repeated — specs directly changed 2/2, importers of a changed helper 4/12; budget 1154 s
- Measured lane spread (DEC-375 b): mean 641 s, largest 826 s (lane 12, +29 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-27T16:15:51.465Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 16` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 4 of 6: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/categories: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 4 of 6: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: [e2e:ag] AG-1 /admin/categories: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/categories: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/categories: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/categories: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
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
        - alert [ref=e243]:
          - generic [ref=e244]: We couldn't check your two-factor authentication. Refresh the page to try again.
          - paragraph [ref=e245]: We couldn't connect. Check your connection and try again.
          - button "Retry" [ref=e246] [cursor=pointer]
      - main [ref=e241]:
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

84 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 2, shard 6 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 2, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 2, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 2, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-65 a two-pair condition imports, exports and re-imports unchanged ×1 · CT-27 a leaf delete undoes with its Amharic name; a parent delete names its chil ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 210 of 210

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-27T15:59:48.641Z | 6.0 min |
| email | 2026-12-27T15:55:40.738Z | 0.3 min |
| webkit | 2026-12-27T15:55:33.304Z | 12.4 min |
| shard 1 | 2026-12-27T15:56:38.953Z | 11.6 min |
| shard 2 | 2026-12-27T15:55:25.334Z | 10.3 min |
| shard 3 | 2026-12-27T15:56:12.260Z | 11.7 min |
| shard 4 | 2026-12-27T15:56:29.887Z | 11.1 min |
| shard 5 | 2026-12-27T15:55:45.782Z | 9.5 min |
| shard 6 | 2026-12-27T15:55:22.828Z | 9.4 min |
| shard 7 | 2026-12-27T15:55:47.858Z | 8.6 min |
| shard 8 | 2026-12-27T15:57:05.734Z | 11.5 min |
| shard 9 | 2026-12-27T15:56:11.066Z | 10.6 min |
| shard 10 | 2026-12-27T15:56:15.232Z | 9.7 min |
| shard 11 | 2026-12-27T15:57:21.632Z | 8.7 min |
| shard 12 | 2026-12-27T15:56:32.254Z | 13.8 min |
| shard 13 | 2026-12-27T15:58:12.496Z | 11.0 min |
| shard 14 | 2026-12-27T15:56:25.200Z | 11.8 min |
| shard 15 | 2026-12-27T15:55:59.955Z | 10.2 min |
| shard 16 | 2026-12-27T15:59:04.623Z | 11.5 min |
| repeat | 2026-12-27T15:57:46.128Z | 16.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 22.1 min | smoke, shard 12, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.2 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 36 | 10.8 min | shard 2, repeat |
| `shell.spec.ts` | 234 | 9.9 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.9 min | shard 4 |
| `admin-screening.spec.ts` | 64 | 7.3 min | webkit, shard 14 |
| `admin-listings.spec.ts` | 82 | 7.0 min | webkit, shard 15 |
| `auth-signout.spec.ts` | 48 | 7.0 min | webkit, shard 8 |
| `admin-locations.spec.ts` | 46 | 6.5 min | shard 10 |
| `admin-roles.spec.ts` | 32 | 6.5 min | shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.4 min | shard 13 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 6 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 10 |
| `photo-pipeline.spec.ts` | 74 | 6.1 min | webkit, shard 13 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 5 |
| `post-wizard-specs.spec.ts` | 82 | 5.9 min | shard 16 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.8 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 16 |
| `failure-crawl-public.spec.ts` | 38 | 5.6 min | shard 14, repeat |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 8 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 5.2 min | shard 8 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 10 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 4.8 min | shard 12 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 4 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 3 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 4 |
| `my-listings-ad.spec.ts` | 38 | 4.2 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 5 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 11 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 1 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 7 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 15 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `admin-guides.spec.ts` | 26 | 3.8 min | shard 16 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 7 |
| `failure-crawl-member-account.spec.ts` | 22 | 3.5 min | shard 16 |
| `failure-crawl-member-public.spec.ts` | 22 | 3.5 min | shard 5, repeat |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 12 |
| `one-line-slots-admin.spec.ts` | 24 | 3.0 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 2.9 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 9 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 6 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 2 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 10 |
| `find-bar.spec.ts` | 14 | 2.0 min | shard 8 |
| `exchange-rates.spec.ts` | 8 | 2.0 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 2 |
| `phone-frame.spec.ts` | 30 | 1.8 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 14 |
| `search-rules.spec.ts` | 10 | 1.5 min | shard 13 |
| `breadcrumbs.spec.ts` | 24 | 1.5 min | shard 16, repeat |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 4 |
| `sage-shell.spec.ts` | 80 | 1.4 min | shard 12 |
| `press.spec.ts` | 22 | 1.4 min | shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 1 |
| `screening-words.spec.ts` | 8 | 1.3 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 16 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 2 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 3 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 13 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 5 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 7 |
| `search.spec.ts` | 34 | 0.9 min | shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 2 |
| `settings.spec.ts` | 16 | 0.9 min | shard 8 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 12 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 4 |
| `find.spec.ts` | 26 | 0.7 min | shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 7 |
| `help-page.spec.ts` | 24 | 0.7 min | shard 14, repeat |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.7 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 4 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 10 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 11 |
| `messages-seller-tools.spec.ts` | 26 | 0.5 min | shard 12 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 8 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.5 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 7 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 3 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 15 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 5 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 2 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 13 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 1 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 4 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 6 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 6 |
| `shops.spec.ts` | 6 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 12 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 8 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 6 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 13 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 10 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 7 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 11 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 7 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 126.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 88.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 81.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 70.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.7 s |
| `screening-words.spec.ts` › SWL-1 the word list's table and doors refuse a visitor, a member and staff without screening:dials; a refused call writes and meters nothing; a holder with no second factor is refused both doors, and with it reads and types | mobile-360 | 69.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 68.1 s |
