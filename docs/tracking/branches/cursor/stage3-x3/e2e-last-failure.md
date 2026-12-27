# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52038853071
- Commit: `c4801c111ebcad10073b2256789be03b31964438`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-36aafe0a02d4… (0 read)
- Repeat: 30 of 30 tests repeated — specs directly changed 7/7, importers of a changed helper 0/0; budget 1149 s
- Measured lane spread (DEC-375 b): mean 624 s, largest 826 s (lane 3, +32 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-27T01:58:20.743Z
- Passed: 3689 · Skipped: 468 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### staff-inbox.spec.ts › STAFF — the desks' cases and the under-18 rule (stage 3, x2) › SIB-3 a signed-out Contact case is unanswerable until its address confirms

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: SIB-3: the link

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429
--- further error 1 ---
Error: SIB-3: the link

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429

  221 |
  222 |     const confirmed = await request.post(`/api/public/contact/confirm?token=${token}`);
> 223 |     expect(confirmed.status(), "SIB-3: the link").toBe(200);
      |                                                   ^
  224 |     doorAnswer(await staffer.staff.rpc("admin_case_reply", reply), "SIB-3: answering");
  225 |     expect(await caseRow(id), "SIB-3: answered").toMatchObject({ state: "answered", last_seq: 2 });
  226 |   });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/staff-inbox.spec.ts:223:51
```

Context: context file not found for `staff-inbox-STAFF-the-desks-cases-and-the-under-18-rule-stage-3-x2-SIB-3-a-signed-out-Contact-case-is-unanswerable-until-its-address-confirms-desktop-1280` — Playwright's name `staff-inbox-STAFF-—-the-de-adb47--until-its-address-confirms-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### staff-inbox.spec.ts › STAFF — the desks' cases and the under-18 rule (stage 3, x2) › SIB-3 a signed-out Contact case is unanswerable until its address confirms

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: SIB-3: the link

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429
--- further error 1 ---
Error: SIB-3: the link

expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429

  221 |
  222 |     const confirmed = await request.post(`/api/public/contact/confirm?token=${token}`);
> 223 |     expect(confirmed.status(), "SIB-3: the link").toBe(200);
      |                                                   ^
  224 |     doorAnswer(await staffer.staff.rpc("admin_case_reply", reply), "SIB-3: answering");
  225 |     expect(await caseRow(id), "SIB-3: answered").toMatchObject({ state: "answered", last_seq: 2 });
  226 |   });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/staff-inbox.spec.ts:223:51
