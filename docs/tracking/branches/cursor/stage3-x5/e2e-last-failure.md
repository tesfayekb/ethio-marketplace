# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52471889616 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52471889616
- Commit: `3e545d811d65551f27734ddf547c409dd946c2e3`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-6955d94500c8… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 641 s, largest 801 s (lane 1, +25 %); within the 25 % limit
- Written (UTC): 2026-12-29T07:42:04.379Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 15` · search.spec.ts › SEARCH ROUTE › SRCH-7 an ad is found by its place's names beside its own word; an everyday word and a phrase of its category answer it, and once an ad of the category writes the word that ad alone does — Error: expect(received).toMatchObject(expected)

## Flaky bodies (DEC-078)

### search.spec.ts › SEARCH ROUTE › SRCH-7 an ad is found by its place's names beside its own word; an everyday word and a phrase of its category answer it, and once an ad of the category writes the word that ad alone does

- Source: `shard 15`
- Project: `desktop-1280`

```text
Error: expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

@@ -1,11 +1,11 @@
  Object {
    "corrected": null,
-   "relaxed": false,
+   "relaxed": true,
    "words": Array [
      Object {
-       "kind": "category",
+       "kind": "none",
      },
      Object {
        "kind": "exact",
        "typed": "plctinnqm",
      },
--- further error 1 ---
Error: expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

@@ -1,11 +1,11 @@
  Object {
    "corrected": null,
-   "relaxed": false,
+   "relaxed": true,
    "words": Array [
      Object {
-       "kind": "category",
+       "kind": "none",
      },
      Object {
        "kind": "exact",
        "typed": "plctinnqm",
      },

```

Context: context file not found for `search-SEARCH-ROUTE-SRCH-7-an-ad-is-found-by-its-place-s-names-beside-its-own-word-an-everyday-word-and-a-phrase-of-its-category-answer-it-and-once-an-ad-of-the-category-writes-the-word-that-ad-alone-does-desktop-1280` — Playwright's name `search-SEARCH-ROUTE-SRCH-7-b3156-the-word-that-ad-alone-does-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

77 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 9, shard 10 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 5, shard 10 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 11 |
| `categories file too large` (quiet) | 2 | shard 8 |
| `categories nulByte` (quiet) | 2 | shard 8 |
| `categories unknownColumn` (quiet) | 2 | shard 8 |
| `countries badHeader` (quiet) | 2 | shard 8 |
| `countries nulByte` (quiet) | 2 | shard 8 |
| `countries tooManyRows` (quiet) | 2 | shard 8 |
| `countries unknownColumn` (quiet) | 2 | shard 8 |
| `countries wrongFile` (quiet) | 2 | shard 8 |
| `definitions nulByte` (quiet) | 2 | shard 8 |
| `definitions tooManyRows` (quiet) | 2 | shard 8 |
| `definitions unknownColumn` (quiet) | 2 | shard 8 |
| `links unknownColumn` (quiet) | 2 | shard 8 |
| `locations badHeader` (quiet) | 2 | shard 8 |
| `locations file too large` (quiet) | 2 | shard 8 |
| `locations nulByte` (quiet) | 2 | shard 8 |
| `locations unknownColumn` (quiet) | 2 | shard 8 |
| `locations wrongFile` (quiet) | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 8 |
| `strings emptyFile` (quiet) | 2 | shard 8 |
| `strings nulByte` (quiet) | 2 | shard 8 |
| `strings tooManyRows` (quiet) | 2 | shard 8 |
| `strings unknownColumn` (quiet) | 2 | shard 8 |
| `strings wrongFile` (quiet) | 2 | shard 8 |
| `screening-start screening job [account id] second refused transport` | 1 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 9, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PW-32 model-dependent details reset on a model change, seller-only details survi ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PW-152 a two-pair condition shows its row only when both answers match ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 5, shard 10
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PW-32 model-dependent details reset on a model change, seller-only details survi ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 210 of 210

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-29T07:25:01.372Z | 5.4 min |
| email | 2026-12-29T07:25:12.742Z | 0.4 min |
| webkit | 2026-12-29T07:25:38.377Z | 12.0 min |
| shard 1 | 2026-12-29T07:26:23.522Z | 13.4 min |
| shard 2 | 2026-12-29T07:24:59.015Z | 10.7 min |
| shard 3 | 2026-12-29T07:26:17.611Z | 10.5 min |
| shard 4 | 2026-12-29T07:26:29.488Z | 11.7 min |
| shard 5 | 2026-12-29T07:25:51.320Z | 9.2 min |
| shard 6 | 2026-12-29T07:28:21.967Z | 11.3 min |
| shard 7 | 2026-12-29T07:25:38.916Z | 10.1 min |
| shard 8 | 2026-12-29T07:25:34.947Z | 9.6 min |
| shard 9 | 2026-12-29T07:26:17.562Z | 10.2 min |
| shard 10 | 2026-12-29T07:26:09.087Z | 9.5 min |
| shard 11 | 2026-12-29T07:25:38.828Z | 11.0 min |
| shard 12 | 2026-12-29T07:25:22.795Z | 9.5 min |
| shard 13 | 2026-12-29T07:25:56.982Z | 10.2 min |
| shard 14 | 2026-12-29T07:25:00.808Z | 10.8 min |
| shard 15 | 2026-12-29T07:28:46.757Z | 12.3 min |
| shard 16 | 2026-12-29T07:26:47.984Z | 11.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.3 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.9 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 9 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.4 min | smoke, shard 7 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.3 min | shard 15 |
| `admin-services.spec.ts` | 48 | 6.2 min | smoke, shard 12 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 36 | 5.6 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 5.5 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 38 | 5.3 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 11 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 14 |
| `post-wizard-where.spec.ts` | 32 | 5.0 min | shard 1 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 4 |
| `failure-crawl-public.spec.ts` | 36 | 4.5 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 6 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.4 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 14 |
| `admin-guides.spec.ts` | 28 | 4.1 min | shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 8 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 8 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.7 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.4 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 26 | 3.1 min | shard 8 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 14 |
| `posting-routes.spec.ts` | 80 | 2.9 min | shard 10 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 3 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 7 |
| `exchange-rates.spec.ts` | 10 | 2.8 min | shard 9 |
| `search-rules.spec.ts` | 14 | 2.7 min | shard 16 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 6 |
| `admin-attributes-import.spec.ts` | 44 | 2.4 min | shard 11 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 7 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 7 |
| `phone-frame.spec.ts` | 30 | 2.1 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 12 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 1 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 5 |
| `search.spec.ts` | 42 | 1.5 min | webkit, shard 15 |
| `press.spec.ts` | 22 | 1.4 min | shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 32 | 1.2 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.2 min | shard 6 |
| `saved-searches.spec.ts` | 22 | 1.2 min | shard 11 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 12 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 2 |
| `my-listings-screening.spec.ts` | 14 | 1.0 min | shard 6 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 9 |
| `settings.spec.ts` | 16 | 0.8 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 14 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 10 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 9 |
| `find.spec.ts` | 26 | 0.7 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 16 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 2 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 9 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 6 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 13 |
| `breadcrumbs.spec.ts` | 8 | 0.4 min | shard 8 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 1 |
| `messages-seller-tools.spec.ts` | 26 | 0.4 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 3 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 12 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 7 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 12 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 11 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 9 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `staff-inbox.spec.ts` | 12 | 0.2 min | shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 14 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 15 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 16 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 11 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 15 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 3 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 12 |
| `seller-profile.spec.ts` | 6 | 0.2 min | shard 6 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `shops.spec.ts` | 6 | 0.1 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 6 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 11 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 304.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 117.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 86.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 69.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 64.8 s |
