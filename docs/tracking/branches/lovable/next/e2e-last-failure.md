# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52664951577 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52664951577
- Commit: `5ff6d7740a99da98fa76b09c34a5131a93990a47`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-bfbb9c6e2475… (0 read)
- Repeat: 23 of 63 tests repeated — specs directly changed 3/3, importers of a changed helper 0/0; budget 1219 s
- Measured lane spread (DEC-375 b): mean 623 s, largest 868 s (lane 3, +39 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-30T03:06:57.217Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 11` · posting-routes-catalog.spec.ts › POSTING ROUTES — catalogue changes › CMS-6 the examples route answers a market's lines from each leading question — Error: expect(received).toEqual(expected) // deep equality

## Flaky bodies (DEC-078)

### posting-routes-catalog.spec.ts › POSTING ROUTES — catalogue changes › CMS-6 the examples route answers a market's lines from each leading question

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: expect(received).toEqual(expected) // deep equality

Expected: ["a1 label", "a3 label"]
Received: undefined
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

Expected: ["a1 label", "a3 label"]
Received: undefined

  1052 |     };
  1053 |     const labels = (id: string) => lines[id]?.map((entry) => entry.label_en);
> 1054 |     expect(labels(first.id)).toEqual(["a1 label", "a3 label"]);
       |                              ^
  1055 |     expect(labels(led.id)).toEqual(["c1 label", "c2 label"]);
  1056 |     expect(labels(rest.id)).toBeUndefined();
  1057 |     expect(labels(lone.id)).toBeUndefined();
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/posting-routes-catalog.spec.ts:1054:30
```

Context: context file not found for `posting-routes-catalog-POSTING-ROUTES-catalogue-changes-CMS-6-the-examples-route-answers-a-market-s-lines-from-each-leading-question-mobile-360` — Playwright's name `posting-routes-catalog-POS-4f5df--from-each-leading-question-mobile-360`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 3, shard 4 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 1, shard 3 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 1, shard 6 |
| `categories badHeader` (quiet) | 4 | shard 9, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 9, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 9 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 9 |
| `categories file too large` (quiet) | 2 | shard 9 |
| `categories nulByte` (quiet) | 2 | shard 9 |
| `categories unknownColumn` (quiet) | 2 | shard 9 |
| `countries badHeader` (quiet) | 2 | shard 9 |
| `countries nulByte` (quiet) | 2 | shard 9 |
| `countries tooManyRows` (quiet) | 2 | shard 9 |
| `countries unknownColumn` (quiet) | 2 | shard 9 |
| `countries wrongFile` (quiet) | 2 | shard 9 |
| `definitions nulByte` (quiet) | 2 | shard 9 |
| `definitions tooManyRows` (quiet) | 2 | shard 9 |
| `definitions unknownColumn` (quiet) | 2 | shard 9 |
| `links unknownColumn` (quiet) | 2 | shard 9 |
| `locations badHeader` (quiet) | 2 | shard 9 |
| `locations file too large` (quiet) | 2 | shard 9 |
| `locations nulByte` (quiet) | 2 | shard 9 |
| `locations unknownColumn` (quiet) | 2 | shard 9 |
| `locations wrongFile` (quiet) | 2 | shard 9 |
| `strings badHeader` (quiet) | 2 | shard 9 |
| `strings emptyFile` (quiet) | 2 | shard 9 |
| `strings nulByte` (quiet) | 2 | shard 9 |
| `strings tooManyRows` (quiet) | 2 | shard 9 |
| `strings unknownColumn` (quiet) | 2 | shard 9 |
| `strings wrongFile` (quiet) | 2 | shard 9 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 5 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 3, shard 4
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · LS-11 picking a second market renders its own tree and saves its own node ×1 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 1, shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LS-11 picking a second market renders its own tree and saves its own node ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 1, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 5
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-44 the v2 definition cells commit, export and round-trip unchanged ×1 · SRJ-5 an Approve asks for no reason ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-30T02:47:53.933Z | 7.0 min |
| email | 2026-12-30T02:46:40.082Z | 0.3 min |
| webkit | 2026-12-30T02:50:56.937Z | 15.2 min |
| shard 1 | 2026-12-30T02:47:09.251Z | 11.3 min |
| shard 2 | 2026-12-30T02:46:46.475Z | 10.9 min |
| shard 3 | 2026-12-30T02:47:47.119Z | 14.5 min |
| shard 4 | 2026-12-30T02:46:20.769Z | 10.5 min |
| shard 5 | 2026-12-30T02:47:30.178Z | 12.5 min |
| shard 6 | 2026-12-30T02:46:31.035Z | 9.6 min |
| shard 7 | 2026-12-30T02:46:31.868Z | 9.9 min |
| shard 8 | 2026-12-30T02:47:14.718Z | 10.8 min |
| shard 9 | 2026-12-30T02:46:47.966Z | 9.6 min |
| shard 10 | 2026-12-30T02:47:08.937Z | 10.1 min |
| shard 11 | 2026-12-30T02:46:51.230Z | 8.9 min |
| shard 12 | 2026-12-30T02:49:06.804Z | 10.1 min |
| shard 13 | 2026-12-30T02:46:44.507Z | 9.6 min |
| shard 14 | 2026-12-30T02:50:54.200Z | 9.4 min |
| shard 15 | 2026-12-30T02:48:11.500Z | 8.9 min |
| shard 16 | 2026-12-30T02:47:31.550Z | 9.6 min |
| repeat | 2026-12-30T02:46:28.282Z | 17.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `post-wizard-place.spec.ts` | 160 | 18.6 min | shard 16, repeat |
| `shell.spec.ts` | 234 | 11.0 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.7 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.7 min | shard 1 |
| `admin-services.spec.ts` | 48 | 9.1 min | smoke, shard 5 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.1 min | shard 4 |
| `admin-translations-console.spec.ts` | 50 | 7.4 min | smoke, shard 8 |
| `dialogs.spec.ts` | 36 | 7.0 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.5 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 6.2 min | webkit, shard 9 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 36 | 6.1 min | shard 10 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 7 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 12 |
| `post-wizard-specs.spec.ts` | 88 | 5.2 min | shard 14, repeat |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 13 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 9 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 9 |
| `failure-crawl-public.spec.ts` | 38 | 4.8 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.8 min | shard 5 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 15 |
| `post-wizard-category.spec.ts` | 54 | 4.7 min | webkit, shard 5 |
| `admin-translations-governance.spec.ts` | 36 | 4.6 min | smoke, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 8 |
| `admin-monetisation.spec.ts` | 34 | 4.4 min | smoke, shard 1 |
| `sage-bands.spec.ts` | 76 | 4.1 min | shard 3 |
| `post-wizard-market.spec.ts` | 16 | 4.1 min | shard 11, repeat |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.1 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 4.0 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 38 | 3.9 min | shard 13 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.9 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.8 min | webkit, shard 16 |
| `admin-attributes-import.spec.ts` | 44 | 3.6 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.4 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 26 | 3.3 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.2 min | shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 3.2 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 13 |
| `search-rules.spec.ts` | 14 | 2.6 min | shard 6 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 3 |
| `admin-guides.spec.ts` | 28 | 2.5 min | shard 14 |
| `exchange-rates.spec.ts` | 10 | 2.4 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 15 |
| `find-bar.spec.ts` | 14 | 2.0 min | shard 4 |
| `phone-frame.spec.ts` | 30 | 2.0 min | shard 10 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 6 |
| `saved-searches.spec.ts` | 30 | 1.7 min | shard 8 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 2 |
| `search.spec.ts` | 42 | 1.2 min | webkit, shard 6 |
| `admin-screening-reject.spec.ts` | 10 | 1.2 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 14 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 8 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 10 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `press.spec.ts` | 22 | 1.1 min | shard 9 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 2 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 16 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 3 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 32 | 1.0 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 7 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 9 |
| `find.spec.ts` | 26 | 0.8 min | shard 5 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 14 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 4 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 12 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 13 |
| `settings.spec.ts` | 16 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.6 min | shard 5 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 10 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 1 |
| `staff-inbox.spec.ts` | 12 | 0.4 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.4 min | smoke, shard 10 |
| `a11y.spec.ts` | 4 | 0.4 min | smoke |
| `messages-seller-tools.spec.ts` | 26 | 0.3 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 16 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 8 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 15 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 15 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 2 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 11 |
| `ad-translation-counts.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 8 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 13 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 12 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `shops-deny.spec.ts` | 8 | 0.2 min | shard 15 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 6 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 15 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 13 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 9 |
| `shops.spec.ts` | 6 | 0.1 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 11 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 3 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 11 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 4 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 13 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 110.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 92.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 81.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 79.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 65.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.0 s |
