# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52295276082 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52295276082
- Commit: `ea7000b099fe544178f62fc734c3be55c88ec6e0`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-935f884585ec… (0 read)
- Repeat: 4 of 4 tests repeated — specs directly changed 1/1, importers of a changed helper 0/0; budget 1150 s
- Measured lane spread (DEC-375 b): mean 645 s, largest 779 s (lane 7, +21 %); within the 25 % limit
- Written (UTC): 2026-12-28T12:51:14.072Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 8` · post-wizard-finder.spec.ts › POSTING WIZARD — the category finder (W7) › PW-85 an option label, an alias and an Amharic alias each find the leaf, and the choice prefills the option — Error: [e2e:a2c] rebuilding the finder index failed: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"

## Flaky bodies (DEC-078)

### post-wizard-finder.spec.ts › POSTING WIZARD — the category finder (W7) › PW-85 an option label, an alias and an Amharic alias each find the leaf, and the choice prefills the option

- Source: `shard 8`
- Project: `desktop-1280`

```text
Error: [e2e:a2c] rebuilding the finder index failed: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
--- further error 1 ---
Error: [e2e:a2c] rebuilding the finder index failed: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"

   at helpers/posting.ts:175

  173 | export async function rebuildFinderIndex(): Promise<void> {
  174 |   const { error } = await adminClient().rpc("catalog_find_rebuild");
> 175 |   if (error) throw new Error(`[e2e:a2c] rebuilding the finder index failed: ${error.message}`);
      |                    ^
  176 | }
  177 |
  178 | /** A POSTABLE LEAF category: active, listings allowed, no children, not catch-all. */
    at rebuildFinderIndex (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:175:20)
    at seedFinderOption (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:2543:3)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/post-wizard-finder.spec.ts:73:18
```

Context: context file not found for `post-wizard-finder-POSTING-WIZARD-the-category-finder-W7-PW-85-an-option-label-an-alias-and-an-Amharic-alias-each-find-the-leaf-and-the-choice-prefills-the-option-desktop-1280` — Playwright's name `post-wizard-finder-POSTING-d5e02--choice-prefills-the-option-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 7, shard 15 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 8, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 13, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 16 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 7, shard 8 |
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
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 7, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · IN-1 sub-items indent when open and share one folded icon column ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 7, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · SHN-4 no shop role opens a staff door ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AP-14 the feed card links to the ad's page ×1 · AT-30 an unlinked delete undoes and a linked delete names its categories ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 208 of 208

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-28T12:35:07.901Z | 6.7 min |
| email | 2026-12-28T12:34:25.940Z | 0.3 min |
| webkit | 2026-12-28T12:35:19.269Z | 13.3 min |
| shard 1 | 2026-12-28T12:34:41.022Z | 11.0 min |
| shard 2 | 2026-12-28T12:37:34.348Z | 11.2 min |
| shard 3 | 2026-12-28T12:35:57.211Z | 11.2 min |
| shard 4 | 2026-12-28T12:39:33.154Z | 10.7 min |
| shard 5 | 2026-12-28T12:35:18.009Z | 10.3 min |
| shard 6 | 2026-12-28T12:35:17.371Z | 10.9 min |
| shard 7 | 2026-12-28T12:37:19.931Z | 13.0 min |
| shard 8 | 2026-12-28T12:35:21.036Z | 12.8 min |
| shard 9 | 2026-12-28T12:34:28.201Z | 9.8 min |
| shard 10 | 2026-12-28T12:38:20.903Z | 9.3 min |
| shard 11 | 2026-12-28T12:35:25.273Z | 11.6 min |
| shard 12 | 2026-12-28T12:34:15.057Z | 10.1 min |
| shard 13 | 2026-12-28T12:34:39.940Z | 9.5 min |
| shard 14 | 2026-12-28T12:34:13.428Z | 9.7 min |
| shard 15 | 2026-12-28T12:35:12.661Z | 11.2 min |
| shard 16 | 2026-12-28T12:35:20.110Z | 9.8 min |
| repeat | 2026-12-28T12:34:29.561Z | 2.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.5 min | shard 2 |
| `shell.spec.ts` | 234 | 10.1 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 30 | 9.9 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.6 min | shard 4 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 6 |
| `admin-translations-console.spec.ts` | 48 | 7.2 min | smoke, shard 5 |
| `admin-roles.spec.ts` | 32 | 6.9 min | shard 11 |
| `dialogs.spec.ts` | 36 | 6.7 min | webkit, shard 6 |
| `admin-services.spec.ts` | 48 | 6.4 min | smoke, shard 10 |
| `admin-screening.spec.ts` | 64 | 6.4 min | webkit, shard 9 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 12 |
| `failure-crawl-public.spec.ts` | 36 | 5.5 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 14 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 16 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.8 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 4.8 min | webkit, shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 4.7 min | shard 6 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.6 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.6 min | shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 14 |
| `posting-routes.spec.ts` | 80 | 4.3 min | shard 7 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.2 min | smoke, shard 1 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.2 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 4.2 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 26 | 4.1 min | shard 15 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.7 min | shard 11 |
| `sage-bands.spec.ts` | 76 | 3.7 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 3 |
| `my-listings-ad.spec.ts` | 38 | 3.4 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 14 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 10 |
| `admin-guides.spec.ts` | 28 | 3.1 min | shard 2 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 22 | 2.9 min | shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 2.9 min | shard 11 |
| `breadcrumbs.spec.ts` | 56 | 2.8 min | shard 5, repeat |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 9 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 9 |
| `admin-shell.spec.ts` | 12 | 2.3 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 16 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 10 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 13 |
| `search-rules.spec.ts` | 12 | 2.2 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 5 |
| `phone-frame.spec.ts` | 30 | 2.0 min | shard 6 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 6 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 8 |
| `search.spec.ts` | 42 | 1.5 min | webkit, shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 1.4 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.3 min | smoke, shard 7 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 5 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 13 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 12 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 11 |
| `press.spec.ts` | 22 | 1.0 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 28 | 1.0 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 9 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 10 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 2 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `settings.spec.ts` | 16 | 0.7 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.7 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `find.spec.ts` | 26 | 0.7 min | shard 3 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 2 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 10 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 11 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.5 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 9 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 1 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 13 |
| `shops-deny.spec.ts` | 8 | 0.4 min | shard 7 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 11 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 3 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 3 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 12 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 14 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 5 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 8 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 16 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 10 |
| `shops.spec.ts` | 6 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 11 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 13 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 15 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 1 |
| `saved-searches.spec.ts` | 10 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 5 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 12 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 3 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 1 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 14 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 3 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 85.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 69.0 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 68.5 s |