```

Context: context file not found for `staff-inbox-STAFF-the-desks-cases-and-the-under-18-rule-stage-3-x2-SIB-3-a-signed-out-Contact-case-is-unanswerable-until-its-address-confirms-desktop-1280` — Playwright's name `staff-inbox-STAFF-—-the-de-adb47--until-its-address-confirms-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 2, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 8, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 13, shard 15 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 13, shard 15 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 8 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 2, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 13, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 13, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-45 spelled-out option defaults are a no-op and a bad option is named ×1 · CT-15 reorder: Move up flips the order with no step-up, catch-all last ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): SRC-1 the list shows no text ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-27T01:41:05.900Z | 6.7 min |
| email | 2026-12-27T01:49:05.103Z | 0.3 min |
| webkit | 2026-12-27T01:40:42.167Z | 12.3 min |
| shard 1 | 2026-12-27T01:42:27.284Z | 10.2 min |
| shard 2 | 2026-12-27T01:40:57.258Z | 10.9 min |
| shard 3 | 2026-12-27T01:43:40.670Z | 13.8 min |
| shard 4 | 2026-12-27T01:40:06.834Z | 9.6 min |
| shard 5 | 2026-12-27T01:40:36.331Z | 8.9 min |
| shard 6 | 2026-12-27T01:41:06.114Z | 10.3 min |
| shard 7 | 2026-12-27T01:42:42.551Z | 9.1 min |
| shard 8 | 2026-12-27T01:41:11.274Z | 11.7 min |
| shard 9 | 2026-12-27T01:42:10.684Z | 11.4 min |
| shard 10 | 2026-12-27T01:41:25.016Z | 8.7 min |
| shard 11 | 2026-12-27T01:40:43.068Z | 12.6 min |
| shard 12 | 2026-12-27T01:39:51.882Z | 9.5 min |
| shard 13 | 2026-12-27T01:40:43.380Z | 8.7 min |
| shard 14 | 2026-12-27T01:40:03.869Z | 9.1 min |
| shard 15 | 2026-12-27T01:43:02.433Z | 11.1 min |
| shard 16 | 2026-12-27T01:40:26.186Z | 11.0 min |
| repeat | 2026-12-27T01:41:29.927Z | 8.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.0 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.9 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.9 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 24 | 9.2 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 9 |
| `admin-roles.spec.ts` | 32 | 7.2 min | shard 8 |
| `admin-services.spec.ts` | 48 | 6.8 min | smoke, shard 5 |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 11 |
| `ad-page.spec.ts` | 104 | 6.4 min | webkit, shard 9 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 7 |
| `admin-categories-console.spec.ts` | 34 | 6.1 min | shard 11 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.9 min | shard 8 |
| `import-security.spec.ts` | 36 | 5.7 min | shard 12 |
| `post-wizard-where.spec.ts` | 32 | 5.6 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 10 |
| `mfa-stepup.spec.ts` | 28 | 4.7 min | webkit, shard 3 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 7 |
| `admin-translations-governance.spec.ts` | 36 | 4.5 min | smoke, shard 16 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.5 min | shard 3 |
| `choice-lists.spec.ts` | 96 | 4.4 min | shard 11 |
| `failure-crawl-public.spec.ts` | 34 | 4.4 min | shard 13 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 14 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 12 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 8 |
| `one-line-slots-admin.spec.ts` | 22 | 4.1 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 4.1 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.8 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 14 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 1 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.5 min | shard 5 |
| `admin-guides.spec.ts` | 26 | 3.4 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 3.3 min | shard 2 |
| `messages-seller-tools.spec.ts` | 182 | 3.1 min | shard 9, repeat |
| `admin-audit.spec.ts` | 18 | 3.0 min | shard 15 |
| `admin-attributes-import.spec.ts` | 40 | 3.0 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 11 |
| `failure-crawl-member-account.spec.ts` | 22 | 2.8 min | shard 10 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 1 |
| `staff-inbox.spec.ts` | 84 | 2.0 min | shard 5, repeat |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 13 |
| `exchange-rates.spec.ts` | 8 | 1.8 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 12 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 10 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 7 |
| `help-page.spec.ts` | 56 | 1.6 min | shard 5, repeat |
| `phone-frame.spec.ts` | 30 | 1.6 min | shard 5 |
| `press.spec.ts` | 22 | 1.5 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.4 min | shard 9 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 1 |
| `sage-shell.spec.ts` | 80 | 1.3 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 10 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 2 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 16 |
| `settings.spec.ts` | 16 | 0.9 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 16 |
| `search.spec.ts` | 30 | 0.8 min | shard 8 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 6 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 5 |
| `legal-accept.spec.ts` | 12 | 0.7 min | shard 11 |
| `site-channels.spec.ts` | 28 | 0.7 min | shard 8, repeat |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 14 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 8 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.6 min | shard 11 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 8 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 12 |
| `records-hold.spec.ts` | 14 | 0.5 min | shard 6, repeat |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 15 |
| `find.spec.ts` | 24 | 0.5 min | shard 3 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 15 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 4 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 4 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 3 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 15 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 2 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 13 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 16 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 13 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 2 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 2 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 16 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 12 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 15 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 6 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 3 |
| `search-rules.spec.ts` | 4 | 0.2 min | shard 14 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 9 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 16 |
| `telegram-deny.spec.ts` | 28 | 0.2 min | shard 13, repeat |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 7 |
| `shops.spec.ts` | 6 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `telegram-link.spec.ts` | 28 | 0.2 min | shard 15, repeat |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 6 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 307.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 135.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 85.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 80.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-57 /admin/packages as staff: loads clean and says every failed read | mobile-360 | 64.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 52038853071-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52038853071-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 52038853071-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 75 (pool 3, fresh 72)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 52038853071-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 52038853071-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 69 (pool 4, fresh 65)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 81 user(s) owned by process 52038853071-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 3, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 52038853071-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 60 (pool 4, fresh 56)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 63 user(s) owned by process 52038853071-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 52038853071-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 52038853071-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52038853071-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 52038853071-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52038853071-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 4, fresh 15)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 52038853071-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 68 (pool 4, fresh 64)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 52038853071-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 73 (pool 3, fresh 70)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 99 user(s) owned by process 52038853071-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 52038853071-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 70 (pool 4, fresh 66)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 77 user(s) owned by process 52038853071-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 52038853071-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 613 (pool 0, fresh 613)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 746 user(s) owned by process 52038853071-local-repeat
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
